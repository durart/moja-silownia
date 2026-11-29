'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const ctx=vm.createContext({console});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../preview/modules/storage-writer.js'),'utf8'),ctx);
const createWriter=ctx.MojaStorageWriter.createWriter;
const nextTick=()=>new Promise(resolve=>setImmediate(resolve));
function fixture(){
 const values=new Map([['k','original']]);const storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)};
 const held=new Set();
 const locks={request(name,options,callback){assert.equal(options.mode,'exclusive');assert.equal(options.ifAvailable,true);if(held.has(name))return Promise.resolve(callback(null));held.add(name);return Promise.resolve(callback({name})).finally(()=>held.delete(name));}};
 return {storage,locks};
}
test('single writer rejects concurrent owner and transfers ownership on close',async()=>{
 const {storage,locks}=fixture(),make=(expectedRaw='original')=>createWriter({locks,storage,key:'k',expectedRaw});
 const a=make(),b=make();a.start(()=>{});b.start(()=>{});assert.equal(a.ready(),true);assert.equal(b.status(),'busy');
 assert.throws(()=>b.commit('bad',()=>storage.setItem('k','bad')));
 assert.equal(storage.getItem('k'),'original');
 a.commit('new',()=>storage.setItem('k','new'));a.close();await nextTick();
 const c=make('new');c.start(()=>{});assert.equal(c.ready(),true);c.close();
});
test('stale snapshot is rejected before callback and releases lock',async()=>{
 const {storage,locks}=fixture(),w=createWriter({locks,storage,key:'k',expectedRaw:'original'});
 w.start(()=>{});storage.setItem('k','newer');let called=false;
 assert.throws(()=>w.commit('bad',()=>{called=true;}),/Storage changed/);
 assert.equal(called,false);assert.equal(storage.getItem('k'),'newer');assert.equal(w.status(),'stale');await nextTick();
 const fresh=createWriter({locks,storage,key:'k',expectedRaw:'newer'});fresh.start(()=>{});assert.equal(fresh.ready(),true);fresh.close();
});
test('unsupported locks and stale startup fail closed',()=>{
 const {storage,locks}=fixture(),unsupported=createWriter({storage,key:'k',expectedRaw:'original'});
 unsupported.start(()=>assert.fail('unexpected ready'));assert.equal(unsupported.status(),'unsupported');
 const stale=createWriter({locks,storage,key:'k',expectedRaw:'older'});stale.start(()=>assert.fail('unexpected ready'));assert.equal(stale.status(),'stale');
});
test('validated repetition totals preserve warmups and exclude malformed, timed and cardio rows',()=>{
 const progress=require('../preview/progress-core-v2.js'),r={exerciseId:'seed-1',weight:10,reps:10};
 const rows=[r,{...r,setType:'R',weight:5},{...r,weight:-1},{...r,measurementType:'duration'},{...r,measurementType:'cardio'},{}];
 assert.equal(progress.volume(rows),150);
 assert.equal(rows.filter(progress.validSet).reduce((n,row)=>n+Number(row.reps),0),20);
});

// The production release must promote the reviewed writer byte for byte.
test('final release writer parity and environment-specific precache',()=>{
 const release=require('./release-expectations.json');
 if(release.surfaces.production.version!==release.surfaces.preview.version)return;
 const read=name=>fs.readFileSync(path.join(__dirname,'..',name));
 assert.deepEqual(read('modules/storage-writer.js'),read('preview/modules/storage-writer.js'));
 for(const prefix of ['', 'preview/']){
  assert.ok(read(prefix+'index.html').toString().includes('./modules/storage-writer.js?v=2'));
  assert.ok(read(prefix+'sw.js').toString().includes('./modules/storage-writer.js?v=2'));
 }
});
