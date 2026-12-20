export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Sadece POST isteği kabul edilir.' });
  }

  const { sector, location } = req.body || {};
  const GEMINI_KEY = process.env.GEMINI_API_KEY;

  if (!GEMINI_KEY) {
    return res.status(500).json({
      error: 'GEMINI_API_KEY tanımlı değil. Vercel Environment Variables kısmından ekleyin.'
    });
  }

  if (!sector || !location) {
    return res.status(400).json({ error: 'Sektör ve konum bilgisi zorunludur.' });
  }

  try {
    const prompt = `
      Google Arama'yı kullanarak "${location}" bölgesindeki gerçek "${sector}" işletmelerini araştır.
      Özellikle kendi resmi web sitesi OLMAYAN (veya sadece Instagram/Google Haritalar kaydı olan) 5 gerçek işletme bul.

      Elimdeki web sitesi şablonları SADECE şunlardır:
      ["Modern Minimal", "Klasik Lüks", "Prestige Dark", "Hızlı Randevu", "Sıcak Butik"]

      Her işletme için:
      - Gerçek adını, adresini, telefon numarasını (bulabiliyorsan, yoksa "Belirtilmemiş" yaz) ve Google puanını ekle.
      - Yukarıdaki 5 şablondan en uygununu seç ve nedenini 1 kısa cümleyle yaz.
      - İşletme sahibine WhatsApp'tan atılacak samimi, kısa, doğal ve ikna edici bir satış mesajı yaz (mesajda kendileri için ücretsiz bir site taslağı hazırladığından bahset).

      Yanıtı SADECE geçerli bir JSON dizisi olarak ver, başına veya sonuna başka hiçbir açıklama veya markdown işareti ekleme:
      [
        {
          "name": "İşletme Adı",
          "address": "Adres",
          "phone": "05XX XXX XX XX",
          "rating": "4.8",
          "recommendedTemplate": "Modern Minimal",
          "reason": "Neden bu şablon?",
          "whatsappMessage": "Merhaba..."
        }
      ]
    `;

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          tools: [{ google_search: {} }]
        })
      }
    );

    const geminiData = await geminiRes.json();

    if (!geminiRes.ok) {
      return res.status(500).json({ error: 'Gemini API hatası', details: geminiData });
    }

    let textResult = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
    textResult = textResult.replace(/```json/gi, '').replace(/```/g, '').trim();

    const startIndex = textResult.indexOf('[');
    const endIndex = textResult.lastIndexOf(']');
    if (startIndex !== -1 && endIndex !== -1) {
      textResult = textResult.substring(startIndex, endIndex + 1);
    }

    const finalLeads = JSON.parse(textResult);
    return res.status(200).json({ leads: finalLeads });
  } catch (error) {
    return res.status(500).json({
      error: 'Veri işlenirken hata oluştu.',
      details: error.message
    });
  }
}
