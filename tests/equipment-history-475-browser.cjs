'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const production=process.env.GYM_EQUIPMENT_SURFACE==='production';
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
 try {
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--no-sandbox']});
  const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'allow'});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.addInitScript(({stateKey,otherKey})=>{
   const exercise={id:'fixture-raise',name:'Wznosy testowe',group:'Barki',equipment:'Maszyna'};
   const date=n=>new Date(Date.now()-n*86400000).toISOString();
   const target=sets=>({sets,reps:'12-20',rir:1});
   const rows=(tuples,planId)=>tuples.map(([weight,reps,rir],planSetIndex)=>({exerciseId:exercise.id,planId,planSlotIndex:0,planSetIndex,setType:'W',weight,reps,rir}));
   if(!localStorage.getItem(stateKey))localStorage.setItem(stateKey,JSON.stringify({exercises:[exercise],plans:[
    {id:1,name:'Plan A',exerciseIds:[exercise.id],targets:[target(3)]},{id:2,name:'Plan B',exerciseIds:[exercise.id],targets:[target(2)]}],
    sessions:[{id:1,date:date(2),sets:rows([[73,8,5],[82,8,4],[73,12,1]],1)},{id:2,date:date(20),sets:rows([[73,8,5],[77,8,3]],2),exerciseNotes:{[exercise.id]:{flag:'equipment'}}}],active:[]}));
   if(!localStorage.getItem(otherKey))localStorage.setItem(otherKey,'production-sentinel');
  },{stateKey,otherKey});
  await page.goto('http://127.0.0.1:'+server.address().port+(production?'/':'/preview/'));
  await page.waitForFunction(()=>!!window.MojaAdvisorProgressionUI&&!!document.getElementById('compactWorkoutDock'));
  await page.evaluate(()=>{startPlan(1);confirmWorkoutStart();});
  const original=await page.evaluate(()=>JSON.stringify({sessions:state.sessions,plans:state.plans}));
  const card=page.locator('[data-workout-slot="0"]');
  const summary=card.locator('.ipe-direct-summary');
  await summary.waitFor();
  assert.deepEqual(await summary.locator('div').allTextContents(),['Seria 1: 73 kg × 12 · RIR 1','Seria 2: 73 kg × 12 · RIR 1']);
  assert.equal(await card.locator('.advisor-primary-reason').isVisible(),false);
  await card.locator('.compact-advisor-toggle').click();
  assert.match(await card.locator('.advisor-primary-reason').innerText(),/73 kg × 12 \(RIR 1\)/);
  await card.locator('.compact-advisor-toggle').click();
  assert.equal(await card.locator('.exercise-note-warning').count(),0);
  assert.deepEqual(await card.locator('input[id$="_w"]').evaluateAll(inputs=>inputs.map(e=>e.value)),['73','73']);
  await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
  await page.reload();await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload({waitUntil:'domcontentloaded'});
  const ready=summary;
  await ready.waitFor();
  assert.match(await ready.innerText(),/73 kg × 12/);
  await context.setOffline(false);
  await card.locator('.compact-advisor-toggle').click();
  await card.getByText('Dostosuj sprzęt i skok ciężaru',{exact:true}).click();
  await card.locator('.advisor-equipment-config input[type=text]').fill('Druga maszyna');
  const safetyVersion=require('./release-expectations.json').assetVersions[production?'production':'preview']['assistant/recommendation-safety.js'];
  const equipmentChoice=card.getByRole('combobox',{name:'Rodzaj zmiany sprzętu'});
  if(await equipmentChoice.count())await equipmentChoice.selectOption('different');
  await card.getByRole('button',{name:'Zapisz ustawienia sprzętu'}).click();
  await page.waitForFunction(()=>state.exercises.find(e=>e.id==='fixture-raise').equipmentLabel==='Druga maszyna');
  if(safetyVersion>=5){
   assert.deepEqual(await card.locator('input[id$="_w"]').evaluateAll(inputs=>inputs.map(e=>e.value)),['73','73']);
   assert.equal(await equipmentChoice.count(),0);
   assert.equal(await page.evaluate(()=>state.activeExerciseNotes?.['fixture-raise']?.flag??null),null);
   await card.locator('.exercise-note-flag').selectOption('equipment');
   await page.waitForFunction(()=>state.activeExerciseNotes?.['fixture-raise']?.flag==='equipment');
  }
  assert.deepEqual(await card.locator('input[id$="_w"]').evaluateAll(inputs=>inputs.map(e=>e.value)),['','']);
  assert.equal(await page.evaluate(()=>JSON.stringify({sessions:state.sessions,plans:state.plans})),original);
  assert.equal(await page.evaluate(key=>localStorage.getItem(key),otherKey),'production-sentinel');
  // The staged fix is deliberately not present on the unchanged production surface.
  const version=require('./release-surfaces.cjs').surfaces[production?'production':'preview'].version;
  if(Number(version.match(/^4\.7\.(\d+)/)?.[1])>=15){
   await page.evaluate(()=>{
    const exercise=state.exercises.find(e=>e.id==='fixture-raise');
    delete exercise.equipmentLabel;delete exercise.equipmentChangedAt;
    state.activeExerciseNotes={};
    const target={sets:3,reps:'12-20',rir:1};
    state.plans.find(p=>p.id===1).targets=[target];
    state.sessions=[{id:3,date:new Date(Date.now()-86400000).toISOString(),sessionMode:'standard',
     sets:[[73,12,2],[82,8,1]].map(([weight,reps,rir],planSetIndex)=>({exerciseId:exercise.id,planId:2,
      planSlotIndex:0,planSetIndex,weight,reps,rir,setType:'W',equipmentIdentity:MojaRecommendationSafety.equipmentIdentity(exercise)}))}];
    state.active=[];state.activePlan=1;state.startedAt=new Date().toISOString();
    MojaTrainerDrafts.initialize(state);renderPlanWorkout();save();
   });
   const before=await page.evaluate(()=>JSON.stringify({sessions:state.sessions,plans:state.plans}));
   const weights=()=>card.locator('input[id$="_w"]').evaluateAll(inputs=>inputs.map(e=>e.value));
   const reps=()=>card.locator('input[id$="_r"]').evaluateAll(inputs=>inputs.map(e=>e.value));
   assert.deepEqual(await weights(),['73','73','73']);
   assert.deepEqual(await reps(),['12','12','12']);
   await card.locator('#r_0_0_r').fill('15');
   await card.locator('#r_0_0_rir').selectOption('1');
   assert.deepEqual(await weights(),['73','73','73']);
   assert.deepEqual(await reps(),['15','12','12']);
   await card.locator('.hevy-set').first().getByRole('button',{name:'Zapisz wykonaną serię'}).click();
   await card.locator('.hevy-done').waitFor();
   assert.deepEqual(await weights(),['73','73','73']);
   assert.deepEqual(await summary.locator('div').allTextContents(),['Seria 2: 73 kg × 12 · RIR 1','Seria 3: 73 kg × 12 · RIR 1']);
   await context.setOffline(true);
   await page.reload({waitUntil:'domcontentloaded'});
   await card.locator('.hevy-done').waitFor();
   assert.deepEqual(await weights(),['73','73','73']);assert.deepEqual(await reps(),['15','12','12']);
   assert.deepEqual(await page.evaluate(()=>state.active.map(r=>[r.weight,r.reps,r.rir])),[[73,15,1]]);
   assert.equal(await page.evaluate(()=>JSON.stringify({sessions:state.sessions,plans:state.plans})),before);
   assert.equal(await page.evaluate(key=>localStorage.getItem(key),otherKey),'production-sentinel');
   await context.setOffline(false);
   console.log('PASS: actual input, saved set, unchanged remaining goals and offline recovery');
  }
  if(safetyVersion===4){
   await page.evaluate(()=>{
    const ex=state.exercises.find(e=>e.id==='fixture-raise');delete ex.equipmentAliases;delete ex.equipmentCorrections;
    ex.equipmentLabel='Maszyna A';ex.equipmentChangedAt=new Date(Date.now()-86400000).toISOString();
    const previous={...ex};delete previous.equipmentLabel;
    const identities=[MojaRecommendationSafety.equipmentIdentity(previous),MojaRecommendationSafety.equipmentIdentity(ex)];
    state.active=[];state.activeExerciseNotes={};
    state.sessions=[{id:4,date:new Date(Date.now()-86400000).toISOString(),sessionMode:'standard',
     sets:[0,1,2].map(planSetIndex=>({exerciseId:ex.id,planId:2,planSlotIndex:0,planSetIndex,weight:73,reps:12,rir:2,setType:'W',equipmentIdentity:identities[planSetIndex<2?0:1]})),
     exerciseNotes:{[ex.id]:{text:'',flag:'equipment'}}}];
    state.plans.find(p=>p.id===1).targets=[{sets:3,reps:'12-20',rir:1}];
    state.activePlan=1;state.startedAt=new Date().toISOString();
    MojaTrainerDrafts.initialize(state);renderPlanWorkout();save();
   });
   const before=await page.evaluate(()=>JSON.stringify({sessions:state.sessions,plans:state.plans}));
   const config=card.locator('.advisor-equipment-config');
   const openConfig=async()=>{
    if(!await config.isVisible())await card.locator('.compact-advisor-toggle').click();
    if(!await config.locator('input[type=text]').isVisible())await config.locator('summary').click();
   };
   await openConfig();
   const fix=card.getByRole('button',{name:/Potwierdź tę samą maszynę/});await fix.waitFor();
   page.once('dialog',d=>d.accept());await fix.click();
   await page.waitForFunction(()=>state.exercises.find(e=>e.id==='fixture-raise').equipmentCorrections?.length===1);
   assert.equal(await card.locator('.exercise-note-warning').count(),0);
   assert.equal(await page.evaluate(()=>JSON.stringify({sessions:state.sessions,plans:state.plans})),before);
   assert.deepEqual(await card.locator('input[id$="_w"]').evaluateAll(inputs=>inputs.map(e=>e.value)),['73','73','73']);
   const identity=await page.evaluate(()=>MojaRecommendationSafety.equipmentIdentity(state.exercises.find(e=>e.id==='fixture-raise')));
   await card.locator('#r_0_0_r').fill('12');
   await card.locator('#r_0_0_rir').selectOption('1');
   await card.locator('.hevy-set').first().getByRole('button',{name:'Zapisz wykonaną serię'}).click();
   await card.locator('.hevy-done').waitFor();
   await openConfig();
   await config.locator('input[type=text]').fill('Maszyna przy oknie');
   await config.getByRole('button',{name:'Zapisz ustawienia sprzętu'}).click();
   assert.match(await config.getByRole('status').innerText(),/Wskaż/);
   await config.getByRole('combobox',{name:'Rodzaj zmiany sprzętu'}).selectOption('same');
   await config.getByRole('button',{name:'Zapisz ustawienia sprzętu'}).click();
   await page.waitForFunction(()=>state.exercises.find(e=>e.id==='fixture-raise').equipmentLabel==='Maszyna przy oknie');
   const after=await page.evaluate(()=>({identity:MojaRecommendationSafety.equipmentIdentity(state.exercises.find(e=>e.id==='fixture-raise')),flag:state.activeExerciseNotes?.['fixture-raise']?.flag,active:state.active.map(r=>[r.weight,r.reps,r.rir])}));
   assert.equal(after.identity,identity);assert.notEqual(after.flag,'equipment');
   assert.deepEqual(after.active,[[73,12,1]]);
   assert.equal(await page.evaluate(()=>JSON.stringify({sessions:state.sessions,plans:state.plans})),before);
   await page.reload();await card.locator('.hevy-done').waitFor();
   assert.equal(await page.evaluate(()=>state.exercises.find(e=>e.id==='fixture-raise').equipmentCorrections.length),1);
   assert.equal(await page.evaluate(()=>MojaRecommendationSafety.equipmentIdentity(state.exercises.find(e=>e.id==='fixture-raise'))),identity);
   console.log('PASS: explicit historical label review and same-machine rename preserve series, history and physical identity');
  }
  if(safetyVersion>=5){
   const before=await page.evaluate(()=>JSON.stringify({sessions:state.sessions,plans:state.plans,active:state.active}));
   const config=card.locator('.advisor-equipment-config');
   if(!await config.isVisible())await card.locator('.compact-advisor-toggle').click();
   if(!await config.locator('input[type=text]').isVisible())await config.locator('summary').click();
   await config.locator('input[type=text]').fill('Maszyna przy lustrach');
   assert.equal(await config.getByRole('combobox',{name:'Rodzaj zmiany sprzętu'}).count(),0);
   assert.equal(await config.getByRole('button',{name:/Potwierdź tę samą maszynę/}).count(),0);
   await config.getByRole('button',{name:'Zapisz ustawienia sprzętu'}).click();
   await page.waitForFunction(()=>state.exercises.find(e=>e.id==='fixture-raise').equipmentLabel==='Maszyna przy lustrach');
   assert.deepEqual(await card.locator('input[id$="_w"]').evaluateAll(inputs=>inputs.map(e=>e.value)),['73','73','73']);
   assert.equal(await page.evaluate(()=>state.activeExerciseNotes?.['fixture-raise']?.flag??null),null);
   assert.equal(await page.evaluate(()=>JSON.stringify({sessions:state.sessions,plans:state.plans,active:state.active})),before);
   await page.reload();await card.locator('.hevy-done').waitFor();
   assert.deepEqual(await card.locator('input[id$="_w"]').evaluateAll(inputs=>inputs.map(e=>e.value)),['73','73','73']);
   await card.locator('.exercise-note-flag').selectOption('equipment');
   await page.waitForFunction(()=>state.activeExerciseNotes?.['fixture-raise']?.flag==='equipment');
   assert.deepEqual(await card.locator('input[id$="_w"]').evaluateAll(inputs=>inputs.map(e=>e.value)),['73','','']);
   assert.equal(await page.evaluate(()=>JSON.stringify({sessions:state.sessions,plans:state.plans,active:state.active})),before);
   console.log('PASS: cosmetic label before and after a set, only existing manual equipment flag blocks, reload preserves data');
  }
  assert.deepEqual(errors,[]);
  console.log('PASS: mobile '+(production?'production':'preview')+', equipment switch, 3-to-2 history, offline, storage isolation');
 } finally {await browser?.close();server.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
