'use strict';
// Characterization of the accepted 4.6.0 baseline; synthetic local browser data only.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const mode=process.env.ADI_EXPECT;
assert.ok(['baseline','candidate'].includes(mode),'Explicit expectation required');
const origin='http://127.0.0.1:8765';
(async()=>{
 const browser=await chromium.launch();
 try {
  for(const prefix of ['', 'preview/']){
   const context=await browser.newContext({serviceWorkers:'block'});
   const a=await context.newPage(),b=await context.newPage();
   const key=prefix?'moja-silownia-preview-v01':'moja-silownia-v01';
   const url=origin+'/'+prefix+'index.html';
   try{
    await a.goto(url);
    await a.waitForFunction(()=>window.MojaSilowniaModules?.stateStorage&&typeof state!=='undefined');
    await a.evaluate(()=>{state.sessions=[];assertSave();function assertSave(){if(!save())throw Error('Initial save failed');}});
    await b.goto(url);
    await b.waitForFunction(()=>window.MojaSilowniaModules?.stateStorage&&typeof state!=='undefined');
    a.on('dialog',d=>d.dismiss());b.on('dialog',d=>d.dismiss());
    const add=id=>{state.sessions.push({id,date:new Date().toISOString(),sets:[],durationSeconds:1});return save();};
    assert.equal(await a.evaluate(add,'adi-tab-a'),true);
    const before=await a.evaluate(k=>localStorage.getItem(k),key);
    const backupBefore=await a.evaluate(k=>localStorage.getItem(k+'-previous-valid'),key);
    const saved=await b.evaluate(add,'adi-tab-b');
    const after=await a.evaluate(k=>localStorage.getItem(k),key);
    const backupAfter=await a.evaluate(k=>localStorage.getItem(k+'-previous-valid'),key);
    const ids=JSON.parse(after).sessions.map(s=>s.id);
    if(mode==='baseline'){
     assert.equal(saved,true);assert.ok(ids.includes('adi-tab-b'));assert.ok(!ids.includes('adi-tab-a'));
     assert.ok(JSON.parse(backupAfter).sessions.some(s=>s.id==='adi-tab-a'));
     console.log('AR-01 REPRODUCED: stale tab overwrites newer primary; previous-valid contains overwritten session',prefix||'production');
    }else{
     assert.equal(saved,false);assert.equal(after,before);assert.equal(backupAfter,backupBefore);
     console.log('AR-01 PASS: stale save rejected; primary and backup unchanged',prefix||'production');
    }
    await a.reload();
    await a.waitForFunction(()=>window.MojaSilowniaModules?.stateStorage&&typeof state!=='undefined');
    const metrics=await a.evaluate(()=>{
     const date=new Date().toISOString(), row={exerciseId:'seed-1',weight:10,reps:10,setType:'W',rir:2};
     state.sessions=[{id:'adi-normal',date,durationSeconds:60,sets:[row,{...row,weight:-5,reps:2},{...row,weight:5,reps:8,measurementType:'duration',durationSeconds:30}]},
       {id:'adi-excluded',date,durationSeconds:60,analysisExcluded:true,sets:[{...row,weight:20}]}];
     dashboardMetric='volume';renderDashboardStats();
     const text=document.querySelector('#dashboardStats').textContent;
     const volume=text.match(/Objętość\s*([\d\s]+)\s*kg/);
     if(!volume)throw Error('Dashboard volume not found: '+text);
     const included=window.MojaAnalysisSessions.select(state.sessions).included;
     return {dashboard:Number(volume[1].replace(/\s/g,'')),reference:window.ProgressCore.volume(included.flatMap(s=>s.sets)),excluded:state.sessions.length-included.length};
    });
    assert.equal(metrics.reference,100);assert.equal(metrics.excluded,1);
    assert.equal(metrics.dashboard,mode==='baseline'?330:100);
    console.log(mode==='baseline'?'AR-03 REPRODUCED: dashboard includes excluded session and invalid/non-repetition rows':'AR-03 PASS: dashboard tonnage matches validated included rows',prefix||'production',JSON.stringify(metrics));
   }finally{await context.close();}
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
