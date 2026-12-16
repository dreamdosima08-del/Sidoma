/* Sarp Sınır Kapısı — kullanıcı bildirimli yoğunluk kutusu
   Kullanım: <div data-sarp-durum></div> + <script src="/js/sarp-durum.js" defer></script>
   Veri: sarpdurum Worker (Cloudflare D1). Resmî veri değildir; son 3 saatin bildirimleri gösterilir. */
(function () {
  'use strict';
  var API = 'https://sarpdurum.dreamdosima08.workers.dev';
  var TIPLER = [['yaya', '🚶', 'Yaya'], ['arac', '🚗', 'Araç'], ['tir', '🚛', 'TIR']];
  var YONLER = { cikis: 'Türkiye → Gürcistan', giris: 'Gürcistan → Türkiye' };
  var BEKLEME = { 1: '15 dk altı', 2: '15–30 dk', 3: '30–60 dk', 4: '1–2 saat', 5: '2 saatten fazla' };
  var RENK = { 1: '#16a34a', 2: '#d97706', 3: '#dc2626' };
  var EMOJI = { 1: '🟢', 2: '🟡', 3: '🔴' };

  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function cihaz() {
    var c = ls('sarpCihaz');
    if (!c || !/^[a-f0-9]{32}$/.test(c)) {
      var a = new Uint8Array(16); (window.crypto || window.msCrypto).getRandomValues(a);
      c = Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); ls('sarpCihaz', c);
    }
    return c;
  }
  function el(t, cls, txt) { var e = document.createElement(t); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function sure(dk) { if (dk < 1) return 'az önce'; if (dk < 60) return dk + ' dk önce'; var s = Math.floor(dk / 60), d = dk % 60; return s + ' sa' + (d ? ' ' + d + ' dk' : '') + ' önce'; }
  function saat(ms) { var d = new Date(ms); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function olay(ad, p) { try { gtag('event', ad, p || {}); } catch (e) {} }

  var CSS = '.sd{font-family:inherit;background:#fff;border:1.5px solid #dce8dc;border-radius:16px;padding:14px;box-shadow:0 2px 12px rgba(0,0,0,.06);color:#1d2b20;margin-bottom:1.6rem}'
    + '.sd *{box-sizing:border-box}.sd-ust{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.sd-ust b{font-size:.95rem}.sd-nokta{width:9px;height:9px;border-radius:50%;background:#22c55e;flex:none;animation:sdn 2s infinite}'
    + '@keyframes sdn{0%{box-shadow:0 0 0 0 rgba(34,197,94,.5)}70%{box-shadow:0 0 0 7px rgba(34,197,94,0)}100%{box-shadow:0 0 0 0 rgba(34,197,94,0)}}'
    + '.sd-zaman{margin-left:auto;font-size:.7rem;color:#6b826e}.sd-sekme{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:12px 0 10px;background:#f0f4f0;padding:4px;border-radius:12px}'
    + '.sd-sekme button{font:inherit;font-size:.78rem;font-weight:700;border:0;border-radius:9px;padding:9px 6px;background:transparent;color:#4b5f4e;cursor:pointer}.sd-sekme button[aria-pressed=true]{background:#fff;color:#0f2318;box-shadow:0 1px 4px rgba(0,0,0,.1)}'
    + '.sd-satir{display:flex;align-items:center;gap:10px;padding:10px 2px;border-top:1px solid #eef2ee}.sd-satir:first-of-type{border-top:0}.sd-ik{font-size:1.35rem;width:30px;text-align:center;flex:none}'
    + '.sd-ad{font-weight:700;font-size:.88rem;min-width:44px}.sd-orta{flex:1;min-width:0}.sd-detay{font-size:.72rem;color:#6b826e;line-height:1.35}.sd-uyari{font-size:.7rem;color:#b45309;font-weight:600}'
    + '.sd-rozet{flex:none;font-size:.78rem;font-weight:800;color:#fff;border-radius:99px;padding:5px 11px}.sd-rozet.yok{background:#eef2ee;color:#6b826e;font-weight:700}'
    + '.sd-alt{font-size:.68rem;color:#6b826e;margin-top:8px;line-height:1.5}.sd-btn{font:inherit;width:100%;margin-top:10px;font-weight:800;font-size:.95rem;border:0;border-radius:12px;padding:13px;background:#0f2318;color:#fff;cursor:pointer}'
    + '.sd-btn[disabled]{opacity:.45;cursor:not-allowed}.sd-btn.iki{background:transparent;color:#4b5f4e;border:1.5px solid #dce8dc;font-weight:700;font-size:.85rem;padding:10px}'
    + '.sd-form{margin-top:12px;border-top:1.5px dashed #dce8dc;padding-top:12px}.sd-soru{font-size:.8rem;font-weight:800;margin:12px 0 6px}.sd-soru small{font-weight:500;color:#6b826e}'
    + '.sd-sec{display:grid;gap:6px}.sd-sec.s2{grid-template-columns:1fr 1fr}.sd-sec.s3{grid-template-columns:repeat(3,1fr)}.sd-sec.s5{grid-template-columns:repeat(3,1fr)}'
    + '.sd-sec button{font:inherit;font-size:.78rem;font-weight:700;padding:10px 6px;border-radius:11px;border:2px solid #dce8dc;background:#fff;color:#1d2b20;cursor:pointer;line-height:1.25}'
    + '.sd-sec button[aria-pressed=true]{border-color:#0f2318;background:#0f2318;color:#fff}.sd-sec button span{display:block;font-size:1.15rem}'
    + '.sd-msj{font-size:.78rem;margin-top:8px;font-weight:600}.sd-msj.h{color:#dc2626}.sd-msj.ok{color:#16a34a}.sd-gizli{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}'
    + '.sd-bos{background:#f6faf6;border:1px dashed #c8ddc8;border-radius:12px;padding:10px 12px;font-size:.78rem;color:#4b5f4e;margin-top:4px}';

  function kur(kok) {
    var durum = null, yon = ls('sarpYon') === 'giris' ? 'giris' : 'cikis', formAcik = false, acilis = 0;
    var sec = { an: null, yon: null, tip: null, durum: null, bekleme: null };
    kok.innerHTML = '';
    var kutu = el('div', 'sd'); kutu.setAttribute('aria-live', 'polite'); kok.appendChild(kutu);

    function ciz() {
      kutu.innerHTML = '';
      var ust = el('div', 'sd-ust'); ust.appendChild(el('span', 'sd-nokta'));
      ust.appendChild(el('b', null, 'Sarp\'ta şu an · son 3 saat'));
      ust.appendChild(el('span', 'sd-zaman', durum ? 'Güncellendi ' + saat(durum.an) : 'Yükleniyor…'));
      kutu.appendChild(ust);

      var sk = el('div', 'sd-sekme');
      Object.keys(YONLER).forEach(function (k) {
        var b = el('button', null, (k === 'cikis' ? '↗ Çıkış · ' : '↙ Giriş · ') + YONLER[k].replace(' → ', '→'));
        b.type = 'button'; b.setAttribute('aria-pressed', k === yon ? 'true' : 'false');
        b.addEventListener('click', function () { yon = k; ls('sarpYon', k); ciz(); });
        sk.appendChild(b);
      });
      kutu.appendChild(sk);

      if (!durum) { kutu.appendChild(el('div', 'sd-detay', 'Bildirimler yükleniyor…')); }
      else if (durum.hata) { kutu.appendChild(el('div', 'sd-bos', 'Bildirimler şu an alınamadı. Bağlantını kontrol edip biraz sonra yeniden dene.')); }
      else {
        var G = durum.gruplar.filter(function (g) { return g.yon === yon; });
        var toplam = G.reduce(function (s, g) { return s + g.sayi; }, 0);
        if (!toplam) {
          kutu.appendChild(el('div', 'sd-bos', 'Son 3 saatte bu yön için bildirim yok. Şu an Sarp\'taysan ya da az önce geçtiysen, ilk bildiren sen ol. Bildirim yoksa bu, kapının boş olduğu anlamına gelmez.'));
        }
        TIPLER.forEach(function (t) {
          var g = G.filter(function (x) { return x.tip === t[0]; })[0] || { sayi: 0 };
          var s = el('div', 'sd-satir');
          s.appendChild(el('span', 'sd-ik', t[1]));
          var o = el('div', 'sd-orta'); o.appendChild(el('div', 'sd-ad', t[2]));
          if (g.sayi) {
            var p = [];
            if (g.bekleme) p.push('bekleme ~' + BEKLEME[g.bekleme]);
            p.push(g.sayi + ' bildirim'); p.push('son: ' + sure(g.son_dk));
            o.appendChild(el('div', 'sd-detay', p.join(' · ')));
            var u = g.guven === 'tek' ? 'Tek bildirim, kesin bilgi değil' : g.guven === 'karisik' ? 'Bildirimler birbirinden farklı' : g.eski ? 'Son bildirim 2 saatten eski' : '';
            if (u) o.appendChild(el('div', 'sd-uyari', u));
          } else o.appendChild(el('div', 'sd-detay', 'Bildirim yok'));
          s.appendChild(o);
          var r = el('span', 'sd-rozet' + (g.sayi ? '' : ' yok'), g.sayi ? EMOJI[g.seviye] + ' ' + g.etiket : '—');
          if (g.sayi) r.style.background = RENK[g.seviye];
          s.appendChild(r);
          kutu.appendChild(s);
        });
        kutu.appendChild(el('div', 'sd-alt', 'Kullanıcı bildirimidir, resmî veri değildir. Yeni bildirimler daha çok sayılır; 3 saatten eski bildirimler gösterilmez.' + (durum.son24 ? ' Son 24 saatte ' + durum.son24 + ' kişi bildirdi.' : '')));
      }

      if (!formAcik) {
        var bb = el('button', 'sd-btn', '📍 Sarp\'tayım / az önce geçtim · Bildir'); bb.type = 'button';
        bb.addEventListener('click', function () { formAcik = true; acilis = Date.now(); sec = { an: null, yon: yon, tip: null, durum: null, bekleme: null }; ciz(); olay('sarp_form_ac'); });
        kutu.appendChild(bb);
      } else kutu.appendChild(form());
    }

    function secimler(baslik, alt, anahtar, liste, sinif) {
      var w = el('div');
      var q = el('div', 'sd-soru', baslik); if (alt) { q.appendChild(document.createTextNode(' ')); q.appendChild(el('small', null, alt)); }
      w.appendChild(q);
      var g = el('div', 'sd-sec ' + sinif);
      liste.forEach(function (x) {
        var b = el('button'); b.type = 'button';
        if (x[2]) { b.appendChild(el('span', null, x[2])); }
        b.appendChild(document.createTextNode(x[1]));
        b.setAttribute('aria-pressed', sec[anahtar] === x[0] ? 'true' : 'false');
        b.addEventListener('click', function () { sec[anahtar] = (anahtar === 'bekleme' && sec.bekleme === x[0]) ? null : x[0]; ciz(); });
        g.appendChild(b);
      });
      w.appendChild(g); return w;
    }

    var msj = null;
    function form() {
      var f = el('div', 'sd-form');
      f.appendChild(secimler('1. Durumun', null, 'an', [['sirada', 'Şu an sıradayım', '⏳'], ['gecti', 'Son 1 saatte geçtim', '✅']], 's2'));
      f.appendChild(secimler('2. Yön', null, 'yon', [['cikis', 'Türkiye → Gürcistan', '↗'], ['giris', 'Gürcistan → Türkiye', '↙']], 's2'));
      f.appendChild(secimler('3. Nasıl geçiyorsun?', null, 'tip', TIPLER.map(function (t) { return [t[0], t[2], t[1]]; }), 's3'));
      f.appendChild(secimler('4. Yoğunluk', null, 'durum', [[1, 'Akıcı', '🟢'], [2, 'Orta', '🟡'], [3, 'Yoğun', '🔴']], 's3'));
      f.appendChild(secimler('5. Ne kadar bekledin?', '(isteğe bağlı' + (sec.an === 'sirada' ? ', şimdiye kadar' : '') + ')', 'bekleme', [[1, '15 dk altı'], [2, '15–30 dk'], [3, '30–60 dk'], [4, '1–2 saat'], [5, '2 sa +']], 's5'));
      var gz = el('div', 'sd-gizli'); gz.setAttribute('aria-hidden', 'true');
      var hp = document.createElement('input'); hp.type = 'text'; hp.name = 'web'; hp.tabIndex = -1; hp.autocomplete = 'off'; gz.appendChild(hp); f.appendChild(gz);
      var tamam = sec.an && sec.yon && sec.tip && sec.durum;
      var gb = el('button', 'sd-btn', 'Bildirimi gönder'); gb.type = 'button'; gb.disabled = !tamam;
      gb.addEventListener('click', function () { gonder(gb, hp.value); });
      f.appendChild(gb);
      var vb = el('button', 'sd-btn iki', 'Vazgeç'); vb.type = 'button';
      vb.addEventListener('click', function () { formAcik = false; msj = null; ciz(); });
      f.appendChild(vb);
      if (msj) f.appendChild(el('div', 'sd-msj ' + msj[0], msj[1]));
      f.appendChild(el('div', 'sd-alt', 'Araç kullanıyorsan bildirimi durduğunda yap. Bildirimin kimliğini içermez ve 3 saat boyunca görünür.'));
      return f;
    }

    function gonder(btn, hp) {
      btn.disabled = true; btn.textContent = 'Gönderiliyor…';
      var govde = { an: sec.an, yon: sec.yon, tip: sec.tip, durum: sec.durum, bekleme: sec.bekleme, sure: Date.now() - acilis, web: hp };
      fetch(API + '/api/bildir', { method: 'POST', headers: { 'content-type': 'application/json', 'x-cihaz': cihaz() }, body: JSON.stringify(govde) })
        .then(function (r) { return r.json().then(function (j) { return [r.ok, j]; }); })
        .then(function (x) {
          if (!x[0] || !x[1].tamam) { msj = ['h', (x[1] && x[1].hata) || 'Gönderilemedi, tekrar dene.']; ciz(); return; }
          durum = x[1]; yon = sec.yon; ls('sarpYon', yon); formAcik = false; msj = null;
          olay('sarp_bildirim', { yon: sec.yon, tip: sec.tip, durum: sec.durum });
          ciz();
          var t = el('div', 'sd-msj ok', x[1].guncellendi ? 'Bildirimin güncellendi. Teşekkürler!' : 'Teşekkürler! Bildirimin 3 saat boyunca görünecek.');
          kutu.appendChild(t);
        })
        .catch(function () { msj = ['h', 'Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.']; ciz(); });
    }

    function yukle() {
      if (formAcik) return;
      fetch(API + '/api/durum').then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (j) { durum = j; ciz(); })
        .catch(function () { if (!durum) { durum = { hata: true, an: Date.now() }; ciz(); } });
    }
    ciz(); yukle();
    setInterval(function () { if (!document.hidden) yukle(); }, 60000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) yukle(); });
  }

  function basla() {
    if (!document.getElementById('sd-css')) { var s = document.createElement('style'); s.id = 'sd-css'; s.textContent = CSS; document.head.appendChild(s); }
    Array.prototype.forEach.call(document.querySelectorAll('[data-sarp-durum]'), kur);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla); else basla();
})();
