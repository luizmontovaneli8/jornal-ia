// Gazeta da IA — service worker
// Notícias e página: busca na rede primeiro (sempre a edição mais nova) e usa a cópia salva se estiver sem internet.
// Ícones e arquivos fixos: usa a cópia salva.
// Caminhos relativos: funciona na raiz de um domínio (Vercel) ou numa subpasta (GitHub Pages).
const CACHE = 'gazeta-v3';
const RAW = 'https://raw.githubusercontent.com/luizmontovaneli8/jornal-ia/main/edicoes.json';
const ROOT = self.registration.scope;
const BASE = ['./', 'index.html', 'edicoes.json', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'favicon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const networkFirst = (req, key) =>
  fetch(req, { cache: 'no-store' })
    .then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(key, copy)); return res; })
    .catch(() => caches.match(key).then(r => r || caches.match(ROOT)));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (req.url === RAW) { e.respondWith(networkFirst(req, RAW)); return; }
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.mode === 'navigate') { e.respondWith(networkFirst(req, ROOT)); return; }
  if (url.pathname.endsWith('.html') || url.pathname.endsWith('.json')) { e.respondWith(networkFirst(req, req)); return; }
  e.respondWith(caches.match(req).then(r => r || fetch(req)));
});
