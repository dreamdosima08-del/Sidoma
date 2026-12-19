/* Gezi Uygunluk Durumu — Artvin Rehberi
   Veri: Open-Meteo (forecast + marine). Puanlama yalnızca HAVA koşullarına dayanır;
   yol, tesis açıklığı ve güvenlik bilgisi değildir.
   Konum notu: bazı yerler için en yakın kaynaklı nokta (köy / ilçe merkezi) kullanılır,
   sıcaklık o yerin rakımına göre düzeltilir (Open-Meteo "elevation" parametresi). */
(function () {
  'use strict';

  var FOTO = '/foto/gezi/800/';
  // tip: seyir | yayla | gol | selale | kanyon | kis | sahil | doga
  // el: rakım (m) — sitede/kaynakta yazan değer; null ise Open-Meteo kendi arazi modelini kullanır
  // yak: true → koordinat yakın bir kaynaklı noktadan (yaklaşık)
  var YERLER = [
    { id: 'hatila', ad: 'Hatila Cam Seyir Terası', ilce: 'Merkez', tip: 'seyir', lat: 41.1858, lon: 41.7339, el: 490, foto: 'hatila-vadisi-cam-seyir-terasi', gezi: 'hatila-vadisi-cam-seyir-terasi' },
    { id: 'atatepe', ad: 'Atatepe', ilce: 'Merkez', tip: 'seyir', lat: 41.1833, lon: 41.8181, el: null, yak: true, gezi: 'atatepe' },
    { id: 'deriner', ad: 'Deriner Barajı Seyir Terası', ilce: 'Merkez', tip: 'seyir', lat: 41.1697, lon: 41.8703, el: null, foto: 'deriner-baraji-seyir-terasi', gezi: 'deriner-baraji-seyir-terasi' },
    { id: 'kafkasor', ad: 'Kafkasör Yaylası', ilce: 'Merkez', tip: 'yayla', lat: 41.1833, lon: 41.8181, el: 1250, yak: true, foto: 'kafkasor-yaylasi-ve-kent-ormani', gezi: 'kafkasor-yaylasi-ve-kent-ormani' },
    { id: 'atabari', ad: 'Atabarı Kayak Merkezi', ilce: 'Merkez', tip: 'kis', lat: 41.1833, lon: 41.8181, el: 1800, yak: true, gezi: 'atabari-kayak-merkezi' },
    { id: 'genya', ad: 'Genya Tepesi', ilce: 'Merkez', tip: 'seyir', lat: 41.1833, lon: 41.8181, el: 2000, yak: true, gezi: 'genya-tepesi' },
    { id: 'borcka-karagol', ad: 'Borçka Karagöl', ilce: 'Borçka', tip: 'gol', lat: 41.4786, lon: 41.8989, el: 1450, yak: true, foto: 'borcka-karagol', gezi: 'borcka-karagol' },
    { id: 'macahel', ad: 'Macahel (Camili)', ilce: 'Borçka', tip: 'doga', lat: 41.4786, lon: 41.8989, el: null, foto: 'macahel-camili-biyosfer-rezervi', gezi: 'macahel-camili-biyosfer-rezervi' },
    { id: 'savsat-karagol', ad: 'Şavşat Karagöl', ilce: 'Şavşat', tip: 'gol', lat: 41.3131, lon: 42.4670, el: null, yak: true, foto: 'savsat-karagol-ve-sahara-milli-parki', gezi: 'savsat-karagol-ve-sahara-milli-parki' },
    { id: 'sahara', ad: 'Sahara Yaylası', ilce: 'Şavşat', tip: 'yayla', lat: 41.217, lon: 42.450, el: null, yak: true, gezi: 'savsat-karagol-ve-sahara-milli-parki' },
    { id: 'yavuzkoy', ad: 'Yavuzköy Seyir Terası', ilce: 'Şavşat', tip: 'seyir', lat: 41.2297, lon: 42.3920, el: null, foto: 'yavuzkoy-seyir-terasi-ve-savsat-evi', gezi: 'yavuzkoy-seyir-terasi-ve-savsat-evi' },
    { id: 'cehennem', ad: 'Cehennem Deresi Kanyonu', ilce: 'Ardanuç', tip: 'kanyon', lat: 41.1331, lon: 42.0494, el: null, gezi: 'cehennem-deresi-kanyonu' },
    { id: 'curuspil', ad: 'Curuspil Yaylası', ilce: 'Ardanuç', tip: 'yayla', lat: 41.1219, lon: 42.1531, el: null, yak: true, gezi: 'curuspil-yaylasi-ve-kara-gol' },
    { id: 'mencuna', ad: 'Mençuna Şelalesi', ilce: 'Arhavi', tip: 'selale', lat: 41.254, lon: 41.353, el: 630, foto: 'mencuna', gezi: 'mencuna' },
    { id: 'cagcagan', ad: 'Çağçağan Şelalesi', ilce: 'Hopa', tip: 'selale', lat: 41.3670, lon: 41.4601, el: 1300, yak: true, gezi: 'cagcagan-selalesi' },
    { id: 'ciro', ad: 'Ciro Şelalesi', ilce: 'Yusufeli', tip: 'selale', lat: 41.017, lon: 41.400, el: 2400, yak: true, gezi: 'ciro-selalesi' },
    { id: 'kopmus', ad: 'Kopmuş Plajı', ilce: 'Hopa', tip: 'sahil', lat: 41.3903, lon: 41.4194, el: 5, yak: true, gezi: 'kopmus-plaji-ve-kamp-alani' },
    { id: 'arhavi-sahil', ad: 'Arhavi Sahili', ilce: 'Arhavi', tip: 'sahil', lat: 41.3492, lon: 41.3069, el: 19, gezi: 'arhavi' }
  ];

  var TIPLER = {
    seyir: { ad: 'Seyir', ikon: '🔭', renk: '#d0603c' },
    yayla: { ad: 'Yayla', ikon: '⛰️', renk: '#7a8f2c' },
    gol: { ad: 'Göl', ikon: '🏞️', renk: '#168e8b' },
    selale: { ad: 'Şelale', ikon: '💧', renk: '#2563eb' },
    kanyon: { ad: 'Kanyon', ikon: '🪨', renk: '#8a5a2c' },
    doga: { ad: 'Doğa', ikon: '🌲', renk: '#2c8a5a' },
    kis: { ad: 'Kış sporu', ikon: '🎿', renk: '#4f6db8' },
    sahil: { ad: 'Sahil', ikon: '🌊', renk: '#0e7490' }
  };

  var SAAT_BAS = 9, SAAT_BIT = 17; // gündüz gezi saatleri (dahil)
  var GUN = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  var AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  var HOURLY = 'temperature_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,cloud_cover,cloud_cover_low,visibility,wind_speed_10m,wind_gusts_10m,snowfall';
  var API = 'https://api.open-meteo.com/v1/forecast';
  var MARINE = 'https://marine-api.open-meteo.com/v1/marine';
  var CACHE_KEY = 'geziUygunV1', CACHE_SURE = 30 * 60 * 1000;

  // ---------- veri ----------
  function istek(yerler, rakimli) {
    var q = API + '?latitude=' + yerler.map(function (y) { return y.lat; }).join(',') +
      '&longitude=' + yerler.map(function (y) { return y.lon; }).join(',') +
      (rakimli ? '&elevation=' + yerler.map(function (y) { return y.el; }).join(',') : '') +
      '&hourly=' + HOURLY + '&timezone=Europe%2FIstanbul&forecast_days=5&past_days=2&wind_speed_unit=kmh';
    return fetch(q).then(function (r) { if (!r.ok) throw new Error('hava ' + r.status); return r.json(); })
      .then(function (j) { return Array.isArray(j) ? j : [j]; });
  }
  function denizIstek(yerler) {
    var q = MARINE + '?latitude=' + yerler.map(function (y) { return y.lat; }).join(',') +
      '&longitude=' + yerler.map(function (y) { return y.lon; }).join(',') +
      '&hourly=wave_height,sea_surface_temperature&timezone=Europe%2FIstanbul&forecast_days=5';
    return fetch(q).then(function (r) { if (!r.ok) throw new Error('deniz ' + r.status); return r.json(); })
      .then(function (j) { return Array.isArray(j) ? j : [j]; })
      .catch(function () { return yerler.map(function () { return null; }); });
  }
  function veriAl() {
    try {
      var c = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      if (c && Date.now() - c.t < CACHE_SURE && c.v === YERLER.length) return Promise.resolve(c.d);
    } catch (e) {}
    var A = YERLER.filter(function (y) { return y.el != null; });
    var B = YERLER.filter(function (y) { return y.el == null; });
    var S = YERLER.filter(function (y) { return y.tip === 'sahil'; });
    return Promise.all([istek(A, true), istek(B, false), denizIstek(S)]).then(function (r) {
      var d = {};
      A.forEach(function (y, i) { d[y.id] = { h: r[0][i].hourly }; });
      B.forEach(function (y, i) { d[y.id] = { h: r[1][i].hourly }; });
      S.forEach(function (y, i) { if (r[2][i] && r[2][i].hourly) d[y.id].m = r[2][i].hourly; });
      try { localStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), v: YERLER.length, d: d })); } catch (e) {}
      return d;
    });
  }

  // ---------- yardımcı ----------
  function bugunStr(ofs) {
    var t = new Date(Date.now() + 3 * 3600 * 1000 + (ofs || 0) * 86400000); // TR saati (UTC+3)
    return t.toISOString().slice(0, 10);
  }
  function gunAdi(iso, i) {
    if (i === 0) return 'Bugün';
    if (i === 1) return 'Yarın';
    var p = iso.split('-'); return GUN[new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])).getUTCDay()];
  }
  function tarihUzun(iso) {
    var p = iso.split('-'), d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
    return (+p[2]) + ' ' + AY[+p[1] - 1] + ' ' + GUN[d.getUTCDay()];
  }
  function idx(h, gun, bas, bit) {
    var r = [];
    for (var i = 0; i < h.time.length; i++) {
      var t = h.time[i];
      if (t.slice(0, 10) === gun) { var s = +t.slice(11, 13); if (s >= bas && s <= bit) r.push(i); }
    }
    return r;
  }
  function al(arr, ii) { return ii.map(function (i) { return arr[i]; }).filter(function (v) { return v != null; }); }
  function max(a) { return a.length ? Math.max.apply(null, a) : null; }
  function min(a) { return a.length ? Math.min.apply(null, a) : null; }
  function top(a) { return a.reduce(function (s, v) { return s + v; }, 0); }
  function ort(a) { return a.length ? top(a) / a.length : null; }
  function r1(v) { return Math.round(v * 10) / 10; }

  // ---------- puanlama ----------
  function puanla(y, veri, gun) {
    var h = veri.h, ii = idx(h, gun, SAAT_BAS, SAAT_BIT);
    if (!ii.length) return null;
    var ay = +gun.slice(5, 7), kis = (ay >= 11 || ay <= 4);
    var T = al(h.temperature_2m, ii), AT = al(h.apparent_temperature, ii), PP = al(h.precipitation_probability, ii),
      PR = al(h.precipitation, ii), WC = al(h.weather_code, ii), CC = al(h.cloud_cover, ii), CL = al(h.cloud_cover_low, ii),
      VIS = al(h.visibility, ii), GU = al(h.wind_gusts_10m, ii), SN = al(h.snowfall, ii);
    var o = {
      tmin: Math.round(min(T)), tmax: Math.round(max(T)), hmin: Math.round(min(AT)), hmax: Math.round(max(AT)),
      yagis: r1(top(PR)), olas: Math.round(max(PP) || 0), kar: r1(top(SN)), hamle: Math.round(max(GU) || 0),
      bulut: Math.round(ort(CC) || 0), alcak: Math.round(ort(CL) || 0), gorus: VIS.length ? Math.round(min(VIS)) : null
    };
    var p = 100, n = [], kapak = 100;
    var firtina = WC.some(function (c) { return c >= 95; });
    if (firtina) { kapak = Math.min(kapak, 20); n.push({ k: 'kotu', t: 'Gök gürültülü sağanak bekleniyor' }); }

    // yağış
    if (o.yagis >= 5) { p -= 45; n.push({ k: 'kotu', t: 'Gündüz ' + o.yagis + ' mm yağış' }); }
    else if (o.yagis >= 1) { p -= 25; n.push({ k: 'dikkat', t: 'Yer yer yağış (' + o.yagis + ' mm)' }); }
    else if (o.olas >= 60) { p -= 12; n.push({ k: 'dikkat', t: 'Yağış ihtimali %' + o.olas }); }

    // kar
    if (o.kar >= 1 && y.tip !== 'kis') { p -= o.kar >= 5 ? 35 : 20; n.push({ k: o.kar >= 5 ? 'kotu' : 'dikkat', t: 'Kar yağışı (' + o.kar + ' cm) — yol koşullarını kontrol et' }); }

    // rüzgâr
    if (o.hamle > 60) { p -= 50; n.push({ k: 'kotu', t: 'Sert rüzgâr, hamlede ' + o.hamle + ' km/sa' }); }
    else if (o.hamle > 45) { p -= 22; n.push({ k: 'dikkat', t: 'Rüzgârlı, hamlede ' + o.hamle + ' km/sa' }); }

    // soğuk / sıcak
    var yuksek = (y.el || 0) >= 1000 || y.tip === 'yayla' || y.tip === 'gol' || y.tip === 'kis';
    if (o.hmin < -12) { p -= 40; n.push({ k: 'kotu', t: 'Hissedilen sıcaklık ' + o.hmin + '°C' }); }
    else if (o.hmin < -5) { p -= 20; n.push({ k: 'dikkat', t: 'Çok soğuk, hissedilen ' + o.hmin + '°C' }); }
    else if (o.hmin < 2 && yuksek) { p -= 8; n.push({ k: 'dikkat', t: 'Soğuk, hissedilen ' + o.hmin + '°C — kalın giyin' }); }
    if (o.hmax >= 34) { p -= 20; n.push({ k: 'dikkat', t: 'Çok sıcak, hissedilen ' + o.hmax + '°C' }); }

    // seyir: görüş ve bulut
    if (y.tip === 'seyir') {
      if (o.gorus != null && o.gorus < 1000) { p -= 45; n.push({ k: 'kotu', t: 'Sis — görüş yer yer 1 km altına iniyor' }); }
      else if (o.gorus != null && o.gorus < 5000) { p -= 15; n.push({ k: 'dikkat', t: 'Pus — görüş yer yer ' + Math.round(o.gorus / 1000) + ' km' }); }
      if (o.alcak >= 80) { p -= 20; n.push({ k: 'dikkat', t: 'Alçak bulut yoğun — manzara kapanabilir' }); }
      else if (o.bulut >= 85) { p -= 10; n.push({ k: 'dikkat', t: 'Kapalı gökyüzü' }); }
      else if (o.bulut <= 30 && o.yagis < 1) { n.push({ k: 'iyi', t: 'Açık hava, manzara için iyi' }); }
    } else if (o.gorus != null && o.gorus < 500) { p -= 15; n.push({ k: 'dikkat', t: 'Yoğun sis' }); }

    // şelale: son 48 saat yağışı
    if (y.tip === 'selale') {
      var gecmis = idx(h, bugunStr(-2), 0, 23).concat(idx(h, bugunStr(-1), 0, 23));
      var g48 = r1(top(al(h.precipitation, gecmis)));
      o.g48 = g48;
      if (g48 >= 10) n.push({ k: 'bilgi', t: 'Son 2 günde ' + g48 + ' mm yağış: su gür olabilir, patika kaygan olabilir' });
    }
    // kanyon: ıslak zemin
    if (y.tip === 'kanyon' && o.yagis >= 1) { p -= 12; n.push({ k: 'dikkat', t: 'Islak ve taşlı patikalar kayganlaşabilir' }); }

    // kış sporu
    if (y.tip === 'kis') {
      if (kis) n.push({ k: 'bilgi', t: 'Pist ve telesiyejin açık olup olmadığını gitmeden tesisten teyit et' });
      if (kis && o.kar >= 1 && o.hamle <= 45) n.push({ k: 'iyi', t: 'Gündüz kar yağışı bekleniyor (' + o.kar + ' cm)' });
    }

    // sahil
    if (y.tip === 'sahil') {
      if (veri.m) {
        var mi = idx(veri.m, gun, SAAT_BAS, SAAT_BIT);
        var dalga = max(al(veri.m.wave_height, mi)), su = max(al(veri.m.sea_surface_temperature, mi));
        o.dalga = dalga != null ? r1(dalga) : null; o.su = su != null ? Math.round(su) : null;
        if (o.dalga != null) {
          if (o.dalga > 2) { p -= 45; n.push({ k: 'kotu', t: 'Dalga ' + o.dalga + ' m' }); }
          else if (o.dalga > 1.25) { p -= 18; n.push({ k: 'dikkat', t: 'Dalgalı deniz (' + o.dalga + ' m)' }); }
        }
        o.yuzme = (o.su != null && o.su >= 20 && o.dalga != null && o.dalga < 1 && o.tmax >= 22 && o.yagis < 1 && !firtina);
        n.push(o.yuzme ? { k: 'iyi', t: 'Deniz için hava ve deniz koşulları uygun görünüyor (su ' + o.su + '°C)' }
          : { k: 'bilgi', t: 'Denize girmek için ' + (o.su != null ? 'koşullar uygun görünmüyor (su ' + o.su + '°C)' : 'deniz verisi yok') });
      }
    }

    // yüksek dağ, kış ayları
    if ((y.el || 0) >= 2000 && kis) {
      kapak = Math.min(kapak, 55);
      n.push({ k: 'dikkat', t: 'Kış aylarında yüksek dağ: kar ve yol kapanması olabilir, deneyimsizler için önerilmez' });
    }

    p = Math.max(0, Math.min(p, kapak));
    if (!n.some(function (x) { return x.k === 'kotu' || x.k === 'dikkat'; }) && !n.some(function (x) { return x.k === 'iyi'; }))
      n.unshift({ k: 'iyi', t: 'Belirgin olumsuz hava beklenmiyor' });
    var durum = p >= 70 ? 'iyi' : p >= 40 ? 'dikkat' : 'kotu';
    return { p: p, durum: durum, o: o, n: n };
  }

  var ETIKET = { iyi: 'Uygun', dikkat: 'Dikkatli', kotu: 'Uygun değil' };
  var RENK = { iyi: '#16a34a', dikkat: '#d97706', kotu: '#dc2626' };

  // ---------- arayüz ----------
  var kok, durum = { gun: 0, tip: 'hepsi', veri: null, sonuc: {} };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function hesapla() {
    var g = bugunStr(durum.gun), r = {};
    YERLER.forEach(function (y) { if (durum.veri[y.id]) r[y.id] = puanla(y, durum.veri[y.id], g); });
    durum.sonuc = r;
  }
  function sirali(tip) {
    return YERLER.filter(function (y) { return durum.sonuc[y.id] && (tip === 'hepsi' || y.tip === tip); })
      .sort(function (a, b) { return durum.sonuc[b.id].p - durum.sonuc[a.id].p; });
  }

  function cizGunler() {
    var h = '';
    for (var i = 0; i < 5; i++) {
      var g = bugunStr(i);
      h += '<button class="gu-gun' + (i === durum.gun ? ' on' : '') + '" data-gun="' + i + '"><b>' + gunAdi(g, i) + '</b><span>' + (+g.slice(8, 10)) + ' ' + AY[+g.slice(5, 7) - 1].slice(0, 3) + '</span></button>';
    }
    kok.querySelector('.gu-gunler').innerHTML = h;
  }
  function cizTipler() {
    var h = '<button class="gu-tip' + (durum.tip === 'hepsi' ? ' on' : '') + '" data-tip="hepsi">Hepsi</button>';
    Object.keys(TIPLER).forEach(function (k) {
      if (!YERLER.some(function (y) { return y.tip === k; })) return;
      h += '<button class="gu-tip' + (durum.tip === k ? ' on' : '') + '" data-tip="' + k + '">' + TIPLER[k].ikon + ' ' + TIPLER[k].ad + '</button>';
    });
    kok.querySelector('.gu-tipler').innerHTML = h;
  }
  function ozetNeden(s) {
    var k = s.n.filter(function (x) { return x.k === 'kotu'; })[0] || s.n.filter(function (x) { return x.k === 'dikkat'; })[0] || s.n.filter(function (x) { return x.k === 'iyi'; })[0] || s.n[0];
    return k ? k.t : '';
  }
  function cizOzet() {
    var l = sirali('hepsi'), g = bugunStr(durum.gun);
    var say = { iyi: 0, dikkat: 0, kotu: 0 };
    l.forEach(function (y) { say[durum.sonuc[y.id].durum]++; });
    var ilk = l.slice(0, 5);
    var h = '<div class="gu-oz-bas"><div><small>' + esc(tarihUzun(g)) + ' · 09:00–17:00</small><h2>' + (durum.gun === 0 ? 'Bugün' : esc(gunAdi(g, durum.gun))) + ' hava açısından en uygun yerler</h2></div>' +
      '<div class="gu-say"><span style="--r:' + RENK.iyi + '">' + say.iyi + ' uygun</span><span style="--r:' + RENK.dikkat + '">' + say.dikkat + ' dikkatli</span><span style="--r:' + RENK.kotu + '">' + say.kotu + ' uygun değil</span></div></div><ol class="gu-ilk">';
    ilk.forEach(function (y, i) {
      var s = durum.sonuc[y.id];
      h += '<li><a href="#y-' + y.id + '"><i>' + (i + 1) + '</i><span class="gu-ilk-ad">' + esc(y.ad) + '<small>' + esc(y.ilce) + ' · ' + s.o.tmin + '° / ' + s.o.tmax + '° · ' + esc(ozetNeden(s)) + '</small></span><em style="background:' + RENK[s.durum] + '">' + ETIKET[s.durum] + '</em></a></li>';
    });
    kok.querySelector('.gu-ozet').innerHTML = h + '</ol>';
  }
  function cizKartlar() {
    var l = sirali(durum.tip), h = '';
    l.forEach(function (y) {
      var s = durum.sonuc[y.id], t = TIPLER[y.tip], o = s.o;
      var foto = y.foto ? '<img src="' + FOTO + y.foto + '-1.webp" alt="' + esc(y.ad) + '" loading="lazy" width="800" height="600">' : '<div class="gu-fotoyok" style="--k:' + t.renk + '">' + t.ikon + '</div>';
      var bilgi = '<span>🌡️ ' + o.tmin + '° / ' + o.tmax + '°</span><span>☔ ' + (o.yagis > 0 ? o.yagis + ' mm' : '%' + o.olas) + '</span><span>💨 ' + o.hamle + ' km/sa</span>' +
        (y.tip === 'seyir' && o.gorus != null ? '<span>👁️ ' + (o.gorus >= 10000 ? '10+ km' : r1(o.gorus / 1000) + ' km') + '</span>' : '') +
        (o.kar > 0 ? '<span>❄️ ' + o.kar + ' cm</span>' : '') +
        (o.dalga != null ? '<span>🌊 ' + o.dalga + ' m</span>' : '') + (o.su != null ? '<span>🐟 su ' + o.su + '°</span>' : '');
      var neden = s.n.map(function (x) { return '<li class="n-' + x.k + '">' + esc(x.t) + '</li>'; }).join('');
      h += '<article class="gu-kart" id="y-' + y.id + '">' +
        '<div class="gu-foto">' + foto + '<span class="gu-rozet" style="background:' + t.renk + '">' + t.ikon + ' ' + t.ad + '</span>' +
        '<span class="gu-durum" style="background:' + RENK[s.durum] + '">' + ETIKET[s.durum] + '</span></div>' +
        '<div class="gu-ic"><h3>' + esc(y.ad) + '</h3><p class="gu-alt">' + esc(y.ilce) + (y.el ? ' · ' + y.el.toLocaleString('tr-TR') + ' m' : '') + (y.yak ? ' · <abbr title="Hava verisi yakındaki kaynaklı bir noktadan alındı; sıcaklık rakıma göre düzeltildi.">yaklaşık konum</abbr>' : '') + '</p>' +
        '<div class="gu-bar"><i style="width:' + s.p + '%;background:' + RENK[s.durum] + '"></i></div><div class="gu-puan">Hava uygunluk puanı <b>' + s.p + '</b>/100</div>' +
        '<div class="gu-bilgi">' + bilgi + '</div><ul class="gu-neden">' + neden + '</ul>' +
        '<a class="gu-link" href="/gezi.html#' + y.gezi + '">Yer hakkında →</a></div></article>';
    });
    kok.querySelector('.gu-kartlar').innerHTML = h || '<p class="gu-bos">Bu türde yer yok.</p>';
  }
  function hepsi() { hesapla(); cizGunler(); cizTipler(); cizOzet(); cizKartlar(); }

  // ---------- sosyal medya kartı ----------
  function kartCiz(mod) {
    var W = 1080, H = mod === 'story' ? 1920 : 1350;
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0f2318'); g.addColorStop(1, '#1d3b2a');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(160,31,61,.22)'; x.beginPath(); x.arc(W - 80, 120, 360, 0, Math.PI * 2); x.fill();
    var gun = bugunStr(durum.gun), l = sirali(durum.tip).slice(0, mod === 'story' ? 7 : 5);
    var y0 = mod === 'story' ? 330 : 120; // story: üst satırlar TikTok/Reels arayüzünün altında kalmasın
    x.textBaseline = 'alphabetic';
    x.fillStyle = '#f3b8c4'; x.font = '700 34px "Plus Jakarta Sans",sans-serif';
    x.fillText(tarihUzun(gun).toLocaleUpperCase('tr-TR'), 80, y0);
    x.fillStyle = '#fff'; x.font = '400 112px "Bebas Neue",sans-serif';
    x.fillText('GEZİ UYGUNLUK', 80, y0 + 110);
    x.font = '400 64px "Bebas Neue",sans-serif'; x.fillStyle = 'rgba(255,255,255,.8)';
    x.fillText((durum.tip === 'hepsi' ? 'ARTVİN' : TIPLER[durum.tip].ad.toLocaleUpperCase('tr-TR')) + ' · HAVA AÇISINDAN', 80, y0 + 185);
    var yy = y0 + 250, sat = mod === 'story' ? 150 : 158;
    l.forEach(function (y, i) {
      var s = durum.sonuc[y.id];
      x.fillStyle = 'rgba(255,255,255,.07)'; yuvarlak(x, 60, yy, W - 120, sat - 20, 26); x.fill();
      x.fillStyle = RENK[s.durum]; x.beginPath(); x.arc(118, yy + (sat - 20) / 2, 22, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#fff'; x.font = '800 44px "Plus Jakarta Sans",sans-serif';
      x.fillText(kisalt(x, y.ad, 640), 165, yy + 60);
      x.fillStyle = 'rgba(255,255,255,.72)'; x.font = '500 30px "Plus Jakarta Sans",sans-serif';
      x.fillText(kisalt(x, y.ilce + ' · ' + ozetNeden(s), 640), 165, yy + 104);
      x.textAlign = 'right'; x.fillStyle = '#fff'; x.font = '400 64px "Bebas Neue",sans-serif';
      x.fillText(s.o.tmax + '°', W - 90, yy + 66);
      x.fillStyle = RENK[s.durum]; x.font = '800 26px "Plus Jakarta Sans",sans-serif';
      x.fillText(ETIKET[s.durum].toLocaleUpperCase('tr-TR'), W - 90, yy + 104);
      x.textAlign = 'left';
      yy += sat;
    });
    var alt = mod === 'story' ? H - 260 : H - 110;
    x.fillStyle = 'rgba(255,255,255,.55)'; x.font = '500 26px "Plus Jakarta Sans",sans-serif';
    x.fillText('09:00–17:00 tahmini · Veri: Open-Meteo · Yol durumunu ayrıca kontrol et', 80, alt);
    x.fillStyle = '#86efac'; x.font = '800 36px "Plus Jakarta Sans",sans-serif';
    x.fillText('artvinrehber.com/gezi-uygunluk', 80, alt + 56);
    return c;
  }
  function yuvarlak(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  function kisalt(x, s, w) { if (x.measureText(s).width <= w) return s; while (s.length > 3 && x.measureText(s + '…').width > w) s = s.slice(0, -1); return s + '…'; }

  function kartAc(mod) {
    var kutu = kok.querySelector('.gu-kartonizle');
    var hazir = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    hazir.then(function () {
      var c = kartCiz(mod);
      c.toBlob(function (b) {
        var u = URL.createObjectURL(b), ad = 'artvin-gezi-uygunluk-' + bugunStr(durum.gun) + '-' + mod + '.png';
        kutu.innerHTML = '<img src="' + u + '" alt="Gezi uygunluk paylaşım kartı"><a class="gu-btn" download="' + ad + '" href="' + u + '">⬇️ PNG indir</a>';
        kutu.hidden = false;
        if (window.gtag) gtag('event', 'gezi_kart', { mod: mod });
      }, 'image/png');
    });
  }

  function baslat() {
    kok = document.querySelector('[data-gezi-uygunluk]');
    if (!kok) return;
    kok.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.gun != null) { durum.gun = +b.dataset.gun; hepsi(); }
      else if (b.dataset.tip) { durum.tip = b.dataset.tip; cizTipler(); cizKartlar(); }
      else if (b.dataset.kart) kartAc(b.dataset.kart);
    });
    veriAl().then(function (d) {
      durum.veri = d; kok.classList.remove('yukleniyor'); hepsi();
      var s = kok.querySelector('.gu-saat'); if (s) s.textContent = 'Güncellendi: ' + new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
    }).catch(function () {
      kok.classList.remove('yukleniyor');
      kok.querySelector('.gu-ozet').innerHTML = '<p class="gu-bos">Hava verisine şu an ulaşılamadı. Biraz sonra sayfayı yenile.</p>';
    });
  }
  window.GeziUygunluk = { YERLER: YERLER, puanla: puanla, kartCiz: kartCiz };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', baslat); else baslat();
})();
