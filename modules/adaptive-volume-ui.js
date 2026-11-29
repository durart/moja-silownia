// Read-only single-group volume advisory, with ephemeral readiness and explicit evaluation.
(function(root){
 'use strict';
 const instances=new WeakMap();
 const fmt=new Intl.NumberFormat('pl-PL',{maximumFractionDigits:2});
 const actions=Object.freeze({consider_increase:'Rozważ zwiększenie',consider_reduce:'Rozważ ograniczenie',maintain:'Utrzymaj objętość',review:'Wstrzymaj zmianę — sprawdź przyczynę',insufficient_data:'Brak wystarczających danych'});
 const reasons=Object.freeze({
  unavailable:'Silnik analizy jest niedostępny.',invalid_input:'Nieprawidłowe dane wejściowe.',pain:'Przerwij bolesne ćwiczenie. W razie utrzymujących się dolegliwości skonsultuj się ze specjalistą.',ims_unavailable:'Raport IMS jest niedostępny.',invalid_ims:'Nie można potwierdzić poprawności raportu IMS.',no_direct_exposure:'Brak zapisanej pracy dynamicznej bezpośredniej dla tej grupy.',readiness_unknown:'Nie potwierdzono aktualnej gotowości.',data_quality:'Niepełne lub niejednoznaczne zapisy treningowe w historii.',adverse_notes:'Historia zawiera zgłoszenie bólu, sprzętu lub techniki.',recovery_history:'W historii występują treningi regeneracyjne.',rir_incomplete:'Brakuje wiarygodnych zapisów RIR.',effort_context:'Zbyt mało porównywalnych serii z RIR 0–3.',history_coverage:'Potrzeba dłuższej historii i regularnych dni pracy tej grupy.',volume_changed:'Objętość w porównywanych okresach nie jest stabilna.',composition_changed:'Zmienił się zestaw ćwiczeń lub ich udział.',alias_context:'W historii występują różne identyfikatory tego samego ćwiczenia.',no_comparable_anchor:'Brak wystarczających porównywalnych ćwiczeń bezpośrednich z ciężarem zewnętrznym.',anchor_quality:'Zapisy ćwiczeń porównawczych nie spełniają kryteriów jakości.',anchor_context:'Zmieniła się liczba serii lub kontekst planu.',anchor_history:'Za mało porównywalnych obserwacji przy tym samym ciężarze i liczbie serii.',fatigue_and_decline:'Zgłoszone zmęczenie i spadek porównywalnej wydajności.',fatigue:'Zgłoszone zmęczenie bez wystarczającego dowodu na zmianę liczby serii.',performance_caution:'Spadek lub niejednoznaczny trend wydajności.',progress_or_stable:'Poprawa lub stabilny trend bez przesłanek do zwiększenia objętości.',not_priority:'Nie wybrano grupy jako priorytetu.',frequent_zero_rir:'Częsty RIR 0 w ostatnich porównywalnych treningach; nie zwiększaj teraz objętości.',dose_guard:'Objętość poza ostrożnym zakresem zwiększania w tej wersji.',stable_plateau:'Stagnacja przy stabilnej objętości, potwierdzonej gotowości i priorytecie grupy.',calculation_unavailable:'Nie można obliczyć rekomendacji.'
 });
 const trendLabels=Object.freeze({declining:'spadek',improving:'poprawa',stagnation:'stagnacja',stable:'stabilny',observe:'obserwacja'});
 const lookup=(o,k,fallback)=>Object.hasOwn(o,k)?o[k]:fallback;
 const add=(parent,tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=String(text);if(cls)e.className=cls;parent.append(e);return e;};
 const localDay=ms=>{const d=new Date(ms);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
 function select(parent,id,label,options){const l=add(parent,'label',label);l.htmlFor=id;const s=add(parent,'select');s.id=id;for(const [v,t] of options){const o=add(s,'option',t);o.value=v;}return s;}
 function clear(i,text='Wybierz grupę i aktualną gotowość, następnie analizuj.'){i.output.replaceChildren();i.status.textContent=text;delete i.output.dataset.atvAction;delete i.output.dataset.atvReason;}
 function reset(i){i.readiness.value='unknown';i.priority.checked=false;clear(i);}
 function show(i,r){
  clear(i,'Analiza zakończona.');
  i.output.dataset.atvAction=r.action;i.output.dataset.atvReason=r.reason;
  add(i.output,'h3',lookup(actions,r.action,'Brak rekomendacji'));
  add(i.output,'p',lookup(reasons,r.reason,'Nie można potwierdzić rekomendacji.'));
  if(r.qualityScope==='known_disjoint_rows')add(i.output,'p','Niepełne zapisy innych, jednoznacznie zmapowanych grup nie wpływają na tę ocenę.');
  if(['review','insufficient_data'].includes(r.action)&&r.reason!=='pain')add(i.output,'p','Nie dokładaj serii na podstawie tej analizy. Sprawdź wskazaną przyczynę i zapisuj kolejne rzeczywiste treningi.');
  if(r.deltaSets===1||r.deltaSets===-1)add(i.output,'p',(r.deltaSets===1?'+1':'−1')+' seria bezpośrednia łącznie na tydzień, nie na trening.','atv-delta');
  if(r.deltaSets===0)add(i.output,'p','Bez zmiany liczby serii.','atv-delta');
  if(r.dose){const d=r.dose;add(i.output,'p','Ostatnie 7 dni: '+fmt.format(d.current)+' ekwiwalentnych serii ('+fmt.format(d.direct)+' bezpośrednich, '+fmt.format(d.indirect)+' pośrednich × 0,5).');add(i.output,'p','Poprzednie 7 dni: '+fmt.format(d.previous)+' · średnia z 28 dni: '+fmt.format(d.weeklyAverage)+'/tydz. · wcześniejsza baza 21 dni: '+fmt.format(d.baseline)+'/tydz. · dni pracy: '+fmt.format(d.days)+'.');}
  if(r.signals.length){const ul=add(i.output,'ul');for(const s of r.signals)add(ul,'li',(i.names.get(s.exerciseId)||s.exerciseId)+': '+lookup(trendLabels,s.trend,'nieznany')+' · '+s.observations+' porównywalnych treningów.');}
  add(i.output,'p','Nie łącz rekomendacji dla różnych grup. Wprowadź ewentualną zmianę ręcznie; przed następną obserwuj wyniki przez co najmniej 2 tygodnie. Aplikacja nie egzekwuje tego odstępu.','hint');
 }
 function calculate(i){
  if(!i.advisor?.ready){clear(i,'Analiza chwilowo niedostępna. Trening działa niezależnie.');return;}
  if(!i.group.value){clear(i,'Wybierz grupę mięśniową.');return;}
  try{const source=i.read();show(i,i.advisor.evaluate({sessions:source.sessions,exercises:source.exercises,nowMs:Date.now(),groupId:i.group.value,priority:i.priority.checked,readiness:i.readiness.value}));}
  catch{clear(i,'Nie można obliczyć rekomendacji. Dane pozostają bez zmian.');}
 }
 function create(host){
  host.replaceChildren();const h=add(host,'h2','Adaptacja objętości');h.id='atv-title';host.setAttribute('aria-labelledby',h.id);
  add(host,'p','Rekomendacja dla jednej grupy mięśniowej na podstawie IMS i historii. Nie zmienia planu ani ciężaru.','hint');
  const panel=add(host,'details',null,'atv-panel');add(panel,'summary','Sprawdź rekomendację objętości');
  const controls=add(panel,'div',null,'atv-controls');
  const group=select(controls,'atv-group','Grupa mięśniowa',[['','Wybierz grupę'],...Object.entries(root.MojaMuscleStimulusGroups?.GROUPS||{})]);
  const readiness=select(controls,'atv-readiness','Aktualna gotowość',[['unknown','Nie wiem / nie potwierdzam'],['clear','Czuję się zregenerowany, bez bólu'],['fatigued','Odczuwam niedostateczną regenerację'],['pain','Odczuwam ból']]);
  const label=add(controls,'label',null,'atv-check');const priority=add(label,'input');priority.type='checkbox';priority.id='atv-priority';add(label,'span','Ta grupa jest moim priorytetem');
  const button=add(controls,'button','Analizuj');button.type='button';button.id='atv-analyze';
  const status=add(panel,'p',null,'atv-status hint');status.setAttribute('role','status');
  const output=add(panel,'div',null,'atv-output');
  const i={host,panel,group,readiness,priority,button,status,output,advisor:null,canonical:null,read:null,names:new Map()};instances.set(host,i);
  group.addEventListener('change',()=>reset(i));readiness.addEventListener('change',()=>clear(i));priority.addEventListener('change',()=>clear(i));button.addEventListener('click',()=>calculate(i));
  panel.addEventListener('toggle',()=>{if(!panel.open)reset(i);});clear(i);return i;
 }
 function unavailable(host){if(!host)return;const i=instances.get(host)||create(host);i.advisor=null;i.button.disabled=true;reset(i);clear(i,'Analiza chwilowo niedostępna. Trening działa niezależnie.');}
 function render(host,options){
  if(!host||!options)return;
  const i=instances.get(host)||create(host);i.read=options.read;reset(i);
  if(!i.advisor?.ready||i.canonical!==options.canonicalExerciseId){
   i.canonical=options.canonicalExerciseId;
   try{const catalog=options.catalog,bundle=root.MojaExerciseKnowledgeData,timed=root.MojaTimedExercise;
    const resolver=root.MojaExerciseKnowledge?.createResolver({bundle,catalog,canonicalExerciseId:i.canonical,measurementType:timed?.measurementType,isCardio:root.MojaCardioCatalog?.isCardio});
    const imsAnalyzer=root.MojaMuscleStimulus?.createAnalyzer({catalog,taxonomy:bundle?.taxonomy,resolver,observation:root.MojaSetObservation,timed,dayKey:localDay});
    i.advisor=root.MojaAdaptiveVolume?.createAdvisor({imsAnalyzer,evidence:root.MojaAdaptiveEvidence,trends:root.MojaAdaptiveTrends,observation:root.MojaSetObservation,groupIds:Object.keys(root.MojaMuscleStimulusGroups?.GROUPS||{}),dayKey:localDay});
    i.names=new Map(catalog.map(x=>[x.id,x.name]));
   }catch{i.advisor=null;}
  }
  i.button.disabled=!i.advisor?.ready;if(i.button.disabled)clear(i,'Analiza chwilowo niedostępna. Trening działa niezależnie.');
 }
 root.MojaAdaptiveVolumeUI=Object.freeze({render,unavailable});
})(globalThis);
