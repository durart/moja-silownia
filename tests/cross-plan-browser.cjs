'use strict';
const assert=require('node:assert/strict');
// Identical synthetic workout fixture on both release surfaces.
module.exports=async function crossPlanFixture(browser,url,version){
  const fixture=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'allow'});
  try{
   const tab=await fixture.newPage();
   tab.on('dialog',d=>d.accept());
   await tab.goto(url);
   await tab.waitForFunction(()=>!!window.MojaTrainerWorkoutUI&&!!window.MojaSilowniaModules);
   await tab.evaluate(()=>{
    const id='history-fix-preacher',replacement='history-fix-replacement';
    state.exercises.push({id,name:'Modlitewnik testowy',equipment:'Maszyna',group:'Biceps'},{id:replacement,name:'Zamiennik testowy',equipment:'Maszyna',group:'Biceps'});
    const plan={id:'history-fix-a',name:'History fix A',exerciseIds:[id],targets:[{sets:2,rir:2,setDetails:[{reps:'8-10'},{reps:'10-12'}]}]};
    state.plans.push(plan);
    const rows=(planId,weight)=>[0,1].map(i=>({exerciseId:id,planId,planSlotIndex:0,planSetIndex:i,weight,reps:10,rir:3,setType:'W'}));
    state.sessions.unshift({id:'recovery-test',date:new Date(Date.now()-86400000).toISOString(),sessionMode:'recovery',sets:rows(plan.id,15)},
      {id:'standard-test',date:new Date(Date.now()-3*86400000).toISOString(),sessionMode:'standard',sets:rows('history-fix-b',30)});
    state.trainerSettings={weights:true,reps:true,sets:true,explanation:true};
    state.activeSessionMode='standard';
    startPlanNow(state.plans.indexOf(plan));
   });
   const card=tab.locator('[data-workout-slot="0"]');
   await card.locator('#r_0_0_w').waitFor();
   assert.match(await card.locator('.plan-repetition-goal').textContent(),/8-10 \/ 10-12 powt\. \(wg serii\)/);
   assert.equal(await card.locator('#r_0_0_w').inputValue(),'30');
   assert.match(await card.locator('.advisor-primary-reason').textContent(),/Historia pochodzi z innego planu/);
   assert.equal(await card.locator('.ipe-direct-summary').count(),0);
   assert.equal(await card.locator('.ipe-details').count(),0);
   const history=await tab.evaluate(()=>JSON.stringify(state.sessions));
   await tab.evaluate(()=>{state.plans.find(p=>p.id===state.activePlan).targets[0]={sets:2};renderPlanWorkout();});
   assert.match(await card.locator('.plan-repetition-goal').textContent(),/cel powtórzeń nieustalony/);
   await tab.evaluate(()=>{state.plans.find(p=>p.id===state.activePlan).targets[0]={sets:2,reps:'8-12',rir:2,weight:100};state.workoutSwaps[0]='history-fix-replacement';renderPlanWorkout();});
   assert.match(await card.locator('.plan-repetition-goal').textContent(),/cel powtórzeń nieustalony/);
   assert.equal(await card.locator('#r_0_0_w').inputValue(),'');
   assert.equal(await tab.evaluate(()=>JSON.stringify(state.sessions)),history);
   if(version!=='4.7.1-alpha.1'){
    await tab.evaluate(()=>{
     const plan=state.plans.find(p=>p.id===state.activePlan),id='history-fix-preacher';
     state.plans.push({id:'history-fix-b',name:'Synthetic donor',exerciseIds:[id],targets:[{sets:2,reps:'8-12',rir:2}]});
     plan.exerciseIds[0]='history-fix-replacement';plan.targets[0]={sets:2,reps:'15-20',rir:1};
     state.workoutSwaps[0]=id;
     const donor=state.sessions.find(s=>s.id==='standard-test');
     donor.sets.forEach((r,i)=>{r.weight=i?40:30;r.reps=10;r.rir=4;});
     renderPlanWorkout();
    });
    assert.match(await card.locator('.plan-repetition-goal').textContent(),/8-12 powt.*cel tego ćwiczenia z innego planu/);
    assert.match(await card.locator('.advisor-primary-reason').textContent(),/Historia: to samo ćwiczenie w innym planie/);
    assert.equal(await card.locator('#r_0_0_w').inputValue(),'30');
    assert.equal(await card.locator('#r_0_0_r').inputValue(),'11');
    assert.equal(await card.locator('#r_0_1_w').inputValue(),'40');
    console.log('PASS cross-plan swapped goal and standard source progression in browser');
   }
   console.log('PASS progression history fixture: standard reference, per-set goals, missing goal, swap and single notice');
  }finally{await fixture.close();}
};
