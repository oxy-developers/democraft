export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Sadece POST isteği kabul edilir.' });

  const { sector, location } = req.body || {};
  const GEMINI_KEY = (process.env.GEMINI_API_KEY || '').trim();

  if (!GEMINI_KEY) {
    return res.status(500).json({ error: 'GEMINI_API_KEY tanımlı değil.' });
  }

  if (!sector || !location) {
    return res.status(400).json({ error: 'Sektör ve konum bilgisi zorunludur.' });
  }

  const prompt = `
    Google Arama'yı aktif olarak kullanarak "${location}" konumunda GERÇEKTEN VAR OLAN "${sector}" işletmelerini ara (Google Haritalar, Yandex Haritalar, Instagram, yerel rehber kayıtları).

    KESİN VE TAVİZSİZ KURALLAR (İHLAL ETME):
    1. ASLA İSİM, ADRES VEYA TELEFON NUMARASI UYDURMA. Yalnızca Google Arama sonuçlarında birebir adı geçen, gerçekten faaliyet gösteren işletmeleri yaz.
    2. Eğer bu mahallede/ilçede sadece 2 veya 3 gerçek işletme bulabiliyorsan SADECE o kadarını döndür. Sayıyı 5'e tamamlamak için kesinlikle hayali işletme ekleme.
    3. Bulduğun her işletmenin kendi resmi web sitesi (.com, .com.tr, .net, .org, .ist vb.) olup olmadığını Google'da kontrol et.
    4. Kendi resmi web sitesi OLAN işletmeleri KESİNLİKLE LİSTEYE ALMA. Sadece kendi web sitesi olmayan (yalnızca Google Haritalar, Instagram, Facebook veya rehber sayfalarında bulunan) gerçek yerel işletmeleri seç.
    5. Telefon numarasını veya Google puanını arama sonuçlarında birebir görmüyorsan asla tahmin etme, telefon için "Belirtilmemiş", puan için "Bilinmiyor" yaz.

    Elimdeki şablonlar SADECE şunlardır: ["Modern Minimal", "Klasik Lüks", "Prestige Dark", "Hızlı Randevu", "Sıcak Butik"].

    ÇIKTI FORMATI:
    - Sadece geçerli bir JSON dizisi döndür. Başka hiçbir açıklama veya markdown işareti ekleme.
    - Metinlerin içinde çift tırnak (") veya alt satır (Enter) kullanma, gerekirse tek tırnak (') kullan.

    [
      {
        "name": "Aramada Birebir Bulunan Gerçek İşletme Adı",
        "address": "Aramada Bulunan Gerçek Adres / Mahalle",
        "phone": "Aramada Bulunan Gerçek Telefon veya Belirtilmemiş",
        "rating": "4.8 veya Bilinmiyor",
        "hasWebsite": false,
        "websiteUrl": "",
        "foundOn": "Google Haritalar / Instagram / Rehber",
        "recommendedTemplate": "Modern Minimal",
        "reason": "1 kısa cümleyle neden bu şablon?",
        "whatsappMessage": "Kısa, samimi WhatsApp satış mesajı"
      }
    ]
  `;

  const NON_WEBSITE_DOMAINS = [
    'instagram.com', 'facebook.com', 'fb.com', 'google.com', 'goo.gl',
    'yandex.com', 'firmasec.com', 'bulurum.com', 'foursquare.com',
    'armut.com', 'yellowpages.com', 'nerede.co', 'harita.com',
    'tiktok.com', 'youtube.com', 'x.com', 'twitter.com', 'linkedin.com'
  ];

  function hasRealWebsite(lead) {
    if (lead.hasWebsite === true) return true;
    const url = String(lead.websiteUrl || '').trim().toLowerCase();
    if (!url || url === 'yok' || url === 'none' || url === 'null' || url === 'belirtilmemiş') {
      return false;
    }
    const isSocialOrDirectory = NON_WEBSITE_DOMAINS.some(d => url.includes(d));
    if (isSocialOrDirectory) return false;
    return url.includes('.') && (url.includes('http') || url.includes('www.') || /\.[a-z]{2,}/.test(url));
  }

  function safeParseLeads(rawText) {
    let cleaned = rawText.replace(/```json/gi, '').replace(/```/g, '').trim();
    const startIndex = cleaned.indexOf('[');
    if (startIndex !== -1) cleaned = cleaned.substring(startIndex);

    const endIndex = cleaned.lastIndexOf(']');
    if (endIndex !== -1) {
      cleaned = cleaned.substring(0, endIndex + 1);
    }

    cleaned = cleaned.replace(/[\r\n]+/g, ' ');

    try {
      return JSON.parse(cleaned);
    } catch {
      const lastObjEnd = cleaned.lastIndexOf('}');
      if (lastObjEnd !== -1) {
        return JSON.parse(cleaned.substring(0, lastObjEnd + 1) + ']');
      }
      throw new Error('Arama sonucu okunamadı, lütfen tekrar deneyin.');
    }
  }

  try {
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${GEMINI_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          tools: [{ google_search: {} }],
          generationConfig: {
            temperature: 0.1,
            maxOutputTokens: 4096
          }
        })
      }
    );

    const data = await r.json();

    if (!r.ok) {
      const exactMsg = data?.error?.message || JSON.stringify(data);
      return res.status(500).json({ error: `Canlı Google Arama Hatası: ${exactMsg}` });
    }

    const candidate = data.candidates?.[0];
    const grounding = candidate?.groundingMetadata || {};
    const chunks = grounding.groundingChunks || [];
    const searchQueries = grounding.webSearchQueries || [];

    const textResult = candidate?.content?.parts?.map(p => p.text || '').join('') || '[]';
    let leads = safeParseLeads(textResult);

    if (!Array.isArray(leads)) leads = [];

    // Web sitesi olanları ve boş kayıtları sunucu tarafında kesin olarak ele
    leads = leads
      .filter(lead => lead && lead.name && !hasRealWebsite(lead))
      .map(lead => ({
        name: String(lead.name).trim(),
        address: String(lead.address || location).trim(),
        phone: String(lead.phone || 'Belirtilmemiş').trim(),
        rating: String(lead.rating || 'Bilinmiyor').trim(),
        foundOn: String(lead.foundOn || 'Google Arama').trim(),
        recommendedTemplate: String(lead.recommendedTemplate || 'Modern Minimal').trim(),
        reason: String(lead.reason || '').trim(),
        whatsappMessage: String(lead.whatsappMessage || '').trim()
      }));

    return res.status(200).json({
      leads,
      verified: chunks.length > 0 || searchQueries.length > 0,
      sourcesCount: chunks.length,
      searchQueries
    });
  } catch (error) {
    return res.status(500).json({ error: `İşlem hatası: ${error.message}` });
  }
}
