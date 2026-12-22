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

  // Samsun 17 ilçe hazır koordinatları (Nominatim beklemesini sıfırlar)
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
      if (lower.includes(dist)) {
        return { lat: coords[0], lon: coords[1] };
      }
    }
    return { lat: 41.2867, lon: 36.3300 };
  }

  // Hızlı tag tabanlı Overpass sorgusu (yavaş regex yok)
  function buildFastOverpassQuery(sec, lat, lon) {
    const d = 0.045; // ~5 km kutu
    const bbox = `${(lat - d).toFixed(4)},${(lon - d).toFixed(4)},${(lat + d).toFixed(4)},${(lon + d).toFixed(4)}`;

    const tagMap = {
      'Berber': [`nwr["shop"="hairdresser"](${bbox});`],
      'Kadın Kuaförü': [`nwr["shop"="hairdresser"](${bbox});`, `nwr["shop"="beauty"](${bbox});`],
      'Evden Eve Nakliyat': [`nwr["office"="moving_company"](${bbox});`, `nwr["office"="logistics"](${bbox});`, `nwr["shop"="storage_rental"](${bbox});`],
      'Oto Detailing': [`nwr["amenity"="car_wash"](${bbox});`, `nwr["shop"="car_repair"](${bbox});`],
      'Güzellik Merkezi': [`nwr["shop"="beauty"](${bbox});`, `nwr["shop"="cosmetics"](${bbox});`],
      'Kafe & Kahveci': [`nwr["amenity"="cafe"](${bbox});`, `nwr["shop"="coffee"](${bbox});`],
      'Diş Kliniği': [`nwr["amenity"="dentist"](${bbox});`, `nwr["healthcare"="dentist"](${bbox});`]
    };

    const filters = tagMap[sec] || [`nwr["shop"](${bbox});`];
    return `[out:json][timeout:8];(${filters.join('')});out center 30;`;
  }

  async function fetchOverpassFast(query) {
    const endpoints = [
      'https://overpass-api.de/api/interpreter',
      'https://overpass.kumi.systems/api/interpreter'
    ];
    for (const ep of endpoints) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 5500);
        const r = await fetch(ep, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'User-Agent': 'DemoCraftStudio/1.0'
          },
          body: `data=${encodeURIComponent(query)}`,
          signal: controller.signal
        });
        clearTimeout(timer);
        if (r.ok) {
          const data = await r.json();
          if (data && Array.isArray(data.elements) && data.elements.length > 0) {
            return data.elements;
          }
        }
      } catch {
        // Sıradaki sunucuya geç
      }
    }
    return [];
  }

  // Yedek: Nominatim doğrudan işletme araması (çok hızlı)
  async function fetchNominatimPOIs(sec, loc) {
    const keywordMap = {
      'Berber': ['berber', 'kuaför'],
      'Evden Eve Nakliyat': ['nakliyat', 'nakliye'],
      'Kadın Kuaförü': ['kuaför', 'güzellik'],
      'Oto Detailing': ['oto yıkama', 'oto kuaför'],
      'Güzellik Merkezi': ['güzellik merkezi', 'estetik'],
      'Kafe & Kahveci': ['kafe', 'cafe'],
      'Diş Kliniği': ['diş kliniği', 'diş']
    };
    const keywords = keywordMap[sec] || [sec];
    const results = [];

    for (const kw of keywords) {
      try {
        const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&extratags=1&limit=10&countrycodes=tr&q=${encodeURIComponent(kw + ' ' + loc)}`;
        const r = await fetch(url, {
          headers: { 'User-Agent': 'DemoCraftStudio/1.0 (Samsun Local)' }
        });
        if (!r.ok) continue;
        const arr = await r.json();
        if (Array.isArray(arr)) {
          arr.forEach(item => {
            if (item.name) {
              results.push({
                tags: {
                  name: item.name,
                  website: item.extratags?.website || item.extratags?.['contact:website'] || '',
                  phone: item.extratags?.phone || item.extratags?.['contact:phone'] || '',
                  'addr:street': item.address?.road || '',
                  'addr:neighbourhood': item.address?.suburb || item.address?.neighbourhood || '',
                  'addr:district': item.address?.town || item.address?.county || ''
                }
              });
            }
          });
        }
        if (results.length >= 6) break;
      } catch {
        // devam
      }
    }
    return results;
  }

  const SOCIAL_DOMAINS = ['instagram.com', 'facebook.com', 'fb.com', 'tiktok.com', 'youtube.com', 'twitter.com', 'x.com', 'google.com'];

  function hasRealWebsite(tags) {
    const url = String(tags.website || tags['contact:website'] || tags.url || '').trim().toLowerCase();
    if (!url) return false;
    if (SOCIAL_DOMAINS.some(d => url.includes(d))) return false;
    return url.includes('.');
  }

  function formatAddress(tags, fallbackLoc) {
    const parts = [
      tags['addr:street'],
      tags['addr:housenumber'] ? `No:${tags['addr:housenumber']}` : '',
      tags['addr:neighbourhood'] || tags['addr:suburb'],
      tags['addr:district']
    ].filter(Boolean);
    return parts.length > 0 ? `${parts.join(', ')}, Samsun` : fallbackLoc;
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
    let elements = await fetchOverpassFast(buildFastOverpassQuery(sector, geo.lat, geo.lon));

    // Overpass boş dönerse Nominatim ile destekle
    if (elements.length < 3) {
      const nomElements = await fetchNominatimPOIs(sector, location);
      elements = [...elements, ...nomElements];
    }

    const seen = new Set();
    let places = [];

    for (const el of elements) {
      const tags = el.tags || {};
      const name = (tags.name || '').trim();
      if (!name || name.length < 2) continue;
      if (hasRealWebsite(tags)) continue;

      const key = name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);

      const phone = (tags.phone || tags['contact:phone'] || tags.mobile || '').trim() || 'Belirtilmemiş';
      places.push({
        name,
        address: formatAddress(tags, location),
        phone,
        hasPhone: phone !== 'Belirtilmemiş'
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
            parsed.forEach(item => {
              if (item && item.name) aiMap[item.name.toLowerCase()] = item;
            });
          }
        }
      } catch {
        // Varsayılan metinler kullanılır
      }
    }

    const fallbackTpl = defaultTemplateForSector(sector);
    const leads = places.map(p => {
      const ai = aiMap[p.name.toLowerCase()] || {};
      return {
        name: p.name,
        address: p.address,
        phone: p.phone,
        rating: 'Harita Kayıtlı',
        foundOn: 'OpenStreetMap (Gerçek Kayıt)',
        recommendedTemplate: ai.recommendedTemplate || fallbackTpl,
        reason: ai.reason || `${sector} sektörü için modern ve müşteri odaklı tasarım.`,
        whatsappMessage: ai.whatsappMessage || `Merhaba ${p.name} ekibi, Samsun'da işletmelere özel modern web siteleri hazırlıyorum. Sizin için hazırladığım ücretsiz örnek demoyu paylaşmak isterim, incelemek ister misiniz?`
      };
    });

    return res.status(200).json({ leads, verified: true, sourcesCount: elements.length });
  } catch (error) {
    return res.status(500).json({ error: `Harita arama hatası: ${error.message}` });
  }
}
