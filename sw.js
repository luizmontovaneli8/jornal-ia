// Radar.ia — guarda o site no celular para abrir rápido; as notícias sempre vêm frescas da internet.
const CACHE = 'radar-v10';
const API = 'https://api.github.com/repos/luizmontovaneli8/jornal-ia/contents/edicoes.json?ref=main';
const RAW = 'https://raw.githubusercontent.com/luizmontovaneli8/jornal-ia/main/edicoes.json';
const BASE = ['./', 'index.html', 'edicoes.json', 'manifest.webmanifest', 'icon.svg', 'logo.svg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// internet primeiro; se estiver sem sinal, usa a última cópia guardada
const fresco = (req, chave) => fetch(req, { cache: 'no-store' }).then(r => {
  const copia = r.clone();
  caches.open(CACHE).then(c => c.put(chave, copia));
  return r;
}).catch(() => caches.match(chave));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (e.request.url === RAW) { e.respondWith(fresco(e.request, RAW)); return; }
  if (e.request.url === API) { e.respondWith(fresco(e.request, API)); return; }
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (e.request.mode === 'navigate') { e.respondWith(fresco(e.request, './').then(r => r || caches.match('index.html'))); return; }
  if (url.pathname.endsWith('.json')) { e.respondWith(fresco(e.request, url.pathname)); return; }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
