'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const origin='http://127.0.0.1:8765/';const prefix=process.env.AUD_SURFACE==='production'?'':'preview/';const key=prefix?'moja-silownia-preview-v01':'moja-silownia-v01';
(async()=>{
 const browser=await chromium.launch();
 const context=await browser.newContext({serviceWorkers:'block'});const page=await context.newPage();const errors=[];
 page.on('dialog',d=>d.accept());page.on('pageerror',e=>errors.push(e.message));
 const wait=()=>page.waitForFunction(()=>storageWriter.ready()&&!!window.MojaSilowniaModules&&typeof MojaStorageRecovery.persistVerified==='function');
 try{
  await page.goto(origin+prefix);await wait();console.log('AUD surface:',prefix||'production');
  const outcome=await page.evaluate(key=>{
   const original=Storage.prototype.setItem,raw=localStorage.getItem(key),memory=JSON.stringify(state);
   const target=restOptions.find(n=>n!==Number(state.restDefaultSeconds));
   Storage.prototype.setItem=function(k,v){if(k===key)throw new DOMException('Injected quota failure','QuotaExceededError');return original.call(this,k,v);};
   try{changeDefaultRest(target);return {primary:localStorage.getItem(key)===raw,memory:JSON.stringify(state)===memory,notice:document.getElementById('notice').textContent,panel:!!document.getElementById('storageFailurePanel')};}
   finally{Storage.prototype.setItem=original;}
  },key);
  assert.ok(outcome.primary&&outcome.memory&&outcome.panel);assert.match(outcome.notice,/Nie zapisano zmian/);
  console.log('AUD-01 PASS: rejected settings mutation restored memory and primary; persistent error instead of success');
  await page.waitForTimeout(3800);assert.ok(await page.locator('#storageFailurePanel').isVisible());
  const retry=await page.evaluate(()=>{const target=restOptions.find(n=>n!==Number(state.restDefaultSeconds));changeDefaultRest(target);return {target,actual:state.restDefaultSeconds,panel:!!document.getElementById('storageFailurePanel')};});
  assert.equal(retry.actual,retry.target);assert.equal(retry.panel,false);
  console.log('AUD-01 PASS: persistent warning and successful subsequent save');
  for(const kind of ['throw','ignore']){
   const result=await page.evaluate(({key,kind})=>{
    const original=Storage.prototype.setItem,raw=localStorage.getItem(key),backupKey=key+'-previous-valid',backup=localStorage.getItem(backupKey),old=state.restDefaultSeconds;
    if(backup===raw)throw Error('Fixture needs an older backup');
    let writes=0;
    Storage.prototype.setItem=function(k,v){if(k===backupKey){if(kind==='throw')throw new DOMException('Injected backup quota failure','QuotaExceededError');return;}if(k===key)writes++;return original.call(this,k,v);};
    try{state.restDefaultSeconds=restOptions.find(n=>n!==Number(old));const saved=save();state.restDefaultSeconds=old;return {saved,writes,primary:localStorage.getItem(key)===raw,backup:localStorage.getItem(backupKey)===backup,panel:!!document.getElementById('storageFailurePanel')};}
    finally{Storage.prototype.setItem=original;}
   },{key,kind});
   assert.deepEqual(result,{saved:false,writes:0,primary:true,backup:true,panel:true});
   console.log('AUD-02 PASS: backup '+kind+' rejected before primary write');
  }
  const adapter=await page.evaluate(key=>{
   const raw=localStorage.getItem(key),backup=localStorage.getItem(key+'-previous-valid'),original=Storage.prototype.setItem;
   const candidate=structuredClone(state);candidate.restDefaultSeconds=restOptions.find(n=>n!==Number(state.restDefaultSeconds));
   Storage.prototype.setItem=function(k,v){if(k===key+'-previous-valid')throw Error('Injected adapter backup failure');return original.call(this,k,v);};
   try{let rejected=false;try{window.MojaSilowniaModules.stateStorage.persist(candidate);}catch(e){rejected=true;}return {rejected,primary:localStorage.getItem(key)===raw,backup:localStorage.getItem(key+'-previous-valid')===backup};}
   finally{Storage.prototype.setItem=original;}
  },key);assert.deepEqual(adapter,{rejected:true,primary:true,backup:true});console.log('AUD-02 PASS: ES adapter uses verified backup policy');
  const plans=await page.evaluate(key=>{
   state.plans.push({id:'aud-test',name:'Synthetic plan',exerciseIds:['seed-1']});if(!save())throw Error('Fixture save failed');
   const raw=localStorage.getItem(key),memory=JSON.stringify(state),original=Storage.prototype.setItem;
   Storage.prototype.setItem=function(k,v){if(k===key)throw Error('Injected delete failure');return original.call(this,k,v);};
   try{deletePlan(state.plans.findIndex(p=>p.id==='aud-test'));return {primary:localStorage.getItem(key)===raw,memory:JSON.stringify(state)===memory,plan:state.plans.some(p=>p.id==='aud-test')};}
   finally{Storage.prototype.setItem=original;}
  },key);assert.deepEqual(plans,{primary:true,memory:true,plan:true});console.log('AUD-01 PASS: failed plan deletion restored state');
  assert.deepEqual(errors,[]);
 }finally{await context.close();await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
