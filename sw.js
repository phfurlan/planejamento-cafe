/* Deixa o site funcionar sem internet (só vale quando publicado no GitHub Pages). */
var VERSAO = 'plano-cafe-v2';
var ARQUIVOS = ['./', 'index.html', 'estilo.css', 'calculos.js', 'dados-exemplo.js', 'app.js', 'impressao.js', 'nuvem.js', 'config.js', 'manifest.json', 'icone.svg'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSAO).then(function (c) { return c.addAll(ARQUIVOS); }));
  self.skipWaiting();
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VERSAO; }).map(function (k) { return caches.delete(k); }));
  }));
  self.clients.claim();
});
// Tenta a internet primeiro (pega atualização); se estiver sem internet, usa o guardado.
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return; // nunca guarda chamadas à nuvem
  e.respondWith(
    fetch(e.request).then(function (r) {
      var copia = r.clone();
      caches.open(VERSAO).then(function (c) { c.put(e.request, copia); });
      return r;
    }).catch(function () { return caches.match(e.request); })
  );
});
