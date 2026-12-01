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
  function render(){
   container.replaceChildren();
   container.append(create('h2','Junior — Kalistenika dla dzieci'));
   container.append(create('p','8–12 lat · Z dorosłym · Bez ciężarów i bez rywalizacji','muted'));
   const card=create('div',undefined,'card');container.append(card);
   if(!run){
    card.append(create('p','10 ćwiczeń. Zacznij od jednego obwodu. Zrób przerwę, jeśli potrzebujesz; przerwij przy bólu, zawrotach głowy lub złym samopoczuciu.'));
    const label=create('label','Poziom trudności'),select=create('select');
    core.levels.forEach((value,i)=>{const option=create('option',value.name+' — '+value.rounds+' obw.');option.value=String(i);select.append(option);});
    select.value=String(level);select.addEventListener('change',()=>{level=Number(select.value);});
    label.append(select);card.append(label,button('Rozpocznij trening',start));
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
    if(!['junior-balance','cali-33'].includes(step.id)){
     const image=create('img');image.src='./assets/graphics-r6/'+step.id+'.webp';image.alt=step.name;
     image.style.cssText='display:block;width:100%;max-width:220px;max-height:180px;object-fit:contain;margin:8px auto';
     image.addEventListener('error',()=>image.remove());card.append(image);
    }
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
