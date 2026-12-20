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
    "${location}" bölgesindeki gerçek "${sector}" işletmelerini bul.
    Özellikle kendi resmi web sitesi OLMAYAN 5 işletme listele.
    Elimdeki şablonlar SADECE şunlardır: ["Modern Minimal", "Klasik Lüks", "Prestige Dark", "Hızlı Randevu", "Sıcak Butik"].

    Yanıtı SADECE geçerli bir JSON dizisi olarak ver, başka hiçbir yazı ekleme:
    [
      {
        "name": "İşletme Adı",
        "address": "Adres",
        "phone": "Telefon veya Belirtilmemiş",
        "rating": "4.8",
        "recommendedTemplate": "Modern Minimal",
        "reason": "1 kısa cümleyle neden bu şablon?",
        "whatsappMessage": "Kısa, samimi WhatsApp satış mesajı"
      }
    ]
  `;

  async function callGemini(useSearch) {
    const body = { contents: [{ parts: [{ text: prompt }] }] };
    if (useSearch) body.tools = [{ google_search: {} }];

    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      }
    );
    return { ok: r.ok, data: await r.json() };
  }

  try {
    // Önce Google Arama destekli dene, hata verirse normal moda düş
    let result = await callGemini(true);
    if (!result.ok) {
      result = await callGemini(false);
    }

    if (!result.ok) {
      const exactMsg = result.data?.error?.message || JSON.stringify(result.data);
      return res.status(500).json({ error: `Gemini: ${exactMsg}` });
    }

    let textResult = result.data.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
    textResult = textResult.replace(/```json/gi, '').replace(/```/g, '').trim();

    const startIndex = textResult.indexOf('[');
    const endIndex = textResult.lastIndexOf(']');
    if (startIndex !== -1 && endIndex !== -1) {
      textResult = textResult.substring(startIndex, endIndex + 1);
    }

    return res.status(200).json({ leads: JSON.parse(textResult) });
  } catch (error) {
    return res.status(500).json({ error: `İşlem hatası: ${error.message}` });
  }
}
