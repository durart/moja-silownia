/* Optional exercise-level equipment configuration; never rewrites workouts or plans. */
(function(root) {
'use strict';
const TYPES = [
  ['barbell', 'Sztanga'],
  ['dumbbell', 'Hantle'],
  ['machine_stack', 'Maszyna / stos'],
  ['cable_micro', 'Wyciąg z dokładką']
];
const LEGACY = { 'Sztanga': 'barbell', 'Hantle': 'dumbbell', 'Maszyna': 'machine_stack', 'Wyciąg': 'machine_stack' };
const validType = type => TYPES.some(([value]) => value === type);
const validStep = value => Number.isFinite(value) && value > 0 && value <= 20
  && Number.isInteger(Math.round(value * 100)) && Math.abs(value * 100 - Math.round(value * 100)) < 1e-6;

function decorate(card, exercise, refresh) {
  if (!exercise || !card || !root.MojaAdvisorProgression) return;
  if (exercise.equipment === 'Masa ciała') return;
  const details = document.createElement('details');
  details.className = 'advisor-equipment-config';
  const heading = document.createElement('summary');
  heading.textContent = 'Dostosuj sprzęt i skok ciężaru';
  details.append(heading);

  const form = document.createElement('form');
  form.style.marginTop = '10px';
  const typeLabel = document.createElement('label');
  typeLabel.textContent = 'Rodzaj sprzętu';
  const select = document.createElement('select');
  select.setAttribute('aria-label', 'Rodzaj sprzętu dla ' + exercise.name);
  const savedType = validType(exercise.equipmentType) ? exercise.equipmentType : '';
  const inferred = LEGACY[exercise.equipment] || '';
  const options = [['', inferred ? 'Automatycznie: ' + TYPES.find(([t]) => t === inferred)[1] : 'Wybierz rodzaj sprzętu'], ...TYPES];
  for (const [value, label] of options) {
    const option = document.createElement('option');
    option.value = value; option.textContent = label; select.append(option);
  }
  select.value = savedType;
  typeLabel.append(select);
  form.append(typeLabel);

  const stepLabel = document.createElement('label');
  stepLabel.textContent = 'Minimalny rzeczywisty skok (kg)';
  const stepInput = document.createElement('input');
  stepInput.type = 'number';
  stepInput.min = '0.01';
  stepInput.max = '20';
  stepInput.step = '0.01';
  stepInput.inputMode = 'decimal';
  stepInput.placeholder = 'Domyślny dla sprzętu';
  stepInput.setAttribute('aria-label', 'Minimalny skok dla ' + exercise.name);
  if (exercise.equipmentStepKg != null) stepInput.value = String(exercise.equipmentStepKg);
  stepLabel.append(stepInput);
  form.append(stepLabel);

  const machineLabel=document.createElement('label');
  machineLabel.textContent='Nazwa sprzętu (opcjonalna)';
  const labelInput=document.createElement('input');
  labelInput.type='text';labelInput.maxLength=60;
  labelInput.placeholder='Np. maszyna przy wejściu';
  labelInput.value=exercise.equipmentLabel??'';
  machineLabel.append(labelInput);form.append(machineLabel);
  const identityLabel=document.createElement('label');
  identityLabel.textContent='Czy to ta sama maszyna?';
  const identityChoice=document.createElement('select');
  identityChoice.setAttribute('aria-label','Rodzaj zmiany sprzętu');
  for(const [value,title] of [['','Wybierz'],['same','Ta sama maszyna — tylko zmiana nazwy'],['different','Inna maszyna — zmiana sprzętu']]){
    const option=document.createElement('option');option.value=value;option.textContent=title;identityChoice.append(option);
  }
  identityLabel.append(identityChoice);form.append(identityLabel);
  const labelChanged=()=>labelInput.value.trim().normalize('NFC')!==String(exercise.equipmentLabel??'').trim().normalize('NFC');
  const toggleChoice=()=>{identityLabel.hidden=!labelChanged();if(identityLabel.hidden)identityChoice.value='';};
  labelInput.addEventListener('input',toggleChoice);toggleChoice();


  const help = document.createElement('small');
  help.textContent = 'Przykład: jeśli stos zmienia obciążenie co 6 kg, wpisz 6. Ustawienia dotyczą tylko tego ćwiczenia; historia pozostaje bez zmian. Przy nadaniu nazwy tej samej maszynie wybierz odpowiednią opcję. Zmiana fizycznego sprzętu zachowuje blokady bezpieczeństwa.';
  form.append(help);

  const saveButton = document.createElement('button');
  saveButton.type = 'submit';
  saveButton.className = 'secondary';
  saveButton.textContent = 'Zapisz ustawienia sprzętu';
  form.append(saveButton);
  const feedback = document.createElement('small');
  feedback.setAttribute('role', 'status');
  form.append(feedback);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const chosenType = select.value;
    const resolvedType = chosenType || inferred;
    if (!validType(resolvedType)) {
      feedback.textContent = 'Wybierz rodzaj sprzętu dla tego ćwiczenia.';
      return;
    }
    const rawStep = stepInput.value.trim().replace(',', '.');
    const step = rawStep ? Number(rawStep) : null;
    if (step !== null && !validStep(step)) {
      feedback.textContent = 'Podaj skok od 0,01 do 20 kg, maksymalnie dwa miejsca po przecinku.';
      return;
    }
    if (typeof state === 'undefined' || !Array.isArray(state.exercises) || typeof save !== 'function') {
      feedback.textContent = 'Zapis ustawień jest chwilowo niedostępny.';
      return;
    }
    if(labelChanged()&&!['same','different'].includes(identityChoice.value)){
      feedback.textContent='Wskaż, czy zmieniasz nazwę tej samej maszyny, czy sprzęt.';return;
    }
    const original = state.exercises;
    const originalNotes=state.activeExerciseNotes;
    const originalDraft=state.trainerWorkout;
    let rejected=false;
    state.exercises = original.map(item => {
      if (String(item.id) !== String(exercise.id)) return item;
      let next = { ...item };
      if (chosenType) next.equipmentType = chosenType;
      else delete next.equipmentType;
      const label=labelInput.value.trim().slice(0,60);
      if(label)next.equipmentLabel=label;else delete next.equipmentLabel;
      const engine=root.MojaRecommendationSafety;
      if(engine&&labelChanged()&&identityChoice.value==='same'){
        const renamed=engine.renameEquipment(item,next,state.sessions);
        if(!renamed){rejected=true;return item;}
        next=renamed;
      }
      if(engine&&labelChanged()&&identityChoice.value==='different'&&engine.equipmentIdentity(item)===engine.equipmentIdentity(next)){
        rejected=true;return item; // a known alias is the same physical machine
      }
      if(engine&&engine.equipmentIdentity(item)!==engine.equipmentIdentity(next))next.equipmentChangedAt=new Date().toISOString();
      if (step !== null) next.equipmentStepKg = step;
      else delete next.equipmentStepKg;
      return next;
    });
    if(rejected){state.exercises=original;feedback.textContent='Ta nazwa lub typ kolidują z innym sprzętem w historii. Wybierz jednoznaczną nazwę lub właściwą opcję.';return;}
    const nextExercise=state.exercises.find(item=>String(item.id)===String(exercise.id));
    const beforeExercise=original.find(item=>String(item.id)===String(exercise.id));
    const safety=root.MojaRecommendationSafety;
    const done=state.active?.some(r=>r.exerciseId===exercise.id);
    const changed=safety&&safety.equipmentIdentity(beforeExercise)!==safety.equipmentIdentity(nextExercise);
    if(state.startedAt&&changed&&!done&&originalDraft?.entries){
      // An explicit switch before any logged work may use the selected equipment's
      // history immediately. Retain manual edits and invalidate old suggestions.
      state.trainerWorkout={...originalDraft,entries:Object.fromEntries(Object.entries(originalDraft.entries).map(([key,entry])=>{
        if(entry.exerciseId!==exercise.id)return [key,entry];
        const patched={...entry,equipmentContext:safety.equipmentContext(nextExercise)};
        delete patched.equipmentChanged;delete patched.advice;
        return [key,patched];
      }))};
    }
    if(state.startedAt&&!changed&&labelChanged()&&identityChoice.value==='same'&&originalDraft?.entries){
      state.trainerWorkout={...originalDraft,entries:Object.fromEntries(Object.entries(originalDraft.entries).map(([key,entry])=>{
        if(entry.exerciseId!==exercise.id||entry.equipmentChanged===true||entry.equipmentContext!==safety.equipmentContext(beforeExercise))return [key,entry];
        const patched={...entry,equipmentContext:safety.equipmentContext(nextExercise)};delete patched.advice;
        return [key,patched];
      }))};
    }
    if(state.startedAt&&done&&changed){
      const previousNote=originalNotes?.[exercise.id];
      if(!safety.flagNeedsReview(previousNote?.flag))state.activeExerciseNotes={...originalNotes,[exercise.id]:{...previousNote,text:previousNote?.text??'',flag:'equipment'}};
    }
    try {
      if (save() !== true) throw new Error('Storage rejected equipment changes');
      if (typeof refresh === 'function') refresh();
    } catch (error) {
      state.exercises = original;
      state.activeExerciseNotes=originalNotes;
      state.trainerWorkout=originalDraft;
      feedback.textContent = 'Nie udało się zapisać ustawień. Spróbuj ponownie.';
      console.warn('Exercise equipment configuration was not saved', error);
    }
  });
  details.append(form);
  const safety=root.MojaRecommendationSafety;
  if(safety?.correctionCandidate&&typeof state!=='undefined'&&Array.isArray(state.sessions)){
    const session=safety.recentFlaggedSession(state.sessions,exercise.id);
    const candidate=session&&safety.correctionCandidate(session,exercise);
    if(candidate&&!safety.confirmedCorrection(session,exercise)&&state.sessions.filter(s=>s.id===session.id&&s.date===session.date).length===1){
      const fix=document.createElement('button');fix.type='button';fix.className='secondary';
      fix.textContent='Potwierdź tę samą maszynę — '+new Date(session.date).toLocaleDateString('pl-PL');
      const info=document.createElement('small');info.textContent='Tylko jeśli wszystkie zapisane serie tego dnia wykonano na tym samym sprzęcie. Potwierdzenie dotyczy tego wpisu; wyniki i oryginalna historia nie zmieniają się.';
      details.append(info,fix);
      fix.addEventListener('click',()=>{
        const current=state.exercises.find(e=>e.id===exercise.id),actual=state.sessions.find(s=>s.id===session.id&&s.date===session.date);
        const fresh=current&&actual&&safety.correctionCandidate(actual,current);
        if(!fresh||JSON.stringify(fresh)!==JSON.stringify(candidate)||safety.confirmedCorrection(actual,current))return;
        if(!confirm('Czy wszystkie serie tego ćwiczenia z '+new Date(session.date).toLocaleDateString('pl-PL')+' były na tej samej fizycznej maszynie?'))return;
        const previous=state.exercises;
        state.exercises=previous.map(e=>e.id===current.id?{...e,equipmentCorrections:[...(Array.isArray(e.equipmentCorrections)?e.equipmentCorrections:[]).filter(c=>c?.sessionId!==fresh.sessionId||c?.date!==fresh.date),{...fresh,confirmedAt:new Date().toISOString()}]}:e);
        try{if(save()!==true)throw Error('Storage rejected review');if(typeof refresh==='function')refresh();}
        catch{state.exercises=previous;feedback.textContent='Nie udało się zapisać potwierdzenia.';}
      });
    }
  }

  card.append(details);
}

root.MojaAdvisorEquipmentUI = Object.freeze({ decorate, validStep });
})(typeof window !== 'undefined' ? window : globalThis);
