'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const production=process.env.READINESS_SURFACE==='production';
const root=path.resolve(__dirname,'..',production?'':'preview');
const key=production?'moja-silownia-v01':'moja-silownia-preview-v01';
const otherKey=production?'moja-silownia-preview-v01':'moja-silownia-v01';
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1').pathname;
 const f=path.resolve(root,'.'+(url.endsWith('/')?url+'index.html':url));
 if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404).end();return;}
 res.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream','cache-control':'no-store'});
 fs.createReadStream(f).pipe(res);
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined});
  const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'allow',isMobile:true,hasTouch:true,timezoneId:'Europe/Warsaw'});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.addInitScript(({key,otherKey})=>{
   if(localStorage.getItem(key))return;
   const groups=['Klatka piersiowa','Plecy','Barki','Biceps','Triceps','Nogi'];
   const exercises=groups.map((group,i)=>({id:'readiness-fixture-'+i,name:'Fixture '+i,group,equipment:'Maszyna'}));
   const sets=(counts,hard)=>counts.flatMap((count,i)=>Array.from({length:count},()=>({exerciseId:exercises[i].id,weight:40,reps:12,rir:hard-->0?1:3,setType:'W'})));
   const session=(hours,counts,hard)=>({id:'readiness-session-'+hours,date:new Date(Date.now()-hours*3600000).toISOString(),sessionMode:'standard',sets:sets(counts,hard)});
   const sessions=[session(22,[8,3,3,2,2,2],11),session(46,[3,6,2,2,2,0],6)];
   localStorage.setItem(key,JSON.stringify({exercises,sessions,plans:[],active:[]}));
   localStorage.setItem(otherKey,'other-surface-untouched');
  },{key,otherKey});
  await page.goto('http://127.0.0.1:'+server.address().port+'/');
  await page.waitForFunction(()=>window.MojaDailyReadiness&&storageWriter.ready()&&!document.querySelector('main').inert);
  const card=page.locator('#dailyReadiness');
  await card.getByRole('heading',{name:'Dzień regeneracji'}).waitFor();
  assert.equal(await card.getAttribute('data-status'),'rest');
  assert.match(await card.innerText(),/35 serii roboczych/);
  assert.match(await card.innerText(),/RIR 0–2: 17 z 35/);
  assert.ok(await page.locator('#dashWorkoutAction').isEnabled());
  const before=await page.evaluate(()=>JSON.stringify({plans:state.plans,sessions:state.sessions,active:state.active}));
  await card.locator('select').selectOption('good');
  assert.equal(await card.getAttribute('data-status'),'rest');
  await card.locator('select').selectOption('pain');
  assert.match(await card.innerText(),/bolesnych/);
  assert.equal(await page.evaluate(()=>JSON.stringify({plans:state.plans,sessions:state.sessions,active:state.active})),before);
  await page.evaluate(async()=>{await navigator.serviceWorker.ready;});await page.reload();
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload({waitUntil:'domcontentloaded'});
  await card.getByRole('heading',{name:'Dzień regeneracji'}).waitFor();
  assert.equal(await card.locator('select').inputValue(),'unknown');
  assert.equal(await page.evaluate(()=>JSON.stringify({plans:state.plans,sessions:state.sessions,active:state.active})),before);
  assert.equal(await page.evaluate(k=>localStorage.getItem(k),otherKey),'other-surface-untouched');
  const box=await card.boundingBox();assert.ok(box.width<=390&&box.x>=0);
  await page.locator('#dashWorkoutAction').click();
  await page.locator('#manualStart button').waitFor();
  assert.deepEqual(errors,[]);
  console.log('PASS: daily readiness on mobile, two recent sessions, self report, offline, start action and data isolation');
 }finally{await browser?.close();server.closeAllConnections();server.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
