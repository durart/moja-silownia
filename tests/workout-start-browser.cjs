'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const {chromium}=require('playwright');
const production=process.env.WORKOUT_START_SURFACE==='production';
const root=path.join(__dirname,'..',production?'':'preview');
const key=production?'moja-silownia-v01':'moja-silownia-preview-v01';
const otherKey=production?'moja-silownia-preview-v01':'moja-silownia-v01';
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1').pathname;
 const file=path.resolve(root,'.'+(url.endsWith('/')?url+'index.html':url));
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
 res.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream','cache-control':'no-store'});
 fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined});
  for(const manual of [false,true]){
   const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'allow',isMobile:true,hasTouch:true});
   const page=await context.newPage(),errors=[];
   page.setDefaultTimeout(12000);
   page.on('pageerror',err=>errors.push(err.message));
   page.on('dialog',dialog=>dialog.dismiss());
   await page.addInitScript(({key,otherKey})=>{
    if(localStorage.getItem(key))return;
    const exercise={id:'start-test-ex',name:'Wiosłowanie testowe',group:'Plecy',equipment:'Maszyna'};
    const plan={id:'start-test-plan',name:'Testowy plan B',exerciseIds:[exercise.id],targets:[{sets:2,reps:'8-12',rir:2}]};
    const history={id:'start-test-history',date:'2026-10-18T10:00:00.000Z',sets:[{exerciseId:exercise.id,weight:25,reps:9,rir:2,setType:'W'}]};
    localStorage.setItem(key,JSON.stringify({exercises:[exercise],plans:[plan],sessions:[history],active:[]}));
    localStorage.setItem(otherKey,'other-surface-untouched');
   },{key,otherKey});
   await page.goto('http://127.0.0.1:'+server.address().port+'/');
   const ready=()=>page.waitForFunction(()=>window.MojaWorkoutStart&&storageWriter.ready()&&!document.querySelector('main').inert);
   await ready();
   const open=async()=>{
    if(manual){
     if(!await page.locator('#manualStart button').isVisible())await page.locator('#dashWorkoutAction').click();
     await page.locator('#manualStart button').click();
    }else{
     await page.locator('[onclick="tab(\'plans\')"]').click();
     const mine=page.locator('[onclick="showPlansPanel(\'mine\')"]');
     if(await mine.isVisible())await mine.click();
     await page.locator('[onclick="startPlan(0)"]').click();
    }
    await page.locator('#preWorkout').waitFor();
   };
   const submit=page.locator('#preWorkout [onclick="confirmWorkoutStart()"]');
   const status=()=>page.evaluate(otherKey=>({
    pending:state.pendingWorkout??null,plan:state.activePlan??null,manual:!!state.manualStarted,
    startedAt:state.startedAt??null,mode:state.activeSessionMode,battery:state.preWorkout?.battery,
    sleep:state.preWorkout?.sleepHours,history:state.sessions.map(s=>s.id),active:state.active.length,
    otherSurface:localStorage.getItem(otherKey)
   }),otherKey);
   await open();
   await page.locator('#preWorkout [onclick="cancelWorkoutStart()"]').click();
   await page.locator('#preWorkout').waitFor({state:'hidden'});
   assert.equal((await status()).pending,null);
   assert.equal((await status()).startedAt,null);
   await open();
   await page.locator('#preBattery').fill('105');
   await submit.click();
   assert.equal((await status()).startedAt,null,'invalid form must not start');
   await page.locator('#preBattery').fill('73');
   await page.locator('#preSleep').fill('7.5');
   if(!manual)await page.locator('#preRecoveryMode').check();
   await page.evaluate(()=>{window.startTestOriginalSave=save;save=()=>false;});
   await submit.click();
   await page.evaluate(()=>{save=window.startTestOriginalSave;delete window.startTestOriginalSave;});
   const failed=await status();
   assert.equal(failed.startedAt,null);
   assert.equal(failed.pending.kind,manual?'manual':'plan','a failed write must retain the pending form');
   assert.equal(failed.battery,undefined);
   await submit.click();
   await page.locator('#preWorkout').waitFor({state:'hidden'});
   await page.locator('#timers').waitFor();
   if(!manual)await page.locator('#planWorkout [data-exercise-id="start-test-ex"]').first().waitFor();
   const started=await status();
   assert.deepEqual(started,{
    pending:null,plan:manual?null:'start-test-plan',manual,startedAt:started.startedAt,
    mode:manual?'standard':'recovery',battery:73,sleep:7.5,history:['start-test-history'],active:0,otherSurface:'other-surface-untouched'
   });
   assert.ok(Number.isFinite(Date.parse(started.startedAt)));
   await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
   await page.reload();
   await ready();
   await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
   assert.deepEqual(await status(),started,'online reload must resume rather than start another workout');
   await context.setOffline(true);
   await page.reload({waitUntil:'domcontentloaded'});
   await ready();
   assert.deepEqual(await status(),started,'offline reload must resume the same workout');
   assert.deepEqual(errors,[]);
   await context.close();
  }
  console.log('PASS ('+(production?'production':'preview')+'): planned and free start, form cancellation, invalid input, write failure, recovery mode, online/offline resume and other surface untouched');
 }finally{
  await browser?.close();
  server.closeAllConnections();
  await new Promise(resolve=>server.close(resolve));
 }
})().catch(err=>{console.error(err);process.exitCode=1;});
