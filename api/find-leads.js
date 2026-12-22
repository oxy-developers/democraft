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

  const NOISE_REGEX = /(sokak|sokağı|cadde|caddesi|bulvarı|mahallesi|durağı|durak|camii|cami|okulu|lisesi|parkı|apartmanı|sitesi|belediyesi|müdürlüğü|hastanesi)$/i;

  const SOCIAL_DOMAINS = [
    'instagram.com', 'facebook.com', 'fb.com', 'tiktok.com', 'youtube.com',
    'twitter.com', 'x.com', 'google.com', 'goo.gl', 'wa.me', 'linktr.ee', 'armut.com',
    'business.site', 'foursquare.com', 'yandex.com', 'firmasec.com', 'bulurum.com'
  ];

  function hasRealWebsite(urlStr) {
    const u = normTr(urlStr);
    if (!u || u === 'yok' || u === 'null') return false;
    if (SOCIAL_DOMAINS.some(d => u.includes(d))) return false;
    return u.includes('.');
  }

  function calcDistKm(lat1, lon1, lat2, lon2) {
    if (!lat2 || !lon2) return 99;
    return Math.sqrt(Math.pow((lat2 - lat1) * 111, 2) + Math.pow((lon2 - lon1) * 85, 2));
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
    return {
      'Berber': 'Prestige Dark',
      'Evden Eve Nakliyat': 'Hızlı Randevu',
      'Kadın Kuaförü': 'Sıcak Butik',
      'Oto Detailing': 'Prestige Dark',
      'Güzellik Merkezi': 'Klasik Lüks',
      'Kafe & Kahveci': 'Sıcak Butik',
      'Diş Kliniği': 'Modern Minimal'
    }[sec] || 'Modern Minimal';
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

  function firstValidResponse(promises) {
    return new Promise((resolve) => {
      let pending = promises.length;
      if (!pending) return resolve({ ok: false, data: [], status: 'empty' });
      const statuses = [];
      let done = false;
      promises.forEach(p => {
        Promise.resolve(p).then(res => {
          if (!done && res && res.ok) {
            done = true;
            resolve(res);
          } else {
            if (res?.status) statuses.push(res.status);
            pending--;
            if (!done && pending === 0) resolve({ ok: false, data: [], status: statuses.join(',') || 'fail' });
          }
        }).catch(err => {
          statuses.push(err?.name === 'AbortError' ? 'timeout' : 'err');
          pending--;
          if (!done && pending === 0) resolve({ ok: false, data: [], status: statuses.join(',') });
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
        5500
      );
      if (r.ok) {
        const gData = await r.json();
        const raw = gData.candidates?.[0]?.content?.parts?.[0]?.text || '[]';
        const parsed = JSON.parse(raw.replace(/```json/gi, '').replace(/```/g, '').trim());
        if (Array.isArray(parsed)) {
          parsed.forEach(item => {
            if (item && item.name) aiMap[normTr(item.name)] = item;
          });
        }
      }
    } catch { /* varsayılan mesajlar kullanılır */ }
    return aiMap;
  }

  if (action === 'analyze') {
    const list = Array.isArray(incomingPlaces) ? incomingPlaces.slice(0, 12) : [];
    const aiMap = await enrichWithGemini(sector || 'İşletme', list);
    return res.status(200).json({ aiMap });
  }

  if (!sector || !location) {
    return res.status(400).json({ error: 'Sektör ve konum bilgisi zorunludur.' });
  }

  // 1. SERPER_API_KEY VARSA -> CANLI GOOGLE HARİTALAR (SAYFA 1 + GEREKİRSE SAYFA 2)
  let serperStatus = SERPER_KEY ? 'denendi' : 'anahtar-yok';

  if (SERPER_KEY) {
    try {
      const qText = forceWide ? `${sector} Samsun` : `${sector} ${location}`;

      async function fetchSerperPage(pageNum) {
        const sr = await fetchTimeout('https://google.serper.dev/places', {
          method: 'POST',
          headers: { 'X-API-KEY': SERPER_KEY, 'Content-Type': 'application/json' },
          body: JSON.stringify({ q: qText, gl: 'tr', hl: 'tr', page: pageNum })
        }, 6000);

        if (!sr.ok) {
          const txt = await sr.text().catch(() => '');
          throw new Error(`HTTP ${sr.status} ${txt.slice(0, 60)}`);
        }
        const sData = await sr.json();
        return Array.isArray(sData.places) ? sData.places : [];
      }

      let rawPlaces = await fetchSerperPage(1);

      const seenSerper = new Set();
      let webFiltered = 0;

      function filterSerperList(list) {
        const out = [];
        for (const p of list) {
          if (!p.title) continue;
          const l = normTr(p.title);
          if (seenSerper.has(l)) continue;
          seenSerper.add(l);
          if (CHAIN_BLACKLIST.some(c => l.includes(c))) continue;
          if (hasRealWebsite(p.website)) { webFiltered++; continue; }
          out.push({
            name: p.title.trim(),
            address: (p.address || location).trim(),
            phone: (p.phoneNumber || 'Belirtilmemiş').trim(),
            rating: p.rating ? `★ ${p.rating} (${p.ratingCount || 0})` : 'Google Haritalar',
            foundOn: 'Google Haritalar (Canlı)'
          });
        }
        return out;
      }

      let filtered = filterSerperList(rawPlaces);

      // 1. sayfada web sitesi olmayan az kişi çıktıysa 2. sayfayı da tara (yerel küçük esnaflar genelde burada olur)
      if (filtered.length < 5 && rawPlaces.length >= 8) {
        try {
          const page2 = await fetchSerperPage(2);
          rawPlaces = [...rawPlaces, ...page2];
          filtered = [...filtered, ...filterSerperList(page2)];
        } catch { /* sayfa 2 opsiyonel */ }
      }

      filtered = filtered.slice(0, 12);
      serperStatus = `ok:${rawPlaces.length},web-elenen:${webFiltered},kalan:${filtered.length}`;

      if (filtered.length > 0) {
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

        return res.status(200).json({
          leads,
          engine: 'Google Haritalar (Canlı)',
          diagnostics: `Serper(${serperStatus})`
        });
      }
    } catch (e) {
      serperStatus = `hata:${e.message}`;
    }
  }

  // 2. ÜCRETSİZ 3 MOTORLU AÇIK HARİTA (YEDEK)
  function buildOverpassQuery(sec, box) {
    const b = `${box.south},${box.west},${box.north},${box.east}`;
    const map = {
      'Berber': [
        'node["shop"="hairdresser"];way["shop"="hairdresser"];',
        'node["shop"="barber"];way["shop"="barber"];',
        'node["name"~"berber|barber|erkek kuaför|erkek kuafor",i];'
      ],
      'Kadın Kuaförü': [
        'node["shop"="hairdresser"];way["shop"="hairdresser"];',
        'node["shop"="beauty"];way["shop"="beauty"];',
        'node["name"~"kuaför|kuafor|saç tasarım",i];'
      ],
      'Evden Eve Nakliyat': [
        'node["office"~"moving|logistics|transport",i];way["office"~"moving|logistics|transport",i];',
        'node["name"~"nakliyat|nakliye|taşımacılık|tasimacilik",i];',
        'way["name"~"nakliyat|nakliye|taşımacılık|tasimacilik",i];'
      ],
      'Oto Detailing': [
        'node["amenity"="car_wash"];way["amenity"="car_wash"];',
        'node["shop"="car_repair"];way["shop"="car_repair"];',
        'node["name"~"oto yıkama|oto yikama|oto kuaför|detailing|seramik|pasta cila",i];'
      ],
      'Güzellik Merkezi': [
        'node["shop"="beauty"];way["shop"="beauty"];',
        'node["name"~"güzellik|guzellik|estetik|lazer|cilt bakım",i];'
      ],
      'Kafe & Kahveci': [
        'node["amenity"="cafe"];way["amenity"="cafe"];',
        'node["shop"="coffee"];way["shop"="coffee"];'
      ],
      'Diş Kliniği': [
        'node["amenity"="dentist"];way["amenity"="dentist"];',
        'node["healthcare"="dentist"];way["healthcare"="dentist"];',
        'node["name"~"diş|dent",i];'
      ]
    };
    const filters = map[sec] || ['node["shop"];'];
    return `[out:json][timeout:10][bbox:${b}];(${filters.join('')});out center tags 80;`;
  }

  async function queryOverpass(sec, box) {
    const q = buildOverpassQuery(sec, box);
    const mirrors = [
      'https://overpass-api.de/api/interpreter',
      'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
      'https://overpass.private.coffee/api/interpreter'
    ];
    return firstValidResponse(mirrors.map(async ep => {
      try {
        const r = await fetchTimeout(ep, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
            'User-Agent': 'DemoCraftStudio/2.2'
          },
          body: 'data=' + encodeURIComponent(q)
        }, 5000);
        if (!r.ok) return { ok: false, data: [], status: String(r.status) };
        const json = await r.json();
        if (!Array.isArray(json.elements)) return { ok: false, data: [], status: 'badjson' };
        const items = json.elements.map(el => {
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
        return { ok: true, data: items, status: `ok:${items.length}` };
      } catch (e) {
        return { ok: false, data: [], status: e.name === 'AbortError' ? 'timeout' : 'err' };
      }
    }));
  }

  const KW_MAP = {
    'Berber': ['berber', 'kuaför'],
    'Evden Eve Nakliyat': ['nakliyat', 'nakliye'],
    'Kadın Kuaförü': ['kuaför', 'güzellik'],
    'Oto Detailing': ['oto yıkama', 'oto kuaför'],
    'Güzellik Merkezi': ['güzellik', 'estetik'],
    'Kafe & Kahveci': ['cafe', 'kafe'],
    'Diş Kliniği': ['diş', 'dent']
  };

  async function queryPhoton(sec, geo) {
    const skipKeys = new Set(['highway', 'boundary', 'place', 'waterway', 'landuse', 'natural', 'railway', 'aeroway', 'route']);
    const items = [];
    let status = 'ok';
    await Promise.all((KW_MAP[sec] || [sec]).map(async kw => {
      try {
        const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(kw)}&bbox=35.30,40.85,37.10,41.70&lat=${geo.lat}&lon=${geo.lon}&limit=25`;
        const r = await fetchTimeout(url, { headers: { 'User-Agent': 'DemoCraftStudio/2.2' } }, 4500);
        if (!r.ok) { status = String(r.status); return; }
        const data = await r.json();
        (data.features || []).forEach(f => {
          const p = f.properties || {}, c = f.geometry?.coordinates || [];
          if (!p.name || skipKeys.has(p.osm_key)) return;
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
      } catch { status = 'err'; }
    }));
    return { data: items, status: `${status}:${items.length}` };
  }

  async function queryNominatim(sec) {
    const skipClass = new Set(['highway', 'boundary', 'place', 'waterway', 'landuse', 'natural', 'railway']);
    const items = [];
    let status = 'ok';
    for (const kw of (KW_MAP[sec] || [sec]).slice(0, 2)) {
      try {
        const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&extratags=1&limit=15&countrycodes=tr&bounded=1&viewbox=35.30,41.70,37.10,40.85&q=${encodeURIComponent(kw)}`;
        const r = await fetchTimeout(url, { headers: { 'User-Agent': 'DemoCraftStudio/2.2 (samsun-local-search)' } }, 4500);
        if (!r.ok) { status = String(r.status); continue; }
        const arr = await r.json();
        (Array.isArray(arr) ? arr : []).forEach(it => {
          if (!it.name || skipClass.has(it.class)) return;
          const a = it.address || {};
          const addr = [a.road, a.suburb || a.neighbourhood, a.town || a.county || 'Samsun'].filter(Boolean).join(', ');
          items.push({
            name: it.name.trim(),
            address: addr || location,
            phone: (it.extratags?.phone || it.extratags?.['contact:phone'] || '').trim() || 'Belirtilmemiş',
            website: (it.extratags?.website || it.extratags?.['contact:website'] || '').trim(),
            lat: parseFloat(it.lat) || 0,
            lon: parseFloat(it.lon) || 0,
            source: 'Nominatim'
          });
        });
      } catch { status = 'err'; }
    }
    return { data: items, status: `${status}:${items.length}` };
  }

  function rankAndFilter(raw, sec, centerGeo) {
    const seen = new Set();
    const out = [];
    let webFiltered = 0;

    for (const item of raw) {
      if (!item.name || item.name.length < 2) continue;
      const lower = normTr(item.name);
      if (NOISE_REGEX.test(lower)) continue;
      if (CHAIN_BLACKLIST.some(c => lower.includes(c))) continue;
      if (hasRealWebsite(item.website)) { webFiltered++; continue; }
      if (sec === 'Berber' && /bayan|kadın|güzellik|gelin|tırnak|lazer|epilasyon|tesettür/.test(lower)) continue;
      if (sec === 'Kadın Kuaförü' && /berber|erkek kuaför|barber|damat/.test(lower)) continue;
      if (seen.has(lower)) continue;
      seen.add(lower);

      const distKm = calcDistKm(centerGeo.lat, centerGeo.lon, item.lat, item.lon);
      let score = (item.phone && item.phone !== 'Belirtilmemiş' ? 30 : 0) - Math.min(distKm, 50);
      if (sec === 'Berber' && /berber|erkek|barber/.test(lower)) score += 15;
      if (sec === 'Evden Eve Nakliyat' && /nakliyat|nakliye|taşıma/.test(lower)) score += 15;
      out.push({ ...item, distKm, score });
    }
    out.sort((a, b) => b.score - a.score);
    return { items: out.slice(0, 12), webFiltered };
  }

  try {
    const geo = getCoords(location);
    const box = forceWide
      ? { south: '40.90', north: '41.68', west: '35.35', east: '37.05' }
      : {
          south: Math.min(geo.lat - 0.14, 41.15).toFixed(4),
          north: Math.max(geo.lat + 0.14, 41.42).toFixed(4),
          west: Math.min(geo.lon - 0.18, 36.15).toFixed(4),
          east: Math.max(geo.lon + 0.18, 36.55).toFixed(4)
        };

    const [ovRes, phRes, nomRes] = await Promise.all([
      queryOverpass(sector, box),
      queryPhoton(sector, geo),
      queryNominatim(sector)
    ]);

    const combined = [...(ovRes.data || []), ...(phRes.data || []), ...(nomRes.data || [])];
    const { items: places, webFiltered } = rankAndFilter(combined, sector, geo);
    const diag = `Serper(${serperStatus}) • Overpass(${ovRes.status}) • Photon(${phRes.status}) • Nominatim(${nomRes.status}) • Web siteli elenen:${webFiltered}`;

    if (places.length === 0) {
      return res.status(200).json({
        leads: [],
        needClientFallback: true,
        engine: 'Açık Harita',
        diagnostics: diag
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
        rating: p.distKm < 70 ? `~${p.distKm.toFixed(1)} km` : 'Samsun',
        foundOn: `Açık Harita (${p.source})`,
        recommendedTemplate: ai.recommendedTemplate || fallbackTpl,
        reason: ai.reason || `${sector} sektörü için modern ve müşteri odaklı tasarım.`,
        whatsappMessage: ai.whatsappMessage || `Merhaba ${p.name} ekibi, Samsun'da işletmelere özel modern web siteleri hazırlıyorum. Sizin için hazırladığım ücretsiz örnek demoyu paylaşmak isterim, incelemek ister misiniz?`
      };
    });

    return res.status(200).json({
      leads,
      engine: 'Açık Harita (Sunucu)',
      needClientFallback: false,
      diagnostics: diag
    });
  } catch (error) {
    return res.status(200).json({ leads: [], needClientFallback: true, diagnostics: `Serper(${serperStatus}) | Sunucu hatası: ${error.message}` });
  }
}
