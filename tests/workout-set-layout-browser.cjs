'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const {chromium}=require('playwright');
const production=process.env.WORKOUT_LAYOUT_SURFACE==='production';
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
   page.on('pageerror',err=>errors.push(err.message));
   await page.addInitScript(({manual,key,otherKey})=>{
    if(localStorage.getItem(key))return;
    const exercises=[['layout-a','Wyciskanie testowe'],['layout-b','Wiosłowanie testowe'],['layout-c','Zamiennik testowy']].map(([id,name])=>({id,name,group:'Klatka piersiowa',equipment:'Maszyna'}));
    const planId='layout-plan', at=new Date().toISOString();
    const row=(exerciseId,weight,placement)=>({exerciseId,weight,reps:weight===33?9:10,rir:2,setType:'W',at,...placement});
    const planned=(planSlotIndex,planSetIndex)=>({planId,planSlotIndex,planSetIndex});
    const active=manual?[row('layout-a',42,{manualSetIndex:2}),row('layout-a',23,{}),row('layout-b',30,{manualSetIndex:0})]:
      [row('layout-a',61,planned(2,2)),row('layout-a',25,{}),row('layout-c',33,planned(1,1))];
    const plan={id:planId,name:'Plan testowy',exerciseIds:['layout-a','layout-b','layout-a'],targets:Array.from({length:3},()=>({sets:3,reps:'8-12',rir:2}))};
    localStorage.setItem(key,JSON.stringify({exercises,plans:[plan],sessions:[],active,startedAt:at,
      activePlan:manual?null:planId,manualStarted:manual,manualExerciseIds:manual?['layout-a','layout-b']:[],
      workoutSwaps:manual?{}:{1:'layout-c'}}));
    localStorage.setItem(otherKey,'other-surface-untouched');
   },{manual,key,otherKey});
   await page.goto('http://127.0.0.1:'+server.address().port+'/');
   const expected=manual?
    [['m_layout-a_0_w','23'],['m_layout-a_2_w','42'],['m_layout-b_0_w','30']]:
    [['r_0_0_w','25'],['r_1_1_w','33'],['r_2_2_w','61']];
   const assertLayout=async()=>{
    await page.waitForFunction(()=>window.MojaWorkoutSelectors?.selectPlanSetRows&&storageWriter.ready()&&!document.querySelector('main').inert);
    const done=await page.locator((manual?'#manualToday':'#planWorkout')+' .hevy-done .sport-weight input').evaluateAll(fields=>fields.map(field=>[field.id,field.value]));
    assert.deepEqual(done,expected);
    const gap=manual?'m_layout-a_1_w':'r_2_1_w';
    assert.equal(await page.locator('#'+gap).evaluate(el=>!el.closest('.hevy-set').classList.contains('hevy-done')),true);
    if(!manual){
     assert.equal(await page.locator('#planWorkout [data-workout-slot="1"]').getAttribute('data-exercise-id'),'layout-c');
     assert.equal(await page.locator('#planWorkout [data-exercise-id="layout-b"]').count(),0);
     assert.equal(await page.locator('#r_1_1_r').inputValue(),'9');
    }
    const status=await page.evaluate(otherKey=>({history:state.sessions.length,records:state.active.length,
      external:localStorage.getItem(otherKey),legacy:state.active[1]}),otherKey);
    assert.deepEqual([status.history,status.records,status.external],[0,3,'other-surface-untouched']);
    assert.equal(status.legacy[manual?'manualSetIndex':'planSlotIndex'],0);
    if(!manual)assert.equal(status.legacy.planSetIndex,0);
   };
   await assertLayout();
   await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
   await page.reload();
   await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
   await assertLayout();
   await context.setOffline(true);
   await page.reload({waitUntil:'domcontentloaded'});
   await assertLayout();
   assert.deepEqual(errors,[]);
   await context.close();
  }
  console.log('PASS ('+(production?'production':'preview')+'): planned repeat slots, replacement and manual layout, gaps, legacy repairs, reload, offline and isolation');
 }finally{
  await browser?.close();
  server.closeAllConnections();
  await new Promise(resolve=>server.close(resolve));
 }
})().catch(err=>{console.error(err);process.exitCode=1;});
