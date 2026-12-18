import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
for(const prefix of ['', 'preview/']){
 const html=readFileSync(new URL('../'+prefix+'index.html',import.meta.url),'utf8');
 const initStart=html.includes('const workoutPersistence=')?'const workoutPersistence=':'const recoverySnapshot=';
 const init=html.slice(html.indexOf(initStart),html.indexOf('if(!Array.isArray(state.plans))',html.indexOf(initStart)));
 const save=html.slice(html.indexOf('let storageWarningShown=false;'),html.indexOf('/* Naprawa starszego zapisu'));
 const valid=JSON.stringify({exercises:[],active:[],sessions:[{id:1}]});
 function run(primary,backup,fail=false){
  const values=new Map([['main',primary],['main-previous-valid',backup]].filter(([,v])=>v!==null));
  let reads=0;
  const localStorage={getItem(k){if(fail&&reads++===0)throw Error('read failure');return values.get(k)??null;},setItem(k,v){values.set(k,v);}};
  const ctx=vm.createContext({localStorage,key:'main',backupKey:'main-previous-valid',corruptKey:'main-unreadable',seeds:[],readState(raw){try{return JSON.parse(raw)}catch{return null}},validState(v){return !!v},window:{addEventListener(){}},document:{getElementById(){return null}},navigator:{locks:{request(name,options,callback){return Promise.resolve(callback({name}));}}},console:{error(){},warn(){}},alert(){}});
  vm.runInContext(readFileSync(new URL('../'+prefix+'modules/storage-recovery.js',import.meta.url),'utf8'),ctx);
  const hasWriter=initStart==='const workoutPersistence='||html.includes('const storageWriter=');
  if(hasWriter)vm.runInContext(readFileSync(new URL('../'+prefix+'modules/storage-writer.js',import.meta.url),'utf8'),ctx);
  vm.runInContext(init+'\n'+save,ctx);
  if(hasWriter)vm.runInContext('if(!storageRecoveryBlocked)storageWriter.start(()=>{});',ctx);
  return {values,result:vm.runInContext('save()',ctx)};
 }
 test(prefix+' transient read failure cannot overwrite existing data',()=>{const r=run(valid,null,true);assert.equal(r.result,false);assert.equal(r.values.get('main'),valid);});
 test(prefix+' corrupt primary with valid backup blocks automatic write',()=>{const r=run('{',valid);assert.equal(r.result,false);assert.equal(r.values.get('main'),'{');assert.equal(r.values.get('main-previous-valid'),valid);});
 test(prefix+' missing primary with existing backup blocks automatic write',()=>{const r=run(null,valid);assert.equal(r.result,false);assert.equal(r.values.has('main'),false);});
 test(prefix+' first launch can save',()=>{assert.equal(run(null,null).result,true);});
 test(prefix+' healthy existing state can save',()=>{assert.equal(run(valid,null).result,true);});
}
