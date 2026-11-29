'use strict';
const assert=require('node:assert/strict'),test=require('node:test'),fs=require('node:fs'),vm=require('node:vm');
const context=vm.createContext({console});
vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'../preview/modules/storage-recovery.js'),'utf8'),context);
const {persistVerified}=context.MojaStorageRecovery;
const raw=id=>JSON.stringify({exercises:[],active:[],sessions:[{id}]});
const original=raw('original'),previous=raw('previous'),next=raw('next');
function fixture({primary=original,backup=previous,fail,ignore}={}){
 const data=new Map([['k',primary],['k-previous-valid',backup]].filter(([,v])=>v!==null));
 const writes=[];
 return {data,writes,storage:{getItem:k=>data.get(k)??null,setItem(k,v){writes.push(k);if(fail===k)throw Error('Injected write failure');if(ignore!==k)data.set(k,v);}}};
}
test('verified previous state is written before the replacement',()=>{
 const f=fixture();assert.equal(persistVerified(f.storage,'k',next),true);
 assert.deepEqual(f.writes,['k-previous-valid','k']);assert.equal(f.data.get('k-previous-valid'),original);assert.equal(f.data.get('k'),next);
});
for(const fault of ['fail','ignore'])test('backup '+fault+' stops primary replacement',()=>{
 const f=fixture({[fault]:'k-previous-valid'});assert.throws(()=>persistVerified(f.storage,'k',next));
 assert.deepEqual(f.writes,['k-previous-valid']);assert.equal(f.data.get('k'),original);assert.equal(f.data.get('k-previous-valid'),previous);
});
for(const fault of ['fail','ignore'])test('primary '+fault+' preserves verified previous state',()=>{
 const f=fixture({[fault]:'k'});assert.throws(()=>persistVerified(f.storage,'k',next));
 assert.equal(f.data.get('k'),original);assert.equal(f.data.get('k-previous-valid'),original);
});
test('existing verified backup allows commit without rewriting it',()=>{
 const f=fixture({backup:original,fail:'k-previous-valid'});assert.equal(persistVerified(f.storage,'k',next),true);assert.deepEqual(f.writes,['k']);
});
test('identical data does not write or rotate the backup',()=>{
 const f=fixture({fail:'k'});assert.equal(persistVerified(f.storage,'k',original),true);assert.deepEqual(f.writes,[]);assert.equal(f.data.get('k-previous-valid'),previous);
});
test('first write needs no previous state',()=>{
 const f=fixture({primary:null,backup:null});assert.equal(persistVerified(f.storage,'k',next),true);assert.deepEqual(f.writes,['k']);
});
test('missing or invalid primary cannot overwrite recovery material',()=>{
 for(const primary of [null,'{']){const f=fixture({primary});assert.throws(()=>persistVerified(f.storage,'k',next));assert.deepEqual(f.writes,[]);assert.equal(f.data.get('k-previous-valid'),previous);}
});
test('invalid replacement rejected before any write',()=>{
 const f=fixture();assert.throws(()=>persistVerified(f.storage,'k','{}'));assert.deepEqual(f.writes,[]);
});
