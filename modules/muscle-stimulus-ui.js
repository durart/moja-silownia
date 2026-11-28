// Read-only IMS dashboard presentation. All user-visible data is text, never HTML.
(function(root){
 'use strict';
 const instances=new WeakMap();
 const fmt=new Intl.NumberFormat('pl-PL',{maximumFractionDigits:1});
 const labels=Object.freeze({
  warmup:'Rozgrzewki',invalid_set_class:'Nieprawidłowy typ serii',unreliable:'Niewiarygodne serie',
  unknown_exercise:'Nieznane ćwiczenia',needs_review:'Profile wymagające weryfikacji',
  ambiguous_movement:'Niejednoznaczny charakter pracy',ambiguous_measurement:'Niejednoznaczna jednostka',
  non_resistance:'Aktywności nieoporowe',measurement_mismatch:'Niezgodna jednostka',
  invalid_weight:'Nieprawidłowy ciężar',ambiguous_zero_load:'Niejasny zerowy ciężar',
  invalid_duration:'Nieprawidłowy czas',invalid_repetitions:'Nieprawidłowe powtórzenia',
  invalid_row:'Nieprawidłowe zapisy',invalid_session_mode:'Nieprawidłowy tryb treningu'
 });
 const n=v=>fmt.format(v);
 const node=(tag,text,className)=>{
  const e=document.createElement(tag);if(text!=null)e.textContent=String(text);if(className)e.className=className;return e;
 };
 function append(parent,tag,text,className){const e=node(tag,text,className);parent.append(e);return e;}
 function localDay(ms){
  const d=new Date(ms);
  return [String(d.getFullYear()).padStart(4,'0'),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 }
 function describeDose(x){return n(x.direct)+' bezpośrednich · '+n(x.indirect)+' pośrednich × 0,5';}
 function describeEffort(x){
  const e=x.effort;
  return 'RIR 0–3: '+n(e.near)+' · 4–5: '+n(e.far)+' · brak: '+n(e.missing)+' · błędny: '+n(e.invalid);
 }
 function describeTime(x){
  return n(x.directSeconds)+' s bezpośrednio / '+n(x.indirectSeconds)+' s pośrednio ('+n(x.timedDirect)+' / '+n(x.timedIndirect)+' serii)';
 }
 function recovery(x){return x.recoveryDirect+x.recoveryIndirect+x.recoveryTimedDirect+x.recoveryTimedIndirect>0;}
 function recoveryText(x){return 'Regeneracyjne: '+n(x.recoveryDirect)+' bezp. / '+n(x.recoveryIndirect)+' pośr. serii; czas '+n(x.recoveryDirectSeconds)+' / '+n(x.recoveryIndirectSeconds)+' s.';}
 function addDetails(parent,x,names){
  if(x.direct+x.indirect>0){append(parent,'p',describeDose(x),'ims-meta');append(parent,'p',describeEffort(x),'ims-meta');}
  if(x.timedDirect+x.timedIndirect>0)append(parent,'p','Praca czasowa: '+describeTime(x),'ims-meta');
  if(recovery(x))append(parent,'p',recoveryText(x),'ims-meta');
  if(x.conditional||x.fallback||x.legacy)append(parent,'p','Warunkowe: '+n(x.conditional)+' · katalog zastępczy: '+n(x.fallback)+' · starszy typ serii: '+n(x.legacy),'ims-meta');
 }
 function createShell(host){
  host.replaceChildren();
  const title=append(host,'h2','Rozwój muskulatury');title.id='ims-title';host.setAttribute('aria-labelledby',title.id);
  append(host,'p','Szacunek dawki na podstawie zapisanych serii, nie pomiar wzrostu mięśnia ani regeneracji.','hint');
  const panel=append(host,'details',null,'ims-panel');
  append(panel,'summary','Bodziec treningowy — pokaż raport');
  const toolbar=append(panel,'div',null,'ims-toolbar');toolbar.setAttribute('role','group');toolbar.setAttribute('aria-label','Okres raportu');
  const buttons=[7,28].map(days=>{const b=append(toolbar,'button',days+' dni','secondary');b.type='button';b.dataset.imsPeriod=String(days);return b;});
  const body=append(panel,'div',null,'ims-body');
  const status=append(body,'p',null,'ims-status');status.setAttribute('role','status');
  const content=append(body,'div',null,'ims-content');
  const instance={host,panel,buttons,status,content,period:7,read:null,catalog:null,canonicalExerciseId:null,analyzer:null,names:new Map()};
  instances.set(host,instance);
  for(const b of buttons)b.addEventListener('click',()=>{instance.period=Number(b.dataset.imsPeriod);refresh(instance);});
  panel.addEventListener('toggle',()=>{if(panel.open)refresh(instance);});
  setPeriod(instance);
  return instance;
 }
 function setPeriod(i){for(const b of i.buttons)b.setAttribute('aria-pressed',String(Number(b.dataset.imsPeriod)===i.period));}
 function message(i,text){i.status.textContent=text;i.content.replaceChildren();}
 function unavailable(host){if(!host)return;const i=instances.get(host)||createShell(host);message(i,'Raport chwilowo niedostępny. Zapis treningu działa niezależnie.');}
 function showQuality(parent,w,diagnostics){
  const q=append(parent,'details',null,'ims-quality');
  append(q,'summary','Kompletność danych i wyłączenia');
  append(q,'p','Zapisane serie: '+n(w.totals.totalRows)+' · dynamiczne: '+n(w.totals.dynamicRows)+' · czasowe: '+n(w.totals.timedRows)+' · poza oceną: '+n(w.totals.excludedRows)+'.','ims-meta');
  append(q,'p','Warunkowe: '+n(w.totals.conditionalRows)+' · katalog zastępczy: '+n(w.totals.fallbackRows)+' · starszy typ: '+n(w.totals.legacyRows)+' · regeneracyjne: '+n(w.totals.recoveryRows)+'.','ims-meta');
  append(q,'p','Niejednoznaczne powtórzenia zapisu: '+n(w.totals.duplicateAmbiguities)+' (nie usunięto żadnej serii). Kardio: '+n(w.totals.cardioActivities)+'.','ims-meta');
  append(q,'p','Nieprawidłowe sesje: '+n(w.totals.invalidSessions)+' · błędna data: '+n(diagnostics.invalidDateSessions)+' · przyszła data: '+n(diagnostics.futureSessions)+'.','ims-meta');
  const reasons=Object.entries(w.reasonCounts);
  if(reasons.length){const ul=append(q,'ul');for(const [id,count] of reasons)append(ul,'li',(Object.hasOwn(labels,id)?labels[id]:'Inne wyłączenie')+': '+n(count));}
  append(q,'p','Niepełne lub nieznane dane mogą zaniżać oszacowanie. Brak zapisów nie dowodzi braku treningu.','hint');
 }
 function drawGroup(parent,g,delta,i,opened){
  const d=append(parent,'details',null,'ims-group');d.dataset.imsGroup=g.groupId;d.open=opened.has(g.groupId);
  const s=append(d,'summary');append(s,'span',g.label,'ims-name');
  const hasDynamic=g.direct+g.indirect>0,hasTimed=g.timedDirect+g.timedIndirect>0;
  const summary=hasDynamic?n(g.equivalents)+' serii':hasTimed?'Czas: '+n(g.directSeconds)+' / '+n(g.indirectSeconds)+' s':
   g.status==='no_logged_exposure'?'Brak zapisanej pracy':g.status==='no_mapped_exposure'?'Brak oszacowania':'Brak danych';
  append(s,'span',summary,'ims-value');
  if(hasDynamic)append(d,'p',describeDose(g)+' · '+n(g.dynamicSessionCount)+' treningów / '+n(g.dynamicDayCount)+' dni','ims-meta');
  if(hasDynamic&&g.weeklyAverage!==null)append(d,'p','Średnia tygodniowa: '+n(g.weeklyAverage)+' serii.','ims-meta');
  if(hasDynamic)append(d,'p',describeEffort(g),'ims-meta');
  if(hasDynamic)append(d,'p','RIR zapisany: '+n(g.rirCoverage.valid)+'/'+n(g.rirCoverage.total),'ims-meta');
  if(hasDynamic&&delta?.equivalentDelta!==null&&delta?.equivalentDelta!==undefined)append(d,'p','Różnica względem poprzedniego okresu: '+(delta.equivalentDelta>0?'+':'')+n(delta.equivalentDelta)+' serii (tylko zapisane dane).','ims-meta');
  if(hasTimed)append(d,'p','Izometria / praca czasowa: '+describeTime(g)+' · '+n(g.timedSessionCount)+' treningów / '+n(g.timedDayCount)+' dni.','ims-time');
  if(recovery(g))append(d,'p',recoveryText(g),'ims-meta');
  if(g.conditional||g.fallback||g.legacy)append(d,'p','Warunkowe: '+n(g.conditional)+' · katalog zastępczy: '+n(g.fallback)+' · starszy typ: '+n(g.legacy),'ims-meta');
  if(!g.exercises.length){append(d,'p','Brak przypisanych, wiarygodnych zapisów dla tej grupy.','hint');return;}
  const list=append(d,'div',null,'ims-exercises');
  for(const e of g.exercises){
   const ex=append(list,'details',null,'ims-exercise');
   append(ex,'summary',i.names.get(e.exerciseId)||e.exerciseId);
   addDetails(ex,e,i.names);
   const ul=append(ex,'ul');
   for(const date of e.dates){
    const li=append(ul,'li',date.day);
    addDetails(li,date,i.names);
   }
  }
 }
 function refresh(i){
  setPeriod(i);if(!i.panel.open)return;
  try{
   if(!i.analyzer?.ready||typeof i.read!=='function'){message(i,'Raport chwilowo niedostępny. Zapis treningu działa niezależnie.');return;}
   const source=i.read();
   const r=i.analyzer.analyze({sessions:source.sessions,exercises:source.exercises,nowMs:Date.now(),periodDays:i.period});
   if(!r.current){message(i,'Nie można obliczyć raportu. Dane pozostają bez zmian.');return;}
   const w=r.current;
   const opened=new Set([...i.content.querySelectorAll('details[data-ims-group][open]')].map(e=>e.dataset.imsGroup));
   const previousFocus=document.activeElement?.closest?.('[data-ims-group]')?.dataset.imsGroup;
   i.content.replaceChildren();
   i.status.textContent=w.status==='empty'?'Brak zapisanych treningów w okresie.':w.status==='no_mapped_data'?'Brak serii możliwych do oszacowania.':w.status==='partial'?'Raport częściowy — sprawdź kompletność danych.':'Raport na podstawie zapisanych serii.';
   append(i.content,'p',n(w.totals.sessionCount)+' treningów z ocenianą pracą · '+n(w.totals.dynamicRows)+' serii dynamicznych · '+n(w.totals.timedRows)+' czasowych','ims-meta');
   append(i.content,'p','RIR zapisany: '+n(w.totals.rirCoverage.valid)+'/'+n(w.totals.rirCoverage.total)+' serii dynamicznych.','ims-meta');
   append(i.content,'p','Bezpośrednie × 1, pośrednie × 0,5. Sekundy są oddzielną jednostką. Nie sumuj grup dla całego ciała.','hint');
   showQuality(i.content,w,r.diagnostics);
   const groups=append(i.content,'div',null,'ims-groups');
   for(const g of w.rows)drawGroup(groups,g,r.comparison.find(x=>x.groupId===g.groupId),i,opened);
   if(previousFocus)for(const d of groups.children)if(d.dataset.imsGroup===previousFocus)d.querySelector('summary').focus();
  }catch{message(i,'Nie można obliczyć raportu. Dane pozostają bez zmian.');}
 }
 function render(host,options){
  if(!host||!options)return;
  const i=instances.get(host)||createShell(host);
  i.read=options.read;
  if(!i.analyzer?.ready||i.canonicalExerciseId!==options.canonicalExerciseId){
   i.canonicalExerciseId=options.canonicalExerciseId;
   const catalog=options.catalog;
   i.names=new Map(Array.isArray(catalog)?catalog.map(x=>[x.id,x.name]):[]);
   try{
    const bundle=root.MojaExerciseKnowledgeData,timed=root.MojaTimedExercise;
    const resolver=root.MojaExerciseKnowledge?.createResolver({bundle,catalog,canonicalExerciseId:options.canonicalExerciseId,measurementType:timed?.measurementType,isCardio:root.MojaCardioCatalog?.isCardio});
    i.analyzer=root.MojaMuscleStimulus?.createAnalyzer({catalog,taxonomy:bundle?.taxonomy,resolver,observation:root.MojaSetObservation,timed,dayKey:localDay});
   }catch{i.analyzer=null;}
  }
  refresh(i);
 }
 root.MojaMuscleStimulusUI=Object.freeze({render,unavailable});
})(globalThis);
