// iOS gives a Home Screen icon its own empty storage. The icon does keep the page address, so the
// workout travels in the part after '#', which the browser never sends to the server.
const TRANSFER_PREFIX='#workout=', TRANSFER_LIMIT=60000;
const isHomeScreenApp=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
const isAppleMobile=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
// With a manifest, iOS opens its start_url and drops the address, so only other systems get one.
if(!isAppleMobile){ const link=document.createElement('link'); link.rel='manifest'; link.href='manifest.webmanifest'; document.head.append(link); }

const throughStream=async(bytes,stream)=>new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
async function packWorkout(){
  save.local();
  const {logoImage,...settings}=state.settings||{};
  const bytes=await throughStream(new TextEncoder().encode(JSON.stringify({...state,settings})),new CompressionStream('deflate-raw'));
  let binary=''; for(const byte of bytes)binary+=String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
async function unpackWorkout(text){
  const bytes=Uint8Array.from(atob(text.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
  return cleanWorkout(JSON.parse(new TextDecoder().decode(await throughStream(bytes,new DecompressionStream('deflate-raw')))));
}
const clearTransfer=()=>{ if(location.hash.startsWith(TRANSFER_PREFIX))history.replaceState(null,'',location.pathname+location.search); };
let transferReady=false;
async function prepareTransfer(){
  const status=$('#transferStatus');
  if(isHomeScreenApp){ status.textContent='האפליקציה כבר פתוחה ממסך הבית. האימון נשמר כאן.'; return; }
  try {
    const text=await packWorkout();
    if(text.length>TRANSFER_LIMIT)throw 0;
    history.replaceState(null,'',location.pathname+location.search+TRANSFER_PREFIX+text);
    transferReady=true;
    status.textContent=`האימון מוכן למעבר: ${describeWorkout(state)}. עכשיו הוסף למסך הבית.`;
  } catch {
    transferReady=false; clearTransfer();
    status.textContent='לא ניתן להעביר את האימון אוטומטית. העתק גיבוי, הוסף למסך הבית וטען אותו שם.';
  }
}
// Import once, and only into storage that had no workout, so later launches never overwrite progress.
async function receiveTransfer(){
  if(!location.hash.startsWith(TRANSFER_PREFIX))return;
  const text=location.hash.slice(TRANSFER_PREFIX.length);
  if(store.getItem(TRANSFER_PENDING)!=='1'){ if(!isHomeScreenApp)clearTransfer(); return; }
  let clean=null; try { clean=await unpackWorkout(text); } catch {}
  store.setItem(TRANSFER_PENDING,'0');
  if(!clean){ toast('העברת האימון לא הצליחה. טען גיבוי מההגדרות'); return; }
  state=normalizeState(clean); save(); applyLogo(); renderWorkout(); toast('האימון שלך הועבר לכאן');
}
$('#homeScreenButton').addEventListener('click',prepareTransfer);
const saveBeforeTransfer=markWorkoutChanged;
markWorkoutChanged=()=>{ saveBeforeTransfer(); if(transferReady)prepareTransfer(); };
receiveTransfer();
