/* ============================================================================
   DEMOCRAFT STUDIO — PRO BESPOKE DEMO ENGINE v3.0
   7 Sektör × 8 Özgün Estetik = 56 Özel Tasarım (Sade, Renkli, Lüks, VIP, Cam, Kurumsal, Butik, Uygulama)
   ============================================================================ */
(function () {
  // 1. PREMIUM GOOGLE FONTS YÜKLE
  if (!document.getElementById('dc-pro-fonts')) {
    const lnk = document.createElement('link');
    lnk.id = 'dc-pro-fonts';
    lnk.rel = 'stylesheet';
    lnk.href = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600&family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&family=Syne:wght@700;800&display=swap';
    document.head.appendChild(lnk);
  }

  // 2. 8 FARKLI ESTETİK TEMA TANIMI
  const NEW_TPLS = [
    { key: 'Apple Sade',       short: '1. Sade',     sub: 'Apple Bento & Ferah',     dot: '#1d1d1f' },
    { key: 'Canlı Renkli',     short: '2. Renkli',   sub: 'Enerjik Renk Blokları',   dot: '#f97316' },
    { key: 'Lüks Editoryal',   short: '3. Lüks',     sub: 'Dergi & Serif Şıklık',    dot: '#9c7640' },
    { key: 'Obsidian VIP',     short: '4. Dark VIP', sub: 'Koyu Sinematik Prestij',  dot: '#eab308' },
    { key: 'VisionOS Cam',     short: '5. Cam UI',   sub: 'Buzlu Cam & Atmosfer',    dot: '#38bdf8' },
    { key: 'İsviçre Kurumsal', short: '6. Kurumsal', sub: 'Mimari Grid & Güven',     dot: '#0f172a' },
    { key: 'Sıcak Butik',      short: '7. Butik',    sub: 'Kemerli & Organik',       dot: '#c86446' },
    { key: 'Hızlı Uygulama',   short: '8. Uygulama', sub: 'Mobil Profil & Randevu',  dot: '#16a34a' }
  ];

  const LEGACY_MAP = {
    'Modern Minimal': 'Apple Sade',
    'Klasik Lüks': 'Lüks Editoryal',
    'Prestige Dark': 'Obsidian VIP',
    'Hızlı Randevu': 'Hızlı Uygulama',
    'Sıcak Butik': 'Sıcak Butik'
  };

  // Mevcut global dizileri yerinde güncelle (CRM, QR ve Arama kartları otomatik 8 temayı görür)
  if (Array.isArray(TPL_KEYS)) {
    TPL_KEYS.splice(0, TPL_KEYS.length, ...NEW_TPLS.map(x => x.key));
  }
  if (typeof TPL_SHORT === 'object') {
    Object.keys(TPL_SHORT).forEach(k => delete TPL_SHORT[k]);
    NEW_TPLS.forEach(x => { TPL_SHORT[x.key] = x.short; });
  }

  // 3. 7 SEKTÖRE ÖZEL ZENGİN MODÜLLER, RENK PALETLERİ, EKİP/MARKA/GARANTİ/SSS VERİLERİ
  const SECTOR_EXTRA = {
    'Berber': {
      defaultTpl: 'Obsidian VIP',
      vibrant: { bg: '#fefce8', hero: '#064e3b', heroInk: '#fefce8', accent: '#d97706', card: '#ffffff', soft: '#ecfdf5', ink: '#064e3b' },
      prices: ['350 ₺', '250 ₺', '400 ₺', '2.500 ₺'],
      brands: ['Morgans Pomade', 'Reuzel', 'Wahl Pro', 'Andis', 'NishMan'],
      teamTitle: 'Usta Kadromuz',
      team: [
        { name: 'Baş Berber & Kurucu', role: 'Modern Kesim & Fade Uzmanı', exp: '14 Yıl Deneyim' },
        { name: 'Stil & Bakım Uzmanı', role: 'Sakal Tasarımı & Cilt Bakımı', exp: '8 Yıl Deneyim' }
      ],
      faqs: [
        ['Randevusuz gelebilir miyim?', 'Müsaitlik durumuna göre yardımcı oluyoruz ancak sıra beklememeniz için WhatsApp üzerinden 15 saniyede randevu almanızı öneririz.'],
        ['Ekipman hijyeni nasıl sağlanıyor?', 'Her müşteri sonrası tarak, makas ve başlıklar UV sterilizatör cihazında dezenfekte edilir; tek kullanımlık jilet ve havlu kullanılır.'],
        ['Damat tıraşı için ne kadar önce rezervasyon yapılmalı?', 'Özel gününüzde salonu size ayırabilmemiz için en az 1 hafta öncesinden WhatsApp\'tan tarih ayırtmanız yeterlidir.']
      ]
    },
    'Evden Eve Nakliyat': {
      defaultTpl: 'İsviçre Kurumsal',
      vibrant: { bg: '#f8fafc', hero: '#1e3a8a', heroInk: '#ffffff', accent: '#f97316', card: '#ffffff', soft: '#eff6ff', ink: '#0f172a' },
      prices: ['Teklif Al', 'Sabit Fiyat', 'Sigortalı', 'Dahil'],
      brands: ['K3 Yetki Belgesi', 'Emtia Sigortası', '18. Kat Asansör', 'Çelik Kasa Filo', 'Marangoz Ekip'],
      guaranteesTitle: 'Neden Bizi Tercih Etmelisiniz?',
      guarantees: [
        { title: 'Yazılı Sabit Fiyat', desc: 'Taşınma günü sürpriz ek ücret çıkmaz, telefonda anlaşılan tutar geçerlidir.' },
        { title: 'Tam Kapsamlı Sigorta', desc: 'Beyaz eşya ve mobilyalarınız yüklemeden kuruluma kadar poliçe güvencesindedir.' },
        { title: 'Çift Kat Ambalaj', desc: 'Her mobilya köşe koruyucu, kalın patpat ve streç film ile sıfır çizik sarılarak taşınır.' },
        { title: 'Söküm & Kurulum', desc: 'Gardırop, yatak odası ve beyaz eşyalarınız marangoz ekibimizce sökülüp yeni evde kurulur.' }
      ],
      faqs: [
        ['Fiyat teklifi almak ücretli mi?', 'Hayır. WhatsApp üzerinden evinizin oda sayısı, kat bilgisi ve birkaç fotoğrafıyla 2 dakikada ücretsiz net fiyat veriyoruz.'],
        ['Eşyaları bizim mi paketlememiz gerekiyor?', 'Kişisel eşyalarınız dışındaki tüm mobilya, beyaz eşya ve kırılacaklar profesyonel ekibimiz tarafından özel ambalaj malzemeleriyle paketlenir.'],
        ['Dış cephe asansörü her binaya kuruluyor mu?', 'Bina önünde aracın yanaşabileceği uygun bir cephe veya balkon varsa 18. kata kadar mobil asansörümüzü güvenle kuruyoruz.']
      ]
    },
    'Kadın Kuaförü': {
      defaultTpl: 'Sıcak Butik',
      vibrant: { bg: '#fdf2f8', hero: '#701a75', heroInk: '#fdf2f8', accent: '#f43f5e', card: '#ffffff', soft: '#fce7f3', ink: '#4a044e' },
      prices: ['2.800 ₺+', '650 ₺', '1.900 ₺', 'Özel Paket'],
      brands: ['Olaplex', 'Kérastase', 'L\'Oréal Pro', 'Wella Koleston', 'Dyson Airwrap'],
      teamTitle: 'Stil & Renk Ekibimiz',
      team: [
        { name: 'Renk Direktörü', role: 'Ombre, Sombre & Doğal Geçiş', exp: '11 Yıl Deneyim' },
        { name: 'Gelin & Tasarım Uzmanı', role: 'Gelin Başı, Topuz & Makyaj', exp: '9 Yıl Deneyim' }
      ],
      faqs: [
        ['Renklendirme işleminde saçım yıpranır mı?', 'Açma işlemlerinde saç bağlarını koruyan Olaplex ve orijinal bakım serumları kullanarak saç elastikiyetini koruyoruz.'],
        ['Gelin başı öncesi prova yapılıyor mu?', 'Evet, düğün tarihinizden 1-2 hafta önce gelinlik yakanıza ve yüz şeklinize uygun tasarım provasını birlikte planlıyoruz.'],
        ['İşlem fiyatını önceden öğrenebilir miyim?', 'Mevcut saçınızın fotoğrafını ve istediğiniz modeli WhatsApp\'tan iletirseniz aynı gün net fiyat aralığı paylaşıyoruz.']
      ]
    },
    'Oto Detailing': {
      defaultTpl: 'Obsidian VIP',
      vibrant: { bg: '#f1f5f9', hero: '#0f172a', heroInk: '#ffffff', accent: '#ff4d00', card: '#ffffff', soft: '#fff7ed', ink: '#0f172a' },
      prices: ['12.500 ₺', '5.500 ₺', '3.500 ₺', 'Teklif Al'],
      brands: ['Koch-Chemie', 'Gyeon Quartz', 'Rupes BigFoot', 'STEK PPF', '3M Pro'],
      guaranteesTitle: 'Uygulama Standartlarımız',
      guarantees: [
        { title: 'Mikron Boya Ölçümü', desc: 'Polisaj öncesi her panel dijital mikron cihazıyla ölçülür, vernik güvenle korunur.' },
        { title: 'Sertifikalı Seramik', desc: 'Yüksek su iticilik ve derin parlaklık sunan 3 yıl garantili gerçek 9H seramik.' },
        { title: 'Tozsuz Kapalı Alan', desc: 'Tüm kaplama ve kürleşme işlemleri ısı kontrollü kapalı stüdyomuzda yapılır.' },
        { title: 'Detaylı Ozon Hijyen', desc: 'Koltuk, tavan ve klima kanalları buhar ve ozonla antibakteriyel temizlenir.' }
      ],
      faqs: [
        ['Seramik kaplama ve pasta cila kaç gün sürer?', 'Aracın boya kondisyonuna göre çok aşamalı polisaj + 9H seramik kaplama ve kürleşme süreci ortalama 1.5 - 2 iş günü sürer.'],
        ['Detaylı iç temizlik sonrası koltuklar ıslak kalır mı?', 'Hayır, yüksek vakumlu ekstraksiyon ve sıcak hava kurutma sistemimiz sayesinde aracınızı tamamen kuru teslim alırsınız.'],
        ['Araç tesliminde bakım önerisi veriyor musunuz?', 'Evet, kaplamanın ömrünü uzatmak için doğru yıkama şampuanı ve ücretsiz ilk kontrol yıkaması hakkında bilgi veriyoruz.']
      ]
    },
    'Güzellik Merkezi': {
      defaultTpl: 'Lüks Editoryal',
      vibrant: { bg: '#fff7ed', hero: '#115e59', heroInk: '#f0fdfa', accent: '#e11d48', card: '#ffffff', soft: '#f0fdfa', ink: '#134e4a' },
      prices: ['1.200 ₺', 'Paket Avantaj', '750 ₺', '650 ₺'],
      brands: ['Hydrafacial MD', 'Buz Başlık Diode', 'Medikal Serumlar', 'CE Onaylı Cihaz', 'Steril Klinik'],
      guaranteesTitle: 'Cihaz & Güvenlik Standartlarımız',
      guarantees: [
        { title: 'Ücretsiz Cilt Analizi', desc: 'İşlem öncesi cilt tipiniz analiz edilir, cildinize gerçekten gereken bakım seçilir.' },
        { title: 'Ağrısız Buz Lazer', desc: '-10°C soğutmalı başlık teknolojisi ile 4 mevsim konforlu ve etkili seanslar.' },
        { title: 'Kişiye Özel Hijyen', desc: 'Her misafir için tek kullanımlık başlık, örtü ve sterilize edilmiş ekipman.' },
        { title: 'Uzman Estetisyenler', desc: 'Sertifikalı ve deneyimli ekip ile düzenli seans takibi ve danışmanlık.' }
      ],
      faqs: [
        ['Hydrafacial cilt bakımından sonra kızarıklık olur mu?', 'Hayır, tamamen acısız ve nazik bir uygulamadır. İşlemden hemen sonra günlük hayatınıza ışıldayan bir ciltle devam edebilirsiniz.'],
        ['Buz lazer yaz aylarında uygulanabilir mi?', 'Yeni nesil soğutmalı sistemimizle güneş koruyucu kullanımına dikkat ederek dört mevsim güvenle uygulanabilir.'],
        ['Paket seanslarda ödeme kolaylığı var mı?', 'Evet, seans paketlerimizde esnek ödeme seçenekleri sunuyoruz. Detaylı bilgi için WhatsApp\'tan yazabilirsiniz.']
      ]
    },
    'Kafe & Kahveci': {
      defaultTpl: 'Sıcak Butik',
      vibrant: { bg: '#fffbeb', hero: '#9a3412', heroInk: '#fffbeb', accent: '#15803d', card: '#ffffff', soft: '#fef3c7', ink: '#431407' },
      prices: ['135 ₺+', '210 ₺+', '155 ₺+', '340 ₺+'],
      brands: ['Haftalık Taze Kavrum', 'Yüksek Hızlı Wi-Fi', 'Prizli Masalar', 'Açık Bahçe', 'Evcil Hayvan Dostu'],
      cafeMenuRich: {
        'Sıcak Kahveler': [
          ['Flat White', 'Çift shot nitelikli espresso, kadifemsi mikro süt köpüğü', '145 ₺', 'Favori'],
          ['V60 Filtre Demleme', 'Etiyopya / Kolombiya tek kökenli el demleme', '165 ₺', '3. Nesil'],
          ['Spanish Latte', 'Yoğunlaştırılmış süt ve taze kavrum espresso uyumu', '160 ₺', 'İmza'],
          ['Cortado', 'Dengeli espresso ve ipeksi sıcak süt', '135 ₺', 'Klasik']
        ],
        'Soğuk İçecekler': [
          ['Iced Caramel Macchiato', 'Ev yapımı tuzlu karamel sos ve soğuk espresso', '170 ₺', 'Çok Satan'],
          ['Cold Brew (18 Saat)', 'Düşük asiditeli, yumuşak içimli soğuk demleme', '165 ₺', 'Özel'],
          ['Berry Hibiscus', 'Orman meyveli ferahlatıcı ev yapımı soğuk çay', '145 ₺', 'Ferah'],
          ['Iced Matcha Latte', 'Japon seremoni sınıfı matcha ve soğuk süt', '185 ₺', 'Yeni']
        ],
        'El Yapımı Tatlılar': [
          ['San Sebastian Cheesecake', 'Akışkan Belçika sütlü/bitter çikolata sos eşliğinde', '240 ₺', 'İmza'],
          ['Sıcak Belçika Brownie', 'İsteğe bağlı vanilyalı dondurma ile sıcak servis', '215 ₺', 'Günlük'],
          ['Tereyağlı Kruvasan', 'Her sabah fırından çıtır taze çıkar', '155 ₺', 'Fırından'],
          ['Lotus Magnolia', 'Karamelize bisküvili özel pastacı kreması', '195 ₺', 'Favori']
        ],
        'Kahvaltı & Atıştırmalık': [
          ['Avokadolu Ekşi Maya Tost', 'Poşe yumurta, çeri domates ve taze yeşillik ile', '275 ₺', 'Hafif'],
          ['Sıcak Kahvaltı Tabağı', 'Organik peynirler, ev reçeli, sıcak kruvasan ve çay', '360 ₺', 'Doyurucu'],
          ['Füme Hindi Sandviç', 'Pesto soslu taze ciabatta ekmeğinde', '230 ₺', 'Taze'],
          ['Granola Bowl', 'Süzme yoğurt, mevsim meyveleri ve ham bal', '210 ₺', 'Fit']
        ]
      },
      faqs: [
        ['Bilgisayarla çalışmak için uygun mu?', 'Evet! Yüksek hızlı fiber Wi-Fi ve neredeyse tüm masalarımızın yanında priz bulunuyor.'],
        ['Kalabalık gruplar için masa ayırtabilir miyiz?', 'Doğum günü, toplantı veya arkadaş buluşmalarınız için yukarıdaki formdan 10 saniyede masa rezervasyonu yapabilirsiniz.'],
        ['Bitkisel süt seçenekleriniz var mı?', 'Yulaf sütü, badem sütü ve laktozsuz süt seçeneklerimiz tüm sıcak/soğuk kahvelerde mevcuttur.']
      ]
    },
    'Diş Kliniği': {
      defaultTpl: 'İsviçre Kurumsal',
      vibrant: { bg: '#ecfeff', hero: '#0c4a6e', heroInk: '#f0f9ff', accent: '#0284c7', card: '#ffffff', soft: '#e0f2fe', ink: '#0c4a6e' },
      prices: ['Sertifikalı', '3D Dijital', 'Tek Seans', 'Ağrısız'],
      brands: ['3D Ağız Tarayıcı', 'Panoramik Röntgen', 'Dijital Anestezi', 'Otoklav Sterilizasyon', 'İsviçre İmplant'],
      teamTitle: 'Uzman Hekim Kadromuz',
      team: [
        { name: 'Dt. Başhekim', role: 'İmplantoloji & Estetik Gülüş Tasarımı', exp: '15 Yıl Deneyim' },
        { name: 'Uzm. Dt. Ortodonti', role: 'Şeffaf Plak, Zirkonyum & Kanal Tedavisi', exp: '10 Yıl Deneyim' }
      ],
      faqs: [
        ['İlk muayenede tedavi planı ve fiyat netleşiyor mu?', 'Evet, panoramik röntgen ve detaylı ağız içi muayene sonrası tüm aşamalar, tedavi süresi ve net maliyet şeffaf biçimde paylaşılır.'],
        ['İmplant veya kanal tedavisinde ağrı hissedilir mi?', 'Modern dijital anestezi teknikleriyle bölge tamamen uyuşturulur; hastalarımızın büyük çoğunluğu işlem sırasında hiçbir ağrı hissetmez.'],
        ['Acil diş ağrısı için aynı gün randevu alabilir miyim?', 'Acil ağrı ve kırık durumları için gün içinde özel kontenjan ayırıyoruz. WhatsApp\'tan yazmanız yeterli.']
      ]
    }
  };

  // SECTOR_PRESETS içine ekstra verileri işle
  Object.entries(SECTOR_EXTRA).forEach(([k, extra]) => {
    if (SECTOR_PRESETS[k]) {
      Object.assign(SECTOR_PRESETS[k], extra);
      if (extra.cafeMenuRich) SECTOR_PRESETS[k].cafeMenu = extra.cafeMenuRich;
    }
  });

  // 4. PRO CSS ENJEKSİYONU (8 TAMAMEN FARKLI TASARIM DİLİ + MİKRO ANİMASYONLAR)
  const PRO_CSS = `
    .template-pills { grid-template-columns: 1fr 1fr !important; gap: 7px !important; }
    .tpl-btn { position: relative; padding: 9px 10px 9px 12px !important; display: flex; flex-direction: column; gap: 2px; }
    .tpl-head-row { display: flex; align-items: center; gap: 6px; font-weight: 700; font-size: 0.79rem; }
    .tpl-dot { width: 9px; height: 9px; border-radius: 50%; flex-shrink: 0; border: 1px solid rgba(255,255,255,0.4); }
    .tpl-btn.active .tpl-dot { border-color: rgba(0,0,0,0.25); }

    /* ORTAK PRO BİLEŞENLER */
    .dp-root { min-height: 100%; position: relative; padding-bottom: 102px; overflow-x: hidden; -webkit-font-smoothing: antialiased; }
    .dp-wrap { max-width: 960px; margin: 0 auto; padding: 0 18px; display: flex; flex-direction: column; gap: 26px; }
    .dp-sec-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 10px; margin-bottom: 12px; flex-wrap: wrap; }
    .dp-sec-title { font-size: clamp(1.18rem, 3cqi, 1.5rem); font-weight: 800; letter-spacing: -0.025em; line-height: 1.15; }
    .dp-sec-kicker { font-size: 0.69rem; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; opacity: 0.68; display: block; margin-bottom: 4px; }

    /* MARKA / ROZET ŞERİDİ */
    .dp-marquee { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
    .dp-brand-pill { font-size: 0.73rem; font-weight: 700; padding: 6px 12px; border-radius: 999px; letter-spacing: 0.02em; }

    /* EKİP / GÜVENCE KARTLARI */
    .dp-grid2 { display: grid; grid-template-columns: 1fr; gap: 11px; }
    @container (min-width: 560px) { .dp-grid2 { grid-template-columns: 1fr 1fr; } }
    .dp-grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
    .dp-grid4 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    @container (min-width: 640px) { .dp-grid4 { grid-template-columns: repeat(4, 1fr); } }

    .dp-team-card { display: flex; align-items: center; gap: 12px; padding: 15px; }
    .dp-team-av { width: 46px; height: 46px; border-radius: 14px; display: grid; place-items: center; font-weight: 800; font-size: 1.1rem; flex-shrink: 0; }

    /* SSS AKORDEON */
    .dp-faq-list { display: flex; flex-direction: column; gap: 8px; }
    .dp-faq-item { overflow: hidden; transition: 0.2s; }
    .dp-faq-q { width: 100%; border: none; background: transparent; color: inherit; font-family: inherit; font-size: 0.86rem; font-weight: 700; padding: 14px 16px; text-align: left; cursor: pointer; display: flex; justify-content: space-between; align-items: center; gap: 10px; }
    .dp-faq-ic { font-size: 1.1rem; font-weight: 600; transition: transform 0.22s; opacity: 0.7; flex-shrink: 0; }
    .dp-faq-item.open .dp-faq-ic { transform: rotate(45deg); }
    .dp-faq-a { max-height: 0; overflow: hidden; padding: 0 16px; font-size: 0.81rem; line-height: 1.55; opacity: 0.78; transition: max-height 0.28s ease, padding 0.25s ease; }
    .dp-faq-item.open .dp-faq-a { max-height: 240px; padding: 0 16px 14px; }

    /* HİZMET KARTLARI VE GALERİ */
    .dp-svc-card { text-decoration: none; color: inherit; padding: 16px; display: flex; flex-direction: column; justify-content: space-between; gap: 10px; transition: transform 0.18s ease, box-shadow 0.18s ease; }
    .dp-svc-card:hover { transform: translateY(-2px); }
    .dp-svc-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }
    .dp-svc-price { font-size: 0.74rem; font-weight: 800; padding: 3px 9px; border-radius: 999px; white-space: nowrap; }
    .dp-svc-foot { display: flex; justify-content: space-between; align-items: center; padding-top: 9px; font-size: 0.75rem; font-weight: 700; border-top: 1px dashed rgba(128,128,128,0.22); }

    .dp-gal-bento { display: grid; grid-template-columns: 1.38fr 1fr; gap: 10px; }
    .dp-gal-bento img { width: 100%; object-fit: cover; display: block; }
    .dp-gal-main { height: 230px; }
    .dp-gal-sub { height: 110px; }
    @container (min-width: 660px) { .dp-gal-main { height: 300px; } .dp-gal-sub { height: 145px; } }
    .dp-gal-strip { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
    .dp-gal-strip img { width: 100%; aspect-ratio: 4/5; object-fit: cover; display: block; }

    /* ============ TEMA 1: APPLE SADE ============ */
    .th-apple { font-family: 'Plus Jakarta Sans', -apple-system, sans-serif; background: #fbfbfd; color: #1d1d1f; }
    .th-apple .dp-card { background: #ffffff; border: 1px solid rgba(0,0,0,0.065); border-radius: 22px; box-shadow: 0 6px 24px rgba(0,0,0,0.035); }
    .th-apple .dp-brand-pill { background: #f2f2f7; color: #1d1d1f; }
    .th-apple .dp-svc-price { background: #f2f2f7; color: var(--sec-accent); }
    .th-apple .dp-nav { margin: 12px 16px 0; padding: 10px 16px; border-radius: 999px; background: rgba(255,255,255,0.85); backdrop-filter: blur(20px); border: 1px solid rgba(0,0,0,0.07); display: flex; justify-content: space-between; align-items: center; gap: 10px; }
    .th-apple .dp-hero { max-width: 920px; margin: 0 auto; padding: 30px 18px 20px; text-align: center; }
    .th-apple .dp-h1 { font-size: clamp(2rem, 5.2cqi, 3.25rem); font-weight: 800; letter-spacing: -0.042em; line-height: 1.05; margin: 14px 0 12px; }
    .th-apple .dp-hero-img { width: 100%; height: 280px; object-fit: cover; border-radius: 28px; margin-top: 24px; box-shadow: 0 24px 54px rgba(0,0,0,0.11); display: block; }

    /* ============ TEMA 2: CANLI RENKLİ (VIBRANT POP) ============ */
    .th-vibrant { font-family: 'DM Sans', 'Plus Jakarta Sans', sans-serif; background: var(--vb-bg); color: var(--vb-ink); }
    .th-vibrant .dp-sec-title, .th-vibrant .dp-h1 { font-family: 'Syne', 'Plus Jakarta Sans', sans-serif; }
    .th-vibrant .dp-card { background: var(--vb-card); border: 2px solid color-mix(in srgb, var(--vb-hero) 15%, transparent); border-radius: 22px; box-shadow: 0 8px 0 color-mix(in srgb, var(--vb-hero) 10%, transparent); }
    .th-vibrant .dp-brand-pill { background: var(--vb-soft); color: var(--vb-hero); border: 1.5px solid color-mix(in srgb, var(--vb-hero) 22%, transparent); }
    .th-vibrant .dp-svc-price { background: var(--vb-accent); color: #ffffff; }
    .th-vibrant .dp-hero-block { margin: 14px 14px 4px; border-radius: 28px; background: var(--vb-hero); color: var(--vb-hero-ink); padding: 26px 20px 22px; position: relative; overflow: hidden; }
    .th-vibrant .dp-hero-block::after { content: ''; position: absolute; width: 260px; height: 260px; border-radius: 50%; background: var(--vb-accent); opacity: 0.24; top: -80px; right: -70px; filter: blur(40px); pointer-events: none; }
    .th-vibrant .dp-h1 { font-size: clamp(1.9rem, 5cqi, 3rem); font-weight: 800; letter-spacing: -0.03em; line-height: 1.06; margin: 12px 0 10px; position: relative; z-index: 2; }
    .th-vibrant .dp-hero-grid { display: grid; grid-template-columns: 1fr; gap: 18px; align-items: center; position: relative; z-index: 2; }
    @container (min-width: 680px) { .th-vibrant .dp-hero-grid { grid-template-columns: 1.15fr 0.85fr; } }
    .th-vibrant .dp-hero-photo { width: 100%; height: 245px; object-fit: cover; border-radius: 20px; border: 4px solid rgba(255,255,255,0.22); display: block; }
    .th-vibrant .dp-stat-tile { border-radius: 18px; padding: 14px 10px; text-align: center; background: var(--vb-hero); color: var(--vb-hero-ink); }
    .th-vibrant .dm-chip.active { background: var(--vb-hero); border-color: var(--vb-hero); color: #fff; }

    /* ============ TEMA 3: LÜKS EDİTORYAL (VOGUE SERİF) ============ */
    .th-luxury { font-family: 'DM Sans', 'Inter', sans-serif; background: #f7f2e9; color: #1b1713; }
    .th-luxury .dp-h1, .th-luxury .dp-sec-title, .th-luxury .dp-serif { font-family: 'Cormorant Garamond', Georgia, serif; }
    .th-luxury .dp-card { background: #fffdf9; border: 1px solid #dfd2be; border-radius: 4px; }
    .th-luxury .dp-brand-pill { background: transparent; border: 1px solid #cbb99e; color: #5b4c3c; border-radius: 2px; text-transform: uppercase; font-size: 0.67rem; letter-spacing: 0.14em; }
    .th-luxury .dp-svc-price { background: #f3eadc; color: #8c6533; border-radius: 2px; font-family: 'Cormorant Garamond', serif; font-size: 0.92rem; }
    .th-luxury .dp-lux-top { text-align: center; padding: 20px 18px 16px; border-bottom: 1px solid #dfd2be; }
    .th-luxury .dp-h1 { font-size: clamp(2.15rem, 5.4cqi, 3.5rem); font-weight: 700; line-height: 1.04; letter-spacing: -0.01em; margin: 8px 0 12px; }
    .th-luxury .dp-lux-frame { padding: 8px; background: #fffdf9; border: 1px solid #d4c3a9; margin: 18px auto 0; max-width: 820px; }
    .th-luxury .dp-lux-frame img { width: 100%; height: 280px; object-fit: cover; display: block; }
    .th-luxury .dp-sec-title { font-size: 1.7rem; font-weight: 700; }

    /* ============ TEMA 4: OBSIDIAN VIP (KOYU SİNEMATİK) ============ */
    .th-obsidian { font-family: 'Outfit', 'Inter', sans-serif; background: #07080b; color: #f4f4f6; }
    .th-obsidian .dp-card { background: linear-gradient(180deg, #131620, #0e1018); border: 1px solid rgba(255,255,255,0.09); border-radius: 18px; box-shadow: 0 14px 34px rgba(0,0,0,0.4); }
    .th-obsidian .dp-brand-pill { background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12); color: #e2e8f0; }
    .th-obsidian .dp-svc-price { background: rgba(255,255,255,0.08); color: var(--sec-accent); border: 1px solid rgba(255,255,255,0.1); }
    .th-obsidian .dp-obs-hero { position: relative; min-height: 430px; background-size: cover; background-position: center; display: flex; flex-direction: column; justify-content: flex-end; padding: 34px 20px 54px; }
    .th-obsidian .dp-obs-hero::before { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(7,8,11,0.22) 0%, rgba(7,8,11,0.68) 54%, #07080b 100%); }
    .th-obsidian .dp-obs-hero-in { position: relative; z-index: 2; max-width: 920px; margin: 0 auto; width: 100%; }
    .th-obsidian .dp-h1 { font-size: clamp(2.1rem, 5.4cqi, 3.35rem); font-weight: 800; line-height: 1.03; letter-spacing: -0.03em; margin: 10px 0 12px; }
    .th-obsidian .dp-obs-bar { position: relative; z-index: 3; max-width: 880px; margin: -28px auto 22px; padding: 16px 12px; border-radius: 20px; background: rgba(18,21,31,0.88); backdrop-filter: blur(20px); border: 1px solid rgba(255,255,255,0.13); display: grid; grid-template-columns: repeat(3,1fr); gap: 8px; text-align: center; }

    /* ============ TEMA 5: VISIONOS CAM (FROSTED GLASS) ============ */
    .th-glass { font-family: 'Plus Jakarta Sans', -apple-system, sans-serif; background: #0c1018; color: #f8fafc; position: relative; }
    .th-glass-bg { position: absolute; inset: 0; background-size: cover; background-position: center; filter: blur(44px) saturate(150%) brightness(0.45); transform: scale(1.18); pointer-events: none; z-index: 0; }
    .th-glass-scrim { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(10,14,22,0.52) 0%, rgba(10,14,22,0.78) 65%, rgba(9,12,18,0.92) 100%); pointer-events: none; z-index: 1; }
    .th-glass-content { position: relative; z-index: 2; }
    .th-glass .dp-card {
      background: rgba(255,255,255,0.085); backdrop-filter: blur(26px) saturate(165%); -webkit-backdrop-filter: blur(26px) saturate(165%);
      border: 1px solid rgba(255,255,255,0.2); border-radius: 26px;
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.28), 0 18px 42px rgba(0,0,0,0.34);
    }
    .th-glass .dp-brand-pill { background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.22); color: #fff; backdrop-filter: blur(12px); }
    .th-glass .dp-svc-price { background: rgba(255,255,255,0.16); color: #fff; border: 1px solid rgba(255,255,255,0.25); }
    .th-glass .dp-glass-hero { max-width: 920px; margin: 18px auto 22px; padding: 0 16px; }
    .th-glass .dp-glass-hero-box { padding: 24px 20px; display: grid; grid-template-columns: 1fr; gap: 18px; align-items: center; }
    @container (min-width: 680px) { .th-glass .dp-glass-hero-box { grid-template-columns: 1.1fr 0.9fr; padding: 30px; } }
    .th-glass .dp-h1 { font-size: clamp(1.95rem, 4.8cqi, 3rem); font-weight: 800; letter-spacing: -0.03em; line-height: 1.07; margin: 10px 0; }
    .th-glass .dp-glass-img { width: 100%; height: 245px; object-fit: cover; border-radius: 20px; border: 1px solid rgba(255,255,255,0.25); display: block; }
    .th-glass .dm-chip { background: rgba(255,255,255,0.1); border-color: rgba(255,255,255,0.22); color: #fff; }
    .th-glass .dm-chip.active { background: #ffffff; color: #0b0e14; border-color: #ffffff; }

    /* ============ TEMA 6: İSVİÇRE KURUMSAL (SWISS GRID) ============ */
    .th-swiss { font-family: 'DM Sans', 'Inter', sans-serif; background: #ffffff; color: #111111; }
    .th-swiss .dp-h1, .th-swiss .dp-sec-title { font-family: 'Space Grotesk', sans-serif; }
    .th-swiss .dp-card { background: #fafafa; border: 1.5px solid #e4e4e7; border-radius: 10px; }
    .th-swiss .dp-brand-pill { background: #111111; color: #ffffff; border-radius: 4px; font-family: 'Space Grotesk', sans-serif; font-size: 0.71rem; }
    .th-swiss .dp-svc-price { background: #111111; color: #ffffff; border-radius: 4px; font-family: 'Space Grotesk', sans-serif; }
    .th-swiss .dp-sw-hero { max-width: 960px; margin: 0 auto; padding: 26px 18px 22px; border-bottom: 2px solid #111111; display: grid; grid-template-columns: 1fr; gap: 20px; align-items: end; }
    @container (min-width: 680px) { .th-swiss .dp-sw-hero { grid-template-columns: 1.15fr 0.85fr; padding: 36px 20px 28px; } }
    .th-swiss .dp-h1 { font-size: clamp(2rem, 5.2cqi, 3.3rem); font-weight: 700; line-height: 1.02; letter-spacing: -0.04em; margin: 10px 0 12px; }
    .th-swiss .dp-sw-img { width: 100%; height: 260px; object-fit: cover; border-radius: 8px; border: 2px solid #111111; display: block; }

    /* ============ TEMA 7: SICAK BUTİK (ORGANİK ZANAAT) ============ */
    .th-boutique { font-family: 'DM Sans', sans-serif; background: #fbf4ec; color: #34211b; }
    .th-boutique .dp-h1, .th-boutique .dp-sec-title { font-family: 'Playfair Display', serif; }
    .th-boutique .dp-card { background: #ffffff; border: 1px solid #f0d7c9; border-radius: 26px; box-shadow: 0 10px 28px rgba(135,70,48,0.06); }
    .th-boutique .dp-brand-pill { background: #f8e5da; color: #7c3f2c; }
    .th-boutique .dp-svc-price { background: #fdf0e8; color: var(--sec-accent); }
    .th-boutique .dp-bt-hero { max-width: 860px; margin: 0 auto; padding: 26px 18px 14px; text-align: center; }
    .th-boutique .dp-bt-arch { width: 245px; height: 275px; margin: 0 auto 18px; border-radius: 150px 150px 28px 28px; overflow: hidden; border: 6px solid #ffffff; box-shadow: 0 20px 44px rgba(135,70,48,0.16); }
    .th-boutique .dp-bt-arch img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .th-boutique .dp-h1 { font-size: clamp(1.95rem, 4.8cqi, 2.85rem); line-height: 1.08; margin: 8px 0 10px; }

    /* ============ TEMA 8: HIZLI UYGULAMA (PRO MOBİL PROFİL) ============ */
    .th-app { font-family: 'Inter', -apple-system, sans-serif; background: #eef2f6; color: #0f172a; }
    .th-app .dp-card { background: #ffffff; border: 1px solid rgba(15,23,42,0.07); border-radius: 20px; box-shadow: 0 6px 20px rgba(15,23,42,0.05); }
    .th-app .dp-brand-pill { background: #e2e8f0; color: #1e293b; }
    .th-app .dp-svc-price { background: #dcfce7; color: #15803d; }
    .th-app .dp-app-banner { height: 180px; background-size: cover; background-position: center; position: relative; }
    .th-app .dp-app-banner::after { content: ''; position: absolute; inset: 0; background: linear-gradient(to top, rgba(15,23,42,0.7), transparent); }
    .th-app .dp-app-prof { max-width: 920px; margin: -48px auto 16px; padding: 0 16px; position: relative; z-index: 3; }
    .th-app .dp-app-quick { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 14px; }
    .th-app .dp-app-quick a { text-decoration: none; padding: 11px 8px; border-radius: 13px; text-align: center; font-weight: 700; font-size: 0.79rem; display: flex; align-items: center; justify-content: center; gap: 5px; }
  `;

  if (!document.getElementById('dc-pro-styles')) {
    const st = document.createElement('style');
    st.id = 'dc-pro-styles';
    st.textContent = PRO_CSS;
    document.head.appendChild(st);
  }

  // 5. SOL MENÜDEKİ ŞABLON BUTONLARINI 8 TEMAYLA YENİLE
  function rebuildTemplatePills() {
    const box = document.getElementById('templatePills');
    if (!box) return;
    box.innerHTML = NEW_TPLS.map((t, idx) => `
      <button class="tpl-btn ${t.key === currentTemplate ? 'active' : ''}" data-tpl="${esc(t.key)}" onclick="selectTemplate('${esc(t.key)}')">
        <div class="tpl-head-row"><span class="tpl-dot" style="background:${t.dot};"></span>${idx + 1}. ${esc(t.key)}</div>
        <span>${esc(t.sub)}</span>
      </button>
    `).join('');
  }

  // 6. İNTERAKTİF YARDIMCILAR (SSS, TEMA GEZİCİ, KAFE MENÜ)
  window.toggleDemoFaq = function (btn) {
    const item = btn.closest('.dp-faq-item');
    if (item) item.classList.toggle('open');
  };

  window.switchDemoThemeIdx = function (idx) {
    const tpl = TPL_KEYS[idx] || TPL_KEYS[0];
    window.switchDemoTheme(tpl);
  };

  window.selectTemplate = function (tpl) {
    const mapped = LEGACY_MAP[tpl] || tpl;
    currentTemplate = TPL_KEYS.includes(mapped) ? mapped : TPL_KEYS[0];
    document.querySelectorAll('.tpl-btn').forEach(b => b.classList.toggle('active', b.dataset.tpl === currentTemplate));
    window.renderPreview();
  };

  window.applySectorPreset = function (sec) {
    const p = SECTOR_PRESETS[sec] || SECTOR_PRESETS['Berber'];
    currentBuilderSector = sec;
    uploadedPhotoUrl = '';
    resetWidget(sec);
    document.getElementById('bSectorPreset').value = sec;
    document.getElementById('bSector').value = p.tag;
    document.getElementById('bSlogan').value = p.slogan;
    document.getElementById('bServices').value = p.services;
    document.getElementById('bHours').value = p.hours;
    window.renderPreview();
  };

  // Üst Ajans Çubuğu (8 Temayı Gez + Yayına Al)
  window.renderAgencyTopBar = function (bizName) {
    if (!shouldShowAgencyBar() || agencyBarDismissed) return '';
    const buyUrl = getAgencyBuyUrl(bizName);
    return `
      <div class="dm-agency-bar">
        <div class="dm-ag-top">
          <div class="dm-ag-left">
            <span class="dm-ag-pill">ÖZEL DEMO</span>
            <div class="dm-ag-text"><strong>${esc(bizName)}</strong> için hazırlandı<span class="dm-ag-sub">8 farklı tasarımı inceleyin • 24 saatte yayına alalım</span></div>
          </div>
          <div class="dm-ag-right">
            <a ${waLinkAttrs(buyUrl)} class="dm-ag-cta">${WA_SVG} Yayına Al</a>
            <button type="button" class="dm-ag-close" title="Çubuğu Gizle" onclick="dismissAgencyBar(this)">×</button>
          </div>
        </div>
        <div class="dm-theme-strip">
          <span class="dm-ts-lbl">8 Tasarım:</span>
          ${TPL_KEYS.map((t, i) => `<button type="button" class="dm-ts-btn ${t === currentTemplate ? 'active' : ''}" onclick="switchDemoThemeIdx(${i})">${esc(TPL_SHORT[t] || t)}</button>`).join('')}
        </div>
      </div>`;
  };

  window.renderAgencyFooterCard = function (bizName) {
    if (!shouldShowAgencyBar()) return '';
    const buyUrl = getAgencyBuyUrl(bizName);
    return `
      <div class="dm-agency-foot-wrap">
        <div class="dm-agency-foot">
          <div>
            <div style="font-size:0.68rem; font-weight:800; letter-spacing:0.1em; color:#60a5fa; text-transform:uppercase; margin-bottom:4px;">SEÇİLİ TASARIM: ${esc(currentTemplate.toUpperCase())}</div>
            <div style="font-size:0.92rem; font-weight:700; line-height:1.35;">Bu demo <strong>${esc(bizName)}</strong> için özel hazırlanmıştır.</div>
            <div style="font-size:0.78rem; color:#94a3b8; margin-top:3px;">Kendi alan adınız, gerçek fotoğraflarınız ve bilgilerinizle 24 saatte yayına alalım.</div>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            ${agencyBarDismissed ? `<button type="button" class="dm-ts-btn" style="padding:9px 13px;" onclick="reopenAgencyBar()">8 Tasarımı Gör</button>` : ''}
            <a ${waLinkAttrs(buyUrl)} class="dm-ag-cta" style="padding:11px 18px; font-size:0.82rem;">${WA_SVG} Sitemi Yayına Al</a>
          </div>
        </div>
      </div>`;
  };

  // 7. SEKTÖRE ÖZEL ZENGİN MODÜL OLUŞTURUCULAR
  function buildBrandsStrip(p) {
    if (!p.brands || !p.brands.length) return '';
    return `<div class="dp-marquee">${p.brands.map(b => `<span class="dp-brand-pill">${esc(b)}</span>`).join('')}</div>`;
  }

  function buildSectorSignatureBlock(p, isDark) {
    let html = '';

    // A) Nakliyat & Diş: 4 Aşamalı Süreç
    if (p.steps) {
      html += `
        <div>
          <div class="dp-sec-head">
            <div><span class="dp-sec-kicker">ADIM ADIM SÜREÇ</span><h2 class="dp-sec-title">Nasıl Çalışıyoruz?</h2></div>
          </div>
          <div class="dp-grid4">
            ${p.steps.map(s => `
              <div class="dp-card" style="padding:15px; display:flex; flex-direction:column; gap:5px;">
                <span style="font-weight:800; font-size:0.8rem; color:var(--sec-accent);">${esc(s[0])}</span>
                <strong style="font-size:0.88rem; line-height:1.25;">${esc(s[1])}</strong>
                <span style="font-size:0.76rem; opacity:0.74; line-height:1.45;">${esc(s[2])}</span>
              </div>`).join('')}
          </div>
        </div>`;
    }

    // B) Kafe: 4 Sekmeli Fiyatlı Canlı Dijital Menü
    if (p.cafeMenu) {
      const cats = Object.keys(p.cafeMenu);
      const activeCat = p.cafeMenu[activeCafeCat] ? activeCafeCat : cats[0];
      const items = p.cafeMenu[activeCat] || [];
      html += `
        <div class="dp-card" style="padding:18px;">
          <div class="dp-sec-head" style="margin-bottom:10px;">
            <div><span class="dp-sec-kicker">GÜNLÜK TAZE SEÇKİ</span><h2 class="dp-sec-title">Canlı Dijital Menü</h2></div>
          </div>
          <div class="dm-chips" style="margin-bottom:10px;">
            ${cats.map((c, ci) => `<button type="button" class="dm-chip ${c === activeCat ? 'active' : ''}" onclick="pickCafeTabIdx(${ci})">${esc(c)}</button>`).join('')}
          </div>
          <div class="dm-menu-grid">
            ${items.map(it => `
              <div class="dm-menu-row" style="background:${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)'}; border:1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)'};">
                <div>
                  <div style="font-weight:700; font-size:0.87rem;">${esc(it[0])} <span style="font-size:0.65rem; padding:2px 7px; border-radius:999px; background:var(--sec-accent); color:#fff; margin-left:4px;">${esc(it[3] || it[2] || '')}</span></div>
                  <div style="font-size:0.74rem; opacity:0.72; margin-top:2px;">${esc(it[1])}</div>
                </div>
                <strong style="font-size:0.88rem; color:var(--sec-accent); white-space:nowrap;">${esc(it[3] ? it[2] : '')}</strong>
              </div>`).join('')}
          </div>
        </div>`;
    }

    // C) Berber, Kuaför, Diş: Uzman Ekip Kadrosu
    if (p.team && p.team.length) {
      html += `
        <div>
          <div class="dp-sec-head">
            <div><span class="dp-sec-kicker">PROFESYONEL KADRO</span><h2 class="dp-sec-title">${esc(p.teamTitle || 'Ekibimiz')}</h2></div>
          </div>
          <div class="dp-grid2">
            ${p.team.map((m, idx) => `
              <div class="dp-card dp-team-card">
                <div class="dp-team-av" style="background:var(--sec-accent); color:#fff;">${idx === 0 ? '★' : '✦'}</div>
                <div>
                  <div style="font-weight:800; font-size:0.92rem;">${esc(m.name)}</div>
                  <div style="font-size:0.78rem; opacity:0.76;">${esc(m.role)}</div>
                  <div style="font-size:0.71rem; font-weight:700; color:var(--sec-accent); margin-top:3px;">${esc(m.exp)}</div>
                </div>
              </div>`).join('')}
          </div>
        </div>`;
    }

    // D) Nakliyat, Oto Detailing, Güzellik: Garanti & Standart Kartları
    if (p.guarantees && p.guarantees.length) {
      html += `
        <div>
          <div class="dp-sec-head">
            <div><span class="dp-sec-kicker">KALİTE & GÜVENCE</span><h2 class="dp-sec-title">${esc(p.guaranteesTitle || 'Standartlarımız')}</h2></div>
          </div>
          <div class="dp-grid2">
            ${p.guarantees.map(g => `
              <div class="dp-card" style="padding:15px;">
                <div style="font-weight:800; font-size:0.9rem; margin-bottom:4px;"><span style="color:var(--sec-accent); margin-right:6px;">✓</span>${esc(g.title)}</div>
                <div style="font-size:0.78rem; opacity:0.76; line-height:1.48;">${esc(g.desc)}</div>
              </div>`).join('')}
          </div>
        </div>`;
    }

    // E) Kampanya / Fırsat Şeridi
    if (p.promo) {
      html += `
        <div style="background:linear-gradient(135deg, var(--sec-accent), #1e293b); color:#ffffff; border-radius:20px; padding:20px; display:flex; align-items:center; justify-content:space-between; gap:14px; flex-wrap:wrap; box-shadow:0 14px 30px rgba(0,0,0,0.18);">
          <div style="max-width:560px;">
            <div style="font-size:0.68rem; font-weight:800; letter-spacing:0.12em; opacity:0.85; margin-bottom:4px;">ÖZEL AVANTAJ</div>
            <div style="font-weight:800; font-size:1rem;">✦ ${esc(p.promo.t)}</div>
            <div style="font-size:0.81rem; opacity:0.9; margin-top:3px;">${esc(p.promo.s)}</div>
          </div>
        </div>`;
    }

    return html;
  }

  function buildServicesGrid(svcs, p, svcWa, styleMode) {
    const prices = p.prices || [];
    if (styleMode === 'luxury') {
      const romans = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
      return `
        <div>
          <div class="dp-sec-head" style="justify-content:center; text-align:center;">
            <div><span class="dp-sec-kicker">HİZMET SEÇKİSİ</span><h2 class="dp-sec-title">Özenle Hazırlanan Uygulamalar</h2></div>
          </div>
          <div class="dp-card" style="padding:6px 18px;">
            ${svcs.map((s, i) => {
              const m = (p.meta && p.meta[i]) || { t: 'Özel', d: 'Detaylı bilgi için WhatsApp\'tan ulaşın.' };
              const pr = prices[i] || m.t;
              return `
                <a ${svcWa(s)} style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px; padding:16px 0; border-bottom:1px dashed #d6c5ad; text-decoration:none; color:inherit;">
                  <div>
                    <div style="display:flex; align-items:baseline; gap:10px; flex-wrap:wrap;">
                      <span class="dp-serif" style="color:var(--sec-accent); font-weight:700; font-size:1.1rem;">${romans[i] || (i + 1)}.</span>
                      <strong style="font-size:0.95rem;">${esc(s)}</strong>
                      <span style="font-size:0.72rem; opacity:0.65;">(${esc(m.t)})</span>
                    </div>
                    <div style="font-size:0.78rem; opacity:0.74; margin-top:4px; padding-left:26px;">${esc(m.d)}</div>
                  </div>
                  <div style="text-align:right; flex-shrink:0;">
                    <div class="dp-svc-price">${esc(pr)}</div>
                    <div style="font-size:0.69rem; font-weight:700; color:#15803d; margin-top:4px;">Sor →</div>
                  </div>
                </a>`;
            }).join('')}
          </div>
        </div>`;
    }

    return `
      <div>
        <div class="dp-sec-head">
          <div><span class="dp-sec-kicker">HİZMETLERİMİZ</span><h2 class="dp-sec-title">Öne Çıkan Uygulamalar</h2></div>
          <span style="font-size:0.75rem; opacity:0.68; font-weight:600;">Detay için karta dokunun</span>
        </div>
        <div class="dp-grid2">
          ${svcs.map((s, i) => {
            const m = (p.meta && p.meta[i]) || { t: 'Özel', d: 'Detaylı bilgi ve randevu için WhatsApp\'tan ulaşın.' };
            const pr = prices[i] || m.t;
            return `
              <a ${svcWa(s)} class="dp-card dp-svc-card">
                <div>
                  <div class="dp-svc-top">
                    <div style="font-weight:800; font-size:0.94rem; line-height:1.25;">${esc(s)}</div>
                    <span class="dp-svc-price">${esc(pr)}</span>
                  </div>
                  <div style="font-size:0.78rem; opacity:0.74; margin-top:7px; line-height:1.48;">${esc(m.d)}</div>
                </div>
                <div class="dp-svc-foot">
                  <span style="opacity:0.68;">⏱ ${esc(m.t)}</span>
                  <span style="color:#22c55e;">WhatsApp'tan Sor →</span>
                </div>
              </a>`;
          }).join('')}
        </div>
      </div>`;
  }

  function buildGallery(p, mode) {
    if (mode === 'strip') {
      return `
        <div>
          <div class="dp-sec-head"><div><span class="dp-sec-kicker">GALERİ</span><h2 class="dp-sec-title">Çalışmalarımız & Atmosfer</h2></div></div>
          <div class="dp-gal-strip">
            ${p.gallery.map(img => `<img src="${img}" style="border-radius:18px; border:3px solid rgba(255,255,255,0.22);" alt="Galeri" />`).join('')}
          </div>
        </div>`;
    }
    return `
      <div>
        <div class="dp-sec-head"><div><span class="dp-sec-kicker">GALERİ</span><h2 class="dp-sec-title">Çalışmalarımız & Mekan</h2></div></div>
        <div class="dp-gal-bento">
          <img src="${p.gallery[0]}" class="dp-gal-main" style="border-radius:18px;" alt="Galeri 1" />
          <div style="display:grid; gap:10px;">
            <img src="${p.gallery[1]}" class="dp-gal-sub" style="border-radius:18px;" alt="Galeri 2" />
            <img src="${p.gallery[2]}" class="dp-gal-sub" style="border-radius:18px;" alt="Galeri 3" />
          </div>
        </div>
      </div>`;
  }

  function buildReviews(p) {
    return `
      <div>
        <div class="dp-sec-head">
          <div><span class="dp-sec-kicker">MÜŞTERİ DENEYİMLERİ</span><h2 class="dp-sec-title">4.9 ★ Google Değerlendirmeleri</h2></div>
        </div>
        <div class="dp-grid2">
          ${p.reviews.map(r => `
            <div class="dp-card" style="padding:17px; display:flex; flex-direction:column; justify-content:space-between; gap:10px;">
              <div>
                <div style="color:#f59e0b; font-size:0.84rem; letter-spacing:2px; margin-bottom:6px;">★★★★★</div>
                <p style="font-size:0.85rem; line-height:1.55; opacity:0.9;">"${esc(r.t)}"</p>
              </div>
              <div style="display:flex; justify-content:space-between; font-size:0.73rem; opacity:0.65; font-weight:700; padding-top:8px; border-top:1px solid rgba(128,128,128,0.16);">
                <span>${esc(r.a)}</span><span>${esc(r.d)}</span>
              </div>
            </div>`).join('')}
        </div>
      </div>`;
  }

  function buildFaqSection(p) {
    if (!p.faqs || !p.faqs.length) return '';
    return `
      <div>
        <div class="dp-sec-head"><div><span class="dp-sec-kicker">MERAK EDİLENLER</span><h2 class="dp-sec-title">Sıkça Sorulan Sorular</h2></div></div>
        <div class="dp-faq-list">
          ${p.faqs.map((f, i) => `
            <div class="dp-card dp-faq-item ${i === 0 ? 'open' : ''}">
              <button type="button" class="dp-faq-q" onclick="toggleDemoFaq(this)">
                <span>${esc(f[0])}</span><span class="dp-faq-ic">+</span>
              </button>
              <div class="dp-faq-a">${esc(f[1])}</div>
            </div>`).join('')}
        </div>
      </div>`;
  }

  function buildContactAndMap(name, address, hours, phone, telLink, mapLink) {
    return `
      <div class="dp-grid2">
        <div class="dp-card" style="padding:16px;">
          <span class="dp-sec-kicker" style="color:var(--sec-accent); opacity:1;">ÇALIŞMA SAATLERİ</span>
          <div style="font-weight:800; font-size:0.92rem; margin-top:4px;">${esc(hours)}</div>
          <div style="font-size:0.76rem; opacity:0.7; margin-top:3px;"><span class="dm-pulse"></span> Randevu & bilgi için aktif</div>
        </div>
        <div class="dp-card" style="padding:16px;">
          <span class="dp-sec-kicker" style="color:var(--sec-accent); opacity:1;">DOĞRUDAN İLETİŞİM</span>
          <a href="${telLink}" style="font-weight:800; font-size:0.96rem; color:inherit; text-decoration:none; display:block; margin-top:4px;">${esc(phone)}</a>
          <div style="font-size:0.76rem; opacity:0.7; margin-top:3px;">${esc(address)}</div>
        </div>
      </div>
      ${renderLiveMap(name, address, mapLink, 'dp-card')}`;
  }

  // 8. ANA RENDER MOTORU (8 FARKLI ESTETİK MİMARİ)
  window.renderPreview = function () {
    const p = SECTOR_PRESETS[currentBuilderSector] || SECTOR_PRESETS['Berber'];
    const name = document.getElementById('bName').value.trim() || 'İşletme Adı';
    const sector = document.getElementById('bSector').value.trim() || p.tag;
    const slogan = document.getElementById('bSlogan').value.trim() || '';
    const phone = document.getElementById('bPhone').value.trim() || '';
    const address = document.getElementById('bAddress').value.trim() || '';
    const hours = document.getElementById('bHours').value.trim() || '';
    const svcs = (document.getElementById('bServices').value.trim() || '').split(',').map(s => s.trim()).filter(Boolean);
    const heroImg = uploadedPhotoUrl || p.hero;
    const mono = name.charAt(0).toUpperCase();

    if (document.body.classList.contains('customer-mode')) {
      document.title = `${name} — ${sector}`;
    }

    const waLink = waUrl(phone, p.waText);
    const svcWa = s => waLinkAttrs(waUrl(phone, `Merhaba ${name}, *${s}* hakkında bilgi ve fiyat alabilir miyim?`));
    const telLink = `tel:${phone.replace(/\s+/g, '')}`;
    const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name + ' ' + address)}`;
    const frame = document.getElementById('previewFrame');
    const vb = p.vibrant || { bg: '#f8fafc', hero: '#1e3a8a', heroInk: '#fff', accent: p.accent, card: '#fff', soft: '#eff6ff', ink: '#0f172a' };

    const vars = `--sec-accent:${p.accent}; --vb-bg:${vb.bg}; --vb-hero:${vb.hero}; --vb-hero-ink:${vb.heroInk}; --vb-accent:${vb.accent}; --vb-card:${vb.card}; --vb-soft:${vb.soft}; --vb-ink:${vb.ink};`;
    const topBar = window.renderAgencyTopBar(name);
    const footCard = window.renderAgencyFooterCard(name);

    const isDark = (currentTemplate === 'Obsidian VIP' || currentTemplate === 'VisionOS Cam');
    const widgetHtml = renderInteractiveWidget(p, 'dp-card');
    const extrasHtml = buildSectorSignatureBlock(p, isDark);
    const brandsHtml = buildBrandsStrip(p);
    const servicesHtml = buildServicesGrid(svcs, p, svcWa, currentTemplate === 'Lüks Editoryal' ? 'luxury' : 'cards');
    const galleryHtml = buildGallery(p, (currentTemplate === 'Sıcak Butik' || currentTemplate === 'Lüks Editoryal') ? 'strip' : 'bento');
    const reviewsHtml = buildReviews(p);
    const faqHtml = buildFaqSection(p);
    const contactHtml = buildContactAndMap(name, address, hours, phone, telLink, mapLink);
    const dockHtml = renderFloatingAndDock(telLink, waLink, p.cta, isDark || currentTemplate === 'Lüks Editoryal');

    // 1. APPLE SADE
    if (currentTemplate === 'Apple Sade') {
      frame.innerHTML = `
        <div class="dp-root th-apple" style="${vars}">
          ${topBar}
          <div class="dp-nav">
            <div style="display:flex;align-items:center;gap:8px;min-width:0;">
              <div style="width:28px;height:28px;border-radius:9px;background:var(--sec-accent);color:#fff;display:grid;place-items:center;font-weight:800;font-size:0.82rem;flex-shrink:0;">${esc(mono)}</div>
              <strong style="font-size:0.86rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(name)}</strong>
            </div>
            <a ${waLinkAttrs(waLink)} style="background:#1d1d1f;color:#fff;text-decoration:none;padding:7px 14px;border-radius:999px;font-size:0.74rem;font-weight:700;display:inline-flex;align-items:center;gap:5px;">${WA_SVG} Randevu</a>
          </div>
          <div class="dp-hero">
            <span style="display:inline-flex;align-items:center;gap:6px;background:#f2f2f7;padding:6px 14px;border-radius:999px;font-size:0.74rem;font-weight:700;"><span class="dm-pulse"></span> ${esc(sector)} • ★ 4.9</span>
            <h1 class="dp-h1">${esc(name)}</h1>
            <p style="color:#6e6e73;font-size:0.98rem;max-width:560px;margin:0 auto 20px;">${esc(slogan)}</p>
            <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
              <a ${waLinkAttrs(waLink)} style="background:#1d1d1f;color:#fff;text-decoration:none;padding:13px 24px;border-radius:999px;font-weight:700;font-size:0.86rem;display:inline-flex;align-items:center;gap:7px;">${WA_SVG} ${esc(p.cta)}</a>
              <a href="${mapLink}" target="_blank" rel="noopener" style="background:#fff;color:#1d1d1f;text-decoration:none;padding:13px 22px;border-radius:999px;font-weight:600;font-size:0.86rem;border:1px solid #d2d2d7;">Yol Tarifi ↗</a>
            </div>
            <img src="${heroImg}" class="dp-hero-img" alt="${esc(name)}" />
          </div>
          <div class="dp-wrap" style="margin-top:8px;">
            <div class="dp-grid3">${p.trust.map(t => `<div class="dp-card" style="padding:15px 10px;text-align:center;"><div style="font-weight:800;font-size:1.05rem;color:var(--sec-accent);">${esc(t[0])}</div><div style="font-size:0.72rem;color:#6e6e73;margin-top:2px;">${esc(t[1])}</div></div>`).join('')}</div>
            ${brandsHtml}
            ${widgetHtml}
            ${servicesHtml}
            ${extrasHtml}
            ${galleryHtml}
            ${reviewsHtml}
            ${faqHtml}
            ${contactHtml}
          </div>
          ${footCard}${dockHtml}
        </div>`;
      return;
    }

    // 2. CANLI RENKLİ (VIBRANT POP)
    if (currentTemplate === 'Canlı Renkli') {
      frame.innerHTML = `
        <div class="dp-root th-vibrant" style="${vars}">
          ${topBar}
          <div class="dp-hero-block">
            <div class="dp-hero-grid">
              <div>
                <span style="display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,0.16);padding:6px 13px;border-radius:999px;font-size:0.72rem;font-weight:700;"><span class="dm-pulse"></span> ${esc(sector)} • ★ 4.9</span>
                <h1 class="dp-h1">${esc(name)}</h1>
                <p style="font-size:0.93rem;opacity:0.9;margin-bottom:18px;line-height:1.55;">${esc(slogan)}</p>
                <div style="display:flex;gap:9px;flex-wrap:wrap;">
                  <a ${waLinkAttrs(waLink)} style="background:var(--vb-accent);color:#fff;text-decoration:none;padding:12px 20px;border-radius:14px;font-weight:800;font-size:0.84rem;display:inline-flex;align-items:center;gap:7px;box-shadow:0 8px 20px rgba(0,0,0,0.22);">${WA_SVG} ${esc(p.cta)}</a>
                  <a href="${telLink}" style="background:rgba(255,255,255,0.16);color:#fff;text-decoration:none;padding:12px 18px;border-radius:14px;font-weight:700;font-size:0.84rem;border:1px solid rgba(255,255,255,0.28);">Hemen Ara</a>
                </div>
              </div>
              <img src="${heroImg}" class="dp-hero-photo" alt="${esc(name)}" />
            </div>
          </div>
          <div class="dp-wrap" style="margin-top:16px;">
            <div class="dp-grid3">${p.trust.map(t => `<div class="dp-stat-tile"><div style="font-weight:800;font-size:1.05rem;color:var(--vb-accent);">${esc(t[0])}</div><div style="font-size:0.71rem;opacity:0.85;margin-top:2px;">${esc(t[1])}</div></div>`).join('')}</div>
            ${brandsHtml}
            ${widgetHtml}
            ${servicesHtml}
            ${extrasHtml}
            ${galleryHtml}
            ${reviewsHtml}
            ${faqHtml}
            ${contactHtml}
          </div>
          ${footCard}${dockHtml}
        </div>`;
      return;
    }

    // 3. LÜKS EDİTORYAL (VOGUE SERİF)
    if (currentTemplate === 'Lüks Editoryal') {
      frame.innerHTML = `
        <div class="dp-root th-luxury" style="${vars}">
          ${topBar}
          <div class="dp-lux-top">
            <div style="font-size:0.68rem;letter-spacing:0.25em;text-transform:uppercase;color:var(--sec-accent);font-weight:700;">${esc(sector)}</div>
            <h1 class="dp-h1">${esc(name)}</h1>
            <p class="dp-serif" style="font-style:italic;font-size:1.18rem;color:#514539;max-width:560px;margin:0 auto 18px;">"${esc(slogan)}"</p>
            <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
              <a ${waLinkAttrs(waLink)} style="background:#1b1713;color:#f7f2e9;text-decoration:none;padding:13px 26px;font-size:0.76rem;letter-spacing:0.15em;text-transform:uppercase;font-weight:700;display:inline-flex;align-items:center;gap:8px;">${WA_SVG} ${esc(p.cta)}</a>
              <a href="${mapLink}" target="_blank" rel="noopener" style="background:transparent;color:#1b1713;text-decoration:none;padding:13px 22px;font-size:0.76rem;letter-spacing:0.14em;text-transform:uppercase;font-weight:700;border:1px solid #1b1713;">Konum ↗</a>
            </div>
            <div class="dp-lux-frame"><img src="${heroImg}" alt="${esc(name)}" /></div>
          </div>
          <div class="dp-wrap" style="margin-top:24px;">
            <div class="dp-grid3">${p.trust.map(t => `<div class="dp-card" style="padding:14px 8px;text-align:center;"><div class="dp-serif" style="font-weight:700;font-size:1.25rem;color:var(--sec-accent);">${esc(t[0])}</div><div style="font-size:0.7rem;color:#6c5d4e;text-transform:uppercase;letter-spacing:0.08em;margin-top:2px;">${esc(t[1])}</div></div>`).join('')}</div>
            ${brandsHtml}
            ${servicesHtml}
            ${widgetHtml}
            ${extrasHtml}
            ${galleryHtml}
            ${reviewsHtml}
            ${faqHtml}
            ${contactHtml}
          </div>
          ${footCard}${dockHtml}
        </div>`;
      return;
    }

    // 4. OBSIDIAN VIP (KOYU SİNEMATİK)
    if (currentTemplate === 'Obsidian VIP') {
      frame.innerHTML = `
        <div class="dp-root th-obsidian" style="${vars}">
          ${topBar}
          <div class="dp-obs-hero" style="background-image:url('${heroImg}')">
            <div class="dp-obs-hero-in">
              <span style="display:inline-flex;align-items:center;gap:6px;color:var(--sec-accent);font-size:0.74rem;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;"><span class="dm-pulse"></span> ★ 4.9 • ${esc(sector)}</span>
              <h1 class="dp-h1">${esc(name)}</h1>
              <p style="opacity:0.85;font-size:0.95rem;max-width:540px;margin-bottom:20px;">${esc(slogan)}</p>
              <div style="display:flex;gap:10px;flex-wrap:wrap;">
                <a ${waLinkAttrs(waLink)} style="background:var(--sec-accent);color:#fff;text-decoration:none;padding:13px 22px;border-radius:13px;font-weight:700;font-size:0.86rem;display:inline-flex;align-items:center;gap:7px;">${WA_SVG} ${esc(p.cta)}</a>
                <a href="${mapLink}" target="_blank" rel="noopener" style="background:rgba(255,255,255,0.12);color:#fff;text-decoration:none;padding:13px 20px;border-radius:13px;font-weight:600;font-size:0.85rem;border:1px solid rgba(255,255,255,0.22);">Yol Tarifi ↗</a>
              </div>
            </div>
          </div>
          <div class="dp-obs-bar">${p.trust.map(t => `<div><div style="color:var(--sec-accent);font-weight:800;font-size:1.05rem;">${esc(t[0])}</div><div style="font-size:0.7rem;opacity:0.74;margin-top:2px;">${esc(t[1])}</div></div>`).join('')}</div>
          <div class="dp-wrap">
            ${brandsHtml}
            ${widgetHtml}
            ${servicesHtml}
            ${extrasHtml}
            ${galleryHtml}
            ${reviewsHtml}
            ${faqHtml}
            ${contactHtml}
          </div>
          ${footCard}${dockHtml}
        </div>`;
      return;
    }

    // 5. VISIONOS CAM (FROSTED GLASS SPATIAL UI)
    if (currentTemplate === 'VisionOS Cam') {
      frame.innerHTML = `
        <div class="dp-root th-glass" style="${vars}">
          <div class="th-glass-bg" style="background-image:url('${heroImg}')"></div>
          <div class="th-glass-scrim"></div>
          <div class="th-glass-content">
            ${topBar}
            <div class="dp-glass-hero">
              <div class="dp-card dp-glass-hero-box">
                <div>
                  <span style="display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,0.14);border:1px solid rgba(255,255,255,0.22);padding:5px 12px;border-radius:999px;font-size:0.72rem;font-weight:700;"><span class="dm-pulse"></span> ${esc(sector)} • ★ 4.9</span>
                  <h1 class="dp-h1">${esc(name)}</h1>
                  <p style="font-size:0.93rem;opacity:0.84;margin-bottom:18px;">${esc(slogan)}</p>
                  <div style="display:flex;gap:9px;flex-wrap:wrap;">
                    <a ${waLinkAttrs(waLink)} style="background:#ffffff;color:#0b0e14;text-decoration:none;padding:12px 20px;border-radius:999px;font-weight:800;font-size:0.84rem;display:inline-flex;align-items:center;gap:7px;">${WA_SVG} ${esc(p.cta)}</a>
                    <a href="${mapLink}" target="_blank" rel="noopener" style="background:rgba(255,255,255,0.14);color:#fff;text-decoration:none;padding:12px 18px;border-radius:999px;font-weight:600;font-size:0.84rem;border:1px solid rgba(255,255,255,0.24);">Yol Tarifi</a>
                  </div>
                </div>
                <img src="${heroImg}" class="dp-glass-img" alt="${esc(name)}" />
              </div>
            </div>
            <div class="dp-wrap">
              <div class="dp-grid3">${p.trust.map(t => `<div class="dp-card" style="padding:14px 10px;text-align:center;"><div style="font-weight:800;font-size:1.05rem;color:#fff;">${esc(t[0])}</div><div style="font-size:0.71rem;opacity:0.76;margin-top:2px;">${esc(t[1])}</div></div>`).join('')}</div>
              ${brandsHtml}
              ${widgetHtml}
              ${servicesHtml}
              ${extrasHtml}
              ${galleryHtml}
              ${reviewsHtml}
              ${faqHtml}
              ${contactHtml}
            </div>
            ${footCard}${dockHtml}
          </div>
        </div>`;
      return;
    }

    // 6. İSVİÇRE KURUMSAL (SWISS GRID)
    if (currentTemplate === 'İsviçre Kurumsal') {
      frame.innerHTML = `
        <div class="dp-root th-swiss" style="${vars}">
          ${topBar}
          <div class="dp-sw-hero">
            <div>
              <span style="display:inline-block;background:#111111;color:#fff;padding:4px 10px;font-size:0.69rem;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;border-radius:4px;">${esc(sector)}</span>
              <h1 class="dp-h1">${esc(name)}</h1>
              <p style="font-size:0.95rem;color:#52525b;margin-bottom:18px;max-width:500px;">${esc(slogan)}</p>
              <div style="display:flex;gap:10px;flex-wrap:wrap;">
                <a ${waLinkAttrs(waLink)} style="background:var(--sec-accent);color:#fff;text-decoration:none;padding:13px 22px;border-radius:6px;font-weight:700;font-size:0.84rem;display:inline-flex;align-items:center;gap:7px;">${WA_SVG} ${esc(p.cta)}</a>
                <a href="${telLink}" style="background:#fff;color:#111;text-decoration:none;padding:13px 20px;border-radius:6px;font-weight:700;font-size:0.84rem;border:2px solid #111;">${esc(phone)}</a>
              </div>
            </div>
            <img src="${heroImg}" class="dp-sw-img" alt="${esc(name)}" />
          </div>
          <div class="dp-wrap" style="margin-top:24px;">
            <div class="dp-grid3">${p.trust.map((t, i) => `<div class="dp-card" style="padding:14px;"><div style="font-size:0.68rem;font-weight:700;color:#71717a;">0${i + 1}</div><div style="font-weight:800;font-size:1.05rem;color:#111;margin-top:2px;">${esc(t[0])}</div><div style="font-size:0.73rem;color:#52525b;">${esc(t[1])}</div></div>`).join('')}</div>
            ${brandsHtml}
            ${widgetHtml}
            ${extrasHtml}
            ${servicesHtml}
            ${galleryHtml}
            ${reviewsHtml}
            ${faqHtml}
            ${contactHtml}
          </div>
          ${footCard}${dockHtml}
        </div>`;
      return;
    }

    // 7. SICAK BUTİK (ORGANİK & ZANAAT)
    if (currentTemplate === 'Sıcak Butik') {
      frame.innerHTML = `
        <div class="dp-root th-boutique" style="${vars}">
          ${topBar}
          <div class="dp-bt-hero">
            <div class="dp-bt-arch"><img src="${heroImg}" alt="${esc(name)}" /></div>
            <span style="font-size:0.72rem;text-transform:uppercase;letter-spacing:0.18em;color:var(--sec-accent);font-weight:800;">✦ ${esc(sector)}</span>
            <h1 class="dp-h1">${esc(name)}</h1>
            <p style="font-size:0.94rem;color:#6c5047;max-width:480px;margin:0 auto 20px;">${esc(slogan)}</p>
            <a ${waLinkAttrs(waLink)} style="display:inline-flex;align-items:center;gap:8px;background:var(--sec-accent);color:#fff;text-decoration:none;padding:13px 26px;border-radius:999px;font-weight:700;font-size:0.86rem;box-shadow:0 10px 24px rgba(135,70,48,0.22);">${WA_SVG} ${esc(p.cta)}</a>
          </div>
          <div class="dp-wrap" style="margin-top:16px;">
            <div class="dp-grid3">${p.trust.map(t => `<div class="dp-card" style="padding:13px 8px;text-align:center;"><div style="font-weight:800;font-size:1rem;color:var(--sec-accent);">${esc(t[0])}</div><div style="font-size:0.71rem;color:#7a5b51;">${esc(t[1])}</div></div>`).join('')}</div>
            ${brandsHtml}
            ${widgetHtml}
            ${servicesHtml}
            ${extrasHtml}
            ${galleryHtml}
            ${reviewsHtml}
            ${faqHtml}
            ${contactHtml}
          </div>
          ${footCard}${dockHtml}
        </div>`;
      return;
    }

    // 8. HIZLI UYGULAMA (PRO MOBİL PROFİL)
    frame.innerHTML = `
      <div class="dp-root th-app" style="${vars}">
        ${topBar}
        <div class="dp-app-banner" style="background-image:url('${heroImg}')"></div>
        <div class="dp-app-prof">
          <div class="dp-card" style="padding:18px;">
            <div style="display:flex;align-items:center;gap:14px;">
              <div style="width:58px;height:58px;border-radius:18px;background:var(--sec-accent);color:#fff;font-size:1.5rem;font-weight:800;display:grid;place-items:center;flex-shrink:0;">${esc(mono)}</div>
              <div>
                <div style="font-weight:800;font-size:1.12rem;line-height:1.2;">${esc(name)} <span style="color:#0284c7;">✓</span></div>
                <div style="font-size:0.79rem;color:#64748b;margin-top:2px;">${esc(sector)} • ★ 4.9 (Onaylı İşletme)</div>
                <div style="font-size:0.74rem;color:#16a34a;font-weight:700;margin-top:3px;"><span class="dm-pulse"></span> Şimdi Açık • ${esc(hours)}</div>
              </div>
            </div>
            <p style="font-size:0.84rem;color:#475569;margin-top:12px;">${esc(slogan)}</p>
            <div class="dp-app-quick">
              <a ${waLinkAttrs(waLink)} style="background:#25d366;color:#052e16;">${WA_SVG} WhatsApp</a>
              <a href="${telLink}" style="background:var(--sec-accent);color:#fff;">Hemen Ara</a>
              <a href="${mapLink}" target="_blank" rel="noopener" style="background:#e2e8f0;color:#0f172a;">Yol Tarifi</a>
            </div>
          </div>
        </div>
        <div class="dp-wrap">
          ${widgetHtml}
          ${servicesHtml}
          ${extrasHtml}
          ${brandsHtml}
          ${galleryHtml}
          ${reviewsHtml}
          ${faqHtml}
          ${contactHtml}
        </div>
        ${footCard}${dockHtml}
      </div>`;
  };

  // 9. BAŞLANGIÇ SENKRONİZASYONU (MÜŞTERİ LİNKİ & ADMİN PANELİ)
  rebuildTemplatePills();

  const params = new URLSearchParams(location.search);
  const shortData = params.get('d');
  if (shortData) {
    const d = fromUrlB64(shortData);
    if (d && typeof d.t === 'number' && TPL_KEYS[d.t]) {
      window.selectTemplate(TPL_KEYS[d.t]);
      return;
    }
  }
  const legacyTpl = params.get('tpl');
  if (legacyTpl) {
    window.selectTemplate(legacyTpl);
  } else {
    window.selectTemplate(SECTOR_PRESETS[currentBuilderSector]?.defaultTpl || TPL_KEYS[0]);
  }
})();
