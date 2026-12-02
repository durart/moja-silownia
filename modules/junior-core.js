/* Junior uses the existing circuit engine without adult workout state. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.MojaJuniorCore=api;
})(globalThis,function(){
 'use strict';
 const levels=Object.freeze([
  Object.freeze({name:'Początkujący',rounds:1}),
  Object.freeze({name:'Średni',rounds:2}),
  Object.freeze({name:'Zaawansowany',rounds:3})
 ]);
 const moves=[
  ['cali-43','Pajacyki','reps',[20,25,30],false,'Ląduj miękko. Możesz robić kroki w bok bez skakania.'],
  ['cali-12','Przysiady','reps',[10,12,15],false,'Stopy stabilnie, kolana w kierunku palców.'],
  ['cali-28','Pompki przy ścianie','reps',[6,8,10],false,'Dłonie na stabilnej ścianie, ciało w jednej linii.'],
  ['cali-33','Brzuszki krótkie','reps',[10,12,15],false,'Unoś tylko łopatki, nie ciągnij głowy.'],
  ['seed-14','Deska','duration',[15,20,30],false,'Oddychaj, utrzymuj prosty tułów; możesz oprzeć kolana.'],
  ['cali-32','Ptaszek (Bird Dog)','reps',[6,8,10],true,'Wyciągnij przeciwną rękę i nogę, bez skręcania pleców.'],
  ['cali-25','Mostek biodrowy','reps',[10,12,15],false,'Unieś biodra spokojnie, bez wyginania pleców.'],
  ['cali-38','Wspinaczka','reps',[12,16,20],false,'Naprzemiennie przyciągaj kolana, powoli; licz wszystkie ruchy.'],
  ['junior-balance','Stanie na jednej nodze','duration',[15,20,25],true,'Stań obok ściany, możesz przytrzymać się dłonią.'],
  ['cali-26','Wspięcia na palce','reps',[12,15,18],false,'Unieś pięty i powoli opuść, przytrzymaj się ściany.']
 ];
 function build(engine,level){
  if(!Number.isInteger(level)||!levels[level])throw Error('Nieprawidłowy poziom Junior');
  return engine.build([{rounds:levels[level].rounds,rest:90,moves:moves.map(([id,name,type,targets,perSide,note])=>({id,name,type,target:targets[level],perSide,note,restAfter:60}))}],1);
 }
 function skip(engine,run,now){
  if(!engine.valid(run)||!Number.isSafeInteger(now)||now<0||run.steps[run.position]?.kind!=='exercise')return run;
  const position=run.position+1,following=run.steps[position];
  if(!following)return {...run,position,status:'done',deadline:null,remainingMs:null,finishedAt:now};
  return {...run,position,status:following.kind==='rest'?'rest':'ready',deadline:following.kind==='rest'?now+following.target*1000:null,remainingMs:null};
 }
 function summarize(engine,run,level,id){
  if(!engine.valid(run)||run.status!=='done'||!levels[level]||!run.records.length)throw Error('Brak ukończonych ćwiczeń');
  const total=run.steps.filter(step=>step.kind==='exercise').length;
  const result={version:1,id,level,date:new Date(run.finishedAt).toISOString(),completed:run.records.length,total};
  if(!validSummary(result))throw Error('Nieprawidłowa historia Junior');
  return result;
 }
 function validSummary(value){
  return !!value&&value.version===1&&typeof value.id==='string'&&/^[a-f0-9-]{36}$/.test(value.id)&&Number.isInteger(value.level)&&!!levels[value.level]&&typeof value.date==='string'&&Number.isFinite(Date.parse(value.date))&&value.total===11*levels[value.level].rounds&&Number.isInteger(value.completed)&&value.completed>0&&value.completed<=value.total;
 }
 function historyStore(storage,namespace){
  if(!['moja-silownia-v01','moja-silownia-preview-v01'].includes(namespace))throw Error('Nieprawidłowa przestrzeń danych');
  const prefix=namespace+':junior:';
  return Object.freeze({
   save(value){
    if(!validSummary(value))throw Error('Nieprawidłowa historia Junior');
    const key=prefix+value.id,raw=JSON.stringify(value),previous=storage.getItem(key);
    if(previous!==null&&previous!==raw)throw Error('Konflikt historii Junior');
    storage.setItem(key,raw);
    if(storage.getItem(key)!==raw)throw Error('Nie potwierdzono zapisu Junior');
   },
   list(){
    const items=[];
    for(let i=0;i<storage.length;i++){
     const key=storage.key(i);
     if(!key?.startsWith(prefix))continue;
     const item=JSON.parse(storage.getItem(key));
     if(!validSummary(item)||key!==prefix+item.id)throw Error('Nieprawidłowy zapis historii Junior');
     items.push(item);
    }
    return items.sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
   }
  });
 }
 return Object.freeze({levels,build,skip,summarize,validSummary,historyStore});
});
