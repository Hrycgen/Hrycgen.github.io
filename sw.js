// 星梦网站版图片解码：仓库经连接器只能存 UTF-8 文本，图片以 base64 文本存放，
// 这里拦截图片请求、取 .b64 解码后按原格式返回，页面与空间版完全一致。
const TYPES = { jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', png: 'image/png' };
self.addEventListener('install', (e) => { self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  const m = url.pathname.match(/\/assets\/[^/]+\.(jpg|jpeg|webp|png)$/);
  if (!m || url.origin !== self.location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open('xingmeng-img-v1');
    const hit = await cache.match(e.request);
    if (hit) return hit;
    const res = await fetch(url.pathname + '.b64');
    if (!res.ok) return res;
    const b64 = (await res.text()).trim();
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const out = new Response(bytes, { headers: { 'Content-Type': TYPES[m[1]], 'Cache-Control': 'public, max-age=31536000, immutable' } });
    cache.put(e.request, out.clone()).catch(() => {});
    return out;
  })());
});
