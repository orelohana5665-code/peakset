// Device storage that never throws: some views block localStorage.
const store = (() => {
  const memory = new Map();
  let ls = null;
  try { ls = window.localStorage; ls.getItem('x'); } catch { ls = null; }
  return {
    getItem(key){ if(memory.has(key))return memory.get(key); try { return ls ? ls.getItem(key) : null; } catch { return null; } },
    setItem(key,value){ try { if(!ls)throw 0; ls.setItem(key,value); memory.delete(key); return true; } catch { memory.set(key,String(value)); return false; } },
    keys(){ const found=new Set(memory.keys()); try { for(let i=0;ls&&i<ls.length;i++)found.add(ls.key(i)); } catch {} return [...found]; }
  };
})();

// Remember a first launch before the app writes its default workout.
const TRANSFER_PENDING = 'peakset-transfer-pending';
if(store.getItem('peakset-workout-v1') === null && store.getItem(TRANSFER_PENDING) === null) store.setItem(TRANSFER_PENDING, '1');

// Imported or synced data is untrusted: coerce every value the page puts into its markup.
function cleanWorkout(raw){
  let input = raw;
  if(input?.['peakset-workout-v1']) input = input['peakset-workout-v1'];
  if(typeof input === 'string') { try { input = JSON.parse(input); } catch { return null; } }
  if(input?.state) input = input.state;
  if(input?.workout) input = input.workout;
  if(!input || !Array.isArray(input.programs) || !input.programs.length || input.programVersion !== 2) return null;
  const next = JSON.parse(JSON.stringify(input));
  const id = value => String(value ?? makeId()).replace(/[^\w.:-]/g,'_');
  const num = value => { const n = Number(value); return Number.isFinite(n) && n > 0 ? n : 0; };
  const list = value => Array.isArray(value) ? value.filter(item => item && typeof item === 'object') : [];
  const text = value => value == null ? '' : String(value);
  const cleanExercises = exercises => list(exercises).map(exercise => ({...exercise,
    id:id(exercise.id), name:text(exercise.name), group:text(exercise.group),
    sets:list(exercise.sets).map(set => ({...set,id:id(set.id),weight:num(set.weight),reps:num(set.reps),previousWeight:num(set.previousWeight),previousReps:num(set.previousReps),done:Boolean(set.done)}))}));
  next.programs = list(next.programs).map(program => ({...program,id:id(program.id),name:text(program.name)||'Workout',exercises:cleanExercises(program.exercises)}));
  if(!next.programs.length) return null;
  next.activeProgramId = id(next.activeProgramId);
  // The old app saves the open workout in both places; the program copy is the one normalizeState reads.
  const active = next.programs.find(program => program.id === next.activeProgramId);
  if(active && Array.isArray(next.exercises)) active.exercises = cleanExercises(next.exercises);
  next.exercises = active ? active.exercises : next.programs[0].exercises;
  if(Array.isArray(next.visibleProgramIds)) next.visibleProgramIds = next.visibleProgramIds.map(id);
  next.history = list(next.history).map(entry => ({...entry,date:text(entry.date),sets:num(entry.sets),volume:num(entry.volume),id:id(entry.id),program:text(entry.program),
    exercises:list(entry.exercises).map(exercise => ({key:text(exercise.key)||text(exercise.name),name:text(exercise.name),sets:list(exercise.sets).map(set => ({w:num(set.w),r:num(set.r)}))}))}));
  return next;
}
