'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const {chromium}=require('playwright');
const production=process.env.WORKOUT_FINISH_SURFACE==='production';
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
 try {
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined});
  for(const kind of ['plan','manual','empty']){
   const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'allow',isMobile:true,hasTouch:true});
   const page=await context.newPage(),errors=[];
   page.setDefaultTimeout(15000);
   page.on('pageerror',err=>errors.push(err.message));
   page.on('dialog',dialog=>dialog.accept());
   await page.addInitScript(({key,otherKey,kind})=>{
    if(localStorage.getItem(key))return;
    const exercise={id:'finish-ex',name:'Wiosłowanie testowe',group:'Plecy',equipment:'Maszyna'};
    const plan={id:'finish-plan',name:'Testowy plan B',exerciseIds:[exercise.id],targets:[{sets:2,reps:'8-12',rir:2}]};
    const history={id:'existing-history',date:'2026-10-18T10:00:00.000Z',sets:[{exerciseId:exercise.id,weight:25,reps:9,rir:2,setType:'W'}]};
    const startedAt=new Date(Date.now()-120000).toISOString();
    const active=kind==='empty'?[]:[10,8].map((reps,i)=>({exerciseId:exercise.id,weight:30+5*i,reps,rir:2,setType:'W',at:startedAt,
      ...(kind==='plan'?{planId:plan.id,planSlotIndex:0,planSetIndex:i}:{manualSetIndex:i})}));
    localStorage.setItem(key,JSON.stringify({exercises:[exercise],plans:[plan],sessions:[history],active,startedAt,
      activePlan:kind==='plan'?plan.id:null,manualStarted:kind!=='plan',manualExerciseIds:kind!=='plan'?[exercise.id]:[]}));
    localStorage.setItem(otherKey,'other-surface-untouched');
   },{key,otherKey,kind});
   await page.goto('http://127.0.0.1:'+server.address().port+'/');
   const ready=()=>page.waitForFunction(()=>window.MojaWorkoutSession&&storageWriter.ready()&&!document.querySelector('main').inert);
   await ready();
   if(!await page.locator('#workout').isVisible())await page.locator('#dashWorkoutAction').click();
   const finish=page.locator('#compactFinishWorkout:visible, #workoutFinishButton:visible, #manualToday button.finish-workout:visible, #cancelEmptyWorkoutBtn:visible').first();
   const status=()=>page.evaluate(otherKey=>({
    sessions:state.sessions.map(s=>({id:s.id,plan:s.planName,duration:s.durationSeconds,weights:s.sets.map(row=>row.weight)})),
    active:state.active.length,startedAt:state.startedAt??null,other:localStorage.getItem(otherKey)
   }),otherKey);
   if(kind==='manual'){
    const original=await status();
    await page.evaluate(()=>{window.originalTestSave=save;save=()=>false;});
    await finish.click();
    assert.deepEqual(await status(),original);
    await page.evaluate(()=>{save=window.originalTestSave;delete window.originalTestSave;});
   }
   await finish.click();
   await page.waitForFunction(()=>state.startedAt==null&&state.active.length===0);
   const completed=await status();
   assert.equal(completed.sessions.length,kind==='empty'?1:2);
   assert.equal(completed.sessions.at(-1).id,'existing-history');
   if(kind!=='empty'){
    assert.equal(completed.sessions[0].plan,kind==='plan'?'Testowy plan B':null);
    assert.deepEqual(completed.sessions[0].weights,[30,35]);
    assert.ok(completed.sessions[0].duration>=120&&completed.sessions[0].duration<180);
   }
   assert.equal(completed.other,'other-surface-untouched');
   await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
   await page.reload();
   await ready();
   await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
   assert.deepEqual(await status(),completed);
   await context.setOffline(true);
   await page.reload({waitUntil:'domcontentloaded'});
   await ready();
   assert.deepEqual(await status(),completed);
   assert.deepEqual(errors,[]);
   await context.close();
  }
  console.log('PASS: plan, free and empty workout finish, write failure, no duplicated history online or offline');
 }finally{
  await browser?.close();
  server.closeAllConnections();
  await new Promise(resolve=>server.close(resolve));
 }
})().catch(err=>{console.error(err);process.exitCode=1;});
