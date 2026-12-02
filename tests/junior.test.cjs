'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const engine=require('../preview/modules/circuit-core.js');
const junior=require('../preview/modules/junior-core.js');
const id='12345678-1234-1234-1234-123456789abc';
function memory(){
 const items=new Map();
 return {get length(){return items.size;},key:i=>Array.from(items.keys())[i]??null,getItem:k=>items.get(k)??null,setItem:(k,v)=>items.set(k,String(v))};
}
function complete(level,skipFirst=false){
 let now=1000,run=engine.create(junior.build(engine,level),now);
 if(skipFirst)run=junior.skip(engine,run,++now);
 while(run.status!=='done'){
  const step=run.steps[run.position];
  if(step.kind==='rest')run=engine.act(run,{type:'skipRest'},++now);
  else if(step.type==='reps')run=engine.act(run,{type:'reps',actual:step.target},++now);
  else{
   run=engine.act(run,{type:'start'},++now);now+=step.target*1000;
   run=engine.act(run,{type:'tick'},now);
  }
  assert.ok(engine.valid(run));
 }
 return run;
}
for(const level of [0,1,2])test('Junior level '+level+' completes using existing circuit engine',()=>{
 const steps=junior.build(engine,level),exercises=steps.filter(s=>s.kind==='exercise');
 assert.equal(new Set(exercises.map(s=>s.id)).size,10);
 assert.equal(exercises.length,11*(level+1));
 assert.equal(steps.filter(s=>s.kind==='rest'&&s.reason==='round').length,level);
 assert.ok(steps.filter(s=>s.kind==='rest').every(s=>[60,90].includes(s.target)));
 assert.equal(exercises.filter(s=>s.id==='junior-balance').length,2*(level+1));
 assert.equal(complete(level).records.length,11*(level+1));
});
test('Invalid level cannot create a run',()=>{for(const n of [-1,3,1.5,'1',null])assert.throws(()=>junior.build(engine,n));});
test('Skipping does not fabricate completed repetitions',()=>{
 const run=complete(0,true);
 assert.equal(run.records.length,10);
 assert.equal(run.records.some(r=>r.position===0),false);
 assert.equal(junior.summarize(engine,run,0,id).completed,10);
});
test('Duration timer pauses and resumes with remaining time',()=>{
 const steps=junior.build(engine,0);
 let run=engine.create(steps,1000),now=1000;
 while(run.steps[run.position].id!=='seed-14'){
  const step=run.steps[run.position];
  run=engine.act(run,step.kind==='rest'?{type:'skipRest'}:{type:'reps',actual:step.target},++now);
 }
 run=engine.act(run,{type:'start'},now);
 run=engine.act(run,{type:'pause'},now+5000);
 assert.equal(engine.remaining(run,now+10000),10);
 run=engine.act(run,{type:'resume'},now+20000);
 run=engine.act(run,{type:'tick'},now+30000);
 assert.equal(run.records.at(-1).actual,15);
});
test('Junior history is separate from adult state and production',()=>{
 const storage=memory(),prod='moja-silownia-v01',preview='moja-silownia-preview-v01';
 storage.setItem(prod,'prod-sentinel');storage.setItem(preview,'preview-sentinel');
 const item=junior.summarize(engine,complete(0),0,id);
 const stage=junior.historyStore(storage,preview),live=junior.historyStore(storage,prod);
 stage.save(item);stage.save(item);
 assert.deepEqual(stage.list(),[item]);assert.deepEqual(live.list(),[]);
 assert.equal(storage.getItem(prod),'prod-sentinel');assert.equal(storage.getItem(preview),'preview-sentinel');
 assert.throws(()=>stage.save({...item,completed:10}),/Konflikt/);
 assert.throws(()=>stage.save({...item,completed:200}));
 assert.throws(()=>junior.historyStore(storage,'wrong'));
 assert.deepEqual(stage.list(),[item]);
});
test('Invalid stored record is rejected without deleting it',()=>{
 const storage=memory(),namespace='moja-silownia-preview-v01',key=namespace+':junior:'+id;
 storage.setItem(key,'broken');
 assert.throws(()=>junior.historyStore(storage,namespace).list());
 assert.equal(storage.getItem(key),'broken');
});
test('A storage failure cannot report success',()=>{
 const storage=memory();storage.setItem=()=>{throw Error('quota');};
 assert.throws(()=>junior.historyStore(storage,'moja-silownia-preview-v01').save(junior.summarize(engine,complete(0),0,id)),/quota/);
});
test('Junior modules are wired and cached only on the expected release surfaces',()=>{
 const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
 const release=require('./release-expectations.json');
 for(const [surface,prefix] of [['production',''],['preview','preview/']]){
  const expected=!!release.assetVersions[surface]['modules/junior-core.js'];
  const html=read(prefix+'index.html'),sw=read(prefix+'sw.js');
  for(const name of ['junior-core.js','junior-ui.js']){
   const version=release.assetVersions[surface]['modules/'+name];
   assert.equal(html.includes('./modules/'+name+'?v='),expected);
   assert.equal(sw.includes('./modules/'+name+'?v='),expected);
   if(expected){
    assert.ok(html.includes('./modules/'+name+'?v='+version));
    assert.ok(sw.includes('./modules/'+name+'?v='+version));
    assert.deepEqual(read(prefix+'modules/'+name),read('preview/modules/'+name));
   }
  }
  assert.equal(html.includes("showPlansPanel('junior')"),expected);
 }
});

test('Junior uses the full-width programs tile and cached floor crunch art',()=>{
 const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
 const html=read('preview/index.html'),sw=read('preview/sw.js'),ui=read('preview/modules/junior-ui.js');
 assert.ok(html.includes("class=\"plans-hub-tile programs-hub-tile\" onclick=\"showPlansPanel('junior')\""));
 assert.match(read('preview/styles/programs.css'),/\.programs-hub-tile\{grid-column:1\/-1\}/);
 assert.ok(ui.includes("step.id==='cali-33'?'seed-95':step.id"));
 assert.ok(sw.includes('./assets/graphics-r6/seed-95.webp'));
 assert.ok(fs.statSync(path.join(__dirname,'../preview/assets/graphics-r6/seed-95.webp')).size>0);
});

test('Production and preview Junior history namespaces remain independent',()=>{
 const release=require('./release-expectations.json');
 if(!release.assetVersions.production['modules/junior-core.js'])return;
 const prod=require('../modules/junior-core.js'),storage=memory();
 const a=prod.historyStore(storage,'moja-silownia-v01'),b=junior.historyStore(storage,'moja-silownia-preview-v01');
 const entry=junior.summarize(engine,complete(0),0,id);
 a.save(entry);assert.deepEqual(a.list(),[entry]);assert.deepEqual(b.list(),[]);
 b.save({...entry,completed:10});assert.deepEqual(a.list(),[entry]);assert.equal(b.list()[0].completed,10);
});
