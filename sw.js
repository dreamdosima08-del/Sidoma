// ── Yol durumu push bildirimleri (Firebase Cloud Messaging) ──
try {
  importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js',
                'https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging-compat.js');
  firebase.initializeApp({apiKey:"AIzaSyDPPh1T_PLdfbuQdYbP-HXrnc3a5Nb1nzI",authDomain:"artvin-imece.firebaseapp.com",projectId:"artvin-imece",
    storageBucket:"artvin-imece.firebasestorage.app",messagingSenderId:"30297800879",appId:"1:30297800879:web:a36f3b4ad6ba54d8bed45a"});
  firebase.messaging(); // bildirimi gösterme ve tıklayınca sayfayı açma işini SDK yapar
} catch (e) { /* bildirim altyapısı yüklenemezse site normal çalışmaya devam eder */ }

const CACHE_NAME = 'artvinrehber-v87';
const GORSEL = 'artvinrehber-gorsel-v1';
const GORSEL_SINIR = 80;
// İlk ziyarette yalnız yolda en çok lazım olan sayfalar iner; kalanı gezildikçe kaydedilir.
const URLS = [
  '/',
  '/manifest.json',
  '/havas.html',
  '/dolmus.html',
  '/sehirici-dolmus.html',
  '/eczane-rehber.html',
  '/taksi.html'
];

self.addEventListener('install', function(e) {
  e.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      // Tek tek dene: biri alınamasa bile diğerleri kaydedilsin
      return Promise.allSettled(URLS.map(function(url) { return cache.add(url); }));
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function(e) {
  e.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(keys.filter(function(key) {
        return key !== CACHE_NAME && key !== GORSEL;
      }).map(function(key) { return caches.delete(key); }));
    })
  );
  self.clients.claim();
});

function kaydet(ad, istek, cevap, sinir) {
  if (!cevap || cevap.status !== 200 || cevap.type !== 'basic') return Promise.resolve();
  var kopya = cevap.clone();
  return caches.open(ad).then(function(c) {
    return c.put(istek, kopya).then(function() {
      if (!sinir) return;
      return c.keys().then(function(k) { // en eskileri at, telefonda yer kaplamasın
        return Promise.all(k.slice(0, Math.max(0, k.length - sinir)).map(function(x) { return c.delete(x); }));
      });
    });
  }).catch(function() {});
}

self.addEventListener('fetch', function(e) {
  var r = e.request;
  if (r.method !== 'GET' || r.headers.has('range')) return;
  if (new URL(r.url).origin !== self.location.origin) return; // hava, kur, reklam vb. dış istekler doğrudan gitsin

  // Görsel ve yazı tipi: kayıtlıysa hemen göster, arkada tazele
  if (r.destination === 'image' || r.destination === 'font') {
    e.respondWith(caches.match(r).then(function(kayitli) {
      var ag = fetch(r).then(function(c) { e.waitUntil(kaydet(GORSEL, r, c, GORSEL_SINIR)); return c; });
      if (kayitli) { e.waitUntil(ag.catch(function() {})); return kayitli; }
      return ag;
    }));
    return;
  }

  // Sayfa, kod ve veri: önce internet, yoksa kayıtlı hali
  e.respondWith(
    fetch(r).then(function(c) { e.waitUntil(kaydet(CACHE_NAME, r, c)); return c; }).catch(function() {
      return caches.match(r).then(function(k) {
        if (k) return k;
        if (r.mode === 'navigate') return caches.match(r, { ignoreSearch: true }).then(function(s) { return s || caches.match('/'); });
        return Response.error(); // veri yerine ana sayfa verme
      });
    })
  );
});
