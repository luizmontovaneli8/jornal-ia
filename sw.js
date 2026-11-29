// Gazeta da IA — service worker
// Notícias e página: busca na rede primeiro (sempre a edição mais nova) e usa a cópia salva se estiver sem internet.
// Ícones e arquivos fixos: usa a cópia salva.
const CACHE = 'gazeta-v2';
const RAW = 'https://raw.githubusercontent.com/luizmontovaneli8/jornal-ia/main/edicoes.json';
const BASE = ['/', '/index.html', '/edicoes.json', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', '/apple-touch-icon.png', '/favicon.png'];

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

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (req.url === RAW) {
    e.respondWith(
      fetch(req, { cache: 'no-store' })
        .then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(RAW, copy)); return res; })
        .catch(() => caches.match(RAW))
    );
    return;
  }
  if (url.origin !== location.origin) return;

  const fresh = req.mode === 'navigate' || url.pathname === '/' || url.pathname.endsWith('.html') || url.pathname.endsWith('.json');
  if (fresh) {
    e.respondWith(
      fetch(req, { cache: 'no-store' })
        .then(res => {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req.mode === 'navigate' ? '/' : req, copy));
          return res;
        })
        .catch(() => caches.match(req.mode === 'navigate' ? '/' : req).then(r => r || caches.match('/index.html')))
    );
    return;
  }
  e.respondWith(caches.match(req).then(r => r || fetch(req)));
});
