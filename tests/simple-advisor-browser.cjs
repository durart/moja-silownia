'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const production=process.env.SIMPLE_ADVISOR_SURFACE==='production';
const stateKey=production?'moja-silownia-v01':'moja-silownia-preview-v01';
const otherKey=production?'moja-silownia-preview-v01':'moja-silownia-v01';
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1').pathname;
 const f=path.resolve(root,'.'+(url.endsWith('/')?url+'index.html':url));
 if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return;}
 res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json'})[path.extname(f)]||'application/octet-stream');
 fs.createReadStream(f).pipe(res);
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--no-sandbox']});
  const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'allow'});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  const synthetic={flagAt:new Date(Date.now()-86400000*2).toISOString(),latestAt:new Date(Date.now()-86400000).toISOString()};
  await page.addInitScript(({flagAt,latestAt,stateKey,otherKey})=>{
   const exercise=(id,name,equipment)=>({id,name,group:'Klatka piersiowa',equipment,equipmentStepKg:2.5});
   const target=(sets,reps)=>({sets,reps,rir:2});
   const rows=(id,slot,weights,reps,rir)=>weights.map((weight,i)=>({exerciseId:id,planId:1,planSlotIndex:slot,planSetIndex:i,setType:'W',weight,reps:reps[i],rir:rir[i]}));
   if(!localStorage.getItem(stateKey))localStorage.setItem(stateKey,JSON.stringify({
    exercises:[exercise('simple-bench','Wyciskanie testowe','Sztanga'),exercise('simple-incline','Maszyna skośna testowa','Maszyna'),exercise('simple-new','Nowe ćwiczenie testowe','Maszyna')],
    plans:[{id:1,name:'Test Plan A',exerciseIds:['simple-bench','simple-incline'],targets:[target(3,'5-8'),target(3,'8-12')]},{id:2,name:'Plan bez historii',exerciseIds:['simple-new'],targets:[target(2,'10-15')]}],
    sessions:[{id:10,date:flagAt,exerciseNotes:{'simple-bench':{flag:'equipment'}},sets:rows('simple-bench',0,[20,65,80],[8,8,8],[5,5,4])},{id:11,date:latestAt,sets:rows('simple-incline',1,[77,84,90],[10,8,8],[5,4,4])}],
    active:[]}));
   localStorage.setItem(otherKey,'simple-other-surface-sentinel');
  },{...synthetic,stateKey,otherKey});
  await page.goto('http://127.0.0.1:'+server.address().port+(production?'/':'/preview/'));
  await page.waitForFunction(()=>!!window.MojaAdvisorProgressionUI&&!!document.getElementById('compactWorkoutDock'));
  const before=await page.evaluate(()=>JSON.stringify({sessions:state.sessions,plans:state.plans}));
  // A fresh start without history should not manufacture weights.
  await page.evaluate(()=>{startPlan(1);confirmWorkoutStart();});
  const first=page.locator('[data-workout-slot="0"]');
  await first.locator('.advisor-next-step').waitFor();
  assert.match(await first.locator('.advisor-progression strong').innerText(),/Ustal punkt wyjścia/);
  assert.match(await first.locator('.advisor-next-step').innerText(),/zacznij lekko/);
  assert.equal(await first.locator('#r_0_0_w').inputValue(),'');
  await page.evaluate(()=>{state.activePlan=1;state.startedAt=new Date().toISOString();MojaTrainerDrafts.initialize(state);renderPlanWorkout();save();});
  // History gate remains active, with a specific visible message before the rationale is opened.
  await first.locator('.advisor-next-step').waitFor();
  assert.match(await first.locator('.advisor-progression strong').innerText(),/Zmiana sprzętu/);
  assert.match(await first.locator('.advisor-next-step').innerText(),/Wpis z .*Nie zwiększaj ciężaru/);
  assert.equal(await first.locator('#r_0_0_w').inputValue(),'');
  assert.equal(await first.locator('.ipe-direct-summary').count(),0);
  const second=page.locator('[data-workout-slot="1"]');
  await second.locator('.compact-card-toggle').click();
  const advice=second.locator('.advisor-progression');
  assert.match(await advice.locator('strong').innerText(),/Dodaj powtórzenie/);
  assert.match(await advice.locator('.ipe-direct-summary').innerText(),/Seria 1: 77 kg × 11 \(\+1 powt\.\)/);
  assert.doesNotMatch(await advice.locator('.ipe-direct-summary').innerText(),/Poprzednio/);
  assert.equal(await second.locator('#r_1_0_w').inputValue(),'77');
  assert.equal(await second.locator('#r_1_0_r').inputValue(),'11');
  assert.equal(await advice.locator('.ipe-details').isVisible(),false);
  await advice.locator('.compact-advisor-toggle').click();
  assert.equal(await advice.locator('.ipe-details').isVisible(),true);
  assert.match(await advice.locator('.ipe-previous').first().innerText(),/77 kg × 10/);
  await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
  await page.reload();
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.locator('[data-workout-slot="1"] .ipe-direct-summary').waitFor();
  assert.equal(await page.evaluate(()=>JSON.stringify({sessions:state.sessions,plans:state.plans})),before);
  assert.equal(await page.evaluate(key=>localStorage.getItem(key),otherKey),'simple-other-surface-sentinel');
  if(!production&&require('./release-surfaces.cjs').surfaces.preview.version==='4.7.4-alpha.1'){
   await context.setOffline(false);
   await page.evaluate(()=>{
    state.plans.push({id:3,name:'Nowy plan',exerciseIds:['simple-incline'],targets:[{sets:3,reps:'6-10',rir:2}]});
    state.activePlan=3;state.startedAt=new Date().toISOString();
    MojaTrainerDrafts.initialize(state);renderPlanWorkout();
   });
   const copy=page.locator('[data-workout-slot="0"] .advisor-progression');
   await copy.getByText('Punkt wyjścia z innego planu').waitFor();
   assert.match(await copy.innerText(),/Ostatnio, seria 1: 77 kg × 10/);
   assert.equal(await page.locator('#r_0_0_w').inputValue(),'77');
   assert.equal(await page.locator('#r_0_0_r').inputValue(),'10');
  }
  if((production?['4.7.6','4.7.7','4.7.8','4.7.9','4.7.10','4.7.11']:['4.7.6-alpha.1','4.7.7-alpha.1','4.7.8-alpha.1','4.7.9-alpha.1','4.7.10-alpha.1','4.7.11-alpha.1']).includes(require('./release-surfaces.cjs').surfaces[production?'production':'preview'].version)){
   await context.setOffline(false);
   await page.evaluate(()=>{
    const date=days=>new Date(Date.now()-days*86400000).toISOString();
    state.plans.push({id:3,name:'Nowy plan',exerciseIds:['simple-incline'],targets:[{sets:3,reps:'8-12',rir:2}]});
    const makeRows=weight=>[0,1,2].map(manualSetIndex=>({exerciseId:'simple-incline',manualSetIndex,weight,reps:12,rir:4,setType:'W'}));
    state.sessions.push({id:12,date:date(0.5),sessionMode:'standard',sets:makeRows(80)},
      {id:13,date:date(0.25),sessionMode:'recovery',sets:makeRows(100)});
    state.activePlan=3;state.startedAt=new Date().toISOString();
    MojaTrainerDrafts.initialize(state);renderPlanWorkout();
   });
   const copy=page.locator('[data-workout-slot="0"] .advisor-progression');
   await copy.getByText('Zwiększ ciężar',{exact:true}).waitFor({timeout:8000});
   assert.match(await copy.locator('.ipe-direct-summary').innerText(),/82,5 kg × 8/);
   assert.equal(await page.locator('#r_0_0_w').inputValue(),'82.5');
   assert.equal(await page.locator('#r_0_0_r').inputValue(),'8');
  }
  assert.deepEqual(errors,[]);
  console.log('PASS mobile advisor: no history, historical flag, progression, detail, offline and isolation');
 }finally{
  if(browser)await browser.close();
  server.closeAllConnections();
  await new Promise(r=>server.close(r));
 }
})().catch(err=>{console.error(err);process.exitCode=1;});
