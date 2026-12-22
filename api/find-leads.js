export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Sadece POST isteği kabul edilir.' });

  const { sector, location } = req.body || {};
  const GEMINI_KEY = (process.env.GEMINI_API_KEY || '').trim();

  if (!sector || !location) {
    return res.status(400).json({ error: 'Sektör ve konum bilgisi zorunludur.' });
  }

  const DISTRICT_COORDS = {
    'atakum': [41.3320, 36.2715],
    'ilkadım': [41.2867, 36.3300],
    'canik': [41.2660, 36.3530],
    'tekkeköy': [41.2130, 36.4600],
    'bafra': [41.5678, 35.9069],
    'çarşamba': [41.1992, 36.7275],
    'terme': [41.2092, 36.9739],
    'vezirköprü': [41.1436, 35.4547],
    'havza': [40.9700, 35.6625],
    'kavak': [41.0744, 36.0406],
    '19 mayıs': [41.4917, 36.0825],
    'alaçam': [41.6106, 35.5975],
    'ladik': [40.9106, 35.8906],
    'ayvacık': [40.9900, 36.6300],
    'salıpazarı': [41.0819, 36.8267],
    'asarcık': [41.0369, 36.2286],
    'yakakent': [41.6336, 35.5289]
  };

  function getCoords(loc) {
    const lower = loc.toLowerCase();
    for (const [dist, coords] of Object.entries(DISTRICT_COORDS)) {
      if (lower.includes(dist)) return { lat: coords[0], lon: coords[1], dist };
    }
    return { lat: 41.2867, lon: 36.3300, dist: 'samsun' };
  }

  function isNear(lat1, lon1, lat2, lon2, maxKm = 25) {
    if (!lat2 || !lon2) return true;
    const dLat = (lat2 - lat1) * 111;
    const dLon = (lon2 - lon1) * 85;
    return Math.sqrt(dLat * dLat + dLon * dLon) <= maxKm;
  }

  // 1. Photon API (Vercel'den çok hızlı ve engelsiz çalışır)
  async function fetchPhoton(sec, geo) {
    const kwMap = {
      'Berber': ['berber', 'erkek kuaförü', 'kuaför'],
      'Evden Eve Nakliyat': ['nakliyat', 'nakliye'],
      'Kadın Kuaförü': ['kuaför', 'güzellik'],
      'Oto Detailing': ['oto yıkama', 'oto kuaför', 'oto bakım'],
      'Güzellik Merkezi': ['güzellik merkezi', 'estetik'],
      'Kafe & Kahveci': ['cafe', 'kafe', 'kahve'],
      'Diş Kliniği': ['diş', 'dent']
    };
    const keywords = kwMap[sec] || [sec];
    const items = [];

    await Promise.all(keywords.map(async (kw) => {
      try {
        const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(kw + ' Samsun')}&lat=${geo.lat}&lon=${geo.lon}&limit=12`;
        const r = await fetch(url, { headers: { 'User-Agent': 'DemoCraftStudio/1.0' } });
        if (!r.ok) return;
        const data = await r.json();
        (data.features || []).forEach(f => {
          const p = f.properties || {};
          const coords = f.geometry?.coordinates || [];
          const lon = coords[0], lat = coords[1];
          if (!p.name) return;
          if (!isNear(geo.lat, geo.lon, lat, lon, 25)) return;

          const addrParts = [p.street, p.housenumber ? `No:${p.housenumber}` : '', p.district || p.locality, p.city || 'Samsun'].filter(Boolean);
          items.push({
            name: p.name,
            address: addrParts.join(', '),
            phone: 'Belirtilmemiş',
            website: ''
          });
        });
      } catch { /* devam */ }
    }));

    return items;
  }

  // 2. Overpass API (Alternatif hızlı aynalarla)
  async function fetchOverpass(sec, geo) {
    const d = 0.065;
    const bbox = `${(geo.lat - d).toFixed(4)},${(geo.lon - d).toFixed(4)},${(geo.lat + d).toFixed(4)},${(geo.lon + d).toFixed(4)}`;
    const tagMap = {
      'Berber': [`nwr["shop"="hairdresser"](${bbox});`],
      'Kadın Kuaförü': [`nwr["shop"="hairdresser"](${bbox});`, `nwr["shop"="beauty"](${bbox});`],
      'Evden Eve Nakliyat': [`nwr["office"="moving_company"](${bbox});`, `nwr["office"="logistics"](${bbox});`],
      'Oto Detailing': [`nwr["amenity"="car_wash"](${bbox});`, `nwr["shop"="car_repair"](${bbox});`],
      'Güzellik Merkezi': [`nwr["shop"="beauty"](${bbox});`],
      'Kafe & Kahveci': [`nwr["amenity"="cafe"](${bbox});`],
      'Diş Kliniği': [`nwr["amenity"="dentist"](${bbox});`, `nwr["healthcare"="dentist"](${bbox});`]
    };
    const query = `[out:json][timeout:8];(${(tagMap[sec] || [`nwr["shop"](${bbox});`]).join('')});out center 25;`;
    const endpoints = [
      'https://overpass.private.coffee/api/interpreter',
      'https://overpass-api.de/api/interpreter'
    ];

    for (const ep of endpoints) {
      try {
        const controller = new AbortController();
        const t = setTimeout(() => controller.abort(), 5000);
        const r = await fetch(ep, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'DemoCraftStudio/1.0' },
          body: `data=${encodeURIComponent(query)}`,
          signal: controller.signal
        });
        clearTimeout(t);
        if (!r.ok) continue;
        const data = await r.json();
        if (Array.isArray(data.elements) && data.elements.length > 0) {
          return data.elements.map(el => {
            const tags = el.tags || {};
            const addrParts = [tags['addr:street'], tags['addr:neighbourhood'] || tags['addr:suburb'], tags['addr:district'] || 'Samsun'].filter(Boolean);
            return {
              name: (tags.name || '').trim(),
              address: addrParts.length ? addrParts.join(', ') : location,
              phone: (tags.phone || tags['contact:phone'] || tags.mobile || '').trim() || 'Belirtilmemiş',
              website: (tags.website || tags['contact:website'] || tags.url || '').trim()
            };
          });
        }
      } catch { /* sıradaki ayna */ }
    }
    return [];
  }

  const SOCIAL_DOMAINS = ['instagram.com', 'facebook.com', 'fb.com', 'tiktok.com', 'youtube.com', 'twitter.com', 'x.com', 'google.com'];

  function hasRealWebsite(urlStr) {
    const url = String(urlStr || '').trim().toLowerCase();
    if (!url) return false;
    if (SOCIAL_DOMAINS.some(d => url.includes(d))) return false;
    return url.includes('.');
  }

  function defaultTemplateForSector(sec) {
    const map = {
      'Berber': 'Prestige Dark',
      'Evden Eve Nakliyat': 'Hızlı Randevu',
      'Kadın Kuaförü': 'Sıcak Butik',
      'Oto Detailing': 'Prestige Dark',
      'Güzellik Merkezi': 'Klasik Lüks',
      'Kafe & Kahveci': 'Sıcak Butik',
      'Diş Kliniği': 'Modern Minimal'
    };
    return map[sec] || 'Modern Minimal';
  }

  try {
    const geo = getCoords(location);
    const [overpassRes, photonRes] = await Promise.all([
      fetchOverpass(sector, geo),
      fetchPhoton(sector, geo)
    ]);

    const combined = [...overpassRes, ...photonRes];
    const seen = new Set();
    let places = [];

    for (const item of combined) {
      if (!item.name || item.name.length < 2) continue;
      if (hasRealWebsite(item.website)) continue;
      const key = item.name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      places.push({
        name: item.name,
        address: item.address || location,
        phone: item.phone || 'Belirtilmemiş',
        hasPhone: item.phone && item.phone !== 'Belirtilmemiş'
      });
    }

    places.sort((a, b) => Number(b.hasPhone) - Number(a.hasPhone));
    places = places.slice(0, 8);

    if (places.length === 0) {
      return res.status(200).json({ leads: [], verified: true, sourcesCount: 0 });
    }

    let aiMap = {};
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
            parsed.forEach(item => { if (item && item.name) aiMap[item.name.toLowerCase()] = item; });
          }
        }
      } catch { /* varsayılan metinler kullanılır */ }
    }

    const fallbackTpl = defaultTemplateForSector(sector);
    const leads = places.map(p => {
      const ai = aiMap[p.name.toLowerCase()] || {};
      return {
        name: p.name,
        address: p.address,
        phone: p.phone,
        rating: 'Harita Kayıtlı',
        foundOn: 'Açık Harita (Gerçek Kayıt)',
        recommendedTemplate: ai.recommendedTemplate || fallbackTpl,
        reason: ai.reason || `${sector} sektörü için modern ve müşteri odaklı tasarım.`,
        whatsappMessage: ai.whatsappMessage || `Merhaba ${p.name} ekibi, Samsun'da işletmelere özel modern web siteleri hazırlıyorum. Sizin için hazırladığım ücretsiz örnek demoyu paylaşmak isterim, incelemek ister misiniz?`
      };
    });

    return res.status(200).json({ leads, verified: true, sourcesCount: combined.length });
  } catch (error) {
    return res.status(500).json({ error: `Harita arama hatası: ${error.message}` });
  }
}
