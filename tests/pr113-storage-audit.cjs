'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const origin='http://127.0.0.1:8765/';
const keyFor=prefix=>prefix?'moja-silownia-preview-v01':'moja-silownia-v01';
(async()=>{
 const browser=await chromium.launch();
 try{
  for(const prefix of ['', 'preview/']){
   const key=keyFor(prefix),url=origin+prefix;
   const context=await browser.newContext({serviceWorkers:'block'});
   const page=await context.newPage();page.on('dialog',d=>d.dismiss());
   try{
    await page.goto(url);await page.waitForFunction(()=>storageWriter.ready()&&!!window.MojaSilowniaModules);
    const result=await page.evaluate(key=>{
     const initial=localStorage.getItem(key),oldBackup=localStorage.getItem(key+'-previous-valid');
     const original=Storage.prototype.setItem;
     const target=restOptions.find(n=>n!==Number(state.restDefaultSeconds));
     Storage.prototype.setItem=function(k,v){if(k===key)throw new DOMException('Injected quota failure','QuotaExceededError');return original.call(this,k,v);};
     try{
      changeDefaultRest(target);
      return {unchanged:localStorage.getItem(key)===initial,shown:document.getElementById('notice').textContent,
       unsaved:state.restDefaultSeconds===target,target,backupChanged:localStorage.getItem(key+'-previous-valid')!==oldBackup};
     }finally{Storage.prototype.setItem=original;}
    },key);
    assert.ok(result.unchanged);assert.ok(result.unsaved);assert.equal(result.shown,'Domyślna przerwa: '+result.target+' s');
    console.log('AUD-01 REPRODUCED: failed primary write, success-like settings notice and unsaved in-memory value',prefix||'production',JSON.stringify(result));
    await page.reload();await page.waitForFunction(()=>storageWriter.ready()&&!!window.MojaSilowniaModules);
    const backupFailure=await page.evaluate(key=>{
     const old=localStorage.getItem(key),backup=localStorage.getItem(key+'-previous-valid'),original=Storage.prototype.setItem;
     Storage.prototype.setItem=function(k,v){if(k===key+'-previous-valid')throw new DOMException('Injected backup quota failure','QuotaExceededError');return original.call(this,k,v);};
     try{state.restDefaultSeconds=restOptions.find(n=>n!==Number(state.restDefaultSeconds));return {saved:save(),changed:localStorage.getItem(key)!==old,backupUnchanged:localStorage.getItem(key+'-previous-valid')===backup};}
     finally{Storage.prototype.setItem=original;}
    },key);
    assert.deepEqual(backupFailure,{saved:true,changed:true,backupUnchanged:true});
    console.log('AUD-02 REPRODUCED: primary commit succeeds despite failed previous-valid refresh',prefix||'production');
    const closed=await page.evaluate(key=>{
     const raw=localStorage.getItem(key);storageWriter.close();state.restDefaultSeconds=restOptions.find(n=>n!==Number(state.restDefaultSeconds));
     return {saved:save(),unchanged:localStorage.getItem(key)===raw,status:storageWriter.status()};
    },key);
    assert.deepEqual(closed,{saved:false,unchanged:true,status:'closed'});
    console.log('AUD-03 PASS: released writer rejects further writes',prefix||'production');
   }finally{await context.close();}
   const bad=await browser.newContext({serviceWorkers:'block'});
   try{
    const p=await bad.newPage();
    const raw=JSON.stringify({exercises:[],active:[],sessions:[]});
    await p.addInitScript(({key,raw})=>{localStorage.setItem(key,raw);Object.defineProperty(navigator,'locks',{value:{request(){return Promise.reject(new Error('Injected lock rejection'));}}});},{key,raw});
    await p.goto(url);await p.waitForFunction(()=>storageWriter.status()==='unavailable');
    assert.equal(await p.evaluate(()=>save()),false);assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),raw);
    assert.ok(await p.locator('#storageWriterPanel').isVisible());
    console.log('AUD-04 PASS: rejected lock request fails closed',prefix||'production');
   }finally{await bad.close();}
  }
  const context=await browser.newContext({serviceWorkers:'block'});
  try{
   const a=await context.newPage(),b=await context.newPage();
   await a.goto(origin);await a.waitForFunction(()=>storageWriter.ready());
   await b.goto(origin+'preview/');await b.waitForFunction(()=>storageWriter.ready());
   const result=await a.evaluate(()=>{
    const other=localStorage.getItem('moja-silownia-preview-v01');
    state.restDefaultSeconds=restOptions.find(n=>n!==Number(state.restDefaultSeconds));
    return {saved:save(),unchanged:localStorage.getItem('moja-silownia-preview-v01')===other};
   });
   assert.deepEqual(result,{saved:true,unchanged:true});
   const result2=await b.evaluate(()=>{
    const other=localStorage.getItem('moja-silownia-v01');
    state.restDefaultSeconds=restOptions.find(n=>n!==Number(state.restDefaultSeconds));
    return {saved:save(),unchanged:localStorage.getItem('moja-silownia-v01')===other};
   });
   assert.deepEqual(result2,{saved:true,unchanged:true});
   console.log('AUD-05 PASS: independent production/preview writer locks and state keys on same origin');
  }finally{await context.close();}
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
