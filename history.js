// Finished workouts and per-exercise progress. An entry keeps only the sets that were marked done.
const HISTORY_LIMIT = 500;
const exerciseKey = exercise => exercise.bankId || bankForExercise(exercise)?.id || normalizeBankName(exercise.name);
const localDay = iso => { const d=new Date(iso); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const shortDate = iso => new Date(iso).toLocaleDateString('he-IL',{day:'numeric',month:'numeric'});
const longDate = iso => new Date(iso).toLocaleDateString('he-IL',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const validDate = entry => Number.isFinite(Date.parse(entry.date));
function buildHistoryEntry(completed){
  return {id:makeId(),date:new Date().toISOString(),program:state.programs.find(p=>p.id===state.activeProgramId)?.name||'',
    sets:completed.length,volume:completed.reduce((sum,set)=>sum+set.weight*set.reps,0),
    exercises:state.exercises.map(e=>({key:exerciseKey(e),name:e.name,sets:e.sets.filter(s=>s.done).map(s=>({w:s.weight,r:s.reps}))})).filter(e=>e.sets.length)};
}
const bestOf = (sets,field) => Math.max(0,...sets.map(set=>set[field]));
function progressPoints(key){
  return state.history.filter(validDate).flatMap(entry=>{
    const sets=(entry.exercises||[]).filter(e=>e.key===key).flatMap(e=>e.sets);
    return sets.length?[{date:entry.date,time:Date.parse(entry.date),sets,w:bestOf(sets,'w'),r:bestOf(sets,'r')}]:[];
  }).sort((a,b)=>a.time-b.time);
}
// Compare with earlier workouts only; a first workout sets the baseline and is no record.
function newRecords(entry){
  return entry.exercises.filter(e=>{ const past=progressPoints(e.key); if(!past.length)return false;
    const field=bestOf(e.sets,'w')||past.some(p=>p.w)?'w':'r'; return bestOf(e.sets,field)>Math.max(...past.map(p=>p[field])); }).map(e=>e.name);
}
let progressKey=null, chartWidth=0;
function renderProgress(){
  const names=new Map();
  for(const entry of state.history) for(const e of entry.exercises||[]) if(!names.has(e.key)) names.set(e.key,e.name);
  $('#progressSection').hidden=!names.size; if(!names.size) return;
  if(!names.has(progressKey)) progressKey=[...names.keys()].sort((a,b)=>progressPoints(b).length-progressPoints(a).length)[0];
  $('#progressExercise').replaceChildren(...[...names].map(([key,name])=>new Option(name,key,false,key===progressKey)));
  const points=progressPoints(progressKey), field=points.some(p=>p.w)?'w':'r', unit=field==='w'?'ק״ג':'חזרות';
  if(!points.length){ $('#progressTiles').innerHTML=''; $('#progressChart').innerHTML=''; return; }
  const first=points[0][field], last=points.at(-1)[field], best=Math.max(...points.map(p=>p[field])), change=last-first;
  const tile=(label,value)=>`<div><span>${label}</span><strong>${value}</strong></div>`;
  $('#progressTiles').innerHTML=tile('אחרון',`${numberText(last)} ${unit}`)+tile('שיא',`${numberText(best)} ${unit}`)+tile('שינוי מההתחלה',points.length<2?'—':`<bdi dir="ltr">${change>0?'+':change<0?'−':''}${numberText(Math.abs(change))}</bdi> ${unit}`);
  $('#chartTitle').textContent=field==='w'?'המשקל הכבד ביותר בכל אימון (ק״ג)':'הכי הרבה חזרות בסט, בכל אימון';
  $('#chartHint').textContent=points.length<2?'זו נקודת ההתחלה שלך. אחרי עוד אימון אחד יופיע כאן קו התקדמות.':'לחץ על הגרף כדי לראות את הפרטים של כל אימון.';
  drawProgress(points,field,unit);
}
function drawProgress(points,field,unit){
  const box=$('#progressChart'), W=box.clientWidth||320, H=210, L=42, R=30, T=30, B=30; chartWidth=W;
  const values=points.map(p=>p[field]), low=Math.min(...values), high=Math.max(...values);
  const step=[1,2.5,5,10,20,25,50,100,200].find(s=>(high-low+s)/s<=4)||500;
  let min=Math.max(0,Math.floor((low-step/2)/step)*step), max=Math.ceil((high+step/4)/step)*step; if(max<=min)max=min+step;
  const t0=points[0].time, span=points.at(-1).time-t0;
  const x=p=>span?L+(p.time-t0)/span*(W-L-R):(L+W-R)/2, y=v=>T+(max-v)/(max-min)*(H-T-B);
  let svg=''; for(let v=min;v<=max+1e-9;v+=step) svg+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="#1b344c"/><text x="${L-8}" y="${y(v)+4}" text-anchor="end">${numberText(v)}</text>`;
  svg+=`<path d="${points.map((p,i)=>(i?'L':'M')+x(p).toFixed(1)+' '+y(p[field]).toFixed(1)).join('')}" fill="none" stroke="#26d8ff" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
  const dots=points.length<=24?points:[points.at(-1)];
  svg+=dots.map(p=>`<circle cx="${x(p)}" cy="${y(p[field])}" r="4.5" fill="#26d8ff" stroke="#0a1c2f" stroke-width="2"/>`).join('');
  const end=points.at(-1);
  svg+=`<text class="value" x="${x(end)}" y="${y(end[field])-12}" text-anchor="middle">${numberText(end[field])}</text>`;
  svg+=span?`<text x="${L}" y="${H-6}">${shortDate(points[0].date)}</text><text x="${W-R}" y="${H-6}" text-anchor="end">${shortDate(end.date)}</text>`:`<text x="${x(end)}" y="${H-6}" text-anchor="middle">${shortDate(end.date)}</text>`;
  svg+=`<line id="chartCross" y1="${T}" y2="${H-B}" stroke="#8fa9c5" stroke-dasharray="3 3" visibility="hidden"/>`;
  box.innerHTML=`<svg viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="${escapeHtml($('#chartTitle').textContent)}: ${points.length} אימונים, מ-${numberText(values[0])} ל-${numberText(values.at(-1))}">${svg}</svg><div class="chart-tip" hidden></div>`;
  const tip=box.querySelector('.chart-tip'), cross=box.querySelector('#chartCross');
  const show=event=>{
    const at=event.clientX-box.getBoundingClientRect().left, p=points.reduce((a,b)=>Math.abs(x(b)-at)<Math.abs(x(a)-at)?b:a);
    cross.setAttribute('x1',x(p)); cross.setAttribute('x2',x(p)); cross.setAttribute('visibility','visible');
    tip.innerHTML=`<b>${numberText(p[field])} ${unit}</b>${shortDate(p.date)} · <bdi dir="ltr">${p.sets.map(setText).join(', ')}</bdi>`; tip.hidden=false;
    tip.style.maxWidth=W+'px'; tip.style.whiteSpace=p.sets.length>4?'normal':'nowrap';
    tip.style.left=Math.max(0,Math.min(W-tip.offsetWidth,x(p)-tip.offsetWidth/2))+'px';
  };
  const svgNode=box.querySelector('svg');
  svgNode.addEventListener('pointerdown',show); svgNode.addEventListener('pointermove',show);
  svgNode.addEventListener('pointerleave',event=>{ if(event.pointerType==='mouse'){tip.hidden=true;cross.setAttribute('visibility','hidden');} });
}
const setText = set => set.w?`${numberText(set.w)}×${set.r}`:`${set.r}`;
function renderHistory(openId){
  const entries=state.history.filter(validDate).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
  $('#historyEmpty').hidden=entries.length>0;
  $('#historyList').innerHTML=entries.map(entry=>`<details class="history-entry" data-entry="${escapeHtml(entry.id)}" ${entry.id===openId?'open':''}><summary><span>${escapeHtml(longDate(entry.date))}<small>${escapeHtml(entry.program||'אימון')} · ${entry.sets} סטים</small></span><b>${Math.round(entry.volume).toLocaleString()} ק״ג</b></summary>
    <ul class="history-sets">${(entry.exercises||[]).map(e=>`<li><span>${escapeHtml(e.name)}</span><span>${e.sets.map(setText).join(', ')}</span></li>`).join('')||'<li>לאימון הזה נשמר רק סיכום.</li>'}</ul>
    <div class="history-tools"><label>תאריך האימון<input type="date" data-entry-date value="${localDay(entry.date)}" max="${localDay(Date.now())}"></label><button type="button" class="danger-button" data-entry-delete>מחק</button></div></details>`).join('');
  renderProgress();
}
function startHistory(){
  // Entries from before this version have no id.
  state.history.forEach(entry=>{ entry.id ||= makeId(); });
  $('#historyButton').addEventListener('click',()=>{ state.history.forEach(entry=>{ entry.id ||= makeId(); }); openPeaksetDialog($('#historyDialog')); renderHistory(); });
  $('#progressExercise').addEventListener('change',event=>{ progressKey=event.target.value; renderProgress(); });
  $('#historyList').addEventListener('change',event=>{
    if(!event.target.matches('[data-entry-date]')) return;
    const entry=state.history.find(e=>e.id===event.target.closest('[data-entry]').dataset.entry), [y,m,d]=event.target.value.split('-').map(Number);
    if(!entry||!y) return;
    const date=new Date(entry.date); date.setFullYear(y,m-1,d); if(date>new Date()) return renderHistory(entry.id);
    entry.date=date.toISOString(); state.history.sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)); save(); renderHistory(entry.id);
  });
  $('#historyList').addEventListener('click',event=>{
    const button=event.target.closest('[data-entry-delete]'); if(!button) return;
    if(!button.dataset.sure){ button.dataset.sure='1'; button.textContent='לחץ שוב למחיקה'; setTimeout(()=>{ if(button.isConnected){ delete button.dataset.sure; button.textContent='מחק'; } },4000); return; }
    const id=button.closest('[data-entry]').dataset.entry; state.history=state.history.filter(e=>e.id!==id); save(); renderHistory(); toast('האימון נמחק מההיסטוריה');
  });
  window.addEventListener('resize',()=>{ if($('#historyDialog').open&&$('#progressChart').clientWidth!==chartWidth) renderProgress(); });
}
