'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const root=path.join(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const release=require('./release-expectations.json');
test('IPE-R02 candidate version, storage and all modified script pins match',()=>{
 const h=read('preview/index.html'),sw=read('preview/sw.js');
 assert.ok(h.includes('TEST v'+release.surfaces.preview.version+'<')||h.includes('TEST v'+release.surfaces.preview.version+' —'));
 assert.ok(h.includes("const key='moja-silownia-preview-v01'"));
 assert.ok(sw.includes("const CACHE='"+release.surfaces.preview.cache+"'"));
 for(const [name,v] of Object.entries(release.assetVersions.preview)){
  assert.ok(h.includes(name+'?v='+v),name+' HTML');
  assert.ok(sw.includes(name+'?v='+v),name+' SW');
 }
});
function setup(fail=false){
 const handlers={},deleted=[],added=[];
 const scope='https://example.test/moja-silownia/preview/';
 const cache={add:async r=>{assert.equal(r.cache,'reload');added.push(r.url);if(fail&&r.url.includes('intelligent-progression.js'))throw Error('missing asset');}};
 vm.runInNewContext(read('preview/sw.js'),{self:{location:{origin:'https://example.test'},registration:{scope},addEventListener:(n,f)=>handlers[n]=f},caches:{open:async()=>cache,keys:async()=>['moja-silownia-preview-shell-v71-4.1.3','moja-silownia-shell-v71-4.1.3','unrelated-cache'],delete:async k=>{deleted.push(k);return true;}},Request,URL,Response,Promise});
 return {handlers,deleted,added};
}
const invoke=(handler)=>{let promise;handler({waitUntil:p=>{promise=p}});return promise;};
test('IPE-R04 failed preview precache removes only incomplete generation',async()=>{
 const x=setup(true);await assert.rejects(invoke(x.handlers.install),/missing asset/);
 assert.deepEqual(x.deleted,[release.surfaces.preview.cache]);
});
test('IPE-R08 activation leaves production cache and unrelated cache intact',async()=>{
 const x=setup();await invoke(x.handlers.install);assert.equal(x.added.length,new Set(x.added).size);
 await invoke(x.handlers.activate);assert.deepEqual(x.deleted,['moja-silownia-preview-shell-v71-4.1.3']);
});
test('all 80 scenario IDs are unique',()=>{
 const ids=[...read('docs/personal-training-coach/4.1.4-test-matrix.md').matchAll(/^\| (IPE-[A-Z]\d\d) \|/gm)].map(x=>x[1]);
 assert.equal(ids.length,80);assert.equal(new Set(ids).size,80);
});

// Regression discovered during final promotion: preserve measurement context of completed timed rows.
for(const prefix of ['', 'preview/'])test(prefix+' completed timed draft is idempotent across restore and mode changes',()=>{
 const drafts=require('../'+prefix+'assistant/trainer-drafts.js');const exercise={id:'seed-14',equipment:'Masa ciała'};const target={sets:3,reps:'45–60 s'};
 for(const actual of [{exerciseId:exercise.id,reps:99,weight:0},{exerciseId:exercise.id,measurementType:'duration',durationSeconds:47,targetDurationSeconds:45,weight:0,setType:'W'}]){
  const state={startedAt:'test',activePlan:17,activeSessionMode:'standard',exercises:[exercise],sessions:[]};drafts.initialize(state);state.trainerWorkout.entries['slot:0']={exerciseId:exercise.id,mode:'standard',rows:[{reps:99,rir:3,weight:0,edited:true},{reps:12,weight:0},{reps:12,weight:0}]};
  const before=JSON.stringify(actual);const completed=[actual];assert.equal(drafts.ensure(state,exercise.id,0,target,completed).changed,true);
  for(const mode of ['standard','recovery','standard']){state.activeSessionMode=mode;drafts.ensure(state,exercise.id,0,target,completed);const row=drafts.row(state,exercise.id,0,0);assert.equal(row.measurementType,'duration');assert.equal(row.durationSeconds,actual.durationSeconds??null);assert.equal(row.reps,undefined);assert.equal(drafts.ensure(state,exercise.id,0,target,completed).changed,false);}
  assert.equal(JSON.stringify(actual),before);assert.deepEqual(state.sessions,[]);
 }
});

test('production and preview IPE modules match their reviewed bytes and exact cache pins',()=>{
 for(const [surface,prefix] of [['production',''],['preview','preview/']]){
  for(const [name,v] of Object.entries(release.assetVersions[surface])){
   assert.ok(read(prefix+'index.html').includes(name+'?v='+v),surface+' '+name);
   assert.ok(read(prefix+'sw.js').includes(name+'?v='+v),surface+' '+name);
  }
 }
 for(const name of ['adaptive-explanation.js','assistant-progression-ui.js','assistant-progression.css','intelligent-progression-history.js','intelligent-progression.js','trainer-drafts.js','trainer-preparation.js','trainer-workout-ui.js']){
  const key='assistant/'+name,a=read(key),b=read('preview/'+key);
  require('./release-surfaces.cjs').assertParity(key,Buffer.from(a),Buffer.from(b));
  if(Object.hasOwn(release.differences,key)){
   assert.notEqual(a,b,name);
   assert.ok(release.assetVersions.preview[key]>release.assetVersions.production[key],name);
  }
 }
});
