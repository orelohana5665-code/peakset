// Workouts stay on this device; the backup screen moves them between devices.
function setStorageStatus(ok){ const el=$('#syncStatus'); el.textContent=ok?'נשמר בטלפון הזה':'השמירה בדפדפן חסומה. האימון יימחק בסגירה.'; el.classList.toggle('warn',!ok); }
function markWorkoutChanged(){ setStorageStatus(store.setItem(STORAGE_KEY, JSON.stringify(state))); }
setStorageStatus(store.setItem(STORAGE_KEY, JSON.stringify(state)));
navigator.storage?.persist?.().catch(()=>{});

// Backup: copy everything out, or paste a backup in.
let importCandidate=null;
const describeWorkout=w=>`${w.programs.length} אימונים, ${w.programs.reduce((n,p)=>n+p.exercises.length,0)} תרגילים, ${w.programs.reduce((n,p)=>n+p.exercises.reduce((m,e)=>m+e.sets.length,0),0)} סטים, ${w.history.length} אימונים בהיסטוריה`;
function resetImport(){ importCandidate=null; $('#applyImportButton').hidden=true; $('#importStatus').textContent=''; }
$('#backupButton').addEventListener('click',()=>{ resetImport(); $('#importText').value=''; $('#importFile').value=''; openPeaksetDialog($('#backupDialog')); });
$('#copyBackupButton').addEventListener('click',async()=>{
  save.local();
  const text=JSON.stringify({peakset:1,exportedAt:new Date().toISOString(),workout:state});
  try { await navigator.clipboard.writeText(text); $('#importStatus').textContent='הגיבוי הועתק. הדבק אותו בפתק או בקובץ.'; }
  catch { $('#importText').value=text; $('#importText').select(); $('#importStatus').textContent='לא ניתן להעתיק אוטומטית. הגיבוי מוצג בתיבה, העתק אותו משם.'; }
});
$('#importText').addEventListener('input',resetImport);
$('#importFile').addEventListener('change',async event=>{ const file=event.target.files[0]; if(!file)return; $('#importText').value=await file.text(); resetImport(); checkImport(); });
function checkImport(){
  resetImport();
  let raw=null; try { raw=JSON.parse($('#importText').value); } catch {}
  const clean=raw&&cleanWorkout(raw);
  if(!clean){ $('#importStatus').textContent='זה לא נראה כמו גיבוי מלא של PEAKSET. שום דבר לא השתנה.'; return; }
  importCandidate=clean;
  $('#importStatus').textContent=`נמצאו: ${describeWorkout(clean)}. הטעינה תחליף את מה שמוצג עכשיו, והמצב הנוכחי יישמר לשחזור.`;
  $('#applyImportButton').hidden=false;
}
$('#checkImportButton').addEventListener('click',checkImport);
$('#applyImportButton').addEventListener('click',()=>{
  if(!importCandidate)return;
  store.setItem(`peakset-recovery-backup:${Date.now()}`,JSON.stringify(state));
  state=normalizeState(importCandidate); importCandidate=null;
  save(); renderWorkout(); closePeaksetTo(0); toast('הגיבוי נטען');
});
