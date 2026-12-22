export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Sadece POST isteği kabul edilir.' });

  const { action = 'search', sector, location, forceWide = false, places: incomingPlaces } = req.body || {};
  const GEMINI_KEY = (process.env.GEMINI_API_KEY || '').trim();
  const SERPER_KEY = (process.env.SERPER_API_KEY || '').trim();

  function normTr(str) {
    return String(str || '').toLocaleLowerCase('tr-TR').normalize('NFC').trim();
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

  const CHAIN_BLACKLIST = [
    'starbucks', 'kahve dünyası', 'espressolab', 'gloria jean', 'tchibo', 'caribou',
    'mado', 'simit sarayı', 'komagene', 'burger king', 'mcdonald', 'kfc', 'popeyes', 'domino',
    'yurtiçi kargo', 'aras kargo', 'mng kargo', 'sürat kargo', 'ptt', 'ups', 'dhl', 'hepsijet',
    'gratis', 'watsons', 'rossmann', 'sephora', 'flormar', 'opet', 'shell', 'petrol ofisi',
    'migros', 'bim', 'a101', 'şok', 'carrefour'
  ];

  const SOCIAL_DOMAINS = [
    'instagram.com', 'facebook.com', 'fb.com', 'tiktok.com', 'youtube.com',
    'twitter.com', 'x.com', 'google.com', 'goo.gl', 'wa.me', 'linktr.ee', 'armut.com'
  ];

  function hasRealWebsite(urlStr) {
    const u = normTr(urlStr);
    if (!u || u === 'yok' || u === 'null') return false;
    if (SOCIAL_DOMAINS.some(d => u.includes(d))) return false;
    return u.includes('.');
  }

  function calcDistKm(lat1, lon1, lat2, lon2) {
    if (!lat2 || !lon2) return 99;
    const dLat = (lat2 - lat1) * 111;
    const dLon = (lon2 - lon1) * 85;
    return Math.sqrt(dLat * dLat + dLon * dLon);
  }

  function getCoords(loc) {
    const lower = normTr(loc);
    for (const [dist, coords] of Object.entries(DISTRICT_COORDS)) {
      if (lower.includes(dist)) {
        return { lat: coords[0], lon: coords[1], isNeighborhood: loc.includes('Mah.') };
      }
    }
    return { lat: 41.2867, lon: 36.3300, isNeighborhood: false };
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

  async function fetchTimeout(url, options = {}, ms = 6000) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), ms);
    try {
      const r = await fetch(url, { ...options, signal: ctrl.signal });
      clearTimeout(t);
      return r;
    } catch (e) {
      clearTimeout(t);
      throw e;
    }
  }

  function firstSuccess(promises) {
    return new Promise((resolve) => {
      let pending = promises.length;
      if (pending === 0) return resolve({ ok: false, data: [], errors: [] });
      const errors = [];
      let done = false;
      promises.forEach(p => {
        Promise.resolve(p).then(res => {
          if (!done && res && res.ok && res.data.length > 0) {
            done = true;
            resolve(res);
          } else {
            if (res && res.error) errors.push(res.error);
            pending--;
            if (!done && pending === 0) resolve({ ok: false, data: [], errors });
          }
        }).catch(err => {
          errors.push(err?.message || 'Hata');
          pending--;
          if (!done && pending === 0) resolve({ ok: false, data: [], errors });
        });
      });
    });
  }

  async function enrichWithGemini(sec, list) {
    const aiMap = {};
    if (!GEMINI_KEY || !list.length) return aiMap;
    try {
      const aiPrompt = `
        Aşağıdaki gerçek Samsun "${sec}" işletmeleri için en uygun şablonu seç ve kısa, samimi bir WhatsApp satış mesajı yaz.
        Şablonlar SADECE şunlar olabilir: ["Modern Minimal", "Klasik Lüks", "Prestige Dark", "Hızlı Randevu", "Sıcak Butik"].
        İşletmeler: ${JSON.stringify(list.map(p => ({ name: p.name, address: p.address })))}
        Yanıtı SADECE JSON dizisi olarak ver:
        [{"name": "İşletme Adı", "recommendedTemplate": "Şablon Adı", "reason": "1 kısa cümle", "whatsappMessage": "Kısa, samimi satış mesajı"}]
      `;
      const r = await fetchTimeout(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${GEMINI_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: aiPrompt }] }],
            generationConfig: { temperature: 0.4, responseMimeType: 'application/json' }
          })
        },
        6500
      );
      if (r.ok) {
        const gData = await r.json();
        const raw = gData.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
        const cleaned = raw.replace(/```json/gi, '').replace(/```/g, '').trim();
        const parsed = JSON.parse(cleaned);
        if (Array.isArray(parsed)) {
          parsed.forEach(item => {
            if (item && item.name) aiMap[normTr(item.name)] = item;
          });
        }
      }
    } catch {
      // Gemini yanıt vermezse varsayılan satış mesajları kullanılır
    }
    return aiMap;
  }

  // SADECE AI ANALİZ MODU (Tarayıcı haritadan bulduğunda burayı çağırır)
  if (action === 'analyze') {
    const list = Array.isArray(incomingPlaces) ? incomingPlaces.slice(0, 12) : [];
    const aiMap = await enrichWithGemini(sector || 'İşletme', list);
    return res.status(200).json({ aiMap });
  }

  if (!sector || !location) {
    return res.status(400).json({ error: 'Sektör ve konum bilgisi zorunludur.' });
  }

  // 1. EĞER SERPER_API_KEY TANIMLIYSA -> CANLI GOOGLE HARİTALAR (TELEFONLU & PUANLI)
  if (SERPER_KEY) {
    try {
      const qText = forceWide ? `${sector} Samsun` : `${sector} ${location}`;
      const sr = await fetchTimeout('https://google.serper.dev/places', {
        method: 'POST',
        headers: { 'X-API-KEY': SERPER_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ q: qText, gl: 'tr', hl: 'tr', num: 20 })
      }, 6500);

      if (sr.ok) {
        const sData = await sr.json();
        const rawPlaces = Array.isArray(sData.places) ? sData.places : [];
        const filtered = rawPlaces
          .filter(p => {
            if (!p.title) return false;
            const l = normTr(p.title);
            if (CHAIN_BLACKLIST.some(c => l.includes(c))) return false;
            if (hasRealWebsite(p.website)) return false;
            return true;
          })
          .slice(0, 10)
          .map(p => ({
            name: p.title.trim(),
            address: (p.address || location).trim(),
            phone: (p.phoneNumber || 'Belirtilmemiş').trim(),
            rating: p.rating ? `★ ${p.rating} (${p.ratingCount || 0})` : 'Google Haritalar',
            foundOn: 'Google Haritalar (Canlı)'
          }));

        const aiMap = await enrichWithGemini(sector, filtered);
        const fallbackTpl = defaultTemplateForSector(sector);
        const leads = filtered.map(p => {
          const ai = aiMap[normTr(p.name)] || {};
          return {
            ...p,
            recommendedTemplate: ai.recommendedTemplate || fallbackTpl,
            reason: ai.reason || `${sector} sektörü için yüksek dönüşümlü modern tasarım.`,
            whatsappMessage: ai.whatsappMessage || `Merhaba ${p.name} ekibi, Samsun'da işletmelere özel modern web siteleri hazırlıyorum. Sizin için hazırladığım ücretsiz örnek demoyu incelemek ister misiniz?`
          };
        });

        return res.status(200).json({ leads, engine: 'Google Maps (Serper)', expandedNote: '' });
      }
    } catch {
      // Serper hata verirse ücretsiz harita motoruna düş
    }
  }

  // 2. ÜCRETSİZ AÇIK HARİTA MOTORU (HIZLI İNDEKSLİ OVERPASS + PHOTON)
  function buildIndexedOverpass(sec, box) {
    const b = `${box.south},${box.west},${box.north},${box.east}`;
    const map = {
      'Berber': [`node["shop"="hairdresser"](${b});`, `way["shop"="hairdresser"](${b});`],
      'Kadın Kuaförü': [`node["shop"="hairdresser"](${b});`, `way["shop"="hairdresser"](${b});`, `node["shop"="beauty"](${b});`, `way["shop"="beauty"](${b});`],
      'Evden Eve Nakliyat': [`node["office"="moving_company"](${b});`, `way["office"="moving_company"](${b});`, `node["office"="logistics"](${b});`, `way["office"="logistics"](${b});`, `node["office"="transport"](${b});`, `way["office"="transport"](${b});`],
      'Oto Detailing': [`node["amenity"="car_wash"](${b});`, `way["amenity"="car_wash"](${b});`, `node["shop"="car_repair"](${b});`, `way["shop"="car_repair"](${b});`],
      'Güzellik Merkezi': [`node["shop"="beauty"](${b});`, `way["shop"="beauty"](${b});`, `node["shop"="cosmetics"](${b});`, `way["shop"="cosmetics"](${b});`],
      'Kafe & Kahveci': [`node["amenity"="cafe"](${b});`, `way["amenity"="cafe"](${b});`, `node["shop"="coffee"](${b});`, `way["shop"="coffee"](${b});`],
      'Diş Kliniği': [`node["amenity"="dentist"](${b});`, `way["amenity"="dentist"](${b});`, `node["healthcare"="dentist"](${b});`, `way["healthcare"="dentist"](${b});`]
    };
    const filters = map[sec] || [`node["shop"](${b});`];
    return `[out:json][timeout:10];(${filters.join('')});out center tags 80;`;
  }

  async function queryOverpassRace(sec, box) {
    const q = buildIndexedOverpass(sec, box);
    const mirrors = [
      'https://overpass-api.de/api/interpreter',
      'https://overpass.kumi.systems/api/interpreter',
      'https://z.overpass-api.de/api/interpreter'
    ];
    return firstSuccess(mirrors.map(async ep => {
      try {
        const r = await fetchTimeout(ep, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
            'User-Agent': 'DemoCraftStudio/2.0'
          },
          body: 'data=' + encodeURIComponent(q)
        }, 5000);
        if (!r.ok) return { ok: false, data: [], error: `Overpass ${r.status}` };
        const json = await r.json();
        const items = (json.elements || []).map(el => {
          const t = el.tags || {};
          const addr = [t['addr:street'], t['addr:housenumber'] ? `No:${t['addr:housenumber']}` : '', t['addr:neighbourhood'] || t['addr:suburb'], t['addr:district'] || 'Samsun'].filter(Boolean).join(', ');
          return {
            name: (t.name || '').trim(),
            address: addr || location,
            phone: (t.phone || t['contact:phone'] || t.mobile || '').trim() || 'Belirtilmemiş',
            website: (t.website || t['contact:website'] || t.url || '').trim(),
            lat: el.lat || el.center?.lat || 0,
            lon: el.lon || el.center?.lon || 0,
            source: 'Overpass'
          };
        });
        return { ok: true, data: items };
      } catch (e) {
        return { ok: false, data: [], error: e.message };
      }
    }));
  }

  async function queryPhoton(sec, geo) {
    const kwMap = {
      'Berber': ['berber', 'kuaför'],
      'Evden Eve Nakliyat': ['nakliyat', 'nakliye'],
      'Kadın Kuaförü': ['kuaför', 'güzellik'],
      'Oto Detailing': ['oto yıkama', 'oto kuaför', 'oto bakım'],
      'Güzellik Merkezi': ['güzellik', 'estetik'],
      'Kafe & Kahveci': ['cafe', 'kafe', 'kahve'],
      'Diş Kliniği': ['diş', 'dent']
    };
    const skipKeys = new Set(['highway', 'boundary', 'place', 'waterway', 'landuse', 'natural', 'railway', 'aeroway', 'route']);
    const items = [];
    await Promise.all((kwMap[sec] || [sec]).map(async kw => {
      try {
        const r = await fetchTimeout(`https://photon.komoot.io/api/?q=${encodeURIComponent(kw)}&lat=${geo.lat}&lon=${geo.lon}&limit=25`, {
          headers: { 'User-Agent': 'DemoCraftStudio/2.0' }
        }, 4500);
        if (!r.ok) return;
        const data = await r.json();
        (data.features || []).forEach(f => {
          const p = f.properties || {}, c = f.geometry?.coordinates || [];
          if (!p.name || skipKeys.has(p.osm_key)) return;
          const dist = calcDistKm(geo.lat, geo.lon, c[1], c[0]);
          if (dist > 55) return;
          const addr = [p.street, p.housenumber ? `No:${p.housenumber}` : '', p.district || p.locality, p.city || 'Samsun'].filter(Boolean).join(', ');
          items.push({
            name: p.name.trim(),
            address: addr || location,
            phone: 'Belirtilmemiş',
            website: '',
            lat: c[1] || 0,
            lon: c[0] || 0,
            source: 'Photon'
          });
        });
      } catch { /* devam */ }
    }));
    return items;
  }

  function rankAndFilter(raw, sec, centerGeo) {
    const seen = new Set();
    const out = [];
    for (const item of raw) {
      if (!item.name || item.name.length < 2) continue;
      const lower = normTr(item.name);
      if (CHAIN_BLACKLIST.some(c => lower.includes(c))) continue;
      if (hasRealWebsite(item.website)) continue;
      if (sec === 'Berber' && /bayan|kadın|güzellik|gelin|tırnak|lazer|epilasyon|tesettür/.test(lower)) continue;
      if (sec === 'Kadın Kuaförü' && /berber|erkek kuaför|barber|damat/.test(lower)) continue;
      if (seen.has(lower)) continue;
      seen.add(lower);

      const distKm = calcDistKm(centerGeo.lat, centerGeo.lon, item.lat, item.lon);
      let score = 0;
      if (item.phone && item.phone !== 'Belirtilmemiş') score += 30;
      if (sec === 'Berber' && /berber|erkek|barber/.test(lower)) score += 18;
      if (sec === 'Kadın Kuaförü' && /bayan|kadın|saç|stüdyo|güzellik/.test(lower)) score += 18;
      score -= Math.min(distKm, 40);
      out.push({ ...item, distKm, score });
    }
    out.sort((a, b) => b.score - a.score);
    return out.slice(0, 10);
  }

  try {
    const geo = getCoords(location);
    // Tüm Samsun metropol + ilçe kapsamı (indeksli sorgu olduğu için 1 sn'de döner, sonra en yakından sıralarız)
    const box = forceWide
      ? { south: '41.05', north: '41.66', west: '35.40', east: '37.05' }
      : {
          south: Math.min(geo.lat - 0.12, 41.18).toFixed(4),
          north: Math.max(geo.lat + 0.12, 41.40).toFixed(4),
          west: Math.min(geo.lon - 0.16, 36.18).toFixed(4),
          east: Math.max(geo.lon + 0.16, 36.52).toFixed(4)
        };

    const [ovRes, phItems] = await Promise.all([
      queryOverpassRace(sector, box),
      queryPhoton(sector, geo)
    ]);

    const places = rankAndFilter([...(ovRes.data || []), ...phItems], sector, geo);
    if (places.length === 0) {
      return res.status(200).json({
        leads: [],
        needClientFallback: true,
        engine: 'Server OSM',
        errors: ovRes.errors || []
      });
    }

    const aiMap = await enrichWithGemini(sector, places);
    const fallbackTpl = defaultTemplateForSector(sector);
    const leads = places.map(p => {
      const ai = aiMap[normTr(p.name)] || {};
      return {
        name: p.name,
        address: p.address,
        phone: p.phone,
        rating: p.distKm < 60 ? `~${p.distKm.toFixed(1)} km` : 'Samsun',
        foundOn: `Açık Harita (${p.source})`,
        recommendedTemplate: ai.recommendedTemplate || fallbackTpl,
        reason: ai.reason || `${sector} sektörü için modern ve müşteri odaklı tasarım.`,
        whatsappMessage: ai.whatsappMessage || `Merhaba ${p.name} ekibi, Samsun'da işletmelere özel modern web siteleri hazırlıyorum. Sizin için hazırladığım ücretsiz örnek demoyu paylaşmak isterim, incelemek ister misiniz?`
      };
    });

    return res.status(200).json({
      leads,
      engine: 'Açık Harita (Sunucu)',
      needClientFallback: false
    });
  } catch (error) {
    return res.status(200).json({ leads: [], needClientFallback: true, errors: [error.message] });
  }
}
