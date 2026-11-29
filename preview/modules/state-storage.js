// Browser storage adapter with dependency injection for tests.
import {readState,selectInitialState} from './state-core.js';
export function createStateStorage(storage,{key='moja-silownia-v01',isValid}={}){
 const backupKey=key+'-previous-valid',corruptKey=key+'-unreadable';
 const valid=isValid||((raw)=>readState(raw)!==null);
 function get(name){return storage.getItem(name)}
 function load(seeds){
  return globalThis.MojaStorageRecovery.inspect(storage,key,readState,seeds);
 }
 function persist(state){
  const recovery=globalThis.MojaStorageRecovery;
  return recovery.persistVerified(storage,key,recovery.serializeState(state),raw=>valid(raw));
 }
 return Object.freeze({key,backupKey,corruptKey,get,load,persist});
}
