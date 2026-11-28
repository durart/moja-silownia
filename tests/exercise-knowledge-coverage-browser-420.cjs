'use strict';
// Exact baseline production 4.1.4 runtime and isolated candidate, identical synthetic backup.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const origin='http://127.0.0.1:8765';
const baselineOrigin=process.env.KB_BASELINE_ORIGIN||origin;
const production=process.env.KB_SURFACE==='production';
const ims=process.env.IMS_PARITY==='1';
const fixture={
 exercises:[{id:'seed-12',name:'Wspięcia na palce',group:'Nogi',equipment:'Maszyna'},{id:'cali-02',name:'Pompki',group:'Kalistenika',equipment:'Masa ciała'},{id:'seed-13',name:'Pompki',group:'Klatka piersiowa',equipment:'Masa ciała'},{id:'kb-custom',name:'Własne ćwiczenie testowe',group:'Plecy',equipment:'Maszyna'}],
 active:[],
 plans:[{id:'kb-alias-plan',name:'Plan aliasów',exerciseIds:['cali-02','seed-13'],targets:[{sets:2,reps:'8-12',rir:2},{sets:3,reps:'10-15',rir:3}]}],
 sessions:[{id:'kb-history',date:'2026-11-25T10:00:00.000Z',fatigueModel:2,fatigueImpulse:{Nogi:10},muscles:{Nogi:1},sets:[{exerciseId:'seed-12',name:'Wspięcia na palce',weight:30,reps:12,rir:2,setType:'W'},{exerciseId:'seed-0',name:'Wyciskanie',weight:70,reps:8,rir:2,setType:'W'},{exerciseId:'cali-02',name:'Pompki',weight:0,reps:10,rir:2,setType:'W'}]},{id:'kb-deleted-history',date:'2026-11-24T10:00:00.000Z',fatigueModel:2,fatigueImpulse:{Nogi:10},muscles:{Nogi:1},sets:[{exerciseId:'deleted-kb-id',name:'Usunięte ćwiczenie',weight:20,reps:10,rir:2,setType:'W'}]}]
};
async function read(page){
 return page.evaluate(()=>{
  const s=state.sessions.find(x=>x.id==='kb-history'),p=state.plans.find(x=>x.id==='kb-alias-plan');
  const ex=state.exercises.find(e=>e.id==='seed-0'),calf=state.exercises.find(e=>e.id==='seed-12');
  const legacy=state.sessions.find(x=>x.id==='kb-deleted-history'),deleted=legacy.sets.find(x=>x.exerciseId==='deleted-kb-id');
  return JSON.parse(JSON.stringify({
   sessions:state.sessions,plans:state.plans,active:state.active,exercises:state.exercises,
   calfGroup:calf.group,roles:muscleRoles(s),impulse:sessionImpulse(s),deletedFactors:muscleFactors(deleted),deletedImpulse:sessionImpulse(legacy),
   planMuscles:MuscleFatigueCore.planMuscles(p,state.exercises),
   fatigue:MuscleFatigueCore.fatigue(state.sessions,state.exercises,Date.now()),
   similarity:similarity(ex,calf),pr:detectPR('seed-0',75,8),
   records:ProgressCore.records(state.sessions,'seed-0'),estimate:ProgressCore.estimateDetails(s.sets.find(x=>x.exerciseId==='seed-0')),
   reports:ProgressReportDashboard.build(state.sessions,state.exercises,state.profile,28)
  }));
 });
}
async function categoryProjection(page){
 return page.evaluate(()=>{
  tab('dashboard');pickerOpen('plan');
  const pickerTiles=Array.from(document.querySelectorAll('#pickTiles [data-pick-group]')).map(x=>[x.dataset.pickGroup,x.textContent.trim()]);
  const rows=[];
  for(const category of ExerciseCatalog.categories){
   pickerChoose(category.id);
   const picker=Array.from(document.querySelectorAll('#pickResults .pick-exercise')).map(x=>x.dataset.pickId).sort();
   uiCatalogChoose(category.id);
   const catalog=Array.from(document.querySelectorAll('#catalogList .catalog-exercise-main')).map(x=>x.dataset.id).sort();
   rows.push({id:category.id,picker,catalog,count:ExerciseCatalog.count(state.exercises,category.id)});
  }
  pickerClose();return {pickerTiles,rows};
 });
}
(async()=>{
 const browser=await chromium.launch();
 try{
  for(const width of [390,1100]){
   const contexts=await Promise.all([0,1].map(()=>browser.newContext({viewport:{width,height:844},serviceWorkers:'block'})));
   try{
    const pages=await Promise.all(contexts.map(c=>c.newPage()));
    for(let i=0;i<2;i++){
     const page=pages[i];page.on('dialog',d=>d.accept());await page.clock.setFixedTime(new Date('2026-11-28T12:00:00Z'));
     await page.addInitScript(key=>{window.__kbStorageKey=key;},i&&!production?'moja-silownia-preview-v01':'moja-silownia-v01');
     await page.goto(i?origin+(production?'/':'/preview/'):baselineOrigin+'/');
     await page.waitForFunction(()=>window.MojaSilowniaModules&&window.ProgressReportDashboard&&window.MojaTrainerDrafts);
     await page.evaluate(async fixture=>{await importData({target:{files:[new File([JSON.stringify(fixture)],'kb.json',{type:'application/json'})],value:''}});},fixture);
     await page.waitForFunction(()=>state.sessions.some(x=>x.id==='kb-history'));
    }
    const [baseline,candidate]=await Promise.all(pages.map(read));
    assert.deepEqual(candidate,baseline);
    assert.equal(candidate.calfGroup,'Łydki');assert.ok(candidate.impulse['Łydki']>0);
    assert.equal(candidate.sessions.find(s=>s.id==='kb-deleted-history').sets.find(x=>x.exerciseId==='deleted-kb-id').reps,10);assert.deepEqual(candidate.deletedImpulse,{Nogi:10});
    assert.deepEqual(candidate.plans[0].targets,fixture.plans[0].targets);
    assert.equal(candidate.plans[0].exerciseIds.length,2);
    assert.match(candidate.reports,/Serie robocze tygodniowo/);
    const page=pages[1];
    const snapshot=()=>page.evaluate(()=>({state:JSON.stringify(state),storage:localStorage.getItem(window.__kbStorageKey)}));
    const before=await snapshot();
    if(ims){
     await page.evaluate(()=>tab('dashboard'));
     await page.locator('#imsReport .ims-panel>summary').click();
     await page.locator('#imsReport [data-ims-group="chest"]').waitFor();
     assert.equal(await page.locator('#imsReport .ims-group').count(),15);
     assert.match(await page.locator('#imsReport [data-ims-group="chest"] .ims-value').innerText(),/^2 serii$/);
     assert.deepEqual(await snapshot(),before);assert.deepEqual(await read(page),baseline);
     console.log('I01 I02 I03 I05 I07 PASS actual backup import, IMS projection and baseline parity '+width);
    }
    await page.evaluate(()=>openTechnique('seed-12'));
    await page.locator('.knowledge-detail summary').first().click();
    assert.match(await page.locator('.knowledge-detail').innerText(),/kąt kolana nieznany/);
    await page.evaluate(()=>closeTechnique());assert.deepEqual(await snapshot(),before);
    assert.deepEqual(await read(page),baseline);
    // CA-09/HC-08: deleted history resolves unknown without modifying historical data.
    const deleted=await page.evaluate(()=>{
      const defs=[...seeds,...CALISTHENICS_LIBRARY,...MojaCardioCatalog.exercises];
      const resolver=MojaExerciseKnowledge.createResolver({bundle:MojaExerciseKnowledgeData,catalog:defs,canonicalExerciseId:MojaSilowniaModules.exerciseIdentity.canonicalExerciseId,measurementType:MojaTimedExercise.measurementType,isCardio:MojaCardioCatalog.isCardio});
      const set=state.sessions.find(s=>s.id==='kb-deleted-history').sets.find(s=>s.exerciseId==='deleted-kb-id');
      return resolver.resolveKnowledge({id:set.exerciseId,name:set.name}).reviewStatus;
    });
    assert.equal(deleted,'unknown_custom');assert.deepEqual(await snapshot(),before);
    console.log('HC-01 HC-03 HC-04 HC-08 HC-10 CA-09 PASS same actual import, raw history/plan, PR/e1RM, weekly reports, fatigue, similarity and no writes '+width);
    const [oldCategories,newCategories]=await Promise.all(pages.map(categoryProjection));
    assert.deepEqual(newCategories,oldCategories);assert.equal(newCategories.rows.length,12);
    for(const row of newCategories.rows){assert.equal(row.picker.length,row.count);assert.equal(row.catalog.length,row.count);assert.deepEqual(row.picker,row.catalog);}
    console.log('CA-12 PASS all 12 actual catalog and picker category projections '+width);
    // UI-04 and UI-08: exercise with no KB profile; real manual workout, via actual picker.
    await page.evaluate(()=>{tab('workout');startManualWorkoutNow();pickerOpen('workout');pickerChoose('Plecy');});
    const more=page.locator('#pickResults .pick-more[data-pick-id="kb-custom"]');
    await more.click();await page.locator('.knowledge-detail summary').first().click();
    assert.match(await page.locator('.knowledge-detail').innerText(),/Brak profilu/);
    await page.evaluate(()=>closeTechnique());
    await page.locator('#pickResults .pick-exercise[data-pick-id="kb-custom"]').click();
    assert.equal(await page.locator('#techOverlay').isVisible(),false);
    await page.locator('#m_kb-custom_0_w').fill('20');await page.locator('#m_kb-custom_0_r').fill('10');
    await page.evaluate(()=>saveManualRow('kb-custom',0));
    const logged=await page.evaluate(()=>state.active.find(x=>x.exerciseId==='kb-custom'));
    assert.equal(logged.weight,20);assert.equal(logged.reps,10);
    await page.reload();await page.waitForFunction(()=>window.MojaSilowniaModules&&state.active.some(x=>x.exerciseId==='kb-custom'));
    assert.deepEqual(await page.evaluate(()=>state.active.find(x=>x.exerciseId==='kb-custom')),logged);
    console.log('UI-04 UI-08 PASS unknown profile, actual picker, logged set, reload '+width);
    if(ims){
     // Use actual import to replace the synthetic history; verify no stale IMS result.
     await page.evaluate(async data=>{await importData({target:{files:[new File([JSON.stringify(data)],'ims-empty.json',{type:'application/json'})],value:''}});},{...fixture,sessions:[]});
     await page.waitForFunction(()=>state.sessions.length===0);
     await page.evaluate(()=>tab('dashboard'));
     const disclosure=page.locator('#imsReport .ims-panel');if(!await disclosure.evaluate(e=>e.open))await disclosure.locator('summary').first().click();
     await page.waitForFunction(()=>document.querySelector('#imsReport .ims-status')?.textContent.includes('Brak zapisanych treningów'));
     assert.equal(await page.locator('#imsReport .ims-group').count(),15);
     console.log('I07 PASS actual replacement import clears prior IMS projection '+width);
    }
   }finally{await Promise.all(contexts.map(c=>c.close()));}
  }
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
