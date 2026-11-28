'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const release=require('./release-surfaces.cjs');
const production=process.env.IMS_SURFACE==='production',surface=production?'production':'preview';
const url='http://127.0.0.1:8765/'+(production?'':'preview/');
const {storageKey:own,cache,version}=release.surfaces[surface],other=release.surfaces[production?'preview':'production'].storageKey;
(async()=>{
 const browser=await chromium.launch();
 try{
  for(const width of [390,1100]){
   const context=await browser.newContext({viewport:{width,height:844},serviceWorkers:'allow'});
   try{
    const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(url);await page.waitForFunction(()=>window.MojaSilowniaModules&&window.MojaMuscleStimulusUI&&window.MojaMuscleStimulus);
    assert.ok((await page.title()).includes('v'+version+' '));
    await page.evaluate(other=>{
     const now=Date.now(),row=(exerciseId,extra={})=>({exerciseId,weight:30,reps:10,rir:2,setType:'W',...extra});
     state.sessions=[
      {id:'ims-now',date:new Date(now-3600000).toISOString(),durationSeconds:600,sets:[row('seed-0'),row('seed-0',{rir:null}),row('seed-1'),row('seed-43'),row('seed-14',{weight:0,measurementType:'duration',durationSeconds:45,reps:undefined,rir:undefined}),row('seed-0',{setType:'R'}),row('custom-<img src=x onerror=alert(1)>')]},
      {id:'ims-old',date:new Date(now-10*86400000).toISOString(),durationSeconds:600,sets:[row('seed-0')]},
     ];
     state.active=[row('seed-0',{at:new Date(now).toISOString()})];
     state.startedAt=new Date(now).toISOString();state.manualStarted=true;state.manualExerciseIds=['seed-0'];
     if(!save())throw Error('Synthetic save failed');
     localStorage.setItem(other,'ims-other-sentinel');tab('dashboard');
    },other);
    const panel=page.locator('#imsReport'),summary=panel.locator('.ims-panel>summary');
    const capture=()=>page.evaluate(key=>({state:JSON.stringify(state),raw:localStorage.getItem(key),fatigue:document.getElementById('dashboardFatigue').innerHTML}),own);
    const before=await capture();
    await summary.focus();await page.keyboard.press('Enter');
    await panel.locator('[data-ims-group="chest"]').waitFor();
    assert.equal(await panel.locator('.ims-group').count(),15);
    const chest=panel.locator('[data-ims-group="chest"]'),core=panel.locator('[data-ims-group="core"]');
    assert.match(await chest.locator('.ims-value').innerText(),/^3 serii$/);
    await chest.locator('summary').first().click();assert.match(await chest.innerText(),/RIR zapisany: 2\/3/);
    assert.match(await chest.innerText(),/1 treningów \/ 1 dni/);
    await chest.locator('.ims-exercise summary').first().click();
    assert.match(await chest.innerText(),/Wyciskanie sztangi/);
    await core.locator('summary').first().click();assert.match(await core.innerText(),/45 s bezpośrednio \/ 0 s pośrednio/);
    assert.match(await panel.locator('.ims-status').innerText(),/częściowy/);
    await panel.locator('.ims-quality summary').click();assert.match(await panel.innerText(),/Nieznane ćwiczenia: 1/);
    assert.equal(await panel.locator('img,script').count(),0);
    assert.equal(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+2),true);
    assert.deepEqual(await capture(),before);
    await panel.locator('[data-ims-period="28"]').click();assert.equal(await panel.locator('[data-ims-period="28"]').getAttribute('aria-pressed'),'true');
    assert.match(await chest.locator('.ims-value').innerText(),/^4 serii$/);assert.match(await chest.innerText(),/Średnia tygodniowa: 1 serii/);
    assert.deepEqual(await capture(),before);
    await page.evaluate(()=>{tab('catalog');tab('dashboard');});assert.equal(await page.locator('#imsReport').count(),1);
    // Re-render after a history edit without touching active rows.
    await page.evaluate(()=>{state.sessions[0].sets=state.sessions[0].sets.filter(s=>s.exerciseId!=='seed-1');if(!save())throw Error('Edit save failed');renderDashboard();});
    assert.match(await chest.locator('.ims-value').innerText(),/^3 serii$/);
    const edited=await page.evaluate(()=>JSON.stringify(state.sessions));
    await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
    if(!await page.evaluate(()=>!!navigator.serviceWorker.controller))await page.reload();
    await page.waitForFunction(()=>navigator.serviceWorker.controller!==null&&window.MojaMuscleStimulusUI);
    assert.ok(await page.evaluate(async name=>(await caches.keys()).includes(name),cache));
    await context.setOffline(true);await page.reload();await page.waitForFunction(()=>window.MojaSilowniaModules&&window.MojaMuscleStimulusUI);
    await page.evaluate(()=>tab('dashboard'));
    await panel.locator('.ims-panel>summary').click();await chest.waitFor();assert.match(await chest.locator('.ims-value').innerText(),/^2 serii$/);
    assert.equal(await page.evaluate(()=>JSON.stringify(state.sessions)),edited);
    assert.equal(await page.evaluate(key=>localStorage.getItem(key),other),'ims-other-sentinel');
    assert.deepEqual(errors,[]);
    console.log('IMS dashboard 15 groups, 7/28, details, RIR, duration, edit, no mutation, XSS, offline/isolation PASS '+surface+' '+width);
   }finally{await context.close();}
  }
  const context=await browser.newContext({serviceWorkers:'block'});
  try{
   const page=await context.newPage();await page.route('**/modules/muscle-stimulus-core.js*',r=>r.abort());await page.goto(url);
   await page.waitForFunction(()=>window.MojaMuscleStimulusUI&&window.MojaSilowniaModules);
   await page.evaluate(()=>tab('dashboard'));await page.locator('#imsReport .ims-panel>summary').click();
   await page.waitForFunction(()=>document.querySelector('#imsReport .ims-status')?.textContent.includes('chwilowo niedostępny'));
   assert.equal(await page.evaluate(()=>typeof window.MojaMuscleStimulus),'undefined');
   assert.match(await page.locator('#imsReport .ims-status').innerText(),/chwilowo niedostępny/);
   await page.evaluate(()=>tab('workout'));assert.ok(await page.locator('#workout').isVisible());
   console.log('IMS dependency unavailable, workout navigation PASS');
  }finally{await context.close();}
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
