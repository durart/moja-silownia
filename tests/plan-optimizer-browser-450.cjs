'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({headless:true});try{
 for(const width of [360,412]){const context=await browser.newContext({viewport:{width,height:800}});try{
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:8765/preview/');await page.waitForFunction(()=>window.MojaPlanOptimizerUI&&window.MojaSilowniaModules);
 await page.evaluate(()=>{state.plans=[{id:'ipo-a',name:'<img src=x onerror=alert(1)> A',exerciseIds:['seed-0'],targets:[{exerciseId:'seed-0',sets:3}]},{id:'ipo-b',name:'B',exerciseIds:['seed-0']}];localStorage.setItem('moja-silownia-v01','ipo-isolation');if(!save())throw Error('Synthetic save failed');tab('dashboard');});
 const panel=page.locator('#ipoReport'),summary=panel.locator('summary').first(),run=panel.locator('#ipo-analyze');
 const capture=()=>page.evaluate(()=>({state:JSON.stringify(state),raw:localStorage.getItem('moja-silownia-preview-v01'),other:localStorage.getItem('moja-silownia-v01')}));
 const before=await capture();await summary.focus();await page.keyboard.press('Enter');assert.equal(await panel.locator('#ipo-cycle').inputValue(),'7');
 await run.click();assert.equal(await panel.locator('[data-ipo-group]').count(),0);
 await panel.locator('#ipo-day-0').selectOption('0');await panel.locator('#ipo-group').selectOption('chest');await run.click();
 assert.equal(await panel.locator('[data-ipo-group]').count(),15);assert.equal(await panel.locator('img,script').count(),0);await panel.locator('[data-ipo-group=chest] summary').click();assert.match(await panel.locator('[data-ipo-group=chest]').innerText(),/IMS 7 dni/);
 await panel.locator('#ipo-readiness').selectOption('pain');await panel.locator('#ipo-atv').click();assert.match(await panel.locator('.ipo-advice').innerText(),/bolesne/);
 assert.deepEqual(await capture(),before);
 await panel.locator('#ipo-cycle').selectOption('14');assert.equal(await panel.locator('select[id^=ipo-day-]').count(),14);assert.equal(await panel.locator('[data-ipo-group]').count(),0);
 await panel.locator('#ipo-day-0').selectOption('0');await panel.locator('#ipo-day-7').selectOption('1');await run.click();assert.match(await panel.locator('.ipo-output').innerText(),/częściowe/);
 await page.evaluate(()=>{state.plans.reverse();});await run.click();assert.equal(await panel.locator('[data-ipo-group]').count(),0);assert.equal(await panel.locator('#ipo-day-0').inputValue(),'');
 assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+2));await page.evaluate(()=>{state.plans.reverse();tab('dashboard');});
 await page.evaluate(async()=>{await navigator.serviceWorker.ready;});if(!await page.evaluate(()=>!!navigator.serviceWorker.controller))await page.reload();
 await page.waitForFunction(()=>navigator.serviceWorker.controller&&window.MojaPlanOptimizerUI);await context.setOffline(true);await page.reload();await page.waitForFunction(()=>window.MojaPlanOptimizerUI&&window.MojaSilowniaModules);await page.evaluate(()=>tab('dashboard'));
 await summary.click();await panel.locator('#ipo-day-0').selectOption('0');await run.click();assert.equal(await panel.locator('[data-ipo-group]').count(),15);assert.equal(await page.evaluate(()=>localStorage.getItem('moja-silownia-v01')),'ipo-isolation');assert.deepEqual(errors,[]);
 console.log('IPO cycle, XSS, stale plan, ATV pain, no mutation, keyboard, offline and isolation PASS '+width);
 }finally{await context.close();}}
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
