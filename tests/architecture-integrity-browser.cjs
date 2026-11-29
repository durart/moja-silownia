'use strict';
// Reproduce on the unchanged production surface and verify the isolated preview fix.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const mode=process.env.ADI_EXPECT;
assert.ok(['baseline','candidate','final'].includes(mode),'Explicit expectation required');
const origin='http://127.0.0.1:8765';
(async()=>{
 const browser=await chromium.launch();
 try {
  for(const prefix of ['', 'preview/']){
   const candidate=mode==='final'||(mode==='candidate'&&prefix==='preview/');
   const context=await browser.newContext({serviceWorkers:'block'});
   const a=await context.newPage(),b=await context.newPage();
   const key=prefix?'moja-silownia-preview-v01':'moja-silownia-v01',url=origin+'/'+prefix+'index.html';
   const waitApp=page=>page.waitForFunction(()=>window.MojaSilowniaModules?.stateStorage&&typeof state!=='undefined');
   const waitWriter=async page=>{await page.waitForFunction(()=>storageWriter.status()!=='pending');const status=await page.evaluate(()=>storageWriter.status());assert.equal(status,'ready','Storage writer startup status');};
   const pageErrors=[];for(const page of [a,b]){page.on('dialog',d=>d.dismiss());page.on('pageerror',e=>{pageErrors.push(e.message);console.log('Page error:',e.message);});page.on('console',m=>{if(m.type()==='error'&&/Storage|ReferenceError|TypeError/.test(m.text()))console.log('Page console:',m.text());});}
   try{
    await a.goto(url);await waitApp(a);if(candidate)await waitWriter(a);
    await a.evaluate(()=>{state.sessions=[];if(!save())throw Error('Initial save failed');});
    await b.goto(url);await waitApp(b);
    if(candidate)await b.waitForFunction(()=>storageWriter.status()==='busy'&&!!document.getElementById('storageWriterPanel'));
    const add=id=>{state.sessions.push({id,date:new Date().toISOString(),sets:[],durationSeconds:1});return save();};
    assert.equal(await a.evaluate(add,'adi-tab-a'),true);
    const before=await a.evaluate(k=>localStorage.getItem(k),key);
    const backupBefore=await a.evaluate(k=>localStorage.getItem(k+'-previous-valid'),key);
    const saved=await b.evaluate(add,'adi-tab-b');
    const after=await a.evaluate(k=>localStorage.getItem(k),key);
    const backupAfter=await a.evaluate(k=>localStorage.getItem(k+'-previous-valid'),key);
    const ids=JSON.parse(after).sessions.map(s=>s.id);
    let active=a;
    if(!candidate){
     assert.equal(saved,true);assert.ok(ids.includes('adi-tab-b'));assert.ok(!ids.includes('adi-tab-a'));
     assert.ok(JSON.parse(backupAfter).sessions.some(s=>s.id==='adi-tab-a'));
     console.log('AR-01 REPRODUCED: stale tab overwrites newer primary; previous-valid contains overwritten session',prefix||'production');
    }else{
     assert.equal(saved,false);assert.equal(after,before);assert.equal(backupAfter,backupBefore);
     assert.equal(await b.locator('main').evaluate(el=>el.inert),true);
     console.log('AR-01 PASS: second tab blocked, primary and backup unchanged');
     await a.close();await b.reload();await waitApp(b);await waitWriter(b);
     assert.ok(await b.evaluate(()=>state.sessions.some(s=>s.id==='adi-tab-a')));
     assert.equal(await b.evaluate(add,'adi-tab-b'),true);
     assert.deepEqual(await b.evaluate(()=>state.sessions.map(s=>s.id).sort()),['adi-tab-a','adi-tab-b']);
     // A non-cooperating older writer may update the stored snapshot. Do not overwrite it.
     const external=await b.evaluate(k=>{
      const v=JSON.parse(localStorage.getItem(k));v.sessions.push({id:'adi-external',date:new Date().toISOString(),sets:[]});
      const raw=JSON.stringify(v);localStorage.setItem(k,raw);return raw;
     },key);
     const previous=await b.evaluate(k=>localStorage.getItem(k+'-previous-valid'),key);
     assert.equal(await b.evaluate(add,'adi-stale'),false);
     assert.equal(await b.evaluate(k=>localStorage.getItem(k),key),external);
     assert.equal(await b.evaluate(k=>localStorage.getItem(k+'-previous-valid'),key),previous);
     assert.equal(await b.evaluate(()=>storageWriter.status()),'stale');
     assert.ok(await b.locator('#storageWriterPanel').isVisible());
     console.log('AR-01 PASS: lock handover and external stale snapshot protection');
     active=b;
    }
    await active.reload();await waitApp(active);if(candidate)await waitWriter(active);
    const metrics=await active.evaluate(()=>{
     const date=new Date().toISOString(), row={exerciseId:'seed-1',weight:10,reps:10,setType:'W',rir:2};
     state.sessions=[{id:'adi-normal',date,durationSeconds:60,sets:[row,{...row,weight:-5,reps:2},{...row,weight:5,reps:8,measurementType:'duration',durationSeconds:30}]},
       {id:'adi-excluded',date,durationSeconds:60,analysisExcluded:true,sets:[{...row,weight:20}]}];
     dashboardMetric='volume';renderDashboardStats();
     const text=document.querySelector('#dashboardStats').textContent;
     const volume=text.match(/Objętość\s*([\d\s]+)\s*kg/);
     if(!volume)throw Error('Dashboard volume not found: '+text);
     const chartVolume=document.querySelector('#dashboardChart strong').textContent;
     dashboardMetric='reps';renderDashboardStats();
     const chartReps=document.querySelector('#dashboardChart strong').textContent;
     const included=window.MojaAnalysisSessions.select(state.sessions).included;
     return {dashboard:Number(volume[1].replace(/\s/g,'')),reference:window.ProgressCore.volume(included.flatMap(s=>s.sets)),excluded:state.sessions.length-included.length,chartVolume,chartReps};
    });
    assert.equal(metrics.reference,100);assert.equal(metrics.excluded,1);assert.equal(metrics.dashboard,candidate?100:330);
    if(candidate){assert.match(metrics.chartVolume,/^100\s+kg$/);assert.match(metrics.chartReps,/^10\s+powt\.$/);}
    console.log(candidate?'AR-03 PASS: dashboard tonnage and chart match validated included rows':'AR-03 REPRODUCED: dashboard includes excluded session and invalid/non-repetition rows',prefix||'production',JSON.stringify(metrics));
    if(candidate)assert.deepEqual(pageErrors,[],'No startup or runtime page errors');
    if(!prefix){
     const result=await active.evaluate(()=>{
      const profiles=MojaExerciseKnowledgeData.profiles;
      const source=profiles.find(p=>p.exerciseId==='seed-0'),swap=profiles.find(p=>p.exerciseId==='seed-1');
      return {included:swapSuggestions('seed-0').some(v=>v.e.id==='seed-1'),original:source.movementPattern,replacement:swap.movementPattern};
     });
     assert.equal(result.included,true);assert.notEqual(result.original,result.replacement);
     console.log('AR-04 CHARACTERIZED: swap list includes different movement pattern',JSON.stringify(result));
    }
   }finally{await context.close();}
  }
  for(const prefix of mode==='final'?['','preview/']:mode==='candidate'?['preview/']:[]){
   const context=await browser.newContext({serviceWorkers:'block'});const page=await context.newPage();
   const key=prefix?'moja-silownia-preview-v01':'moja-silownia-v01',raw=JSON.stringify({exercises:[],active:[],sessions:[]});
   try{
    await page.addInitScript(({key,raw})=>{Object.defineProperty(navigator,'locks',{value:undefined});localStorage.setItem(key,raw);},{key,raw});
    await page.goto(origin+'/'+prefix+'index.html');
    await page.waitForFunction(()=>storageWriter.status()==='unsupported');
    assert.equal(await page.evaluate(()=>save()),false);assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),raw);
    assert.ok(await page.locator('#storageWriterPanel').isVisible());
    console.log('AR-01 PASS: unsupported browser fails closed without primary write',prefix||'production');
   }finally{await context.close();}
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
