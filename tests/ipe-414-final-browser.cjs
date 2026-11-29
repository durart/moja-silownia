'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const surface=require('./release-surfaces.cjs').surfaces[process.env.IPE_SURFACE==='production'?'production':'preview'];
(async()=>{
 const browser=await chromium.launch({headless:true});
 try {
  for(const width of [390,1100]){
   const context=await browser.newContext({viewport:{width,height:844},serviceWorkers:'allow'});
   try {
    await context.addInitScript(production=>{window.__ipeProduction=production;},process.env.IPE_SURFACE==='production');
    const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const url='http://127.0.0.1:8765/'+(process.env.IPE_SURFACE==='production'?'':'preview/');
    const response=await page.goto(url);assert.equal(response.status(),200);assert.ok((await page.title()).includes('v'+surface.version+' '));
    await page.waitForFunction(()=>!!window.MojaAdvisorProgressionUI&&!!window.MojaTrainerWorkoutUI);
    await page.evaluate(()=>{
     const id='ipe-dom-bench',planId='ipe-dom-plan';
     state.exercises.push({id,name:'IPE test',group:'Klatka',equipment:'Wyciąg',equipmentStepKg:2.5});
     state.plans.push({id:planId,name:'IPE DOM',exerciseIds:[id],targets:[{sets:3,reps:'12-15',rir:2}]});
     state.sessions=[{date:new Date(Date.now()-86400000).toISOString(),sets:[40,45,50].map((weight,i)=>({exerciseId:id,planId,planSlotIndex:0,planSetIndex:i,setType:'W',weight,reps:[15,14,15][i],rir:[2,2,3][i]}))}];
     state.activePlan=planId;state.startedAt=new Date().toISOString();state.active=[];state.activeSessionMode='standard';state.activeExerciseNotes={};state.hiddenWorkoutSlots=[];state.workoutSwaps={};state.preWorkout={};state.trainerSettings={};
     localStorage.setItem((window.__ipeProduction?'moja-silownia-preview-v01':'moja-silownia-v01'),'ipe-dom-production-sentinel');
     MojaTrainerDrafts.initialize(state);tab('workout');renderPlanWorkout();
    });
    const card=page.locator('[data-workout-slot="0"]');
    assert.equal(await card.locator('#r_0_0_w').inputValue(),'40');
    assert.equal(await card.locator('#r_0_1_w').inputValue(),'45');
    assert.equal(await card.locator('#r_0_2_w').inputValue(),'52.5');
    assert.equal(await card.locator('#r_0_2_r').inputValue(),'12');
    console.log('ACCEPTANCE 2 PASS pyramid 40/45/50 -> 40/45/52.5 kg, width '+width);
    assert.match(await card.locator('.advisor-progression p').textContent(),/52.5 kg/);
    if(process.env.IPE_SURFACE!=='production'||surface.version==='4.6.0'){const summary=card.locator('.ipe-direct-summary');assert.ok(await summary.isVisible());assert.match(await summary.innerText(),/Zwiększ ciężar.*50 kg × 15.*52,5 kg × 12/);}
    const third=card.locator('.ipe-set-goal[data-set-index="2"]');
    assert.match(await third.locator('.ipe-previous').textContent(),/50 kg × 15 · RIR 3/);
    assert.match(await third.locator('.ipe-today').textContent(),/52,5 kg × 12 · cel RIR 2/);
    assert.match(await third.locator('.ipe-next').textContent(),/15 powt.*RIR co najmniej 2/);
    assert.match(await third.locator('.ipe-evidence').textContent(),/1 · ostrożna propozycja/);
    assert.equal(await card.locator('.ipe-set-goal').count(),3);
    const toggle=card.locator('.compact-advisor-toggle');
    await toggle.waitFor({state:'visible'});
    if(await toggle.getAttribute('aria-expanded')==='false')await toggle.click();
    assert.equal(await card.locator('.ipe-details').isVisible(),true);
    assert.equal(await card.locator('.ipe-details').evaluate(el=>el.clientWidth>0&&el.scrollWidth<=el.clientWidth+1),true);
    console.log('ACCEPTANCE 3 PASS actual previous result, current goal, rationale and next goal, width '+width);
    const before=await page.evaluate(()=>JSON.stringify(state.sessions));
    await card.locator('#r_0_0_w').fill('42.5');
    assert.equal(await card.locator('#r_0_0_w').inputValue(),'42.5');
    assert.equal(await card.locator('#r_0_2_w').inputValue(),'50');
    assert.equal(await card.locator('#r_0_2_r').inputValue(),'15');
    assert.doesNotMatch(await card.locator('.advisor-progression p').textContent(),/52.5 kg/);
    assert.equal(await card.locator('.ipe-set-goal[data-set-index="0"]').count(),0);
    assert.doesNotMatch(await card.locator('.ipe-details').textContent(),/52,5 kg/);
    if(process.env.IPE_SURFACE!=='production'||surface.version==='4.6.0')assert.doesNotMatch(await card.locator('.ipe-direct-summary').innerText(),/52,5 kg/);
    await page.evaluate(()=>{state.activeExerciseNotes['ipe-dom-bench']={flag:'pain'};MojaTrainerWorkoutUI.caution('ipe-dom-bench',document.querySelector('[data-workout-slot="0"]'));});
    assert.equal(await card.locator('#r_0_0_w').inputValue(),'42.5');
    assert.equal(await card.locator('#r_0_2_w').inputValue(),'');
    assert.equal(await card.locator('.ipe-set-goal').count(),0);
    assert.match(await card.locator('.advisor-progression p').textContent(),/Ból, technika lub zmiana sprzętu/);
    assert.equal(await page.evaluate(()=>JSON.stringify(state.sessions)),before);
    assert.equal(await page.evaluate(()=>localStorage.getItem((window.__ipeProduction?'moja-silownia-preview-v01':'moja-silownia-v01'))),'ipe-dom-production-sentinel');
    console.log('ACCEPTANCE 4 PASS manual edit and safety, width '+width);
    await page.evaluate(()=>{state.trainerSettings={explanation:false};renderPlanWorkout();});
    assert.equal(await card.locator('.advisor-progression').count(),0);
    assert.equal(await card.locator('.ipe-details').count(),0);
    // U02, U03: exact messages on a fresh synthetic draft, not stale prior advice.
    const reset=async(step,missingRir)=>page.evaluate(({before,step,missingRir})=>{
      state.sessions=JSON.parse(before);
      if(missingRir)state.sessions[0].sets[1].rir=null;
      state.exercises.find(e=>e.id==='ipe-dom-bench').equipmentStepKg=step;
      state.activeExerciseNotes={};state.trainerSettings={};
      MojaTrainerDrafts.initialize(state);renderPlanWorkout();
      if(!save())throw Error('Synthetic draft save failed');
    },{before,step,missingRir});
    await reset(10,false);
    assert.match(await third.locator('.ipe-why').textContent(),/skok ciężaru przekracza limit/);
    assert.equal(await third.locator('.ipe-next').count(),0);
    assert.equal(await card.locator('#r_0_2_w').inputValue(),'50');
    await reset(2.5,true);
    assert.equal(await card.locator('.ipe-set-goal').count(),0);
    assert.match(await card.locator('.advisor-progression p').textContent(),/RIR/);
    await reset(2.5,false);
    assert.equal(await card.locator('#r_0_2_w').inputValue(),'52.5');
    // R03: prove that actual new IPE recommendations survive offline reload.
    await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
    if(!await page.evaluate(()=>!!navigator.serviceWorker.controller))await page.reload();
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
    const snapshot=await page.evaluate(()=>JSON.stringify({plans:state.plans,sessions:state.sessions,active:state.active,activePlan:state.activePlan,startedAt:state.startedAt}));
    assert.ok(await page.evaluate(async cache=>{const registration=await navigator.serviceWorker.getRegistration();return (window.__ipeProduction?new URL(registration.scope).pathname==='/':registration.scope.endsWith('/preview/'))&&(await caches.keys()).includes(cache);},surface.cache));
    await page.evaluate(async()=>{await caches.open((window.__ipeProduction?'moja-silownia-preview-shell-v73-4.1.4-alpha.2':'moja-silownia-shell-v71-4.1.3'));});
    await page.reload({waitUntil:'load'});
    assert.ok((await page.title()).includes('v'+surface.version+' '));
    assert.equal(await page.evaluate(()=>JSON.stringify({plans:state.plans,sessions:state.sessions,active:state.active,activePlan:state.activePlan,startedAt:state.startedAt})),snapshot);
    console.log('ACCEPTANCE 1 PASS live version, stored plans and history after reload, width '+width);
    await context.setOffline(true);
    await page.reload({waitUntil:'load'});
    await page.evaluate(()=>{tab('workout');renderPlanWorkout();});
    assert.equal(await card.locator('#r_0_2_w').inputValue(),'52.5');
    assert.match(await third.locator('.ipe-today').textContent(),/52,5 kg × 12/);
    assert.equal(await page.evaluate(()=>JSON.stringify(state.sessions)),before);
    assert.equal(await page.evaluate(()=>localStorage.getItem((window.__ipeProduction?'moja-silownia-preview-v01':'moja-silownia-v01'))),'ipe-dom-production-sentinel');
    assert.equal(await page.evaluate(()=>JSON.stringify({plans:state.plans,sessions:state.sessions,active:state.active,activePlan:state.activePlan,startedAt:state.startedAt})),snapshot);
    assert.ok(await page.evaluate(async()=> (await caches.keys()).includes((window.__ipeProduction?'moja-silownia-preview-shell-v73-4.1.4-alpha.2':'moja-silownia-shell-v71-4.1.3'))));
    // Exercise the corrected, actually loaded browser module offline with independent fixtures.
    const timed=await page.evaluate(()=>{
      const drafts=window.MojaTrainerDrafts,exercise={id:'seed-14',equipment:'Masa ciała'},target={sets:3,reps:'45–60 s'};
      const requireTrue=(ok,message)=>{if(!ok)throw Error(message);};
      let cases=0;
      for(const actual of [{exerciseId:exercise.id,reps:99,weight:0},{exerciseId:exercise.id,measurementType:'duration',durationSeconds:47,targetDurationSeconds:45,weight:0,setType:'W'}]){
        let fixture={startedAt:'test',activePlan:17,activeSessionMode:'standard',exercises:[exercise],sessions:[]};
        drafts.initialize(fixture);
        fixture.trainerWorkout.entries['slot:0']={exerciseId:exercise.id,mode:'standard',rows:[{reps:99,rir:3,weight:0,edited:true},{reps:12,weight:0},{reps:12,weight:0}]};
        const before=JSON.stringify(actual),completed=[actual];
        requireTrue(drafts.ensure(fixture,exercise.id,0,target,completed).changed,'initial normalization');
        for(const mode of ['standard','recovery','standard']){
          fixture=JSON.parse(JSON.stringify(fixture));
          fixture.activeSessionMode=mode;
          drafts.refreshMode(fixture,exercise.id,0,target,completed);
          drafts.ensure(fixture,exercise.id,0,target,completed);
          const row=drafts.row(fixture,exercise.id,0,0);
          requireTrue(row.measurementType==='duration','measurement type');
          requireTrue(row.durationSeconds===(actual.durationSeconds??null),'actual duration or unknown');
          requireTrue(row.reps===undefined,'legacy repetitions not converted');
          requireTrue(!drafts.ensure(fixture,exercise.id,0,target,completed).changed,'idempotent ensure');
          requireTrue(JSON.stringify(actual)===before&&fixture.sessions.length===0,'history not mutated');
          cases++;
        }
      }
      return cases;
    });
    assert.equal(timed,6);
    assert.equal(await page.evaluate(()=>localStorage.getItem(window.__ipeProduction?'moja-silownia-preview-v01':'moja-silownia-v01')),'ipe-dom-production-sentinel');
    console.log('ACCEPTANCE 6 PASS timed draft: legacy unknown and 47 seconds, six mode/restore cases, offline, width '+width);
    if(process.env.IPE_SURFACE!=='production'||surface.version==='4.6.0'){
      await page.evaluate(()=>{state.activePlan=null;state.startedAt=null;state.manualStarted=false;state.active=[];MojaTrainerDrafts.clear(state);state.sessions=[{date:new Date(Date.now()-86400000).toISOString(),sets:[40,45,50].map((weight,i)=>({exerciseId:'ipe-dom-bench',manualSetIndex:i,setType:'W',weight,reps:[15,14,15][i],rir:[2,2,3][i]}))}];state.activeExerciseNotes={};state.trainerSettings={};tab('dashboard');startManualWorkout();confirmWorkoutStart();document.getElementById('exercise').value='ipe-dom-bench';addManualExercise();});
      const manual=page.locator('#today .exercise-card[data-exercise-id="ipe-dom-bench"]');assert.equal(await manual.locator('#m_ipe-dom-bench_2_w').inputValue(),'52.5');const summary=manual.locator('.ipe-direct-summary');assert.ok(await summary.isVisible());assert.match(await summary.innerText(),/Zwiększ ciężar.*50 kg × 15.*52,5 kg × 15/);await manual.locator('#m_ipe-dom-bench_0_w').fill('42.5');assert.equal(await manual.locator('#m_ipe-dom-bench_2_w').inputValue(),'50');assert.doesNotMatch(await summary.innerText(),/52,5 kg/);console.log('UIP manual actual start/add, visible exact guidance and edit offline PASS '+width);
    }
    assert.deepEqual(errors,[]);
    console.log('ACCEPTANCE 5 PASS offline reload, active workout, IPE and isolation, width '+width);
    console.log('IPE DOM live edit, safety and history passed width '+width);
   }finally{await context.close();}
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
