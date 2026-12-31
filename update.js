// Raise APP_VERSION together with version.json on every release.
const APP_VERSION = 2;
let latestVersion = APP_VERSION;
$('#appVersion').textContent = `גרסה ${APP_VERSION}`;
function showUpdateState(){
  const waiting = latestVersion > APP_VERSION;
  $('#updateBanner').hidden = !waiting;
  $('#updateBanner').textContent = 'יש גרסה חדשה. לחץ לעדכון';
  $('#updateHint').textContent = waiting ? 'יש גרסה חדשה. האימונים שלך נשמרים.' : 'טעינת הגרסה האחרונה. האימונים שלך נשמרים.';
  $('#updateAction').textContent = waiting ? 'עדכן' : 'רענן';
}
async function checkVersion(){ try { const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'}); if(r.ok) latestVersion=Number((await r.json()).version)||APP_VERSION; } catch {} showUpdateState(); }
async function updateApp(){
  if(!navigator.onLine) return toast('אין חיבור לאינטרנט. נסה שוב אחר כך.');
  saveLocal();
  const files=[...document.querySelectorAll('script[src],link[rel=stylesheet]')].map(e=>e.src||e.href);
  try { await Promise.all([location.pathname,...files].map(f=>fetch(f,{cache:'reload'}))); } catch {}
  location.reload();
}
$('#updateButton').addEventListener('click', updateApp);
$('#updateBanner').addEventListener('click', updateApp);
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible')checkVersion(); });
showUpdateState(); checkVersion();
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{});
