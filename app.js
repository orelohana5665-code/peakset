const STORAGE_KEY = 'peakset-workout-v1';
const makeId = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);
const defaults = {
  startedAt: Date.now(),
  settings: {},
  exercises: [
    { id: makeId(), name: 'Barbell Bench Press', group: 'Chest · Compound', sets: [
      { id: makeId(), weight: 82.5, reps: 8, previousWeight: 80, previousReps: 8, done: false },
      { id: makeId(), weight: 82.5, reps: 8, previousWeight: 80, previousReps: 8, done: false },
      { id: makeId(), weight: 82.5, reps: 8, previousWeight: 80, previousReps: 7, done: false }
    ]},
    { id: makeId(), name: 'Incline Dumbbell Press', group: 'Chest · Upper', sets: [
      { id: makeId(), weight: 30, reps: 10, previousWeight: 30, previousReps: 10, done: false },
      { id: makeId(), weight: 30, reps: 10, previousWeight: 30, previousReps: 9, done: false },
      { id: makeId(), weight: 30, reps: 10, previousWeight: 28, previousReps: 10, done: false }
    ]},
    { id: makeId(), name: 'Cable Triceps Pushdown', group: 'Triceps · Isolation', sets: [
      { id: makeId(), weight: 25, reps: 12, previousWeight: 25, previousReps: 12, done: false },
      { id: makeId(), weight: 25, reps: 12, previousWeight: 25, previousReps: 11, done: false }
    ]}
  ], history: []
};

const programExercise = (name, group, setCount, reps, weight = 0, target = '', perSide = false, note = '') => ({
  id: makeId(), name, group, target, perSide, note,
  sets: Array.from({length:setCount},()=>({id:makeId(),weight,reps,previousWeight:weight,previousReps:reps,done:false}))
});
const buildOrelPrograms = () => [
  {id:'workout-a',name:'Workout A',exercises:[
    programExercise('האק סקוואט','Legs',3,10,22.5,'3 × 10',true),
    programExercise('מקרבים במכונה','Legs',3,0,0,'3 sets · reps open'),
    programExercise('פשיטת ברכיים','Quads',2,10,0,'2 × 10'),
    programExercise('כפיפת ברכיים לשריר האחורי','Hamstrings',3,10,0,'3 × 10–12'),
    programExercise('תאומים','Calves',3,10,40,'3 × 10'),
    programExercise('לחיצת חזה במכונה או חופשי','Chest',3,8,22.5,'3 × 8–10',true),
    programExercise('לחיצת חזה בשיפוע עליון','Upper Chest',3,8,20,'3 × 8–10',true),
    programExercise('פרפר','Chest',2,10,8,'2 × 10–12',true),
    programExercise('פשיטת מרפקים בכבל קרוס','Triceps',2,10,30,'2 × 10–12'),
    programExercise('לחיצה צרפתית עם כבל','Triceps',3,10,15,'3 × 10–12'),
    programExercise('כפיפות בטן בכבל קרוס','Core',3,15,22.5,'3 × 15–20')
  ]},
  {id:'workout-b',name:'Workout B',exercises:[
    programExercise('מתח עם משקל / פולי עליון רגיל','Back',3,0,0,'3 sets · max reps'),
    programExercise('חתירה במכונה','Back',3,8,0,'3 × 8–10'),
    programExercise('פול אובר / פולי עליון צמוד','Back',3,8,0,'3 × 8–10'),
    programExercise('לחיצת כתפיים עם משקולות יד','Shoulders',3,10,0,'3 × 10'),
    programExercise('הרחקות כתפיים','Shoulders',3,10,0,'3 × 10–12'),
    programExercise('פייס פול','Rear Delts',3,8,0,'3 × 8–10'),
    programExercise('כפיפת מרפקים בכבל קרוס','Biceps',3,8,0,'3 × 8–10'),
    programExercise('כפיפת מרפקים עם משקולות יד','Biceps',3,8,0,'3 × 8–10'),
    programExercise('אמות בסופינציה','Forearms',3,20,0,'3 × 20–30'),
    programExercise('אמות בפרונציה','Forearms',3,20,0,'3 × 20–30'),
    programExercise('כפיפות בטן בכבל קרוס','Core',3,20,0,'3 × 20–25')
  ]},
  {id:'main-workout',name:'Main Workout',exercises:[
    programExercise('האק סקוואט','Legs',3,10,70,'3 × 10',true),
    programExercise('כפיפת ברכיים הפוך / מקרבים','Legs',3,10,0,'3 × 10'),
    programExercise('לחיצת חזה במכונה או חופשי','Chest',3,8,25,'3 × 8–12',true,'Progress to 27.5 KG per side'),
    programExercise('מתח עם משקל / פולי עליון','Back',3,6,0,'3 × 6–10'),
    programExercise('לחיצת כתפיים עם משקולות יד','Shoulders',3,6,20,'3 × 6–10',true),
    programExercise('כפיפת מרפקים עם משקולות יד','Biceps',3,10,17.5,'3 × 10–12',true),
    programExercise('פשיטת מרפקים בכבל קרוס','Triceps',2,10,32.5,'2 × 10–15'),
    programExercise('כפיפות בטן בכבל קרוס','Core',3,20,22.5,'3 × 20–25')
  ]}
];

// New strength plan is additive: pre-existing programs and their recorded sets remain intact.
const STRENGTH_IDS=['strength-a-v1','strength-b-v1'];
function buildStrengthPrograms(){
  const preset=(id,sets,min,max,perSide=false)=>{
    const e=bankById(id);
    const note=e.equipment==='מוט אולימפי'?'משקל כולל המוט':id==='pull-up'?'משקל נוסף בלבד; ללא תוספת השאר 0':'';
    const exercise=programExercise(e.name,e.group,sets,min,0,`${sets} × ${min}–${max}`,perSide,note);
    exercise.bankId=id;
    exercise.sets.forEach(set=>{set.previousWeight=0;set.previousReps=0;});
    return exercise;
  };
  return [
    {id:STRENGTH_IDS[0],name:'Strength A',exercises:[
      preset('barbell-squat',3,6,8),preset('rdl',3,8,10),
      preset('leg-extension',2,10,15),preset('calf-raise',3,12,15),
      preset('barbell-bench',3,6,8),preset('incline-press',3,8,12,true),preset('triceps-pushdown',3,10,15)
    ]},
    {id:STRENGTH_IDS[1],name:'Strength B',exercises:[
      preset('pull-up',3,6,10),preset('barbell-row',3,8,10),
      preset('barbell-overhead',3,6,10),preset('lateral-raise',3,10,15,true),
      preset('face-pull',3,12,15),preset('dumbbell-curl',3,8,12,true),preset('wrist-curl',2,15,20,true)
    ]}
  ];
}

// Add the requested shoulder exercise only to the existing seven-exercise full-body plan.
// Preserve every original exercise and set (including current weights and completion flags).
function addFullBodyLateralRaise(snapshot) {
  const expected = ['barbell-squat','deadlift','calf-raise','pull-up','barbell-bench','dip','barbell-row'];
  const program = snapshot.programs?.find(item =>
    (item.splitSlot === 'full' || item.id === 'main-workout') &&
    !item.lateralRaiseAddedV1 &&
    item.exercises?.length === expected.length &&
    item.exercises.every((exercise,index) => bankForExercise(exercise)?.id === expected[index]));
  if (!program) return false;
  const entry = bankById('lateral-raise');
  if (!entry) return false;
  const exercise = programExercise(entry.name,entry.group,3,12,0,'3 × 12–15');
  exercise.bankId = entry.id;
  exercise.sets.forEach(set => { set.previousWeight=0; set.previousReps=0; });
  program.exercises.push(exercise);
  program.lateralRaiseAddedV1 = true;
  if (snapshot.activeProgramId === program.id) snapshot.exercises = program.exercises;
  return true;
}

const readLocal = key => { try { return JSON.parse(store.getItem(key) || 'null'); } catch { return null; } };
function normalizeState(input){
  const next=input?.exercises?input:structuredClone(defaults);
  next.settings={...defaults.settings,...(next.settings||{})};
  if(next.programVersion!==2){const previousPrograms=next.programs||[],updatedPrograms=buildOrelPrograms();updatedPrograms.forEach((program,programIndex)=>program.exercises.forEach((exercise,exerciseIndex)=>{const previous=previousPrograms[programIndex]?.exercises?.[exerciseIndex];if(previous?.sets)exercise.sets=previous.sets}));next.programVersion=2;next.programs=updatedPrograms;next.activeProgramId=updatedPrograms.some(program=>program.id===next.activeProgramId)?next.activeProgramId:'workout-a';next.exercises=next.programs.find(program=>program.id===next.activeProgramId).exercises}
  else{const activeProgram=next.programs?.find(program=>program.id===next.activeProgramId)||next.programs?.[0];if(activeProgram){next.activeProgramId=activeProgram.id;next.exercises=activeProgram.exercises}}
  const slots = {'workout-a':'A','workout-b':'B','main-workout':'full'};
  next.programs.forEach(program => { if (!program.splitSlot && slots[program.id]) program.splitSlot = slots[program.id]; });
  next.visibleProgramIds = Array.isArray(next.visibleProgramIds) ? next.visibleProgramIds.filter(id => next.programs.some(program => program.id === id)) : next.programs.map(program => program.id);
  // Do not re-add or re-show the presets on every reload; users can hide them.
  if(next.strengthPlanVersion!==1){
    const newPrograms=buildStrengthPrograms().filter(program=>!next.programs.some(existing=>existing.id===program.id));
    next.programs.push(...newPrograms);
    next.visibleProgramIds=[...new Set([...next.visibleProgramIds,...newPrograms.map(program=>program.id)])];
    next.strengthPlanVersion=1;
  }
  if (!next.visibleProgramIds.length) next.visibleProgramIds = [next.programs[0].id];
  if (!next.visibleProgramIds.includes(next.activeProgramId)) {
    next.activeProgramId = next.visibleProgramIds[0];
    next.exercises = next.programs.find(program => program.id === next.activeProgramId).exercises;
  }
  return next;
}
const beforeRecovery = readLocal(STORAGE_KEY);
if (beforeRecovery && !store.getItem('peakset-before-recovery-v1')) store.setItem('peakset-before-recovery-v1', JSON.stringify(beforeRecovery));
let state = normalizeState(cleanWorkout(readLocal(STORAGE_KEY)));
// Apply only on this device to the matching saved workout; keep a pre-change backup.
const preLateralRaise = JSON.stringify(state);
if (addFullBodyLateralRaise(state)) {
  store.setItem('peakset-before-lateral-raise-v1', preLateralRaise);
}
store.setItem(STORAGE_KEY,JSON.stringify(state));
let editingExerciseId = null;
const $ = selector => document.querySelector(selector);
const icon = name => `<svg class="ui-icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const exerciseList = $('#exerciseList');
const saveLocal = () => { const active=state.programs?.find(program=>program.id===state.activeProgramId);if(active)active.exercises=state.exercises;store.setItem(STORAGE_KEY, JSON.stringify(state)); };
const save = () => { saveLocal(); markWorkoutChanged(); };
save.local = saveLocal;
const escapeHtml = value => String(value).replace(/[&<>'"]/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]));
const numberText = value => Number(value) % 1 ? Number(value).toFixed(1) : String(Number(value));
const clamp = (value, min, max) => Math.min(max, Math.max(min, Number(value) || 0));
let toastTimeout;
function toast(message) { const el = $('#toast'); el.textContent = message; el.classList.add('show'); clearTimeout(toastTimeout); toastTimeout = setTimeout(() => el.classList.remove('show'), 2600); }

function renderProgramTabs(){const programs=state.programs||[];$('#programTabs').innerHTML=programs.filter(program=>state.visibleProgramIds.includes(program.id)).map(program=>`<button class="${program.id===state.activeProgramId?'active':''}" data-program="${program.id}" aria-pressed="${program.id===state.activeProgramId}">${escapeHtml(program.name)}</button>`).join('');const active=programs.find(program=>program.id===state.activeProgramId);if(active){$('#workoutTitle').textContent=active.name;$('#sessionLabel').textContent=`${active.name} · In progress`}}
function selectVisibleWorkout() {
  if (!state.visibleProgramIds.includes(state.activeProgramId)) {
    state.activeProgramId = state.visibleProgramIds[0];
    state.exercises = state.programs.find(program => program.id === state.activeProgramId).exercises;
  }
}
function showStrengthPlan(){
  save();
  if(!STRENGTH_IDS.every(id=>state.programs.some(program=>program.id===id))){
    state.programs.push(...buildStrengthPrograms().filter(program=>!state.programs.some(existing=>existing.id===program.id)));
  }
  state.visibleProgramIds=[...STRENGTH_IDS];
  selectVisibleWorkout();save();renderWorkout();
  if($('#manageWorkoutsDialog').open)renderWorkoutManager();
  toast('תוכנית Strength A/B מוצגת. האימונים הקודמים נשמרו.');
}
$('#strengthPlanButton').addEventListener('click',showStrengthPlan);
function applyWorkoutSplit(split) {
  if(split==='strength-ab')return showStrengthPlan();
  save();
  const slots = split === 'full' ? ['full'] : [...split];
  const ids = slots.map(slot => {
    let program = state.programs.find(item => item.splitSlot === slot);
    if (!program) {
      program = {id:makeId(),name:slot === 'full' ? 'Full Body' : `Workout ${slot}`,splitSlot:slot,exercises:[]};
      state.programs.push(program);
    }
    return program.id;
  });
  state.visibleProgramIds = ids;
  selectVisibleWorkout();
  save();renderWorkout();renderWorkoutManager();
  $('#workoutManagerStatus').textContent = 'החלוקה עודכנה. באימון ריק אפשר להוסיף תרגילים דרך Add exercise.';
}
function renderWorkoutManager() {
  $('#managedWorkoutList').innerHTML = state.programs.map(program => `<div class="managed-workout-row" data-managed-program="${escapeHtml(program.id)}"><label class="workout-visibility"><input type="checkbox" data-visibility="${escapeHtml(program.id)}" ${state.visibleProgramIds.includes(program.id)?'checked':''}><span>הצג</span></label><input class="managed-workout-name" data-name="${escapeHtml(program.id)}" value="${escapeHtml(program.name)}" maxlength="60" dir="auto" aria-label="שם האימון"><small>${program.exercises.length} תרגילים</small></div>`).join('');
  $('#newWorkoutSource').innerHTML = '<option value="">אימון ריק</option>' + state.programs.map(program => `<option value="${escapeHtml(program.id)}">${escapeHtml(program.name)}</option>`).join('');
  document.querySelectorAll('#splitOptions button').forEach(button => {
    const slots = button.dataset.split === 'full' ? ['full'] : [...button.dataset.split];
    const selected = state.programs.filter(program => state.visibleProgramIds.includes(program.id));
    const active = button.dataset.split==='strength-ab' ? selected.length===2&&STRENGTH_IDS.every(id=>selected.some(program=>program.id===id)) : selected.length === slots.length && slots.every(slot => selected.some(program => program.splitSlot === slot));
    button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));
  });
}
$('#manageWorkoutsButton').addEventListener('click', () => {renderWorkoutManager();$('#workoutManagerStatus').textContent='';openPeaksetDialog($('#manageWorkoutsDialog'));});
$('#closeManageWorkoutsButton').addEventListener('click', () => closePeaksetDialog($('#manageWorkoutsDialog')));
$('#doneManageWorkoutsButton').addEventListener('click', () => closePeaksetDialog($('#manageWorkoutsDialog')));
$('#splitOptions').addEventListener('click', event => { const button=event.target.closest('[data-split]');if(button)applyWorkoutSplit(button.dataset.split); });
$('#managedWorkoutList').addEventListener('change', event => {
  const input=event.target;
  if (input.dataset.visibility) {
    const id=input.dataset.visibility;
    if (!input.checked && state.visibleProgramIds.length === 1) {input.checked=true;$('#workoutManagerStatus').textContent='יש להשאיר לפחות אימון אחד פעיל.';return;}
    save();
    state.visibleProgramIds = input.checked ? [...state.visibleProgramIds,id] : state.visibleProgramIds.filter(item=>item!==id);
    selectVisibleWorkout();save();renderWorkout();renderWorkoutManager();
  } else if (input.dataset.name) {
    const program=state.programs.find(item=>item.id===input.dataset.name),name=input.value.trim();
    if (!program)return;
    if (!name){input.value=program.name;$('#workoutManagerStatus').textContent='שם האימון לא יכול להיות ריק.';return;}
    program.name=name;save();renderProgramTabs();
    $('#workoutManagerStatus').textContent='שם האימון נשמר.';
  }
});
$('#newWorkoutForm').addEventListener('submit', event => {
  event.preventDefault();const name=$('#newWorkoutName').value.trim();if(!name)return;
  save();
  const source=state.programs.find(program=>program.id===$('#newWorkoutSource').value);
  const exercises=source?structuredClone(source.exercises):[];
  exercises.forEach(exercise=>{exercise.id=makeId();exercise.sets.forEach(set=>{set.id=makeId();set.done=false;});});
  const program={id:makeId(),name,exercises};state.programs.push(program);state.visibleProgramIds.push(program.id);
  state.activeProgramId=program.id;state.exercises=program.exercises;save();renderWorkout();renderWorkoutManager();
  $('#newWorkoutName').value='';$('#workoutManagerStatus').textContent='האימון נוסף ונשמר. אפשר לערוך את התרגילים במסך האימון.';
});

let renamingProgramId = null;
$('#renameProgramButton').addEventListener('click', () => {
  const program = state.programs?.find(item => item.id === state.activeProgramId);
  if (!program) return;
  renamingProgramId = program.id;
  $('#programNameInput').value = program.name;
  $('#programNameInput').setCustomValidity('');
  openPeaksetDialog($('#programNameDialog'));
  $('#programNameInput').focus();
  $('#programNameInput').select();
});
const closeProgramNameDialog = () => closePeaksetDialog($('#programNameDialog'));
$('#closeProgramNameButton').addEventListener('click', closeProgramNameDialog);
$('#cancelProgramNameButton').addEventListener('click', closeProgramNameDialog);
$('#programNameInput').addEventListener('input', () => $('#programNameInput').setCustomValidity(''));
$('#programNameForm').addEventListener('submit', event => {
  event.preventDefault();
  const name = $('#programNameInput').value.trim();
  if (!name) {
    $('#programNameInput').setCustomValidity('Enter a workout name.');
    $('#programNameInput').reportValidity();
    return;
  }
  const program = state.programs?.find(item => item.id === renamingProgramId);
  if (!program) return;
  program.name = name;
  save();
  renderProgramTabs();
  closeProgramNameDialog();
  toast('Workout name saved');
});
$('#programTabs').addEventListener('click',event=>{const button=event.target.closest('[data-program]');if(!button||button.dataset.program===state.activeProgramId)return;save();const program=state.programs.find(item=>item.id===button.dataset.program);if(!program)return;state.activeProgramId=program.id;state.exercises=program.exercises;save();renderWorkout();toast(`${program.name} loaded`)});

// Reorder only the selected workout, retaining the original exercise and set objects.
function moveExerciseToPosition(exercises, exerciseId, position) {
  const current = exercises.findIndex(exercise => exercise.id === exerciseId);
  if (current < 0 || !Number.isInteger(position) || position < 1 || position > exercises.length || current === position - 1) return false;
  const [exercise] = exercises.splice(current, 1);
  exercises.splice(position - 1, 0, exercise);
  return true;
}
function renderExerciseOrder() {
  const program = state.programs.find(item => item.id === state.activeProgramId);
  $('#reorderWorkoutName').textContent = program?.name || 'האימון הנוכחי';
  const exercises = state.exercises;
  $('#reorderExercisesList').innerHTML = exercises.length ? exercises.map((exercise,index) => {
    const choices = exercises.map((_,position) => `<option value="${position+1}" ${position===index?'selected':''}>${position+1}</option>`).join('');
    return `<div class="reorder-exercise-row"><strong dir="auto">${escapeHtml(exercise.name)}</strong><label class="reorder-position"><span>מיקום</span><select data-reorder-id="${escapeHtml(exercise.id)}" aria-label="מיקום של ${escapeHtml(exercise.name)}">${choices}</select></label></div>`;
  }).join('') : '<p class="manager-help">אין עדיין תרגילים באימון הזה.</p>';
}
$('#reorderExercisesButton').addEventListener('click', () => {
  $('#reorderExercisesStatus').textContent = '';
  renderExerciseOrder();
  openPeaksetDialog($('#reorderExercisesDialog'));
});
$('#doneReorderExercisesButton').addEventListener('click', () => closePeaksetDialog($('#reorderExercisesDialog')));
$('#reorderExercisesList').addEventListener('change', event => {
  const select = event.target.closest('select[data-reorder-id]');
  if (!select) return;
  const id = select.dataset.reorderId;
  const position = Number(select.value);
  if (!moveExerciseToPosition(state.exercises, id, position)) return;
  save();
  renderWorkout();
  $('#reorderExercisesStatus').textContent = 'הסדר החדש נשמר.';
  [...$('#reorderExercisesList').querySelectorAll('select')].find(item => item.dataset.reorderId === id)?.focus({preventScroll:true});
});

function renderWorkout() {
  renderProgramTabs();
  if (typeof applyLogo === 'function' && document.readyState !== 'loading') applyLogo();
  // Keep the dialog current if reopened using browser history.
  if ($('#reorderExercisesDialog').open) renderExerciseOrder();
  if (!state.exercises.length) exerciseList.innerHTML = '<div class="empty-state"><strong>No exercises yet.</strong><br>Add your first exercise to start tracking.</div>';
  else exerciseList.innerHTML = state.exercises.map((exercise, exerciseIndex) => `
    <article class="exercise-card" data-exercise="${exercise.id}">
      <div class="exercise-head"><div><span class="exercise-index">${String(exerciseIndex + 1).padStart(2,'0')}</span><h2 dir="auto">${escapeHtml(exercise.name)}</h2><p>${escapeHtml(exercise.group || 'Custom exercise')}${exercise.target?`<span class="target-label">${escapeHtml(exercise.target)}</span>`:''}${exercise.perSide?'<span class="side-label">Per side</span>':''}</p>${exercise.note?`<small class="exercise-note">${escapeHtml(exercise.note)}</small>`:''}</div><button class="more-button" data-action="edit" aria-label="Edit ${escapeHtml(exercise.name)}">${icon('edit')}</button></div>
      ${exerciseVisualMarkup(exercise)}
      <div class="set-labels"><span>Set</span><span>Previous</span><span>KG</span><span>Reps</span><span></span></div>
      ${exercise.sets.map((set, setIndex) => `<div class="set-row ${set.done ? 'done' : ''}" data-set="${set.id}"><span class="set-number">${setIndex + 1}</span><span class="previous">${set.previousWeight?numberText(set.previousWeight):'—'} × ${set.previousReps||'—'}</span><input type="number" min="0" max="999" step="0.5" inputmode="decimal" value="${set.weight||''}" placeholder="—" data-field="weight" aria-label="Weight in kilograms, set ${setIndex + 1}"><input type="number" min="0" max="100" step="1" inputmode="numeric" value="${set.reps||''}" placeholder="—" data-field="reps" aria-label="Repetitions, set ${setIndex + 1}"><button data-action="toggle" aria-label="${set.done ? 'Mark set incomplete' : 'Mark set complete'}">${icon('check')}</button><button class="set-edit-action" data-action="edit-set" aria-label="עריכת סט ${setIndex + 1}" dir="rtl">${icon('edit')}<span>עריכת סט ${setIndex + 1}</span><small>משקל, חזרות או מחיקה</small></button></div>`).join('')}
      <div class="exercise-tools"><button data-action="add-weight">${icon('plus')}<span>2.5 KG</span></button><button data-action="add-rep">${icon('plus')}<span>1 rep</span></button><button data-action="add-set">${icon('plus')}<span>Add set</span></button></div>
    </article>`).join('');
  updateStats();
}

function updateStats() {
  const sets = state.exercises.flatMap(exercise => exercise.sets);
  const completed = sets.filter(set => set.done);
  const volume = completed.reduce((total, set) => total + set.weight * set.reps, 0);
  $('#completedStat').textContent = `${completed.length} / ${sets.length} sets`;
  $('#volumeStat').textContent = `${Math.round(volume).toLocaleString()} KG`;
  if (!sets.length || !completed.length) $('#coachText').textContent = 'Complete your sets to unlock a personalized progression suggestion.';
  else if (completed.length === sets.length) $('#coachText').textContent = 'All targets completed. Next time, add 2.5 KG to compound lifts or 1 rep to isolation work.';
  else $('#coachText').textContent = `${sets.length - completed.length} sets left. Keep the weight steady and finish with clean reps.`;
}

exerciseList.addEventListener('change', event => {
  const input = event.target.closest('input[data-field]'); if (!input) return;
  const card = input.closest('[data-exercise]'), row = input.closest('[data-set]');
  const exercise = state.exercises.find(item => item.id === card.dataset.exercise), set = exercise.sets.find(item => item.id === row.dataset.set);
  set[input.dataset.field] = input.dataset.field === 'weight' ? clamp(input.value, 0, 999) : clamp(input.value, 0, 100); save(); updateStats();
});

exerciseList.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]'); if (!button) return;
  const card = button.closest('[data-exercise]'), exercise = state.exercises.find(item => item.id === card.dataset.exercise);
  const action = button.dataset.action;
  if (action === 'edit') return openExerciseDialog(exercise);
  if (action === 'edit-set') return openSetDialog(exercise, button.closest('[data-set]').dataset.set);
  if (action === 'toggle') {
    const row = button.closest('[data-set]'), set = exercise.sets.find(item => item.id === row.dataset.set); set.done = !set.done; save(); renderWorkout();
  }
  if (action === 'add-set') { const last = exercise.sets.at(-1) || {weight:0,reps:8,previousWeight:0,previousReps:8}; exercise.sets.push({id:makeId(),weight:last.weight,reps:last.reps,previousWeight:last.weight,previousReps:last.reps,done:false}); save(); renderWorkout(); }
  if (action === 'add-weight') { exercise.sets.filter(set => !set.done).forEach(set => set.weight = clamp(set.weight + 2.5,0,999)); save(); renderWorkout(); toast(`Added 2.5 KG to ${exercise.name}`); }
  if (action === 'add-rep') { exercise.sets.filter(set => !set.done).forEach(set => set.reps = clamp(set.reps + 1,0,100)); save(); renderWorkout(); toast(`Added 1 rep to ${exercise.name}`); }
});

let editingSet = null;
function openSetDialog(exercise, setId) {
  const set = exercise.sets.find(item => item.id === setId);
  if (!set) return;
  editingSet = {exerciseId: exercise.id, setId};
  $('#setDialogTitle').textContent = `עריכת סט ${exercise.sets.indexOf(set) + 1}`;
  $('#setExerciseName').textContent = exercise.name;
  $('#setWeight').value = set.weight;
  $('#setReps').value = set.reps;
  $('#setDone').checked = set.done;
  openPeaksetDialog($('#setDialog'));
}
function findEditingSet() {
  const exercise = state.exercises.find(item => item.id === editingSet?.exerciseId);
  const set = exercise?.sets.find(item => item.id === editingSet?.setId);
  return {exercise, set};
}
$('#cancelSetButton').addEventListener('click', () => closePeaksetDialog($('#setDialog')));
$('#closeSetButton').addEventListener('click', () => closePeaksetDialog($('#setDialog')));
$('#setForm').addEventListener('submit', event => {
  event.preventDefault();
  const {set} = findEditingSet();
  if (!set) return closePeaksetDialog($('#setDialog'));
  set.weight = clamp($('#setWeight').value, 0, 999);
  set.reps = Math.round(clamp($('#setReps').value, 0, 100));
  set.done = $('#setDone').checked;
  save(); renderWorkout(); closePeaksetDialog($('#setDialog')); toast('הסט עודכן');
});
$('#deleteSetButton').addEventListener('click', () => {
  const {exercise, set} = findEditingSet();
  if (!set) return closePeaksetDialog($('#setDialog'));
  exercise.sets = exercise.sets.filter(item => item.id !== set.id);
  save(); renderWorkout(); closePeaksetDialog($('#setDialog')); toast('הסט נמחק');
});

function openExerciseDialog(exercise = null) {
  editingExerciseId = exercise?.id || null; $('#exerciseDialogTitle').textContent = exercise ? 'Edit exercise' : 'Add exercise';
  $('#exerciseName').value = exercise?.name || ''; $('#exerciseGroup').value = exercise?.group || ''; $('#deleteExerciseButton').hidden = !exercise; openPeaksetDialog($('#exerciseDialog')); setTimeout(() => $('#exerciseName').focus(), 50);
}
function renderExerciseBank(){
  const q=$('#bankSearch').value, group=$('#bankGroup').value, equipment=$('#bankEquipment').value;
  const entries=searchExerciseBank(q,group,equipment);
  $('#bankGroups').querySelectorAll('[data-bank-group]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.bankGroup===group)));
  $('#bankReset').hidden=!(q.trim()||group||equipment);
  $('#bankCount').textContent=`${entries.length} מתוך ${exerciseBank.length} תרגילים`;
  $('#bankList').innerHTML=entries.length?entries.map(e=>`<article class="bank-card"><img src="exercise-images/${e.image}.webp" alt="איור ${escapeHtml(e.name)}" loading="lazy"><div class="bank-card-info"><h3>${escapeHtml(e.name)}</h3><p class="bank-card-meta">${escapeHtml(e.en)} · ${escapeHtml(e.equipment)} · ${escapeHtml(e.group)}</p><div class="bank-card-actions"><button type="button" data-bank-add="${e.id}">+ הוסף לאימון</button><button type="button" data-bank-guide="${e.id}">אופן ביצוע ודגשים</button></div></div></article>`).join(''):'<div class="empty-state">לא נמצאו תרגילים תואמים. אפשר לנסות חיפוש אחר או להוסיף תרגיל מותאם.</div>';
}
function openExerciseBank(){
  $('#bankWorkoutName').textContent='הוספה ל: '+(state.programs.find(p=>p.id===state.activeProgramId)?.name||'האימון הנוכחי');
  $('#bankSearch').value='';$('#bankGroup').value='';$('#bankEquipment').value='';renderExerciseBank();openPeaksetDialog($('#exerciseBankDialog'));
}
$('#addExerciseButton').addEventListener('click',openExerciseBank);
$('#closeBankButton').addEventListener('click',()=>closePeaksetDialog($('#exerciseBankDialog')));
$('#bankSearch').addEventListener('input',renderExerciseBank);
$('#bankGroups').addEventListener('click',event=>{const button=event.target.closest('[data-bank-group]');if(!button)return;$('#bankGroup').value=button.dataset.bankGroup;renderExerciseBank();});
$('#bankEquipment').addEventListener('change',renderExerciseBank);
$('#bankReset').addEventListener('click',()=>{$('#bankSearch').value='';$('#bankGroup').value='';$('#bankEquipment').value='';renderExerciseBank();});
$('#bankCustomButton').addEventListener('click',()=>openExerciseDialog());
$('#cancelExerciseX').addEventListener('click',()=>closePeaksetDialog($('#exerciseDialog')));
$('#cancelExerciseButton').addEventListener('click',()=>closePeaksetDialog($('#exerciseDialog')));
$('#bankList').addEventListener('click',event=>{
  const button=event.target.closest('[data-bank-add]');if(!button)return;
  const entry=bankById(button.dataset.bankAdd);if(!entry)return;
  const exercise={id:makeId(),bankId:entry.id,name:entry.name,group:entry.group,sets:[{id:makeId(),weight:0,reps:8,previousWeight:0,previousReps:8,done:false}]};
  state.exercises.push(exercise);save();renderWorkout();closePeaksetDialog($('#exerciseBankDialog'));toast(entry.name+' נוסף לאימון');
});
function showExerciseGuide(entry){
  if(!entry)return;
  $('#guideTitle').textContent=entry.name;$('#guideEnglish').textContent=entry.en;
  $('#guideImage').src='exercise-images/'+entry.image+'.webp';$('#guideImage').alt='איור מייצג של '+entry.name;
  $('#guideMuscles').textContent='שרירים עיקריים: '+entry.muscles+' · '+entry.equipment;
  $('#guideSteps').innerHTML=entry.steps.map(step=>'<li>'+escapeHtml(step)+'</li>').join('');
  $('#guideTips').innerHTML=entry.tips.map(tip=>'<li>'+escapeHtml(tip)+'</li>').join('');
  openPeaksetDialog($('#exerciseGuideDialog'));
}
document.addEventListener('click',event=>{const button=event.target.closest('[data-bank-guide]');if(button)showExerciseGuide(bankById(button.dataset.bankGuide));});
$('#closeGuideButton').addEventListener('click',()=>closePeaksetDialog($('#exerciseGuideDialog')));
$('#exerciseForm').addEventListener('submit', event => { event.preventDefault(); const name = $('#exerciseName').value.trim(), group = $('#exerciseGroup').value.trim(); if (!name) return;
  if (editingExerciseId) { const exercise = state.exercises.find(item => item.id === editingExerciseId); if (exercise.name !== name) delete exercise.bankId; exercise.name = name; exercise.group = group; }
  else state.exercises.push({id:makeId(),name,group,sets:[{id:makeId(),weight:0,reps:8,previousWeight:0,previousReps:8,done:false}]});
  save(); renderWorkout(); closePeaksetTo(0); toast(editingExerciseId ? 'Exercise updated' : 'Exercise added');
});
$('#deleteExerciseButton').addEventListener('click', () => { if (!editingExerciseId) return; state.exercises = state.exercises.filter(item => item.id !== editingExerciseId); save(); renderWorkout(); closePeaksetDialog($('#exerciseDialog')); toast('Exercise deleted'); });

$('#settingsButton').addEventListener('click', () => openPeaksetDialog($('#settingsDialog')));
$('#finishWorkoutButton').addEventListener('click', () => {
  const sets=state.exercises.flatMap(exercise=>exercise.sets),completed=sets.filter(set=>set.done);
  if(!completed.length) return toast('סמן לפחות סט אחד לפני סיום האימון');
  const entry=buildHistoryEntry(completed), records=newRecords(entry);
  state.history.unshift(entry); state.history=state.history.slice(0,HISTORY_LIMIT);
  state.exercises.forEach(exercise=>exercise.sets.forEach(set=>{if(set.done){set.previousWeight=set.weight;set.previousReps=set.reps}set.done=false}));
  state.startedAt=Date.now(); save(); renderWorkout();
  toast(records.length?`האימון נשמר. שיא חדש: ${records.join(', ')}`:'האימון נשמר בהיסטוריה');
});

async function registerWebMcp() { const context=document.modelContext; if(!context?.registerTool) return; const lifecycle=new AbortController(); const addExercise=input=>{if(!input?.name||typeof input.name!=='string')throw new Error('name is required'); const exercise={id:makeId(),name:input.name.trim(),group:String(input.group||''),sets:[{id:makeId(),weight:clamp(input.weight||0,0,999),reps:clamp(input.reps||8,0,100),previousWeight:0,previousReps:0,done:false}]}; state.exercises.push(exercise);save();renderWorkout();return{id:exercise.id,name:exercise.name};};
  await context.registerTool({name:'add_exercise',title:'Add exercise',description:'Add an exercise with an initial target weight in KG and rep count.',inputSchema:{type:'object',properties:{name:{type:'string'},group:{type:'string'},weight:{type:'number',minimum:0,maximum:999},reps:{type:'integer',minimum:0,maximum:100}},required:['name'],additionalProperties:false},annotations:{readOnlyHint:false,untrustedContentHint:false},execute:addExercise},{signal:lifecycle.signal});
}
renderWorkout();
registerWebMcp().catch(()=>{});

// Recovery offers the copies kept on this device.
let recoveryCandidates = [];
function recoverySummary(snapshot) {
  const exercises = snapshot.exercises || [];
  const sets = exercises.flatMap(item => item.sets || []);
  const program = snapshot.programs?.find(item => item.id === snapshot.activeProgramId);
  return `${program?.name || 'אימון'} · ${sets.filter(item => item.done).length} סטים הושלמו מתוך ${sets.length}`;
}
function renderRecoveryCandidates() {
  $('#recoveryList').innerHTML = recoveryCandidates.map((item, index) => `<section class="recovery-option"><strong>${escapeHtml(item.label)}</strong><p>${escapeHtml(recoverySummary(item.snapshot))}</p><details><summary>הצגת תרגילים ומשקלים</summary>${(item.snapshot.exercises || []).map(exercise => `<p dir="auto">${escapeHtml(exercise.name)}: ${(exercise.sets || []).map(set => `${Number(set.weight)||0} × ${Number(set.reps)||0}${set.done ? ' ✓' : ''}`).join(' / ')}</p>`).join('')}</details><button type="button" class="primary-button" data-restore-index="${index}">שחזור עותק זה</button></section>`).join('');
}
$('#recoverWorkoutButton').addEventListener('click', async () => {
  recoveryCandidates = [];
  for (const key of store.keys().sort().reverse()) {
    if (!key.startsWith('peakset-recovery-backup:')) continue;
    const cached = readLocal(key);
    if (cached?.exercises) recoveryCandidates.push({label:'גיבוי · '+new Date(Number(key.split(':')[1])).toLocaleString('he-IL'),snapshot:cached});
  }
  const shoulderBackup = readLocal('peakset-before-lateral-raise-v1');
  if (shoulderBackup?.exercises) recoveryCandidates.push({label:'גיבוי לפני הוספת הרחקות כתפיים',snapshot:shoulderBackup});
  const backup = readLocal('peakset-before-recovery-v1');
  if (backup?.exercises) recoveryCandidates.push({label:'עותק מקומי לפני התיקון',snapshot:backup});
  renderRecoveryCandidates();
  $('#recoveryStatus').textContent=recoveryCandidates.length?'בחר עותק לשחזור. המצב הנוכחי יגובה לפני כן.':'אין עדיין גיבויים במכשיר הזה.';
  openPeaksetDialog($('#recoveryDialog'));
});
$('#closeRecoveryButton').addEventListener('click', () => closePeaksetDialog($('#recoveryDialog')));
$('#recoveryList').addEventListener('click', event => {
  const button = event.target.closest('[data-restore-index]');
  if (!button) return;
  const candidate = recoveryCandidates[Number(button.dataset.restoreIndex)];
  if (!candidate?.snapshot?.exercises) return;
  try {
    store.setItem(`peakset-recovery-backup:${Date.now()}`, JSON.stringify(state));
    const restored = normalizeState(cleanWorkout(candidate.snapshot));
    state = restored;
    save();
    renderWorkout(); closePeaksetDialog($('#recoveryDialog')); toast('האימון שוחזר. המצב הקודם נשמר כגיבוי במכשיר');
  } catch { $('#recoveryStatus').textContent='השחזור לא בוצע כי לא ניתן לשמור גיבוי במכשיר. לא מחקנו את המצב הנוכחי.'; }
});
