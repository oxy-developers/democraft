export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Sadece POST isteği kabul edilir.' });

  const { sector, places } = req.body || {};
  const GEMINI_KEY = (process.env.GEMINI_API_KEY || '').trim();

  if (!Array.isArray(places) || places.length === 0) {
    return res.status(200).json({ aiMap: {} });
  }

  const aiMap = {};
  if (GEMINI_KEY) {
    try {
      const aiPrompt = `
        Aşağıdaki gerçek Samsun "${sector}" işletmeleri için en uygun şablonu seç ve kısa, samimi bir WhatsApp satış mesajı yaz.
        Şablonlar SADECE şunlar olabilir: ["Modern Minimal", "Klasik Lüks", "Prestige Dark", "Hızlı Randevu", "Sıcak Butik"].
        İşletmeler: ${JSON.stringify(places.map(p => ({ name: p.name, address: p.address })))}

        Yanıtı SADECE JSON dizisi olarak ver:
        [{"name": "İşletme Adı", "recommendedTemplate": "Şablon Adı", "reason": "1 kısa cümle", "whatsappMessage": "Kısa satış mesajı"}]
      `;

      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${GEMINI_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: aiPrompt }] }],
            generationConfig: { temperature: 0.4, responseMimeType: 'application/json' }
          })
        }
      );

      if (r.ok) {
        const gData = await r.json();
        const raw = gData.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
        const parsed = JSON.parse(raw.replace(/```json/gi, '').replace(/```/g, '').trim());
        if (Array.isArray(parsed)) {
          parsed.forEach(item => {
            if (item && item.name) aiMap[item.name.toLocaleLowerCase('tr-TR')] = item;
          });
        }
      }
    } catch {
      // Gemini yanıt vermezse varsayılan metinler kullanılır
    }
  }

  return res.status(200).json({ aiMap });
}
