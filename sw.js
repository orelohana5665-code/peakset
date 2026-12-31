// Network first, cached copy when offline. Workout data never passes through here.
const CACHE='peakset-web-v1';
const CORE=['./','index.html','styles.css','app.js','storage.js','dialog-navigation.js','exercise-bank.js','exercise-visuals.js','sync.js','update.js','home-screen.js','transfer.js','history.js','logo-mark.png','logos/peak.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('peakset-web-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('version.json'))return;
  const image=/\.(webp|png)$/.test(u.pathname);
  const net=()=>fetch(e.request).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(CACHE).then(k=>k.put(e.request,c)));}return r;});
  e.respondWith(image?caches.match(e.request).then(h=>h||net()):net().catch(()=>caches.match(e.request,{ignoreSearch:true}).then(h=>h||caches.match('./'))));
});
