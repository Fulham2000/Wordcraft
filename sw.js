// Pitchword – Service Worker für die Webversion (Offline). Die iPhone-App braucht ihn nicht.
const C='pitchword-10';
const core=['/','/index.html','/manifest.webmanifest','/src/_analytics/portfolio.js','/src/_arcade/across-the-pond.js','/src/_arcade/engine.js','/src/_arcade/library.js','/src/_arcade/merge-conflict.js','/src/_arcade/pitch-duel.js','/src/_arcade/play.js','/src/_arcade/registry.js','/src/_arcade/speed-run.js','/src/_core/dashboard.js','/src/_sys/legal.js','/src/_sys/looks.js','/src/_sys/palette.js','/src/_sys/settings.js','/src/app.js','/src/content/ai.json','/src/content/bay.json','/src/content/biz.json','/src/content/categories.js','/src/content/code.json','/src/content/growth.json','/src/content/meetings.json','/src/content/money.json','/src/content/pond.js','/src/content/product.json','/src/content/robots.json','/src/content/slang.json','/src/img/icons/bookbuilding.webp','/src/img/icons/bullhorn.webp','/src/img/icons/captable.webp','/src/img/icons/listing.webp','/src/img/icons/original.webp','/src/img/icons/roadshow.webp','/src/img/icons/underwriter.webp','/src/img/pw-founder.webp','/src/img/pw-robot.webp','/src/lib/dom.js','/src/lib/feedback.js','/src/lib/srs.js','/src/lib/store.js','/src/lib/valuation.js','/src/styles/app.css','/src/styles/styles.css','/src/styles/tokens.css','/privacy.html','/apple-touch-icon.png','/pw-icon-180.png','/pw-icon-192.png','/pw-icon-512.png','/src/_arcade/flow.js','/src/_arcade/quiz.js','/src/lib/daily.js'];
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
