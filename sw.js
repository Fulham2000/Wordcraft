const C='wordcraft-springs-27';
const core=['/','/index.html','/engine.js','/wordcraft-packs.js','/wordcraft-backup.js','/springs.js','/wordcraft-cups.js','/charts.js','/springs.css','/apple-touch-icon.png','/mascot-180.png','/mascot-192.png','/mascot-512.png','/mascot-original-transparent.webp','/mascot-rebel-transparent.webp','/mascot-60s-ginger.webp','/mascot-60s-cateye.webp','/mascot-60s-outta.webp','/mascot-60s-groovy.webp','/mascot-60s-opart.webp','/mascot-60s-hound.webp','/manifest.webmanifest','/classic.html','/offline-ui-425.js','/theme-tests-434.js','/sentence-practice-425.js','/pdf-import.mjs','/pdf-pairs.mjs','/wordcraft-home-sharp-192.png','/wordcraft-home-sharp-180.png','/scene.svg','/still.svg','/vendor/pdf.min.mjs','/vendor/pdf.worker.min.mjs','/rudi-approved-v37-180.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(core.map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('wordcraft-springs-')&&key!==C)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener('message',e=>{if(e.data?.type==='RUDI_OFFLINE_STATUS')e.ports[0]?.postMessage({ready:true,version:'4.36',revision:'4.65.5'})});
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin||!core.includes(u.pathname))return;
 e.respondWith((async()=>{
  const cache=await caches.open(C);
  try{const response=await fetch(e.request);if(response.ok)return response;return (await cache.match(u.pathname))||response}
  catch{return (await cache.match(u.pathname))||new Response('Offline nicht verfügbar',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})}
 })());
});
