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

  const prompt = `
    Google Arama kullanarak "${location}" bölgesindeki gerçek "${sector}" işletmelerini araştır.

    GÖREVİN VE KATI KURALLAR:
    1. Önce bu bölgede yaklaşık 10-15 gerçek yerel işletme tespit et.
    2. Her bir işletmenin kendi resmi web sitesi (.com, .com.tr, .net, .org, .ist vb.) olup olmadığını Google'da kontrol et.
    3. Kendi resmi web sitesi OLAN büyük/kurumsal veya zincir işletmeleri KESİNLİKLE ELEME LİSTESİNE AL VE SONUCA EKLEME.
    4. SADECE kendi resmi web sitesi OLMAYAN (yalnızca Google Haritalar kaydı, Instagram/Facebook sayfası veya rehber kaydı bulunan) 5 gerçek yerel işletmeyi seç.
    5. Eğer bir işletmenin web sitesi olduğundan şüpheleniyorsan onu listeye alma, yerine web sitesi olmayan başka bir yerel işletme bul.

    Elimdeki şablonlar SADECE şunlardır: ["Modern Minimal", "Klasik Lüks", "Prestige Dark", "Hızlı Randevu", "Sıcak Butik"].

    FORMAT KURALLARI:
    - Yanıtı SADECE geçerli bir JSON dizisi olarak ver, başka hiçbir yazı veya markdown ekleme.
    - Metinlerin içinde kesinlikle çift tırnak (") veya alt satıra geçiş (Enter) kullanma, gerekirse tek tırnak (') kullan.

    [
      {
        "name": "İşletme Adı",
        "address": "Açık Adres",
        "phone": "Telefon veya Belirtilmemiş",
        "rating": "4.8",
        "hasWebsite": false,
        "onlinePresence": "Sadece Google Haritalar / Sadece Instagram",
        "recommendedTemplate": "Modern Minimal",
        "reason": "1 kısa cümleyle neden bu şablon?",
        "whatsappMessage": "Kısa, samimi WhatsApp satış mesajı"
      }
    ]
  `;

  async function callGemini(useSearch) {
    const body = {
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 4096
      }
    };

    if (useSearch) {
      body.tools = [{ google_search: {} }];
    } else {
      body.generationConfig.responseMimeType = 'application/json';
    }

    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${GEMINI_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      }
    );
    return { ok: r.ok, data: await r.json() };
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
      throw new Error('JSON ayrıştırılamadı, lütfen tekrar deneyin.');
    }
  }

  try {
    let result = await callGemini(true);
    if (!result.ok) {
      result = await callGemini(false);
    }

    if (!result.ok) {
      const exactMsg = result.data?.error?.message || JSON.stringify(result.data);
      return res.status(500).json({ error: `Gemini: ${exactMsg}` });
    }

    const textResult = result.data.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
    let leads = safeParseLeads(textResult);

    // Ek güvenlik: hasWebsite true dönen veya metinde web sitesi olanları ele
    leads = leads.filter(lead => lead && lead.hasWebsite !== true);

    return res.status(200).json({ leads });
  } catch (error) {
    return res.status(500).json({ error: `İşlem hatası: ${error.message}` });
  }
}
