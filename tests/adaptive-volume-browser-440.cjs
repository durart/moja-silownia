'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const release=require('./release-surfaces.cjs');
const production=process.env.ATV_SURFACE==='production',surface=production?'production':'preview';
const url='http://127.0.0.1:8765/'+(production?'':'preview/');
const {storageKey:own,version,cache}=release.surfaces[surface],other=release.surfaces[production?'preview':'production'].storageKey;
(async()=>{
 const browser=await chromium.launch();
 try{
  for(const width of [390,1100]){
   const context=await browser.newContext({viewport:{width,height:844},serviceWorkers:'allow'});
   try{
    const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(url);await page.waitForFunction(()=>window.MojaAdaptiveVolumeUI&&window.MojaSilowniaModules&&window.MojaAdaptiveVolume);
    assert.ok((await page.title()).includes((production?'v':'TEST v')+version+' '));
    await page.evaluate(other=>{
     const now=Date.now(),day=86400000,row=(n,reps=10)=>({exerciseId:'seed-0',weight:50,reps,rir:2,setType:'W',manualSetIndex:n});
     state.sessions=[1,4,8,11,15,18,22,25].map(d=>({date:new Date(now-d*day).toISOString(),id:'atv-'+d,sets:[row(0),row(1),row(2)]}));
     state.active=[{...row(0),at:new Date(now).toISOString()}];state.startedAt=new Date(now).toISOString();state.manualStarted=true;state.manualExerciseIds=['seed-0'];
     if(!save())throw Error('Synthetic save failed');localStorage.setItem(other,'atv-other-sentinel');tab('dashboard');
    },other);
    // The existing application initializes its catalog on every boot. Establish the
    // canonical active-workout fixture before testing any ATV interaction.
    const protectedState=()=>page.evaluate(()=>JSON.parse(JSON.stringify({
     sessions:state.sessions,active:state.active,plans:state.plans,startedAt:state.startedAt,
     manualExerciseIds:state.manualExerciseIds,manualStarted:state.manualStarted,activePlan:state.activePlan,
     trainerSettings:state.trainerSettings,profile:state.profile,restSettings:state.restSettings,
     activeSessionMode:state.activeSessionMode
    })));
    const seeded=await protectedState();
    await page.reload();await page.waitForFunction(()=>window.MojaAdaptiveVolumeUI&&window.MojaSilowniaModules);await page.evaluate(()=>tab('dashboard'));
    assert.deepEqual(await protectedState(),seeded,'Boot must preserve history, plans and active workout');
    const panel=page.locator('#atvReport'),summary=panel.locator('summary'),group=panel.locator('#atv-group'),ready=panel.locator('#atv-readiness'),priority=panel.locator('#atv-priority'),run=panel.locator('#atv-analyze'),result=panel.locator('.atv-output');
    const capture=()=>page.evaluate(({own,other})=>({state:JSON.stringify(state),raw:localStorage.getItem(own),other:localStorage.getItem(other),fatigue:document.getElementById('dashboardFatigue').innerHTML}),{own,other});
    const before=await capture();await summary.focus();await page.keyboard.press('Enter');
    assert.equal(await group.locator('option').count(),16);
    const ids=await group.locator('option').evaluateAll(es=>es.slice(1).map(e=>e.value));assert.equal(new Set(ids).size,15);
    assert.equal(await ready.inputValue(),'unknown');
    await group.selectOption('chest');await run.click();assert.equal(await result.getAttribute('data-atv-reason'),'readiness_unknown');
    await ready.selectOption('clear');await priority.check();await run.click();
    assert.equal(await result.getAttribute('data-atv-action'),'consider_increase');assert.match(await result.innerText(),/\+1 seria bezpośrednia łącznie na tydzień/);assert.match(await result.innerText(),/6 ekwiwalentnych serii/);assert.match(await result.innerText(),/Wyciskanie sztangi/);
    assert.match(await result.innerText(),/co najmniej 2 tygodnie/);assert.deepEqual(await capture(),before);
    await ready.selectOption('pain');assert.equal(await result.getAttribute('data-atv-action'),null);await run.click();assert.equal(await result.getAttribute('data-atv-reason'),'pain');assert.equal(await result.locator('.atv-delta').count(),0);
    for(const id of ids){await group.selectOption(id);await ready.selectOption('unknown');await run.click();assert.ok(await result.getAttribute('data-atv-action'));assert.equal(await result.locator('img,script').count(),0);}
    await group.selectOption('chest');await ready.selectOption('clear');await priority.check();
    await group.selectOption('back');assert.equal(await ready.inputValue(),'unknown');assert.equal(await priority.isChecked(),false);assert.equal(await result.getAttribute('data-atv-action'),null);
    assert.deepEqual(await capture(),before);assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+2));
    await page.evaluate(()=>{state.sessions[0].sets.forEach(r=>r.reps=7);state.sessions[1].sets.forEach(r=>r.reps=8);if(!save())throw Error('Edit save failed');renderDashboard();});
    assert.equal(await ready.inputValue(),'unknown');await group.selectOption('chest');await ready.selectOption('fatigued');await run.click();assert.equal(await result.getAttribute('data-atv-action'),'consider_reduce');
    const editedProtected=await protectedState();
    await page.evaluate(async()=>{await navigator.serviceWorker.ready;});if(!await page.evaluate(()=>!!navigator.serviceWorker.controller))await page.reload();
    await page.waitForFunction(()=>navigator.serviceWorker.controller!==null&&window.MojaAdaptiveVolumeUI);
    assert.ok(await page.evaluate(async name=>(await caches.keys()).includes(name),cache));
    await context.setOffline(true);await page.reload();await page.waitForFunction(()=>window.MojaAdaptiveVolumeUI&&window.MojaSilowniaModules);await page.evaluate(()=>tab('dashboard'));
    assert.deepEqual(await protectedState(),editedProtected,'Offline boot must preserve history, plans, active workout and settings');
    const offlineBefore=await capture();
    await summary.click();await group.selectOption('chest');assert.equal(await ready.inputValue(),'unknown');await ready.selectOption('fatigued');await run.click();assert.equal(await result.getAttribute('data-atv-action'),'consider_reduce');
    assert.deepEqual(await capture(),offlineBefore,'Offline analysis must not change any state, stored bytes, or fatigue report');
    assert.deepEqual(await protectedState(),editedProtected);
    assert.equal(await page.evaluate(key=>localStorage.getItem(key),other),'atv-other-sentinel');assert.deepEqual(errors,[]);
    console.log('ATV all 15 groups, increase/reduce, pain, reset, no mutation, keyboard, offline and isolation PASS '+surface+' '+width);
   }finally{await context.close();}
  }
  const context=await browser.newContext({serviceWorkers:'block'});try{
   const page=await context.newPage();await page.route('**/modules/adaptive-volume-core.js*',r=>r.abort());await page.goto(url);
   await page.waitForFunction(()=>window.MojaAdaptiveVolumeUI&&window.MojaSilowniaModules);await page.evaluate(()=>tab('dashboard'));
   await page.locator('#atvReport summary').click();assert.ok(await page.locator('#atv-analyze').isDisabled());assert.match(await page.locator('#atvReport .atv-status').innerText(),/chwilowo niedostępna/);
   await page.locator('#imsReport .ims-panel>summary').click();await page.locator('#imsReport .ims-group').first().waitFor();await page.evaluate(()=>tab('workout'));assert.ok(await page.locator('#workout').isVisible());console.log('ATV unavailable: IMS and workout remain independent PASS');
  }finally{await context.close();}
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
