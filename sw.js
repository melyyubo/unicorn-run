// 離線快取：App 本體先存在手機，沒網路也能開
const CACHE = 'unicorn-run-v50';
const SHELL = [
  './', './index.html', './manifest.webmanifest', './css/style.css', './css/fonts/cherrybombone.woff2', './css/fonts/chewy.woff2', './css/fonts/bagelfatone.woff2',
  './js/data.js', './js/plan.js', './js/videos.js', './js/art.js', './js/fit.js', './js/coros.js', './js/push.js', './js/sync.js', './js/theme.js', './js/music.js', './js/share.js', './js/route.js', './js/day.js', './js/year.js', './js/social.js', './js/app.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== 'thumbs').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // 雲端同步不快取
  if (url.hostname.endsWith('supabase.co') || url.hostname.includes('coros')) return;
  // 影片縮圖：有快取就先用
  if (url.hostname === 'i.ytimg.com') {
    e.respondWith(caches.open('thumbs').then(async c => {
      const hit = await c.match(e.request);
      if (hit) return hit;
      try { const res = await fetch(e.request); if (res.ok || res.type === 'opaque') c.put(e.request, res.clone()); return res; }
      catch (err) { return new Response('', { status: 504 }); }
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  // App 本體：網路 1.5 秒內有回應就用最新版；網路卡或離線就直接用手機裡的版本
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request, { cache: 'no-cache' }).then(res => { if (res.ok) c.put(e.request, res.clone()); return res; }).catch(() => null);
    if (!hit) return (await net) || c.match('./index.html');
    const timeout = new Promise(r => setTimeout(() => r(null), 1500));
    return (await Promise.race([net, timeout])) || hit;
  }));
});

// 推播通知：伺服器送來 {title, body, tag, url}
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (err) { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || '跑跑小咩', {
    body: d.body || '', tag: d.tag || 'ur', icon: './icons/icon-192.png', badge: './icons/icon-192.png', data: { url: d.url || './' },
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    const c = cs.find(x => 'focus' in x);
    return c ? c.focus() : self.clients.openWindow(e.notification.data && e.notification.data.url || './');
  }));
});
