/* Display only; a daily self-report remains in memory and never changes plans. */
(function(root){
 'use strict';
 const states=new WeakMap();
 const dayKey=()=>new Date().toDateString();
 const add=(parent,tag,text)=>{const el=document.createElement(tag);if(text!=null)el.textContent=text;parent.append(el);return el;};
 const headings={train:'Trening',light:'Lżejszy trening',rest:'Dzień regeneracji',unknown:'Brak danych do oceny'};
 const advice={train:'Zapisana historia nie wskazuje dużego pozostałego obciążenia. Trenuj, jeśli czujesz się dobrze.',
  light:'Rozważ lżejszy trening lub inne, mniej obciążone partie.',
  rest:'Rozważ odpoczynek od treningu siłowego lub spokojny spacer.',
  unknown:'Zacznij ostrożnie i oceń samopoczucie. Potrzebne są zapisy zakończonych treningów.'};
 const reasons={repeated_hard:'Duża praca siłowa w co najmniej dwóch dniach, z powtarzającymi się partiami.',fatigue_and_load:'Zgłaszasz zmęczenie, a model wskazuje wysokie obciążenie.',
  self_report:'Zgłaszasz niedostateczną regenerację.',high_load:'Co najmniej jedna partia ma wysoki szacowany poziom obciążenia.',
  recent_work:'Niedawna praca siłowa lub powtarzające się partie.',rested_history:'Brak wykrytej dużej dawki ostatniej pracy.',no_history:'Brak wiarygodnych zapisów siłowych.',
  pain:'Nie wykonuj bolesnych ruchów. Jeśli ból się utrzymuje, skonsultuj się ze specjalistą.',invalid_date:'Nie można ustalić daty analizy.'};
 function draw(host,entry){
  const source=entry.read();
  host.hidden=!!source.running;
  if(host.hidden)return;
  if(entry.day!==dayKey()){entry.day=dayKey();entry.feeling='unknown';}
  const result=root.MojaDailyReadiness?.evaluate({...source,now:Date.now(),feeling:entry.feeling});
  if(!result)return;
  host.dataset.status=result.status;
  entry.heading.textContent=headings[result.status];
  entry.reason.textContent=reasons[result.reason]||'';
  entry.advice.textContent=result.reason==='pain'?'Odpuść bolesne ćwiczenia i nie zwiększaj obciążenia.':advice[result.status];
  const hours=result.lastHours===null?'Brak ostatniego zapisanego treningu':result.lastHours<1?'Ostatni trening: mniej niż godzina temu':result.lastHours<72?'Ostatni trening: '+Math.floor(result.lastHours)+' godz. temu':'Ostatni trening: '+Math.floor(result.lastHours/24)+' dni temu';
  entry.metrics.textContent=hours+' · ostatnie 72 h: '+result.recentSessions+' sesji, '+result.workingSets+' serii roboczych'+(result.rirKnown?' · RIR 0–2: '+result.hardSets+' z '+result.rirKnown+' ocenionych':'');
  entry.groups.textContent=result.highGroups.length?'Najbardziej obciążone: '+result.highGroups.slice(0,4).map(g=>g.group).join(', ')+'.':result.overlap.length?'Powtarzające się partie: '+result.overlap.slice(0,4).join(', ')+'.':'';
  entry.groups.hidden=!entry.groups.textContent;
  entry.select.value=entry.feeling;
 }
 function render(host,read){
  if(!host||typeof read!=='function')return;
  let entry=states.get(host);
  if(!entry){
   host.replaceChildren();
   add(host,'span','GOTOWOŚĆ DO TRENINGU · DZISIAJ').className='daily-readiness-kicker';
   const heading=add(host,'h3');heading.className='daily-readiness-heading';heading.setAttribute('aria-live','polite');
   const reason=add(host,'p'),recommendation=add(host,'p'),metrics=add(host,'p'),groups=add(host,'p');
   reason.className='daily-readiness-reason';recommendation.className='daily-readiness-advice';metrics.className=groups.className='daily-readiness-meta';
   const label=add(host,'label','Samopoczucie (opcjonalnie)');
   const select=add(label,'select');select.id='daily-readiness-feeling';
   for(const [value,title] of [['unknown','Nie podaję'],['good','Czuję się dobrze'],['tired','Zmęczenie / słaba regeneracja'],['pain','Odczuwam ból']]){const opt=add(select,'option',title);opt.value=value;}
   const hint=add(host,'small','Szacunek z historii siłowej, nie pomiar regeneracji. Nie uwzględnia kardio ani danych Garmin LIVE. Nie blokuje treningu.');hint.className='daily-readiness-meta';
   entry={read,day:dayKey(),feeling:'unknown',heading,reason,advice:recommendation,metrics,groups,select};
   states.set(host,entry);
   select.addEventListener('change',()=>{entry.feeling=select.value;draw(host,entry);});
   document.addEventListener('visibilitychange',()=>{if(!document.hidden)draw(host,entry);});
  }
  entry.read=read;draw(host,entry);
 }
 root.MojaDailyReadinessUI=Object.freeze({render});
})(globalThis);
