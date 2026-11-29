/* Local-only coach dashboard. No network, persistence or plan writes. */
(function(root){
 'use strict';
 const instances=new WeakMap(),add=(p,t,v)=>{const e=document.createElement(t);if(v!=null)e.textContent=String(v);p.append(e);return e;};
 const labels={pain:'Przerwij bolesne ćwiczenie. Jeśli ból się utrzymuje, skonsultuj się ze specjalistą.',fatigue:'Nie zwiększaj teraz obciążenia. Rozważ lżejszy trening.',readiness_unknown:'Oceń aktualne samopoczucie przed zmianą treningu.',history_missing:'Brakuje wiarygodnej historii. Zapisuj wykonane serie.',history_partial:'Niepełna historia — nie zwiększaj objętości na podstawie samego raportu.',record_rir:'Zapisuj RIR po każdej serii roboczej.',schedule_missing:'Wybierz plany i liczbę treningów, aby sprawdzić harmonogram.',plan_partial:'Uzupełnij cele i liczbę serii w planie.',priority_review:'Sprawdź rozłożenie pracy grupy priorytetowej w planie.',volume_blocked:'Brak podstaw do korekty objętości. Szczegóły w raporcie Adaptacja objętości.',progression_review:'Sprawdź szczegóły Asystenta Progresji; nie wymuszaj zwiększeń.',choose_plan:'Wybierz plan najbliższego treningu.',volume_reduce:'Rozważ jedną serię bezpośrednią mniej na tydzień.',volume_increase:'Rozważ jedną serię bezpośrednią więcej na tydzień. Obserwuj wyniki przez co najmniej dwa tygodnie.',progression_available:'Asystent Progresji ma propozycje dla wybranego planu. Sprawdź je podczas treningu.',observe:'Kontynuuj obserwację wyników. Brak podstaw do zmiany na podstawie obecnych danych.'};
 const fill=(s,opts)=>{s.replaceChildren();for(const [v,t] of opts){const o=add(s,'option',t);o.value=String(v);}};
 const select=(p,id,label,opts)=>{const l=add(p,'label',label),s=add(l,'select');s.id=id;fill(s,opts);return s;};
 const dayKey=ms=>{const d=new Date(ms);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
 function create(host){
  host.replaceChildren();add(host,'h2','Mój Trener');add(host,'p','Najważniejsze zalecenia na podstawie Twoich treningów. Analiza lokalna, bez AI.');
  const controls=add(host,'div');controls.className='coach-controls';
  const mode=select(controls,'coach-mode','Zakres',[['today','Dzisiaj'],['week','Tydzień'],['progress','Postępy']]);
  const ready=select(controls,'coach-ready','Jak się czujesz?',[['unknown','Nie wiem'],['clear','Zregenerowany, bez bólu'],['fatigued','Niedostateczna regeneracja'],['pain','Odczuwam ból']]);
  const group=select(controls,'coach-group','Priorytet',[['','Bez priorytetu'],...Object.entries(root.MojaMuscleStimulusGroups?.GROUPS||{})]);
  const plan=select(controls,'coach-plan','Najbliższy plan',[['','Wybierz plan']]);
  const schedule=add(controls,'details');add(schedule,'summary','Opcjonalnie: rotacja na 14 dni');
  const second=select(schedule,'coach-plan-b','Drugi plan',[['','Wybierz plan']]);
  const freq=select(schedule,'coach-frequency','Treningi tygodniowo',[['','Nie planuję cyklu'],['2','2 (pon./czw.)'],['3','3 (pon./śr./pt.)']]);
  const goal=select(schedule,'coach-goal','Cel',[['mixed','Siła i muskulatura'],['strength','Siła'],['hypertrophy','Muskulatura']]);
  const run=add(host,'button','Analizuj moje treningi');run.type='button';run.id='coach-analyze';
  const status=add(host,'p','Wybierz kontekst i uruchom analizę.');status.setAttribute('role','status');
  const output=add(host,'div');output.id='coach-output';
  const i={host,mode,ready,group,plan,second,freq,goal,run,status,output,key:null};
  instances.set(host,i);
  const clear=()=>{output.replaceChildren();status.textContent='Wybierz kontekst i uruchom analizę.';};
  for(const s of [mode,ready,group,plan,second,freq,goal])s.addEventListener('change',clear);
  run.addEventListener('click',()=>calculate(i));return i;
 }
 function calculate(i){
  i.output.replaceChildren();
  try{
   const source=i.read();
   if(JSON.stringify(source.plans)!==i.key){render(i.host,i.options);i.status.textContent='Plany zmieniły się — wybierz ponownie.';return;}
   const planIndex=i.plan.value===''?null:Number(i.plan.value),b=i.second.value===''?null:Number(i.second.value);
   const schedule=[];
   if(i.freq.value&&planIndex!==null&&b!==null){
    const days=i.freq.value==='3'?[0,2,4,7,9,11]:[0,3,7,10];
    days.forEach((day,n)=>schedule.push({day,planIndex:n%2?b:planIndex}));
   }else if(i.freq.value){i.status.textContent='Wybierz oba plany rotacji.';return;}
   const result=i.coach.analyze({...source,nowMs:Date.now(),mode:i.mode.value,readiness:i.ready.value,priorityGroup:i.group.value,planIndex,schedule,cycleDays:14,goal:i.goal.value});
   if(result.status==='unavailable'){i.status.textContent='Analiza niedostępna. Trening działa niezależnie.';return;}
   i.status.textContent='Analiza zakończona.';
   const ul=add(i.output,'ul');for(const a of result.actions)add(ul,'li',labels[a.code]||'Sprawdź szczegółowy raport.');
   const d=add(i.output,'details');add(d,'summary','Dlaczego takie zalecenia?');
   for(const a of result.actions)add(d,'p',a.source+': '+(labels[a.code]||'Sprawdź dane.'));
   const m=result.evidence.ims?.month?.totals;
   if(m)add(d,'p','Ostatnie 28 dni: '+m.sessionCount+' treningów z ocenianą pracą, '+m.dynamicRows+' serii dynamicznych.');
   if(result.evidence.ipo)add(d,'p','Plan: '+(result.evidence.ipo.scheduledDays??0)+' dni treningowych w cyklu 14 dni. Projekcja nie jest wykonaną pracą.');
   add(d,'p','Garmin LIVE: niedostępny w tym wydaniu. Zalecenia nie zmieniają planu ani ciężaru.');
  }catch{i.status.textContent='Analiza niedostępna. Dane pozostają bez zmian.';}
 }
 function render(host,options){
  if(!host||!options)return;
  const i=instances.get(host)||create(host);i.options=options;i.read=options.read;
  try{
   const bundle=root.MojaExerciseKnowledgeData,timed=root.MojaTimedExercise,catalog=options.catalog;
   const resolver=root.MojaExerciseKnowledge.createResolver({bundle,catalog,canonicalExerciseId:options.canonicalExerciseId,measurementType:timed.measurementType,isCardio:root.MojaCardioCatalog.isCardio});
   const ims=root.MojaMuscleStimulus.createAnalyzer({catalog,taxonomy:bundle.taxonomy,resolver,observation:root.MojaSetObservation,timed,dayKey});
   const groups=root.MojaMuscleStimulusGroups.GROUPS,groupIds=Object.keys(groups);
   const atv=root.MojaAdaptiveVolume.createAdvisor({imsAnalyzer:ims,evidence:root.MojaAdaptiveEvidence,trends:root.MojaAdaptiveTrends,observation:root.MojaSetObservation,groupIds,dayKey});
   const ipo=root.MojaPlanOptimizer.createOptimizer({imsAnalyzer:ims,observation:root.MojaSetObservation,groupIds});
   i.coach=root.MojaCoach.createCoach({ims,atv,ipo,prepare:root.MojaTrainerPreparation.prepare,safety:root.MojaRecommendationSafety,groups});
   const source=i.read(),key=JSON.stringify(source.plans);
   if(i.key!==key){const opts=[['','Wybierz plan'],...source.plans.map((p,n)=>[n,String(p?.name||'Plan '+(n+1)).slice(0,200)])];fill(i.plan,opts);fill(i.second,opts);i.key=key;}
   i.output.replaceChildren();i.ready.value='unknown';i.status.textContent='Wybierz kontekst i uruchom analizę.';i.run.disabled=false;
  }catch{i.run.disabled=true;i.output.replaceChildren();i.status.textContent='Analiza chwilowo niedostępna.';}
 }
 root.MojaCoachUI=Object.freeze({render});
})(globalThis);
