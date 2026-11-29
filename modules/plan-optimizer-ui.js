// Read-only, ephemeral weekly plan projection; no storage or plan modification.
(function(root){
 'use strict';
 const instances=new WeakMap(),fmt=new Intl.NumberFormat('pl-PL',{maximumFractionDigits:2});
 const groups=()=>root.MojaMuscleStimulusGroups?.GROUPS||{};
 const labels=['Poniedziałek','Wtorek','Środa','Czwartek','Piątek','Sobota','Niedziela'];
 const add=(parent,tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=String(text);if(cls)e.className=cls;parent.append(e);return e;};
 function fill(s,options){s.replaceChildren();for(const [v,t] of options){const o=add(s,'option',t);o.value=String(v);}}
 function select(parent,id,label,options){const wrap=add(parent,'label',label);const s=add(wrap,'select');s.id=id;fill(s,options);return s;}
 function clear(i,msg='Ustaw harmonogram i wybierz Analizuj.'){i.output.replaceChildren();i.advice.replaceChildren();i.status.textContent=msg;i.result=null;i.readiness.value='unknown';i.atv.disabled=true;}
 const findings=Object.freeze({
 priority_order_review:'Rozważ wcześniejszą pozycję ćwiczenia priorytetowego dla siły, z uwzględnieniem rozgrzewki i techniki.',
 priority_order_ambiguous:'Powtarzające się ćwiczenie priorytetowe — sprawdź zamierzoną kolejność.',
 priority_target_unconfirmed:'Niepotwierdzona liczba serii ćwiczenia priorytetowego.',
 priority_not_scheduled:'Ćwiczenie priorytetowe nie występuje w cyklu.',
 priority_incomplete:'Uzupełnij cele przed oceną grupy priorytetowej.',
 priority_no_direct:'Nie wykazano bezpośredniej pracy priorytetu; sprawdź dobór ćwiczeń. To nie diagnoza niedoboru.',
 priority_distribution_review:'Rozważ rozłożenie istniejących serii na więcej dni, jeśli sprzyja to jakości i regeneracji.',
 priority_mapped:'Wykazano bezpośrednią pracę priorytetu.',
 repeated_canonical_exercise:'Powtórzony ruch — sprawdź, czy jest zamierzony; nie usuwaj automatycznie.',
 conditional_mapping:'Niektóre mapowania są warunkowe.',
 implicit_working_sets:'Serie bez jawnego W są założeniem nominalnym.',
 partial_projection:'Niepełna projekcja to dolne oszacowanie, nie dowód braku pracy.',
 missing_target:'Brak celu ćwiczenia.',missing_set_count:'Brak liczby serii.',invalid_set_count:'Nieprawidłowa liczba serii.',
 set_count_conflict:'Niezgodność liczby i szczegółów serii.',unknown_exercise:'Nieznane mapowanie ćwiczenia.',
 withheld_mapping:'Mapowanie wyłączone z oceny.',target_identity:'Niezgodny identyfikator celu.',
 measurement_mismatch:'Niezgodna jednostka celu.',invalid_set_class:'Nieprawidłowy typ serii.',
 invalid_target:'Nieprawidłowy cel.',invalid_set_detail:'Nieprawidłowy szczegół serii.'
 });
 function localDay(ms){const d=new Date(ms);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
 function snapshot(plans){if(!Array.isArray(plans)||plans.length>200)throw Error('Invalid plans');return JSON.stringify(plans);}
 function priorityExercises(i){const old=i.exercise.value,ids=new Set();
  for(const s of i.daySelects){if(s.value==='')continue;const p=i.plans[Number(s.value)];if(!Array.isArray(p?.exerciseIds))continue;for(const id of p.exerciseIds.slice(0,60))if(i.ims?.getPolicy(id)?.lane==='dynamic')ids.add(id);}
  fill(i.exercise,[['','Bez priorytetu ćwiczenia'],...[...ids].map(id=>[id,i.names.get(id)||id])]);if(ids.has(old))i.exercise.value=old;
 }
 function days(i){i.days.replaceChildren();i.daySelects=[];const count=Number(i.cycle.value);
  const choices=[['','Bez planu'],...i.plans.map((p,n)=>[n,typeof p?.name==='string'?p.name.slice(0,200):'Plan '+(n+1)])];
  for(let n=0;n<count;n++){const s=select(i.days,'ipo-day-'+n,(count===14?'Tydz. '+(Math.floor(n/7)+1)+' · ':'')+labels[n%7],choices);
   s.addEventListener('change',()=>{clear(i);priorityExercises(i);});i.daySelects.push(s);}
  priorityExercises(i);
 }
 function actual(report,id,period){const w=report?.current,g=w?.rows?.find(x=>x.groupId===id);if(!g||g.status!=='recorded')return 'brak wiarygodnego zapisu';
  const value=period===28?g.weeklyAverage:g.equivalents;
  return Number.isFinite(value)?fmt.format(value)+(w.status==='partial'?' (częściowe)':''):'brak oszacowania';
 }
 function draw(i,r,seven,twentyEight){
  i.status.textContent=r.status==='partial'?'Projekcja częściowa — uzupełnij brakujące cele.':'Projekcja cyklu zakończona.';
  add(i.output,'p',r.scheduledDays+' dni treningowych / '+r.cycleDays+' dni cyklu. Planowane serie nie są seriami wykonanymi.');
  add(i.output,'p','Nominalne dynamiczne: '+r.totals.dynamicSets+' w cyklu · czasowe: '+r.totals.timedSets+' · rozgrzewkowe: '+r.totals.warmupSets+' · bez jawnego W: '+r.totals.implicitWorkingSets+' · nieznane/wyłączone: '+(r.totals.unknownSlots+r.totals.withheldSlots)+'.');
  add(i.output,'p','Ekwiwalent = bezpośrednie × 1 + pośrednie × 0,5. Brak zapisu IMS nie oznacza zera. Nie sumuj grup.','hint');
  const list=add(i.output,'div',null,'ipo-groups');
  for(const g of r.groups){const row=add(list,'details');row.dataset.ipoGroup=g.groupId;
   add(row,'summary',(groups()[g.groupId]||g.groupId)+' · '+fmt.format(g.weeklyAverage)+(r.status==='partial'?' (częściowe)':''));
   add(row,'p','Plan / tydzień: '+fmt.format(g.weeklyAverage)+' nominalnie; '+fmt.format(g.explicitWeeklyAverage)+' jawnie W. Bezpośrednie '+fmt.format(g.direct/(r.cycleDays/7))+' / pośrednie '+fmt.format(g.indirect/(r.cycleDays/7))+'.');
   add(row,'p','Dni dynamiczne / cykl: '+g.dynamicDays+' · dni czasowe: '+g.timedDays+' · serie czasowe (bezp./pośr.): '+g.timedDirect+'/'+g.timedIndirect+'.');
   add(row,'p','IMS 7 dni: '+actual(seven,g.groupId,7)+' · IMS 28 dni / tydz.: '+actual(twentyEight,g.groupId,28)+'.');
   if(g.unknownSlots||g.conditionalSlots)add(row,'p','Nieznane cele: '+g.unknownSlots+' · warunkowe mapowania: '+g.conditionalSlots+'.');
  }
  add(i.output,'h3','Wnioski do rozważenia');if(!r.findings.length)add(i.output,'p','Brak dodatkowych uwag strukturalnych. To nie ocena jakości planu.');
  else{const ul=add(i.output,'ul'),counts=new Map();for(const f of r.findings)counts.set(f.code,(counts.get(f.code)||0)+1);for(const [code,n] of counts)add(ul,'li',(Object.hasOwn(findings,code)?findings[code]:'Sprawdź dane planu.')+(n>1?' ('+n+')':''));}
  add(i.output,'p','Nie zmieniaj automatycznie ćwiczeń, ciężaru, RIR ani liczby serii. Porównanie historyczne nie wyznacza optymalnej dawki.','hint');
 }
 function current(i){const source=i.read();if(snapshot(source.plans)!==i.snapshot){render(i.host,i.options);clear(i,'Plany zmieniły się — wybierz harmonogram ponownie.');return null;}return source;}
 function calculate(i){clear(i);try{const source=current(i);if(!source)return;
   const schedule=i.daySelects.flatMap((s,day)=>s.value===''?[]:[{day,planIndex:Number(s.value)}]);
   const r=i.optimizer.analyze({plans:source.plans,schedule,cycleDays:Number(i.cycle.value),goal:i.goal.value,priorityGroup:i.group.value||null,priorityExerciseId:i.exercise.value||null});
   if(r.status==='unavailable'){clear(i,'Nie można obliczyć projekcji. Sprawdź harmonogram i cele.');return;}
   const nowMs=Date.now();let seven=null,twentyEight=null;
   try{seven=i.ims.analyze({sessions:source.sessions,exercises:source.exercises,nowMs,periodDays:7});twentyEight=i.ims.analyze({sessions:source.sessions,exercises:source.exercises,nowMs,periodDays:28});}catch{}
   draw(i,r,seven,twentyEight);i.result=r;i.atv.disabled=!i.advisor?.ready||!i.group.value;
  }catch{clear(i,'Analiza niedostępna. Dane pozostają bez zmian.');}}
 function advice(i){i.advice.replaceChildren();try{const source=current(i);if(!source||!i.result||!i.group.value||!i.advisor?.ready)return;
  const r=i.advisor.evaluate({sessions:source.sessions,exercises:source.exercises,nowMs:Date.now(),groupId:i.group.value,priority:true,readiness:i.readiness.value});
  const actions={consider_increase:'ATV: rozważ zwiększenie',consider_reduce:'ATV: rozważ ograniczenie',maintain:'ATV: utrzymaj',review:'ATV: wstrzymaj zmianę',insufficient_data:'ATV: brak wystarczających danych'};
  const reasons={pain:'Przerwij bolesne ćwiczenie; rozważ konsultację ze specjalistą.',stable_plateau:'Stagnacja przy stabilnej objętości i potwierdzonej gotowości.',fatigue_and_decline:'Zmęczenie i spadek porównywalnej wydajności.',progress_or_stable:'Poprawa lub stabilność bez przesłanek do zwiększania.',readiness_unknown:'Nie potwierdzono aktualnej gotowości.',data_quality:'Niepełna lub niejednoznaczna historia.',frequent_zero_rir:'Częsty RIR 0; nie zwiększaj teraz objętości.'};
  add(i.advice,'p',Object.hasOwn(actions,r.action)?actions[r.action]:'ATV: brak rekomendacji');add(i.advice,'p',Object.hasOwn(reasons,r.reason)?reasons[r.reason]:'Sprawdź szczegółowe uzasadnienie w panelu Adaptacja objętości.');
  if(i.result.status==='available'&&i.readiness.value!=='pain'&&((r.action==='consider_increase'&&r.deltaSets===1)||(r.action==='consider_reduce'&&r.deltaSets===-1)))add(i.advice,'p',(r.deltaSets===1?'+1':'−1')+' seria bezpośrednia na tydzień (ATV, nie korekta IPO).');
  else if(i.result.status==='partial')add(i.advice,'p','Niepełny plan — nie stosuj liczbowej korekty przed uzupełnieniem celów.');
  add(i.advice,'p','Nie sumuj zmian różnych grup; ewentualną zmianę wykonaj ręcznie i obserwuj wyniki przez co najmniej 2 tygodnie.','hint');
 }catch{add(i.advice,'p','ATV chwilowo niedostępne. Dane pozostają bez zmian.');}}
 function create(host){host.replaceChildren();const h=add(host,'h2','Optymalizacja planu');h.id='ipo-title';host.setAttribute('aria-labelledby',h.id);
  add(host,'p','Sprawdź plan na 7 lub 14 dni. Harmonogram i gotowość nie są zapisywane.','hint');
  const panel=add(host,'details');add(panel,'summary','Intelligent Plan Optimizer — sprawdź plan');
  const controls=add(panel,'div',null,'ipo-controls');
  const cycle=select(controls,'ipo-cycle','Cykl',[['7','7 dni'],['14','14 dni']]);
  const goal=select(controls,'ipo-goal','Cel',[['mixed','Siła i muskulatura'],['strength','Siła'],['hypertrophy','Muskulatura']]);
  const group=select(controls,'ipo-group','Grupa priorytetowa',[['','Bez priorytetu'],...Object.entries(groups())]);
  const exercise=select(controls,'ipo-exercise','Ćwiczenie priorytetowe',[['','Bez priorytetu ćwiczenia']]);
  const dayHost=add(panel,'div',null,'ipo-controls');
  const run=add(panel,'button','Analizuj');run.type='button';run.id='ipo-analyze';
  const status=add(panel,'p',null,'hint');status.setAttribute('role','status');
  const output=add(panel,'div',null,'ipo-output');
  const readiness=select(panel,'ipo-readiness','Gotowość dla osobnej analizy ATV',[['unknown','Nie potwierdzam'],['clear','Zregenerowany, bez bólu'],['fatigued','Niedostateczna regeneracja'],['pain','Odczuwam ból']]);
  const atv=add(panel,'button','Sprawdź ATV dla priorytetu');atv.type='button';atv.id='ipo-atv';
  const adviceHost=add(panel,'div',null,'ipo-advice');adviceHost.setAttribute('role','status');
  const i={host,panel,cycle,goal,group,exercise,days:dayHost,daySelects:[],run,status,output,readiness,atv,advice:adviceHost,plans:[],names:new Map(),snapshot:null};instances.set(host,i);
  cycle.addEventListener('change',()=>{clear(i);days(i);});for(const s of [goal,group,exercise])s.addEventListener('change',()=>clear(i));
  readiness.addEventListener('change',()=>i.advice.replaceChildren());run.addEventListener('click',()=>calculate(i));atv.addEventListener('click',()=>advice(i));panel.addEventListener('toggle',()=>{if(!panel.open)clear(i);});clear(i);return i;
 }
 function unavailable(host){if(!host)return;const i=instances.get(host)||create(host);i.run.disabled=true;i.optimizer=null;clear(i,'Analiza chwilowo niedostępna. Trening działa niezależnie.');}
 function render(host,options){if(!host||!options)return;const i=instances.get(host)||create(host);i.options=options;i.read=options.read;
  try{const source=i.read(),key=snapshot(source.plans),catalog=options.catalog,bundle=root.MojaExerciseKnowledgeData,timed=root.MojaTimedExercise;
   if(!i.optimizer?.ready||i.canonical!==options.canonicalExerciseId){i.canonical=options.canonicalExerciseId;
    const resolver=root.MojaExerciseKnowledge?.createResolver({bundle,catalog,canonicalExerciseId:i.canonical,measurementType:timed?.measurementType,isCardio:root.MojaCardioCatalog?.isCardio});
    i.ims=root.MojaMuscleStimulus?.createAnalyzer({catalog,taxonomy:bundle?.taxonomy,resolver,observation:root.MojaSetObservation,timed,dayKey:localDay});
    i.optimizer=root.MojaPlanOptimizer?.createOptimizer({imsAnalyzer:i.ims,observation:root.MojaSetObservation,groupIds:Object.keys(groups())});
    i.advisor=root.MojaAdaptiveVolume?.createAdvisor({imsAnalyzer:i.ims,evidence:root.MojaAdaptiveEvidence,trends:root.MojaAdaptiveTrends,observation:root.MojaSetObservation,groupIds:Object.keys(groups()),dayKey:localDay});i.names=new Map(catalog.map(x=>[x.id,x.name]));
   }
   i.plans=source.plans;if(i.snapshot!==key){i.snapshot=key;days(i);}
   clear(i);i.run.disabled=!i.optimizer?.ready;if(i.run.disabled)unavailable(host);
  }catch{unavailable(host);}
 }
 root.MojaPlanOptimizerUI=Object.freeze({render,unavailable});
})(globalThis);
