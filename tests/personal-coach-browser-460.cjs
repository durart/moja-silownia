'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{const browser=await chromium.launch();try{
 for(const width of [360,412]){const context=await browser.newContext({viewport:{width,height:800}});try{
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:8765/preview/');await page.waitForFunction(()=>window.MojaCoachUI&&window.MojaSilowniaModules);
 await page.evaluate(()=>{state.plans=[{id:'p',name:'<img src=x onerror=alert(1)> A',exerciseIds:['seed-0'],targets:[{sets:3,reps:'8-12',rir:2}]},{id:'q',name:'B',exerciseIds:['seed-0'],targets:[{sets:2,reps:'8-12',rir:2}]}];localStorage.setItem('moja-silownia-v01','coach-sentinel');if(!save())throw Error('save');tab('dashboard');});
 const p=page.locator('#coachReport'),run=p.locator('#coach-analyze');await run.waitFor();await page.waitForFunction(()=>!document.getElementById('coach-analyze').disabled);
 const snapshot=()=>page.evaluate(()=>({state:JSON.stringify(state),raw:localStorage.getItem('moja-silownia-preview-v01'),other:localStorage.getItem('moja-silownia-v01')}));
 const before=await snapshot();
 await p.locator('#coach-ready').selectOption('pain');await p.locator('#coach-plan').selectOption('0');await run.click();
 assert.match(await p.locator('#coach-output').innerText(),/Przerwij bolesne/);
 assert.ok(await p.locator('#coach-output li').count()<=3);assert.equal(await p.locator('img,script').count(),0);assert.deepEqual(await snapshot(),before);
 await p.locator('#coach-ready').selectOption('clear');await p.locator('#coach-mode').selectOption('week');
 await p.locator('.coach-controls details summary').click();await p.locator('#coach-plan-b').selectOption('1');await p.locator('#coach-frequency').selectOption('3');await run.focus();await page.keyboard.press('Enter');
 await p.locator('#coach-output details summary').click();assert.match(await p.locator('#coach-output').innerText(),/6 dni treningowych/);assert.deepEqual(await snapshot(),before);
 await p.locator('#coach-frequency').selectOption('2');await run.click();await p.locator('#coach-output details summary').click();assert.match(await p.locator('#coach-output').innerText(),/4 dni treningowych/);assert.deepEqual(await snapshot(),before);
 assert.ok(await p.evaluate(e=>e.scrollWidth<=e.clientWidth+2));
 await page.evaluate(()=>{state.sessions.push({id:'test-session',date:new Date().toISOString(),sets:[{exerciseId:'seed-0',name:'Test',weight:50,reps:10,rir:2,setType:'W'}]});if(!save())throw Error('save test session');tab('history');});
 const sessionBefore=await page.evaluate(()=>JSON.stringify(state.sessions));page.on('dialog',d=>d.accept());await page.locator('#historyList .session-analysis-toggle').first().click();assert.equal(await page.evaluate(()=>state.sessions[0].analysisExcluded),true);assert.equal(await page.evaluate(()=>state.sessions[0].sets.length),1);await page.reload();await page.waitForFunction(()=>window.MojaAnalysisSessions);await page.evaluate(()=>tab('history'));assert.match(await page.locator('#historyList').innerText(),/Sesja testowa/);await page.locator('#historyList .session-analysis-toggle').first().click();assert.equal(await page.evaluate(()=>state.sessions[0].analysisExcluded),false);assert.equal(await page.evaluate(()=>state.sessions[0].sets.length),1);await page.evaluate(()=>{tab('dashboard');});
 await page.evaluate(()=>{state.plans.reverse();});await run.click();assert.match(await p.locator('[role=status]').innerText(),/Plany zmieniły/);
 await page.evaluate(()=>{state.plans.reverse();tab('dashboard');});
 await page.evaluate(async()=>{await navigator.serviceWorker.ready;});if(!await page.evaluate(()=>!!navigator.serviceWorker.controller))await page.reload();
 await page.waitForFunction(()=>navigator.serviceWorker.controller&&window.MojaCoachUI);await context.setOffline(true);await page.reload();await page.waitForFunction(()=>window.MojaCoachUI&&window.MojaSilowniaModules);await page.evaluate(()=>tab('dashboard'));await page.waitForFunction(()=>!document.getElementById('coach-analyze').disabled);await run.click();assert.ok(await p.locator('#coach-output li').count()>0);assert.equal(await page.evaluate(()=>localStorage.getItem('moja-silownia-v01')),'coach-sentinel');assert.deepEqual(errors,[]);
 console.log('PCE browser pain, rotation, XSS, stale plans, no mutation, keyboard, offline and isolation PASS '+width);
 }finally{await context.close();}}
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
