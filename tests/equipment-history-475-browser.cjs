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
  if(!production){
   await summary.waitFor();
   assert.deepEqual(await summary.locator('div').allTextContents(),['Seria 1: 73 kg × 12 · RIR 1','Seria 2: 73 kg × 12 · RIR 1']);
   assert.equal(await card.locator('.advisor-primary-reason').isVisible(),false);
   await card.locator('.compact-advisor-toggle').click();
   assert.match(await card.locator('.advisor-primary-reason').innerText(),/73 kg × 12 \(RIR 1\)/);
   await card.locator('.compact-advisor-toggle').click();
  } else {
   await card.locator('.advisor-next-step').waitFor();
   assert.match(await card.locator('.advisor-next-step').innerText(),/73 kg × 12 \(RIR 1\)/);
  }
  assert.equal(await card.locator('.exercise-note-warning').count(),0);
  assert.deepEqual(await card.locator('input[id$="_w"]').evaluateAll(inputs=>inputs.map(e=>e.value)),['73','73']);
  await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
  await page.reload();await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload({waitUntil:'domcontentloaded'});
  const ready=production?card.locator('.advisor-next-step'):summary;
  await ready.waitFor();
  assert.match(await ready.innerText(),/73 kg × 12/);
  await context.setOffline(false);
  await card.locator('.compact-advisor-toggle').click();
  await card.getByText('Dostosuj sprzęt i skok ciężaru',{exact:true}).click();
  await card.locator('.advisor-equipment-config input[type=text]').fill('Druga maszyna');
  await card.getByRole('button',{name:'Zapisz ustawienia sprzętu'}).click();
  await page.waitForFunction(()=>state.exercises.find(e=>e.id==='fixture-raise').equipmentLabel==='Druga maszyna');
  assert.deepEqual(await card.locator('input[id$="_w"]').evaluateAll(inputs=>inputs.map(e=>e.value)),['','']);
  assert.equal(await page.evaluate(()=>JSON.stringify({sessions:state.sessions,plans:state.plans})),original);
  assert.equal(await page.evaluate(key=>localStorage.getItem(key),otherKey),'production-sentinel');
  assert.deepEqual(errors,[]);
  console.log('PASS: mobile '+(production?'production':'preview')+', equipment switch, 3-to-2 history, offline, storage isolation');
 } finally {await browser?.close();server.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
