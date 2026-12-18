/* Single cooperating writer per storage namespace; reject stale snapshots before writes. */
(function(root){
 'use strict';
 function createWriter({locks,storage,key,expectedRaw,onBlocked=()=>{}}){
  let status='pending',expected=expectedRaw,release=null,started=false;
  const ready=()=>status==='ready';
  function block(reason){
   if(status==='closed')return;
   status=reason;
   if(release){const done=release;release=null;done();}
   onBlocked(reason);
  }
  function check(){
   if(!ready())throw Error('Storage writer unavailable: '+status);
   if(storage.getItem(key)!==expected){block('stale');throw Error('Storage changed since load');}
  }
  function adopt(raw){
   if(!ready()||storage.getItem(key)!==raw){block('stale');throw Error('Storage commit could not be verified');}
   expected=raw;
  }
  function commit(raw,write){
   check();
   const result=write();
   if(result===false)throw Error('Storage write failed');
   adopt(raw);
   return true;
  }
  function start(onReady){
   if(started)throw Error('Writer already started');
   started=true;
   if(typeof locks?.request!=='function'){block('unsupported');return;}
   try{
    locks.request('moja-silownia-writer:'+key,{mode:'exclusive',ifAvailable:true},lock=>{
     if(status==='closed')return;
     if(!lock){block('busy');return;}
     if(storage.getItem(key)!==expected){block('stale');return;}
     status='ready';
     return new Promise(resolve=>{
      release=resolve;
      try{onReady();}catch(error){console.error('Storage writer initialization failed',error);block('unavailable');}
     });
    }).catch(error=>{console.error('Storage lock request failed',error);block('unavailable');});
   }catch(error){console.error('Storage lock request failed',error);block('unavailable');}
  }
  function close(){
   status='closed';
   if(release){const done=release;release=null;done();}
  }
  return Object.freeze({start,check,commit,adopt,ready,close,status:()=>status});
 }
 // Both ordinary writes and explicit recovery use the same loaded snapshot and writer.
 function createWorkoutPersistence({locks,storage,key,seeds,onBlocked,recovery=root.MojaStorageRecovery}){
  const parse=recovery.readState;
  const snapshot=recovery.inspect(storage,key,parse,seeds);
  const writer=createWriter({locks,storage,key,expectedRaw:snapshot.primary,onBlocked});
  function save(state){
   if(snapshot.blocked)throw Error('Storage recovery required');
   const raw=recovery.serializeState(state);
   return writer.commit(raw,()=>recovery.persistVerified(storage,key,raw,parse));
  }
  function restore(){
   writer.check();
   return recovery.restore(storage,key,parse,snapshot);
  }
  return Object.freeze({snapshot,writer,save,restore});
 }
 root.MojaStorageWriter=Object.freeze({createWriter,createWorkoutPersistence});
})(globalThis);
