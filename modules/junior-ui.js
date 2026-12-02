/* UI adapter for the Junior circuit; never imports or mutates adult state. */
(function(root){
 'use strict';
 function mount(container,namespace){
  const core=root.MojaJuniorCore,engine=root.MojaCircuitCore;
  const store=core.historyStore(root.localStorage,namespace);
  let level=0,run=null,id=null,saved=false,saveError='',selectedReps=null;
  const create=(tag,text,className)=>{
   const el=document.createElement(tag);
   if(text!==undefined)el.textContent=text;
   if(className)el.className=className;
   return el;
  };
  const button=(label,action,style)=>{
   const el=create('button',label,style);
   el.type='button';el.addEventListener('click',action);return el;
  };
  const visible=()=>!document.hidden&&!container.closest('.hidden');
  function act(event){
   run=engine.act(run,event,Date.now());selectedReps=null;render();
  }
  function saveFinished(){
   if(saved||!run||run.status!=='done'||!run.records.length)return;
   try{store.save(core.summarize(engine,run,level,id));saved=true;saveError='';}
   catch(error){saveError='Nie udało się zapisać historii Junior. Zwolnij miejsce i ponów zapis.';}
  }
  function start(){
   if(!root.crypto?.randomUUID){root.alert('Nie można bezpiecznie utworzyć identyfikatora treningu.');return;}
   if(typeof root.workoutIsRunning==='function'&&root.workoutIsRunning()||root.MojaPrograms?.isActive()){
    root.alert('Najpierw zakończ aktywny trening dorosłego.');return;
   }
   if(!root.confirm('Czy dorosły jest obecny? Rozgrzejcie się przez 3–5 minut. Ćwiczcie spokojnie, bez bólu i do zmęczenia tylko umiarkowanego.'))return;
   id=root.crypto.randomUUID();run=engine.create(core.build(engine,level),Date.now());saved=false;saveError='';selectedReps=null;render();
  }
  function reset(){
   if(run&&run.status!=='done'&&!root.confirm('Zakończyć bez zapisu bieżącego obwodu?'))return;
   if(run?.status==='done'&&saveError&&!root.confirm('Historia nie została zapisana. Opuścić trening?'))return;
   run=null;render();
  }
  function appendHistory(){
   const section=create('section',undefined,'card');
   section.append(create('h3','Historia Junior'));
   try{
    const history=store.list();
    section.append(create('p','Ukończone treningi: '+history.filter(x=>x.completed===x.total).length));
    for(const entry of history.slice(0,20)){
     const full=entry.completed===entry.total;
     section.append(create('p',(full?'★ ':'')+new Date(entry.date).toLocaleDateString('pl-PL')+' · '+core.levels[entry.level].name+' · '+(full?'Ukończony':'Z pominięciami')));
    }
    if(!history.length)section.append(create('p','Brak zapisanych treningów.'));
    else section.append(button('Eksport historii Junior (JSON)',()=>{
     try{
      const data=store.list(),url=URL.createObjectURL(new Blob([JSON.stringify({version:1,history:data},null,2)],{type:'application/json'}));
      const link=create('a');link.href=url;link.download='junior-history.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
     }catch(error){root.alert('Nie udało się wyeksportować historii Junior.');}
    },'secondary'));
   }catch(error){section.append(create('p','Nie można odczytać historii Junior. Dane nie zostały usunięte.'));}
   container.append(section);
  }
  function diagram(step){
   const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
   svg.setAttribute('viewBox','0 0 220 140');svg.setAttribute('role','img');
   svg.setAttribute('aria-label',step.name+' — uproszczony schemat ruchu');
   svg.style.cssText='display:block;width:100%;max-width:220px;margin:8px auto;color:inherit';
   function shape(tag,attributes){
    const el=document.createElementNS(ns,tag);
    for(const [name,value] of Object.entries(attributes))el.setAttribute(name,String(value));
    svg.append(el);
   }
   const line=(points)=>shape('polyline',{points,fill:'none',stroke:'currentColor','stroke-width':4,'stroke-linecap':'round','stroke-linejoin':'round'});
   const head=(cx,cy)=>shape('circle',{cx,cy,r:8,fill:'none',stroke:'currentColor','stroke-width':3});
   if(step.id==='junior-balance'){
    line('30,125 190,125');head(110,25);line('110,33 110,78 110,122');line('60,46 110,43 160,46');line('110,78 142,91 115,99');
   }else{
    line('8,117 212,117');
    head(26,104);line('35,108 76,110 105,76 120,115');line('44,104 60,95 77,105');
    head(139,76);line('147,81 172,110 191,79 206,115');line('150,90 163,82 175,95');
    shape('path',{d:'M 120 65 Q 130 45 150 51',fill:'none',stroke:'currentColor','stroke-width':2,'stroke-dasharray':'4 3'});
   }
   return svg;
  }
  function render(){
   container.replaceChildren();
   container.append(create('h2','Junior — Kalistenika dla dzieci'));
   container.append(create('p','8–12 lat · Z dorosłym · Bez ciężarów i bez rywalizacji','muted'));
   const card=create('div',undefined,'card');container.append(card);
   if(!run){
    card.append(create('p','10 ćwiczeń. Zacznij od jednego obwodu. Zrób przerwę, jeśli potrzebujesz; przerwij przy bólu, zawrotach głowy lub złym samopoczuciu.'));
    const label=create('label','Poziom trudności'),select=create('select');
    core.levels.forEach((value,i)=>{const option=create('option',value.name+' — '+value.rounds+' obw.');option.value=String(i);select.append(option);});
    select.value=String(level);select.addEventListener('change',()=>{level=Number(select.value);render();});
    label.append(select);card.append(label,button('Rozpocznij trening',start));
    const details=create('details');details.append(create('summary','Zobacz 10 ćwiczeń'));
    const list=create('ol'),seen=new Set();
    for(const step of core.build(engine,level)){
     if(step.kind!=='exercise'||seen.has(step.id))continue;
     seen.add(step.id);list.append(create('li',step.name+' — '+step.target+(step.type==='duration'?' s':' powt.')+(step.perSide?' / stronę':'')));
    }
    details.append(list);card.append(details);
    card.append(create('p','2–3 razy w tygodniu w dni niekolejne; poziom zmieniaj tylko po opanowaniu techniki.','muted'));
    card.append(create('p','Bieżący trening nie jest wznawiany po zamknięciu lub odświeżeniu strony. Historia zapisuje się po zakończeniu.','muted'));
    appendHistory();return;
   }
   if(run.status==='done'){
    saveFinished();
    card.append(create('h3',run.records.length===run.steps.filter(x=>x.kind==='exercise').length?'★ Brawo! Trening ukończony':'Brawo za aktywność!'));
    card.append(create('p','Odpocznij, napij się wody i spokojnie pomaszeruj.'));
    if(saved)card.append(create('p','Historia Junior zapisana.'));
    if(saveError){const warning=create('p',saveError);warning.setAttribute('role','alert');card.append(warning,button('Ponów zapis',render));}
    card.append(button('Wróć do wyboru poziomu',reset,'secondary'));appendHistory();return;
   }
   const step=run.steps[run.position];
   card.append(create('p','Obwód '+step.round+' z '+core.levels[level].rounds));
   if(step.kind==='rest'){
    card.append(create('h3','Przerwa'));
    const timer=create('h2',String(engine.remaining(run,Date.now()))+' s');timer.dataset.juniorTimer='true';card.append(timer);
    card.append(create('p','Odpocznij i napij się wody. Możesz poczekać dłużej przed kolejnym ćwiczeniem.'));
    card.append(button('Zakończ przerwę',()=>act({type:'skipRest'}),'secondary'));
   }else{
    card.append(create('h3',step.number+'. '+step.name+(step.side?' — '+step.side+' noga':'')));
    if(step.id!=='junior-balance'){
     const graphicId=step.id==='cali-33'?'seed-95':step.id;
     const image=create('img');image.src=root.ExerciseGraphics.exerciseGraphic(graphicId);image.alt=step.name;
     image.style.cssText='display:block;width:100%;max-width:220px;max-height:180px;object-fit:contain;margin:8px auto';
     image.addEventListener('error',()=>{if(step.id==='cali-33')image.replaceWith(diagram(step));else image.remove();});card.append(image);
    }else card.append(diagram(step));
    card.append(create('p',step.note));
    card.append(create('p','Cel: '+step.target+(step.type==='duration'?' s':' powt.')+(step.perSide&&step.type==='reps'?' na stronę':'')));
    if(step.type==='reps'){
     const label=create('label',step.perSide?'Wykonane powtórzenia na stronę':'Wykonane powtórzenia'),input=create('input');
     input.type='number';input.inputMode='numeric';input.min='1';input.max=String(step.target);input.step='1';input.value=String(selectedReps??step.target);
     input.addEventListener('input',()=>{selectedReps=input.value;});
     label.append(input);card.append(label,button('Gotowe — dalej',()=>{
      const count=Number(input.value);
      if(!Number.isInteger(count)||count<1||count>step.target){input.reportValidity();return;}
      act({type:'reps',actual:count});
     }));
    }else{
     const timer=create('h2',String(engine.remaining(run,Date.now()))+' s');timer.dataset.juniorTimer='true';card.append(timer);
     if(run.status==='ready')card.append(button('Uruchom timer',()=>act({type:'start'})));
     if(run.status==='running')card.append(button('Pauza',()=>act({type:'pause'}),'secondary'));
     if(run.status==='paused')card.append(button('Wznów',()=>act({type:'resume'})));
     if(['running','paused'].includes(run.status))card.append(button('Zakończ wcześniej',()=>act({type:'finish'}),'secondary'));
    }
    card.append(button('Pomiń ćwiczenie',()=>{run=core.skip(engine,run,Date.now());selectedReps=null;render();},'secondary'));
   }
   card.append(button('Zakończ trening bez zapisu',reset,'secondary'));
  }
  function refreshTimer(){
   if(!run||!['running','rest'].includes(run.status))return;
   const now=Date.now();
   if(!visible()&&run.status==='running'){
    run=engine.act(run,{type:'pause'},now);render();return;
   }
   if(!visible())return;
   const next=engine.act(run,{type:'tick'},now);
   if(next!==run){run=next;selectedReps=null;render();return;}
   const timer=container.querySelector('[data-junior-timer]');
   if(timer)timer.textContent=String(engine.remaining(run,now))+' s';
  }
  setInterval(refreshTimer,250);
  document.addEventListener('visibilitychange',refreshTimer);
  render();
  return Object.freeze({render});
 }
 root.MojaJunior=Object.freeze({mount});
})(globalThis);
