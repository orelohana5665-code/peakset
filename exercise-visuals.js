// Display-only image selection. This file never reads or writes workout storage.
function exerciseVisualMarkup(exercise) {
  const exact = bankForExercise(exercise);
  if (exact) return `<figure class="exercise-visual"><figcaption dir="rtl"><span class="visual-eyebrow">השרירים בפעולה</span><strong>${exact.muscles}</strong><small>השרירים המודגשים מסומנים בכחול</small></figcaption><button type="button" class="exercise-visual-open" data-visual-image="${exact.image}" aria-label="הגדלת איור"><img src="exercise-images/${exact.image}.webp" alt="איור מייצג של ${exact.name}" width="180" height="160" loading="lazy" decoding="async"></button></figure><button type="button" class="exercise-guide-button" data-bank-guide="${exact.id}" dir="rtl">אופן ביצוע ודגשים</button>`;
  const name = String(exercise.name || '').toLowerCase();
  const group = String(exercise.group || '').toLowerCase();
  const rules = [
    [/חתירה.*מוט|barbell.*row|bent.over.*row/, 'barbell-row', 'רחב גבי וגב עליון'],
    [/רומני|romanian|\brdl\b/, 'rdl', 'ירך אחורית וישבן'],
    [/גוד מורנינג|good morning/, 'good-morning', 'ירך אחורית וישבן'],
    [/דדליפט|deadlift/, 'deadlift', 'ישבן וירך אחורית'],
    [/מקבילים|\bdips?\b/, 'dip', 'חזה ויד אחורית'],
    [/סקוואט.*מוט|barbell.*squat|back squat/, 'barbell-squat', 'ארבע־ראשי וישבן'],
    [/כתפיים.*מוט|barbell.*(?:overhead|shoulder).*press/, 'barbell-overhead', 'כתפיים ויד אחורית'],
    [/חזה.*מוט|barbell bench press/, 'barbell-bench', 'שרירי החזה'],
    [/האק|hack/, 'hack-squat', 'ארבע־ראשי וישבן'],
    [/כפיפת ברכיים הפוך.*מקרבים|מקרבים|adductor/, 'adductor', 'מקרבי הירך'],
    [/פשיטת ברכיים|leg extension/, 'leg-extension', 'ארבע־ראשי'],
    [/כפיפת ברכיים|leg curl|hamstring/, 'leg-curl', 'ירך אחורית'],
    [/תאומים|calf|calves/, 'calf-raise', 'שרירי התאומים'],
    [/שיפוע|incline/, 'incline-press', 'חזה עליון'],
    [/פרפר|fly|pec deck/, 'chest-fly', 'שרירי החזה'],
    [/לחיצת חזה|bench press|chest press/, 'chest-press', 'שרירי החזה'],
    [/צרפתית|overhead.*tricep|skull/, 'overhead-triceps', 'יד אחורית'],
    [/פשיטת מרפקים|pushdown|triceps/, 'triceps-pushdown', 'יד אחורית'],
    [/כפיפות בטן|crunch|בוסו|bosu/, 'cable-crunch', 'שרירי הבטן'],
    [/פול אובר|pullover|straight.arm/, 'pullover', 'רחב גבי'],
    [/חתירה|row/, 'machine-row', 'שרירי הגב'],
    [/מתח|פולי עליון|pull.up|pulldown/, 'lat-pulldown', 'רחב גבי'],
    [/לחיצת כתפיים|shoulder press|overhead press/, 'shoulder-press', 'שרירי הכתפיים'],
    [/הרחקות כתפיים|lateral raise/, 'lateral-raise', 'כתף אמצעית'],
    [/פייס פול|face pull/, 'face-pull', 'כתף אחורית וגב עליון'],
    [/פרונציה|reverse.*wrist|pronat/, 'reverse-wrist-curl', 'פושטי האמה'],
    [/סופינציה|wrist curl|supinat/, 'wrist-curl', 'כופפי האמה'],
    [/כפיפת מרפקים.*כבל|cable.*curl/, 'cable-curl', 'יד קדמית'],
    [/כפיפת מרפקים|dumbbell.*curl|bicep.*curl/, 'dumbbell-curl', 'יד קדמית']
  ];
  const match = rules.find(([pattern]) => pattern.test(name));
  const groups = [
    [/rear|אחורית.*כתף/, 'face-pull', 'כתף אחורית'],
    [/shoulder|כתפ/, 'shoulder-press', 'שרירי הכתפיים'],
    [/chest|חזה/, 'chest-press', 'שרירי החזה'],
    [/tricep|יד אחורית/, 'triceps-pushdown', 'יד אחורית'],
    [/bicep|יד קדמית/, 'dumbbell-curl', 'יד קדמית'],
    [/forearm|אמות/, 'wrist-curl', 'שרירי האמה'],
    [/back|גב/, 'machine-row', 'שרירי הגב'],
    [/hamstring/, 'leg-curl', 'ירך אחורית'],
    [/calv|תאומים/, 'calf-raise', 'שרירי התאומים'],
    [/leg|quad|רגל/, 'hack-squat', 'שרירי הרגליים'],
    [/core|abs|בטן/, 'cable-crunch', 'שרירי הבטן']
  ];
  const selected = match || groups.find(([pattern]) => pattern.test(group));
  if (!selected) return '';
  const [, image, muscles] = selected;
  // A combined/renamed exercise or group fallback uses a representative illustration.
  const illustrativeOnly = !match || /\/|בוסו|bosu|סופינציה|פרונציה/.test(name);
  return `<figure class="exercise-visual"><figcaption dir="rtl"><span class="visual-eyebrow">${illustrativeOnly ? 'איור מייצג · קבוצת השרירים' : 'השרירים בפעולה'}</span><strong>${muscles}</strong><small>השרירים המודגשים מסומנים בכחול</small></figcaption><button type="button" class="exercise-visual-open" data-visual-image="${image}" aria-label="הגדלת איור ${muscles}"><img src="exercise-images/${image}.webp" alt="איור מייצג של ${muscles}" width="180" height="160" loading="lazy" decoding="async"></button></figure>`;
}

document.addEventListener('click', event => {
  const button = event.target.closest('.exercise-visual-open');
  if (!button) return;
  const source = button.querySelector('img');
  const image = document.querySelector('#exerciseImageLarge');
  image.src = source.getAttribute('src');
  image.alt = source.alt;
  document.querySelector('#exerciseImageTitle').textContent = button.closest('[data-exercise]').querySelector('h2').textContent;
  openPeaksetDialog(document.querySelector('#exerciseImageDialog'));
});
document.querySelector('#closeExerciseImage').addEventListener('click', () => closePeaksetDialog(document.querySelector('#exerciseImageDialog')));
