/* Local-only coach dashboard. No network, persistence or plan writes. */
(function(root){
 'use strict';
 const instances=new WeakMap(),add=(p,t,v)=>{const e=document.createElement(t);if(v!=null)e.textContent=String(v);p.append(e);return e;};
 const labels={other_exercises:'Sprawdź poniżej ćwiczenia bez wykrytej blokady. Możesz rozważyć ich wykonanie bez zwiększania ciężaru ani serii, wyłącznie jeśli ruch jest bezbolesny i technika prawidłowa.',volume_observe:'Zapisana objętość priorytetowej partii wzrosła względem poprzednich 7 dni. Nie dokładaj teraz serii na podstawie tego raportu.',review_exercises:'Sprawdź ćwiczenia wymagające uwagi w Asystencie Progresji. Nie zwiększaj obciążenia; pomiń bolesne ćwiczenia.',log_rir:'Podczas treningu zapisuj, ile powtórzeń zostało Ci w zapasie (RIR).',continue_plan:'Wykonaj wybrany plan w dotychczasowym zakresie, tylko ćwiczenia bez bólu i z prawidłową techniką. Nie dokładaj serii ani ciężaru na podstawie tego raportu.',compare_results:'Porównuj ciężar i powtórzenia w tych samych ćwiczeniach. Nie zwiększaj objętości na podstawie samej liczby serii.',follow_schedule:'Trzymaj się wybranego harmonogramu, jeśli czujesz się dobrze; nie dokładaj serii na podstawie samej projekcji.',complete_plan:'Uzupełnij brakujące cele w planie, zanim zmienisz objętość.',priority_history:'Obserwuj pracę wybranej partii. Nie zmieniaj liczby serii bez potwierdzonej rekomendacji.',historical_review:'Sprawdź wcześniejsze zgłoszenia bólu, sprzętu lub techniki przed treningiem.',technical_review:'Sprawdź zgłoszony problem ze sprzętem lub techniką przed progresją.',pain:'Przerwij bolesne ćwiczenie. Jeśli ból się utrzymuje, skonsultuj się ze specjalistą.',fatigue:'Nie zwiększaj teraz obciążenia. Rozważ lżejszy trening.',readiness_unknown:'Oceń aktualne samopoczucie przed zmianą treningu.',history_missing:'Brakuje wiarygodnej historii. Zapisuj wykonane serie.',history_partial:'Niepełna historia — nie zwiększaj objętości na podstawie samego raportu.',record_rir:'Zapisuj RIR po każdej serii roboczej.',schedule_missing:'Wybierz plany i liczbę treningów, aby sprawdzić harmonogram.',plan_partial:'Uzupełnij cele i liczbę serii w planie.',priority_review:'Sprawdź rozłożenie pracy grupy priorytetowej w planie.',volume_blocked:'Brak podstaw do korekty objętości. Szczegóły w raporcie Adaptacja objętości.',progression_review:'Sprawdź szczegóły Asystenta Progresji; nie wymuszaj zwiększeń.',choose_plan:'Wybierz plan najbliższego treningu.',volume_reduce:'Rozważ jedną serię bezpośrednią mniej na tydzień.',volume_increase:'Rozważ jedną serię bezpośrednią więcej na tydzień. Obserwuj wyniki przez co najmniej dwa tygodnie.',progression_available:'Asystent Progresji ma propozycje dla wybranego planu. Sprawdź je podczas treningu.',observe:'Kontynuuj obserwację wyników. Brak podstaw do zmiany na podstawie obecnych danych.'};
 const atvReasons={data_quality:'Historia zawiera niejednoznaczne lub wyłączone zapisy.',history_coverage:'Za mało regularnych dni pracy tej grupy.',rir_incomplete:'Brakuje wiarygodnych zapisów RIR.',no_direct_exposure:'Brak wiarygodnych zapisów bezpośredniej pracy tej grupy.',no_comparable_anchor:'Brak porównywalnych ćwiczeń bezpośrednich.',readiness_unknown:'Nie potwierdzono aktualnej gotowości.',frequent_zero_rir:'Częsty RIR 0; nie zwiększaj teraz objętości.',volume_changed:'Objętość w porównywanych okresach nie jest stabilna.',anchor_quality:'Zapisy ćwiczeń nie spełniają kryteriów jakości.',anchor_history:'Za mało porównywalnych obserwacji.',dose_guard:'Objętość poza ostrożnym zakresem zmiany.'};
 const flagLabels={pain:'Ból',equipment:'Problem ze sprzętem',technique:'Problem z techniką'};
 const rowLabels={hold:'Wstrzymaj decyzję — sprawdź gotowość lub ogólną blokadę.',review:'Sprawdź przed wykonaniem; nie zwiększaj obciążenia. Pomiń bolesny ruch.',return_cautiously:'Deklarujesz ustąpienie problemu. Nadal sprawdź ruch i zalecenia IPE; ewentualny powrót tylko stopniowo, bez bólu i zwiększania obciążenia.',check_progression:'Sprawdź propozycję Asystenta Progresji w trakcie treningu.',maintain:'Bez zwiększania na podstawie tego raportu; wykonuj tylko bez bólu i z prawidłową techniką.'};
 const exerciseReasons={flag:'Zgłoszenie bólu, sprzętu lub techniki.',assisted:'Asysta wymaga ręcznego ustawienia.',readiness:'Aktualna gotowość ogranicza progresję.',broad_decline:'Spadek wydajności planu.',recovery:'Tryb regeneracyjny.',invalid_mode:'Nieznany tryb treningu.',slot_changed:'Zmieniona pozycja ćwiczenia w planie.',incomplete_slot:'Brak kompletu porównywalnych serii.',different_context:'Inny kontekst treningowy.',no_working_sets:'Brak serii roboczych.',invalid_observation:'Niepełne lub niewiarygodne dane.',invalid_target:'Uzupełnij cele i serie w planie.',unsupported_exercise:'Brak obsługi tej formy ćwiczenia w analizie progresji.',reference_only:'Historia jest tylko punktem odniesienia.',stale_history:'Zbyt dawne wykonanie ćwiczenia.',duplicate_date:'Niejednoznaczna data.',invalid_date:'Nieprawidłowa data.',invalid_indices:'Niejednoznaczne indeksy serii.',invalid_structure:'Niezgodna struktura obciążeń.',engine_unavailable:'Silnik progresji niedostępny.',unavailable:'Brak wyniku Asystenta Progresji.'};
 const fmt=v=>typeof v==='number'&&Number.isFinite(v)?new Intl.NumberFormat('pl-PL',{maximumFractionDigits:2}).format(v):'brak oszacowania';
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
  const i={host,mode,ready,group,plan,second,freq,goal,run,status,output,key:null,acknowledged:new Set(),warningSnapshot:null};
  instances.set(host,i);
  const clear=()=>{i.acknowledged.clear();i.warningSnapshot=null;output.replaceChildren();status.textContent='Wybierz kontekst i uruchom analizę.';};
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
   const warningSnapshot=JSON.stringify(source.sessions);if(i.warningSnapshot!==warningSnapshot){i.acknowledged.clear();i.warningSnapshot=warningSnapshot;}
   const result=i.coach.analyze({...source,acknowledgedWarnings:[...i.acknowledged],nowMs:Date.now(),mode:i.mode.value,readiness:i.ready.value,priorityGroup:i.group.value,planIndex,schedule,cycleDays:14,goal:i.goal.value});
   if(result.status==='unavailable'){i.status.textContent='Analiza niedostępna. Trening działa niezależnie.';return;}
   i.status.textContent='Analiza zakończona.';
   const week=result.evidence.ims?.week?.totals,month=result.evidence.ims?.month?.totals,prior=result.evidence.ims?.previousWeek?.totals;
   if(i.mode.value==='week'&&week)add(i.output,'p','Ostatnie 7 dni: '+week.sessionCount+' treningów z ocenianą pracą, '+week.dynamicRows+' serii dynamicznych.');
   if(i.mode.value==='progress'&&month){add(i.output,'p','Ostatnie 28 dni: '+month.sessionCount+' treningów z ocenianą pracą, '+month.dynamicRows+' serii dynamicznych.');if(week&&prior)add(i.output,'p','Serie dynamiczne: '+week.dynamicRows+' w ostatnich 7 dniach, '+prior.dynamicRows+' w poprzednich. To zmiana zapisanej pracy, nie pomiar wzrostu mięśni.');}
   const g=result.evidence.ims?.month?.groups?.find(g=>g.id===i.group.value);
   if(g?.status==='recorded')add(i.output,'p','Priorytet — '+(root.MojaMuscleStimulusGroups.GROUPS[g.id]||'wybrana grupa')+': '+fmt(g.weekly)+' serii ekwiwalentnych na tydzień (28 dni'+(result.evidence.ims.month.status==='partial'?', oszacowanie częściowe':'')+').');
   add(i.output,'h3','Co zrobić teraz?');
   const ul=add(i.output,'ul');for(const a of result.actions){const dose=result.evidence.atv?.dose;const message=a.code==='volume_observe'&&dose?'Objętość priorytetowej partii: '+fmt(dose.current)+' serii ekwiwalentnych w ostatnich 7 dniach, '+fmt(dose.previous)+' w poprzednich. Nie dokładaj teraz serii na podstawie tego raportu.':labels[a.code]||'Sprawdź szczegółowy raport.';add(ul,'li',message);}
   const exerciseName=id=>String(source.exercises.find(e=>String(e?.id)===String(id))?.name||'Nieznane ćwiczenie').slice(0,200);
   const warnings=result.evidence.warnings;
   if(warnings?.notes.length||warnings?.ambiguous){
    const section=add(i.output,'section');section.className='coach-warnings';add(section,'h4','Wcześniejsze zgłoszenia');
    if(warnings.ambiguous)add(section,'p','Nie można jednoznacznie przypisać wszystkich zgłoszeń. Zachowano ogólną blokadę.');
    for(const n of warnings.notes){
     const item=add(section,'div');item.className='coach-warning';
     add(item,'strong',exerciseName(n.exerciseId));add(item,'p',(n.date?new Date(n.date).toLocaleDateString('pl-PL'):'Nieprawidłowa data')+' — '+flagLabels[n.flag]);
     if(n.canAcknowledge&&result.evidence.readiness==='clear'){
      const label=add(item,'label'),cb=add(label,'input');cb.type='checkbox';cb.checked=n.acknowledged;
      add(label,'span','Potwierdzam, że ten problem już nie występuje (tylko bieżąca analiza).');
      cb.addEventListener('change',()=>{if(cb.checked)i.acknowledged.add(n.key);else i.acknowledged.delete(n.key);calculate(i);});
     }
     if(n.acknowledged)add(item,'p','Potwierdzenie nie usuwa zgłoszenia i nie odblokowuje automatycznej progresji.');
    }
   }
   if(i.mode.value==='today'&&result.evidence.ipe?.rows.length){
    const section=add(i.output,'section');section.className='coach-exercises';add(section,'h4','Ćwiczenia w wybranym planie');
    for(const row of result.evidence.ipe.rows){
     const item=add(section,'div');item.className='coach-exercise';add(item,'strong',exerciseName(row.exerciseId));add(item,'p',rowLabels[row.next]||rowLabels.review);
     if(row.reason)add(item,'p',Object.hasOwn(exerciseReasons,row.reason)?exerciseReasons[row.reason]:'Sprawdź ograniczenie w Asystencie Progresji.');
     if(row.status==='progression'&&row.next!=='check_progression')add(item,'p','IPE wykrył możliwość progresji, ale nie jest ona zatwierdzona przez trenera.');
    }
   }
   const d=add(i.output,'details');add(d,'summary','Dlaczego takie zalecenia?');
   if(result.diagnostics?.length){add(d,'h4','Jakość danych i ograniczenia');for(const a of result.diagnostics)add(d,'p',labels[a.code]||'Sprawdź dane.');}
   if(result.evidence.ims?.excludedTestSessions)add(d,'p','Sesje oznaczone jako testowe, pominięte w ocenie bodźca i objętości: '+result.evidence.ims.excludedTestSessions+'. Historia i zapisy bezpieczeństwa pozostają zachowane.');
   for(const a of result.actions)add(d,'p',a.source+': '+(labels[a.code]||'Sprawdź dane.'));
   const v=result.evidence.atv;if(v&&['review','insufficient_data'].includes(v.action))add(d,'p','ATV: '+(Object.hasOwn(atvReasons,v.reason)?atvReasons[v.reason]:'Sprawdź szczegółowy raport Adaptacja objętości.'));
   if(v?.dose)add(d,'p','ATV: '+fmt(v.dose.current)+' serii w ostatnich 7 dniach; '+fmt(v.dose.previous)+' w poprzednich 7 dniach.');
   if(result.evidence.ipe){const rows=result.evidence.ipe.rows;add(d,'p','Asystent Progresji: '+rows.filter(r=>r.status==='progression').length+' ćwiczeń z propozycją progresji, '+rows.filter(r=>r.status==='review').length+' wymagających sprawdzenia.');}
   const m=result.evidence.ims?.month?.totals;
   if(m){add(d,'p','Ostatnie 28 dni: '+m.sessionCount+' treningów z ocenianą pracą, '+m.dynamicRows+' serii dynamicznych.');if(m.rirCoverage)add(d,'p','RIR: '+m.rirCoverage.valid+'/'+m.rirCoverage.total+' ocenionych serii.');if(m.excludedRows>0)add(d,'p','Poza oceną: '+m.excludedRows+' zapisów.');}
   if(result.evidence.ipo)add(d,'p','Plan: '+(result.evidence.ipo.scheduledDays??0)+' dni treningowych w cyklu 14 dni. Projekcja nie jest wykonaną pracą.');
   const garmin={fresh:'Dostępny świeży zweryfikowany zestaw danych.',stale:'Dane nieaktualne — pominięte.',invalid:'Nieprawidłowe dane — pominięte.',unavailable:'LIVE niedostępny w tym wydaniu.'};add(d,'p','Garmin: '+garmin[result.evidence.garmin]+' Zalecenia nie zmieniają planu ani ciężaru.');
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
   i.acknowledged.clear();i.warningSnapshot=null;i.output.replaceChildren();i.ready.value='unknown';i.status.textContent='Wybierz kontekst i uruchom analizę.';i.run.disabled=false;
  }catch{i.run.disabled=true;i.output.replaceChildren();i.status.textContent='Analiza chwilowo niedostępna.';}
 }
 root.MojaCoachUI=Object.freeze({render});
})(globalThis);
