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

  // 1. Konumu koordinata çevir (OpenStreetMap Nominatim - Ücretsiz)
  async function geocodeLocation(loc) {
    const queries = [loc];
    // Eğer mahalle araması sonuç vermezse ilçe geneline düş
    if (loc.includes('Mah.')) {
      const parts = loc.split(',').map(s => s.trim());
      if (parts.length >= 2) queries.push(parts.slice(1).join(', '));
    }

    for (const q of queries) {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=tr&q=${encodeURIComponent(q)}`;
      const r = await fetch(url, {
        headers: { 'User-Agent': 'DemoCraftStudio/1.0 (Samsun Local Lead Finder)' }
      });
      if (!r.ok) continue;
      const arr = await r.json();
      if (arr && arr.length > 0) {
        return {
          lat: parseFloat(arr[0].lat),
          lon: parseFloat(arr[0].lon),
          isNeighborhood: loc.includes('Mah.') && q === loc
        };
      }
    }
    // Varsayılan Samsun merkez
    return { lat: 41.2867, lon: 36.33, isNeighborhood: false };
  }

  // 2. Sektöre göre OpenStreetMap (Overpass) sorgusu oluştur
  function buildOverpassQuery(sec, lat, lon, radius) {
    const around = `(around:${radius},${lat},${lon})`;
    const filters = {
      'Berber': [
        `nwr["shop"="hairdresser"]${around};`,
        `nwr["name"~"berber|erkek kuaför",i]${around};`
      ],
      'Evden Eve Nakliyat': [
        `nwr["office"="moving_company"]${around};`,
        `nwr["name"~"nakliyat|nakliye|taşımacılık",i]${around};`
      ],
      'Kadın Kuaförü': [
        `nwr["shop"="hairdresser"]${around};`,
        `nwr["name"~"kuaför|saç tasarım|güzellik",i]${around};`
      ],
      'Oto Detailing': [
        `nwr["amenity"="car_wash"]${around};`,
        `nwr["shop"="car_repair"]${around};`,
        `nwr["name"~"detailing|oto kuaför|oto yıkama|seramik|pasta cila",i]${around};`
      ],
      'Güzellik Merkezi': [
        `nwr["shop"="beauty"]${around};`,
        `nwr["name"~"güzellik|estetik|lazer|cilt bakım",i]${around};`
      ],
      'Kafe & Kahveci': [
        `nwr["amenity"="cafe"]${around};`,
        `nwr["shop"="coffee"]${around};`
      ],
      'Diş Kliniği': [
        `nwr["amenity"="dentist"]${around};`,
        `nwr["healthcare"="dentist"]${around};`,
        `nwr["name"~"diş|dent",i]${around};`
      ]
    };

    const selected = filters[sec] || [`nwr["name"~"${sec}",i]${around};`];
    return `[out:json][timeout:20];(${selected.join('')});out center 40;`;
  }

  async function fetchOverpass(query) {
    const endpoints = [
      'https://overpass-api.de/api/interpreter',
      'https://overpass.kumi.systems/api/interpreter'
    ];
    for (const ep of endpoints) {
      try {
        const r = await fetch(ep, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: `data=${encodeURIComponent(query)}`
        });
        if (r.ok) {
          const data = await r.json();
          if (data && Array.isArray(data.elements)) return data.elements;
        }
      } catch {
        // Diğer sunucuyu dene
      }
    }
    return [];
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
    const geo = await geocodeLocation(location);
    const radius = geo.isNeighborhood ? 2200 : 6500;
    const elements = await fetchOverpass(buildOverpassQuery(sector, geo.lat, geo.lon, radius));

    // Gerçek, ismi olan ve web sitesi OLMAYAN işletmeleri filtrele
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
      const address = formatAddress(tags, location);

      places.push({
        name,
        address,
        phone,
        hasPhone: phone !== 'Belirtilmemiş'
      });
    }

    // Telefonu kayıtlı olanları öne al, en fazla 8 işletme seç
    places.sort((a, b) => Number(b.hasPhone) - Number(a.hasPhone));
    places = places.slice(0, 8);

    if (places.length === 0) {
      return res.status(200).json({ leads: [], verified: true, sourcesCount: 0 });
    }

    // 3. Gemini ile sadece şablon önerisi ve WhatsApp mesajı üret (Google Arama kapalı - Kota dostu)
    let aiMap = {};
    if (GEMINI_KEY) {
      try {
        const aiPrompt = `
          Aşağıdaki gerçek Samsun "${sector}" işletmeleri için en uygun şablonu seç ve kısa, samimi bir WhatsApp satış mesajı yaz.
          Şablonlar SADECE şunlar olabilir: ["Modern Minimal", "Klasik Lüks", "Prestige Dark", "Hızlı Randevu", "Sıcak Butik"].
          İşletmeler: ${JSON.stringify(places.map(p => ({ name: p.name, address: p.address })))}

          Yanıtı SADECE JSON dizisi olarak ver, başka yazı ekleme:
          [
            {
              "name": "İşletme Adı (birebir aynı)",
              "recommendedTemplate": "Şablon Adı",
              "reason": "1 kısa cümleyle neden bu şablon?",
              "whatsappMessage": "Merhaba [İşletme Adı] ekibi, Samsun'da web tasarım yapıyorum..."
            }
          ]
        `;

        const r = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${GEMINI_KEY}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: aiPrompt }] }],
              generationConfig: {
                temperature: 0.4,
                responseMimeType: 'application/json'
              }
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
        // Gemini yanıt vermezse aşağıdaki varsayılan metinler devreye girer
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

    return res.status(200).json({
      leads,
      verified: true,
      sourcesCount: elements.length
    });
  } catch (error) {
    return res.status(500).json({ error: `Harita arama hatası: ${error.message}` });
  }
}
