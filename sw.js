// Pitchword – Service Worker für die Webversion (Offline). Die iPhone-App braucht ihn nicht.
const C='pitchword-4';
const core=['/','/index.html','/manifest.webmanifest','/src/app.js','/src/core/store.js','/src/core/srs.js','/src/core/valuation.js','/src/core/feedback.js','/src/core/legal.js',
 '/src/ui/tokens.css','/src/ui/app.css','/src/ui/dom.js','/src/ui/home.js','/src/ui/pages.js','/src/ui/play.js',
 '/src/games/registry.js','/src/games/_engine.js','/src/games/pitch-duel.js','/src/games/merge-conflict.js','/src/games/speed-run.js',
 '/src/content/categories.js','/src/content/ai.json','/src/content/biz.json','/src/content/growth.json','/src/content/slang.json','/src/content/product.json',
 '/src/content/code.json','/src/content/robots.json','/src/content/meetings.json','/src/content/money.json','/src/content/bay.json',
 '/src/img/pw-founder.webp','/src/img/pw-robot.webp','/privacy.html','/pw-icon-180.png','/pw-icon-192.png','/pw-icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(core.map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const key of await caches.keys())if((key.startsWith('wordcraft-springs-')||key.startsWith('pitchword-'))&&key!==C)await caches.delete(key);await self.clients.claim()})()));
// Netz zuerst, bei Ausfall aus dem Cache (Query wie ?v=1 wird für den Abgleich ignoriert)
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin||!core.includes(u.pathname))return;
 e.respondWith((async()=>{
  const cache=await caches.open(C);
  try{const r=await fetch(e.request);if(r.ok){cache.put(u.pathname,r.clone());return r}return (await cache.match(u.pathname))||r}
  catch{return (await cache.match(u.pathname))||new Response('Offline nicht verfügbar',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})}
 })());
});
