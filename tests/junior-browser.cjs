'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 const file=path.resolve(root,'.'+(pathname.endsWith('/')?pathname+'index.html':pathname));
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
 const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.mp3':'audio/mpeg'};
 res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
  browser=await chromium.launch();
  const context=await browser.newContext({viewport:{width:360,height:844},serviceWorkers:'allow',acceptDownloads:true});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));page.on('dialog',dialog=>dialog.accept());
  const production=process.env.JUNIOR_SURFACE==='production';
  const namespace=production?'moja-silownia-v01':'moja-silownia-preview-v01';
  const other=production?'moja-silownia-preview-v01':'moja-silownia-v01';
  const url='http://127.0.0.1:'+server.address().port+(production?'/':'/preview/');
  await page.goto(url);
  await page.waitForFunction(()=>window.MojaJunior&&window.MojaPrograms&&!document.querySelector('main').inert);
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  await page.reload();
  await page.waitForFunction(()=>window.MojaJunior&&!document.querySelector('main').inert&&navigator.serviceWorker.controller);
  const adult=await page.evaluate(other=>{
   localStorage.setItem(other,'other-surface-sentinel');
   return JSON.stringify({plans:state.plans,sessions:state.sessions,active:state.active});
  },other);
  const show=async()=>{
   await page.evaluate(()=>{tab('plans');showPlansPanel('hub');});
   const juniorTile=page.locator('#plansHub button[onclick*="junior"]');
   const programsTile=page.locator('#plansHub button[onclick*="programs"]');
   for(const width of [360,1100]){
    await page.setViewportSize({width,height:844});
    const juniorBox=await juniorTile.boundingBox(),programsBox=await programsTile.boundingBox();
    assert.ok(juniorBox&&programsBox);
    assert.ok(Math.abs(juniorBox.width-programsBox.width)<1);
    assert.ok(Math.abs(juniorBox.height-programsBox.height)<1);
   }
   await page.setViewportSize({width:360,height:844});
   await juniorTile.click();
  };
  await show();
  const host=page.locator('#juniorContent');
  await host.getByText('Junior — Kalistenika dla dzieci',{exact:true}).waitFor();
  await host.getByText('Zobacz 10 ćwiczeń',{exact:true}).click();
  assert.equal(await host.locator('ol li').count(),10);
  await host.getByLabel('Poziom trudności').selectOption('2');
  await host.getByLabel('Poziom trudności').selectOption('0');
  await host.getByRole('button',{name:'Rozpocznij trening'}).click();
  async function checkCrunch(){
   await host.getByText('4. Brzuszki krótkie',{exact:true}).waitFor();
   const graphic=host.getByRole('img',{name:'Brzuszki krótkie',exact:true});
   await graphic.waitFor();
   assert.match(await graphic.getAttribute('src'),/seed-95\.webp$/);
   await page.waitForFunction(()=>{const img=document.querySelector('#juniorContent img[alt="Brzuszki krótkie"]');return img?.complete&&img.naturalWidth>0;});
  }
  for(let i=0;i<11;i++){
   await host.locator('h3').filter({hasText:/^\d+\./}).waitFor();
   if(i===3)await checkCrunch();
   const timer=host.getByRole('button',{name:'Uruchom timer',exact:true});
   if(await timer.count()){
    await timer.click();
    await host.getByRole('button',{name:'Pauza',exact:true}).click();
    await host.getByRole('button',{name:'Wznów',exact:true}).click();
    await page.evaluate(()=>{const original=Date.now.bind(Date);Date.now=()=>original()+35000;});
   }else{
    await host.locator('input[type=number]').fill('1');
    await host.getByRole('button',{name:'Gotowe — dalej',exact:true}).click();
   }
   if(i===8)await host.getByText('9. Stanie na jednej nodze — prawa noga',{exact:true}).waitFor();
   if(i<10&&i!==8){
    await host.getByRole('button',{name:'Zakończ przerwę',exact:true}).click();
   }
  }
  await host.getByText('Historia Junior zapisana.',{exact:true}).waitFor();
  assert.equal(await page.evaluate(()=>JSON.stringify({plans:state.plans,sessions:state.sessions,active:state.active})),adult);
  assert.equal(await page.evaluate(other=>localStorage.getItem(other),other),'other-surface-sentinel');
  const stored=await page.evaluate(namespace=>MojaJuniorCore.historyStore(localStorage,namespace).list(),namespace);
  assert.equal(stored.length,1);assert.equal(stored[0].completed,11);
  const download=page.waitForEvent('download');await host.getByRole('button',{name:'Eksport historii Junior (JSON)'}).click();
  assert.equal((await download).suggestedFilename(),'junior-history.json');
  await context.setOffline(true);
  await page.reload();await page.waitForFunction(()=>window.MojaJunior&&!document.querySelector('main').inert);
  await show();
  await host.getByText('Ukończone treningi: 1',{exact:true}).waitFor();
  await host.getByRole('button',{name:'Rozpocznij trening'}).click();
  await host.getByRole('button',{name:'Pomiń ćwiczenie'}).click();
  await host.getByRole('button',{name:'Zakończ przerwę'}).click();
  await host.getByText('2. Przysiady',{exact:true}).waitFor();
  for(let i=0;i<2;i++){
   await host.getByRole('button',{name:'Pomiń ćwiczenie'}).click();
   await host.getByRole('button',{name:'Zakończ przerwę'}).click();
  }
  await checkCrunch();
  await host.getByRole('button',{name:'Zakończ trening bez zapisu'}).click();
  assert.equal(await page.evaluate(namespace=>MojaJuniorCore.historyStore(localStorage,namespace).list().length,namespace),1);
  assert.deepEqual(errors,[]);
  console.log('PASS Junior full-width tile on mobile and desktop, crunch graphic online/offline, timers, history, isolation, export and cancellation');
  await context.close();
 }finally{if(browser)await browser.close();server.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
