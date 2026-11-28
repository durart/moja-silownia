'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try {
  for(const width of [390,1100]){
   const context=await browser.newContext({viewport:{width,height:844},serviceWorkers:'allow'});
   try {
    const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto('http://127.0.0.1:8765/preview/');
    await page.waitForFunction(()=>!!window.MojaAdvisorProgressionUI&&!!window.MojaTrainerWorkoutUI);
    await page.evaluate(()=>{
     const id='ipe-dom-bench',planId='ipe-dom-plan';
     state.exercises.push({id,name:'IPE test',group:'Klatka',equipment:'Wyciąg',equipmentStepKg:2.5});
     state.plans.push({id:planId,name:'IPE DOM',exerciseIds:[id],targets:[{sets:3,reps:'12-15',rir:2}]});
     state.sessions=[{date:new Date(Date.now()-86400000).toISOString(),sets:[40,45,50].map((weight,i)=>({exerciseId:id,planId,planSlotIndex:0,planSetIndex:i,setType:'W',weight,reps:[15,14,15][i],rir:[2,2,3][i]}))}];
     state.activePlan=planId;state.startedAt=new Date().toISOString();state.active=[];state.activeSessionMode='standard';state.activeExerciseNotes={};state.hiddenWorkoutSlots=[];state.workoutSwaps={};state.preWorkout={};state.trainerSettings={};
     localStorage.setItem('moja-silownia-v01','ipe-dom-production-sentinel');
     MojaTrainerDrafts.initialize(state);tab('workout');renderPlanWorkout();
    });
    const card=page.locator('[data-workout-slot="0"]');
    assert.equal(await card.locator('#r_0_2_w').inputValue(),'52.5');
    assert.equal(await card.locator('#r_0_2_r').inputValue(),'12');
    assert.match(await card.locator('.advisor-progression p').textContent(),/52.5 kg/);
    const before=await page.evaluate(()=>JSON.stringify(state.sessions));
    await card.locator('#r_0_0_w').fill('42.5');
    assert.equal(await card.locator('#r_0_0_w').inputValue(),'42.5');
    assert.equal(await card.locator('#r_0_2_w').inputValue(),'50');
    assert.equal(await card.locator('#r_0_2_r').inputValue(),'15');
    assert.doesNotMatch(await card.locator('.advisor-progression p').textContent(),/52.5 kg/);
    await page.evaluate(()=>{state.activeExerciseNotes['ipe-dom-bench']={flag:'pain'};MojaTrainerWorkoutUI.caution('ipe-dom-bench',document.querySelector('[data-workout-slot="0"]'));});
    assert.equal(await card.locator('#r_0_0_w').inputValue(),'42.5');
    assert.equal(await card.locator('#r_0_2_w').inputValue(),'');
    assert.equal(await page.evaluate(()=>JSON.stringify(state.sessions)),before);
    assert.equal(await page.evaluate(()=>localStorage.getItem('moja-silownia-v01')),'ipe-dom-production-sentinel');
    assert.deepEqual(errors,[]);
    console.log('IPE DOM live edit, safety and history passed width '+width);
   }finally{await context.close();}
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
