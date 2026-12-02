'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const release=require('./release-surfaces.cjs');
const previous=process.env.PREVIOUS_PREVIEW_VERSION?{version:process.env.PREVIOUS_PREVIEW_VERSION}:require('./release-expectations.json').previousPreview||{version:'4.1.0'};
const target=release.surfaces.preview;
const legacy=path.resolve(process.env.LEGACY_APP),candidate=path.resolve(__dirname,'..');
let root=legacy,rollback=false,failKnowledge=false,failedRequests=0,networkUnavailable=false,blockedNavigations=0;
const rollbackCache='moja-silownia-preview-shell-rollback-test';
const server=http.createServer((req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 if(networkUnavailable){if(pathname==='/preview/'||pathname==='/preview/index.html')blockedNavigations++;req.socket.destroy();return;}
 if(failKnowledge&&pathname===(process.env.ADI_FAILED_PRECACHE==='1'?'/preview/modules/storage-writer.js':process.env.PCE_FINAL_FAILED_PRECACHE==='1'?'/preview/assistant/trainer-preparation.js':process.env.PCE4_FAILED_PRECACHE==='1'?'/preview/modules/coach-core.js':process.env.PCE3_FAILED_PRECACHE==='1'?'/preview/modules/coach-context-safety.js':process.env.PCE2_FAILED_PRECACHE==='1'?'/preview/modules/analysis-sessions.js':process.env.PCE_FAILED_PRECACHE==='1'?'/preview/modules/coach-core.js':process.env.IPO_FAILED_PRECACHE==='1'?'/preview/modules/plan-optimizer-core.js':process.env.ATV_FAILED_PRECACHE==='1'?'/preview/modules/adaptive-volume-core.js':process.env.IMS_FAILED_PRECACHE==='1'?'/preview/modules/muscle-stimulus-core.js':'/preview/modules/exercise-knowledge-data.js')){failedRequests++;res.writeHead(503,{'Cache-Control':'no-store'});return res.end('Injected precache failure');}
 const file=path.resolve(root,'.'+(pathname.endsWith('/')?pathname+'index.html':pathname));
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end();}
 res.setHeader('Cache-Control','no-store');
 res.setHeader('Content-Type',/\.(m?js)$/.test(file)?'text/javascript':file.endsWith('.html')?'text/html':file.endsWith('.css')?'text/css':'application/octet-stream');
 if(root===legacy&&pathname==='/preview/sw.js'&&rollback){return res.end(fs.readFileSync(file,'utf8').replace(/const CACHE='[^']+'/ , "const CACHE='"+rollbackCache+"'"));}
 fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch();
 try{
 const context=await browser.newContext({serviceWorkers:'allow',acceptDownloads:true});
 context.on('page',p=>{p.on('pageerror',e=>console.log('Compatibility page error:',e.message));p.on('console',m=>{if(m.type()==='error'||/Kopia|Storage|zapis/.test(m.text()))console.log('Compatibility browser:',m.text());});});
 let page=await context.newPage();const url='http://127.0.0.1:'+server.address().port+'/preview/';
 await page.goto(url);assert.ok((await page.title()).includes('TEST v'+previous.version));
 await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
 await page.reload();
 await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);
 const before=await page.evaluate(()=>{
  const id='seed-12';
  state.plans.push({id:'upgrade-plan',name:'Upgrade test',exerciseIds:[id],targets:[{sets:2,reps:'8-12',rir:2}]});
  state.sessions.push({id:'upgrade-history',date:new Date().toISOString(),sets:[{exerciseId:id,name:'Wspięcia na palce',weight:30,reps:12,rir:2,setType:'W'}],fatigueModel:2,fatigueImpulse:{Nogi:10},muscles:{Nogi:1}});
  state.trainerSettings={weights:true,reps:true,sets:true,explanation:false};
  startManualWorkoutNow();
  state.active.push({exerciseId:id,weight:40,reps:8,rir:0,setType:'W',manualSetIndex:0,at:new Date().toISOString()});
  state.manualExerciseIds=[id];
  MojaTrainerDrafts.ensure(state,id,null,{sets:3,reps:'8-12',rir:2},[state.active[0]]);
  if(!MojaTrainerDrafts.change(state,id,null,2,'weight','37.5')||!MojaTrainerDrafts.change(state,id,null,2,'reps','9'))throw Error('Legacy draft setup failed');
  if(!save())throw Error('Legacy save failed');
  localStorage.setItem('moja-silownia-v01','upgrade-sentinel');
  return JSON.parse(JSON.stringify({startedAt:state.startedAt,active:state.active,sessions:state.sessions,plans:state.plans,trainerSettings:state.trainerSettings}));
 });
 const juniorUpgrade=previous.version.startsWith('4.7.')&&target.version.startsWith('4.7.');
 const juniorNamespace='moja-silownia-preview-v01';
 const juniorBefore=await page.evaluate(({enabled,namespace})=>{
  if(!enabled)return [];
  const store=MojaJuniorCore.historyStore(localStorage,namespace);
  store.save({version:1,id:'12345678-1234-1234-1234-123456789abc',level:0,date:'2026-01-01T10:00:00.000Z',completed:11,total:11});
  return store.list();
 },{enabled:juniorUpgrade,namespace:juniorNamespace});
 const assertJunior=async expected=>{
  if(juniorUpgrade)assert.deepEqual(await page.evaluate(namespace=>MojaJuniorCore.historyStore(localStorage,namespace).list(),juniorNamespace),expected);
 };
 const download=page.waitForEvent('download');await page.evaluate(()=>exportData());const backup=await download;const backupPath=await backup.path();assert.ok(fs.statSync(backupPath).size>0);
 await page.evaluate(async()=>{await caches.open('moja-silownia-shell-v64-4.1.1');});
 if(process.env.ADI_FAILED_PRECACHE==='1'||process.env.PCE_FINAL_FAILED_PRECACHE==='1'||process.env.PCE4_FAILED_PRECACHE==='1'||process.env.PCE3_FAILED_PRECACHE==='1'||process.env.PCE2_FAILED_PRECACHE==='1'||process.env.PCE_FAILED_PRECACHE==='1'||process.env.KB_FAILED_PRECACHE==='1'||process.env.IMS_FAILED_PRECACHE==='1'||process.env.ATV_FAILED_PRECACHE==='1'||process.env.IPO_FAILED_PRECACHE==='1'){
  const oldTitle=await page.title();assert.ok(oldTitle.includes('TEST v'+previous.version));
  root=candidate;failKnowledge=true;
  const oldCache=process.env.ADI_FAILED_PRECACHE==='1'?'moja-silownia-preview-shell-v87-4.6.0':process.env.PCE_FINAL_FAILED_PRECACHE==='1'?'moja-silownia-preview-shell-v86-4.6.0-alpha.4':process.env.PCE4_FAILED_PRECACHE==='1'?'moja-silownia-preview-shell-v85-4.6.0-alpha.3':process.env.PCE3_FAILED_PRECACHE==='1'?'moja-silownia-preview-shell-v84-4.6.0-alpha.2':process.env.PCE2_FAILED_PRECACHE==='1'?'moja-silownia-preview-shell-v83-4.6.0-alpha.1':process.env.PCE_FAILED_PRECACHE==='1'?'moja-silownia-preview-shell-v82-4.5.0':process.env.IPO_FAILED_PRECACHE==='1'?'moja-silownia-preview-shell-v80-4.4.0':process.env.ATV_FAILED_PRECACHE==='1'?'moja-silownia-preview-shell-v78-4.3.0':process.env.IMS_FAILED_PRECACHE==='1'?'moja-silownia-preview-shell-v76-4.2.0':'moja-silownia-preview-shell-v74-4.1.4';
  await page.evaluate(async()=>{
    const registration=await navigator.serviceWorker.ready;
    window.kbFailedInstall=new Promise(resolve=>{
      registration.addEventListener('updatefound',()=>{
        const worker=registration.installing;
        if(!worker)return;
        worker.addEventListener('statechange',()=>{if(worker.state==='redundant')resolve(true);});
        if(worker.state==='redundant')resolve(true);
      },{once:true});
    });
    await registration.update();
  });
  await page.waitForFunction(()=>window.kbFailedInstall instanceof Promise);
  const failed=await page.evaluate(()=>Promise.race([window.kbFailedInstall,new Promise(resolve=>setTimeout(()=>resolve(false),15000))]));
  assert.equal(failed,true);assert.ok(failedRequests>0);
  await page.waitForFunction(async name=>!(await caches.keys()).includes(name),target.cache);
  assert.ok(await page.evaluate(async name=>(await caches.keys()).includes(name),oldCache));
  assert.ok(await page.evaluate(()=>!!navigator.serviceWorker.controller));
  const cachedTitle=()=>page.evaluate(async name=>{const response=await (await caches.open(name)).match('./index.html');if(!response)throw Error('Missing previous cached shell');return new DOMParser().parseFromString(await response.text(),'text/html').title;},oldCache);
  assert.equal(await cachedTitle(),oldTitle);
  // Cut the server connection: browser context offline emulation may not cover worker-originated fetches.
  networkUnavailable=true;await page.reload();assert.ok(blockedNavigations>0,'Expected a failed network navigation');assert.equal(await page.title(),oldTitle);assert.equal(await cachedTitle(),oldTitle);assert.equal(await page.evaluate(mode=>(mode==='adi'?typeof window.MojaStorageWriter:mode==='pceFinal'?String(window.MojaCoach?.VERSION):mode==='pce4'?String(window.MojaCoach?.VERSION):typeof (mode==='pce3'?window.MojaCoachContextSafety:mode==='pce2'?window.MojaAnalysisSessions:mode==='pce'?window.MojaCoachUI:mode==='ipo'?window.MojaPlanOptimizerUI:mode==='atv'?window.MojaAdaptiveVolumeUI:mode==='ims'?window.MojaMuscleStimulusUI:window.MojaExerciseKnowledgeUI)),process.env.ADI_FAILED_PRECACHE==='1'?'adi':process.env.PCE_FINAL_FAILED_PRECACHE==='1'?'pceFinal':process.env.PCE4_FAILED_PRECACHE==='1'?'pce4':process.env.PCE3_FAILED_PRECACHE==='1'?'pce3':process.env.PCE2_FAILED_PRECACHE==='1'?'pce2':process.env.PCE_FAILED_PRECACHE==='1'?'pce':process.env.IPO_FAILED_PRECACHE==='1'?'ipo':process.env.ATV_FAILED_PRECACHE==='1'?'atv':process.env.IMS_FAILED_PRECACHE==='1'?'ims':'kb'),process.env.PCE_FINAL_FAILED_PRECACHE==='1'?'4':process.env.PCE4_FAILED_PRECACHE==='1'?'3':'undefined');assert.ok(await page.evaluate(()=>!!navigator.serviceWorker.controller));assert.ok(await page.evaluate(async name=>!(await caches.keys()).includes(name),target.cache));
  assert.deepEqual(await page.evaluate(()=>JSON.parse(JSON.stringify({startedAt:state.startedAt,active:state.active,sessions:state.sessions,plans:state.plans,trainerSettings:state.trainerSettings}))),before);
  networkUnavailable=false;failKnowledge=false;
  console.log('R05/SR-03 PASS actual failed '+(process.env.ADI_FAILED_PRECACHE==='1'?'ADI':process.env.PCE_FINAL_FAILED_PRECACHE==='1'?'PCE final':process.env.PCE4_FAILED_PRECACHE==='1'?'PCE4':process.env.PCE3_FAILED_PRECACHE==='1'?'PCE3':process.env.PCE2_FAILED_PRECACHE==='1'?'PCE2':process.env.PCE_FAILED_PRECACHE==='1'?'PCE':process.env.IPO_FAILED_PRECACHE==='1'?'IPO':process.env.ATV_FAILED_PRECACHE==='1'?'ATV':process.env.IMS_FAILED_PRECACHE==='1'?'IMS':'knowledge')+' precache, old worker/cache and offline state retained');
 }
 root=candidate;
 await page.evaluate(async()=>{const r=await navigator.serviceWorker.ready;await r.update();});
 await page.waitForFunction(async name=> (await caches.keys()).includes(name),target.cache,{timeout:60000});
 await page.waitForFunction(async()=>{const r=await navigator.serviceWorker.getRegistration();return !!r?.waiting;},{},{timeout:60000});
 await page.close();page=await context.newPage();await page.goto(url);
 await page.waitForFunction(version=>navigator.serviceWorker.controller!==null&&document.title.includes('TEST v'+version),target.version,{timeout:60000});
 await page.waitForFunction(async name=>!(await caches.keys()).some(k=>k.startsWith('moja-silownia-preview-shell-')&&k!==name),target.cache);
 assert.ok(await page.evaluate(async()=> (await caches.keys()).includes('moja-silownia-shell-v64-4.1.1')));

 if(/^4\.7\.1-alpha\.[12]$/.test(target.version)){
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
   if(target.version==='4.7.1-alpha.2'){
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
 }
 const snapshot=()=>page.evaluate(()=>JSON.parse(JSON.stringify({startedAt:state.startedAt,active:state.active,sessions:state.sessions,plans:state.plans,trainerSettings:state.trainerSettings})));
 const assertEdited=async()=>{const row=await page.evaluate(()=>MojaTrainerDrafts.row(state,'seed-12',null,2));assert.equal(row.weight,37.5);assert.equal(row.reps,9);assert.equal(row.rir,null);assert.equal(row.edited,true);};
 assert.deepEqual(await snapshot(),before);await assertEdited();await assertJunior(juniorBefore);
 const mapped=await page.evaluate(()=>({group:state.exercises.find(ex=>ex.id==='seed-12').group,roles:muscleRoles(state.sessions.find(s=>s.id==='upgrade-history')),scores:sessionImpulse(state.sessions.find(s=>s.id==='upgrade-history'))}));
 assert.equal(mapped.group,'Łydki');assert.deepEqual(mapped.roles,{'Łydki':1});assert.ok(mapped.scores['Łydki']>0);assert.equal(mapped.scores.Nogi,undefined);
 await context.setOffline(true);await page.reload();assert.deepEqual(await snapshot(),before);await assertEdited();
 assert.equal(await page.evaluate(()=>localStorage.getItem('moja-silownia-v01')),'upgrade-sentinel');
 if(require('./release-expectations.json').assetVersions.preview['modules/adaptive-volume-core.js']){
  await page.waitForFunction(()=>window.MojaAdaptiveVolumeUI&&window.MojaAdaptiveVolume);
  await page.evaluate(()=>tab('dashboard'));await page.locator('#atvReport summary').click();
  await page.locator('#atv-group').selectOption('calves');await page.locator('#atv-readiness').selectOption('clear');await page.locator('#atv-analyze').click();
  assert.equal(await page.locator('.atv-output').getAttribute('data-atv-reason'),'no_direct_exposure');assert.deepEqual(await snapshot(),before);
 }
 if(require('./release-expectations.json').assetVersions.preview['modules/plan-optimizer-core.js']){
  await page.waitForFunction(()=>window.MojaPlanOptimizerUI&&window.MojaPlanOptimizer);
  await page.evaluate(()=>tab('dashboard'));
  await page.locator('#ipoReport summary').first().click();
  await page.locator('#ipo-day-0').selectOption({index:1});
  await page.locator('#ipo-analyze').click();
  assert.equal(await page.locator('#ipoReport [data-ipo-group]').count(),15);
  assert.deepEqual(await snapshot(),before);
 }
 await context.setOffline(false);
 page.on('dialog',d=>d.accept());
 await page.evaluate(async text=>{await importData({target:{files:[new File([text],'legacy.json',{type:'application/json'})],value:''}});},fs.readFileSync(backupPath,'utf8'));
 assert.deepEqual(await snapshot(),before);await assertEdited();
 if(require('./release-expectations.json').assetVersions.preview['modules/muscle-stimulus-core.js']){
  await page.evaluate(()=>tab('dashboard'));
  await page.locator('#imsReport .ims-panel>summary').click();
  await page.locator('#imsReport [data-ims-group="calves"]').waitFor();
  assert.match(await page.locator('#imsReport .ims-status').innerText(),/Brak serii możliwych/);
  assert.deepEqual(await snapshot(),before);
 }
 if(require('./release-expectations.json').assetVersions.preview['modules/coach-core.js']){await page.evaluate(()=>tab('dashboard'));await page.locator('#coach-analyze').click();assert.ok(await page.locator('#coach-output li').count()>0);assert.deepEqual(await snapshot(),before);}
 if(['4.6.1-alpha.4','4.6.1'].includes(target.version))assert.equal(await page.evaluate(()=>typeof MojaStorageRecovery.persistVerified),'function','Verified policy must survive backup module import and offline reload');
 await assertJunior(juniorBefore);
 const juniorUpdated=await page.evaluate(({enabled,namespace})=>{
  if(!enabled)return [];
  const store=MojaJuniorCore.historyStore(localStorage,namespace);
  store.save({version:1,id:'22345678-1234-1234-1234-123456789abc',level:1,date:'2026-01-02T10:00:00.000Z',completed:22,total:22});
  return store.list();
 },{enabled:juniorUpgrade,namespace:juniorNamespace});
 if(juniorUpgrade)assert.equal(juniorUpdated.length,juniorBefore.length+1);
 console.log('Preview '+previous.version+' to '+target.version+' upgrade, backup import, offline and isolation PASS');
 const updated=await page.evaluate(()=>{
  state.active.push({...state.active[0],weight:42.5,reps:7,rir:0,manualSetIndex:1,at:new Date().toISOString()});
  state.sessions.push({id:'candidate-model4',date:new Date().toISOString(),sets:[{exerciseId:'seed-0',weight:70,reps:10,rir:0,setType:'W'}],fatigueModel:4,fatigueImpulse:{'Klatka piersiowa':15}});
  if(window.MojaAnalysisSessions)state.sessions.at(-1).analysisExcluded=true;
  if(!save())throw Error('Candidate save failed: '+JSON.stringify({writer:typeof storageWriter==='undefined'?'legacy':storageWriter.status(),recovery:typeof MojaStorageRecovery.persistVerified,policy:typeof storageWriteFailed==='undefined'?'legacy':storageWriteFailed,notice:document.getElementById('notice')?.textContent}));
  return JSON.parse(JSON.stringify({startedAt:state.startedAt,active:state.active,sessions:state.sessions,plans:state.plans,trainerSettings:state.trainerSettings}));
 });
 root=legacy;rollback=true;
 await page.evaluate(async()=>{const r=await navigator.serviceWorker.ready;await r.update();});
 await page.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration())?.waiting,{},{timeout:60000});
 await page.close();page=await context.newPage();await page.goto(url);
 await page.waitForFunction(async ({name,candidate})=>(await caches.keys()).includes(name)&&!(await caches.keys()).includes(candidate),{name:rollbackCache,candidate:target.cache},{timeout:60000});
 await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
 await page.reload();
 await page.waitForFunction(version=>navigator.serviceWorker.controller!==null&&document.title.includes('TEST v'+version),previous.version,{timeout:60000});
 await page.waitForFunction(async ({name,candidate})=>(await caches.keys()).includes(name)&&!(await caches.keys()).includes(candidate),{name:rollbackCache,candidate:target.cache});
 assert.deepEqual(await snapshot(),updated);await assertEdited();
 await context.setOffline(true);await page.reload();assert.deepEqual(await snapshot(),updated);await assertEdited();
 assert.equal(await page.evaluate(()=>localStorage.getItem('moja-silownia-v01')),'upgrade-sentinel');
 assert.ok(await page.evaluate(async()=> (await caches.keys()).includes('moja-silownia-shell-v64-4.1.1')));
 if(/^4\.[34567]\./.test(previous.version)){assert.equal(await page.locator('#imsReport').count(),1);await page.waitForFunction(()=>!!window.MojaMuscleStimulus);}
 else if(require('./release-expectations.json').assetVersions.preview['modules/muscle-stimulus-core.js']){assert.equal(await page.locator('#imsReport').count(),0);assert.equal(await page.evaluate(()=>typeof window.MojaMuscleStimulus),'undefined');}
 if(/^4\.[4567]\./.test(previous.version)){assert.equal(await page.locator('#atvReport').count(),1);await page.waitForFunction(()=>!!window.MojaAdaptiveVolume);}
 else if(previous.version==='4.3.0'&&require('./release-expectations.json').assetVersions.preview['modules/adaptive-volume-core.js']){assert.equal(await page.locator('#atvReport').count(),0);assert.equal(await page.evaluate(()=>typeof window.MojaAdaptiveVolume),'undefined');}
 if(/^4\.[567]\./.test(previous.version)){assert.equal(await page.locator('#ipoReport').count(),1);await page.waitForFunction(()=>!!window.MojaPlanOptimizer);}
 else if(require('./release-expectations.json').assetVersions.preview['modules/plan-optimizer-core.js']){assert.equal(await page.locator('#ipoReport').count(),0);assert.equal(await page.evaluate(()=>typeof window.MojaPlanOptimizer),'undefined');}
 if(previous.version==='4.5.0'&&require('./release-expectations.json').assetVersions.preview['modules/coach-core.js']){assert.equal(await page.locator('#coachReport').count(),0);assert.equal(await page.evaluate(()=>typeof window.MojaCoach),'undefined');}
 if(previous.version==='4.6.0-alpha.2'&&require('./release-expectations.json').assetVersions.preview['modules/coach-context-safety.js']){assert.equal(await page.evaluate(()=>typeof window.MojaCoachContextSafety),'undefined');assert.equal(await page.locator('#coachReport').count(),1);}
 if(previous.version==='4.6.0-alpha.3'&&require('./release-expectations.json').surfaces.preview.version==='4.6.0-alpha.4')assert.equal(await page.evaluate(()=>window.MojaCoach?.VERSION),3);
 if(juniorUpgrade){
  await assertJunior(juniorUpdated);
  await page.waitForFunction(()=>!!window.MojaJunior&&!!window.MojaJuniorCore&&!!window.MojaCoach);
  console.log('PASS Junior history survives upgrade, adult backup import and offline rollback');
 }
 console.log('Preview rollback to '+previous.version+' with candidate-created data, offline and isolation PASS');
 }finally{await browser.close();server.closeAllConnections();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
