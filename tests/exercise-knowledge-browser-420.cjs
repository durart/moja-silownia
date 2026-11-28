'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const release=require('./release-surfaces.cjs').surfaces;
const base='http://127.0.0.1:8765';
const production=process.env.KB_SURFACE==='production';
const surface=release[production?'production':'preview'];
const url=base+(production?'/':'/preview/');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  for(const width of [390,1100]){
   const context=await browser.newContext({viewport:{width,height:844},serviceWorkers:'allow'});
   try{
    await context.addInitScript(production=>{window.__kbOwn=production?'moja-silownia-v01':'moja-silownia-preview-v01';window.__kbOther=production?'moja-silownia-preview-v01':'moja-silownia-v01';},production);
    const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(url);
    await page.waitForFunction(()=>window.MojaSilowniaModules&&window.MojaExerciseKnowledgeUI&&document.querySelector('#muscleAtlas'));
    assert.ok((await page.title()).includes((production?'v':'TEST v')+surface.version+' '));
    await page.evaluate(()=>{tab('dashboard');});
    const atlas=page.locator('#muscleAtlas');
    const beforeSvg=await atlas.locator('svg[data-mode="atlas"] path.muscle-region').evaluateAll(nodes=>nodes.map(n=>[n.getAttribute('d'),n.getAttribute('transform'),n.getAttribute('data-muscle')]));
    assert.ok(beforeSvg.length>0);
    await atlas.locator('.ma-chip[data-muscle="Klatka piersiowa"]').click();
    const beforeScore=await atlas.locator('[data-ma-score]').textContent();
    await atlas.locator('[data-ma-visit]').click();
    assert.match(await page.locator('#catalogTitle').textContent(),/Klatka/i);
    assert.equal(await page.locator('#catalogList .catalog-technique[data-id="seed-10"]').count(),0);
    const card=page.locator('#catalogList .catalog-technique[data-id="seed-0"]');
    assert.match(await card.getAttribute('aria-label'),/technikę i anatomię/);
    const beforeOpen=await page.evaluate(()=>({state:JSON.stringify(state),storage:localStorage.getItem(window.__kbOwn)}));
    await card.click();
    assert.deepEqual(await page.evaluate(()=>({state:JSON.stringify(state),storage:localStorage.getItem(window.__kbOwn)})),beforeOpen);
    const detail=page.locator('#techContent .knowledge-detail');
    assert.equal(await detail.getAttribute('open'),null);
    const snap=await page.evaluate(()=>({state:JSON.stringify(state),storage:localStorage.getItem(window.__kbOwn)}));
    await detail.locator('summary').first().focus();
    await page.keyboard.press('Enter');
    assert.equal(await detail.locator('.knowledge-body').isVisible(),true);
    assert.match(await detail.innerText(),/Wypychanie poziome/);
    assert.match(await detail.innerText(),/Mięsień piersiowy większy/);
    assert.match(await detail.innerText(),/Mięsień trójgłowy ramienia/);
    assert.match(await detail.innerText(),/nie pomiar aktywacji/);
    assert.equal(await detail.evaluate(el=>el.clientWidth>0&&el.scrollWidth<=el.clientWidth+2),true);
    assert.deepEqual(await page.evaluate(()=>({state:JSON.stringify(state),storage:localStorage.getItem(window.__kbOwn)})),snap);
    await detail.locator('.knowledge-sources summary').click();
    const links=await detail.locator('.knowledge-sources a').evaluateAll(nodes=>nodes.map(n=>({href:n.href,rel:n.rel})));
    assert.ok(links.length&&links.every(n=>n.href.startsWith('https://')&&n.rel==='noopener noreferrer'));
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#techOverlay').isVisible(),false);
    await page.evaluate(()=>tab('dashboard'));
    assert.deepEqual(await atlas.locator('svg[data-mode="atlas"] path.muscle-region').evaluateAll(nodes=>nodes.map(n=>[n.getAttribute('d'),n.getAttribute('transform'),n.getAttribute('data-muscle')])),beforeSvg);
    assert.equal(await atlas.locator('[data-ma-score]').textContent(),beforeScore);
    console.log('KB UI atlas/keyboard/detail/geometry/state PASS '+width);
    const all=await page.evaluate(()=>{
      const defs=[...seeds,...CALISTHENICS_LIBRARY,...MojaCardioCatalog.exercises];
      const deps={catalog:defs,canonicalExerciseId:MojaSilowniaModules.exerciseIdentity.canonicalExerciseId,measurementType:MojaTimedExercise.measurementType,isCardio:MojaCardioCatalog.isCardio};
      const root=document.createElement('div');let count=0;const failures=[];
      for(const ex of defs){root.replaceChildren();MojaExerciseKnowledgeUI.mount(root,ex,deps);const p=root.querySelector('.knowledge-body');if(!p||!p.querySelector('.knowledge-caveat')||p.textContent.includes('undefined')||p.textContent.includes('Standard variant as catalogued'))failures.push(ex.id);else count++;}
      root.replaceChildren();MojaExerciseKnowledgeUI.mount(root,{id:'custom-<img src=x onerror=alert(1)>',name:'<script>bad</script>'},deps);
      return {count,failures,unknown:root.textContent,xss:root.querySelectorAll('script,img').length};
    });
    assert.equal(all.count,173);assert.deepEqual(all.failures,[]);assert.match(all.unknown,/Brak profilu/);assert.equal(all.xss,0);
    for(const [id,re] of [['seed-12',/kąt kolana nieznany/],['seed-23',/Nieznany kąt ławki/],['seed-36',/Nieznany tor dźwigni/],['seed-100',/kąt kolana nieznany/],['cali-21',/jednostka powtórzeń/],['cali-59',/Cel rozciągania/],['cardio-rowing',/odrębne fazy/]]){
      await page.evaluate(id=>openTechnique(id),id);
      await detail.locator('summary').first().click();
      assert.match(await detail.innerText(),re);
      await page.evaluate(()=>closeTechnique());
    }
    await page.evaluate(async()=>{await navigator.serviceWorker.ready;localStorage.setItem(window.__kbOther,'kb-other-sentinel');});
    if(!await page.evaluate(()=>!!navigator.serviceWorker.controller))await page.reload({waitUntil:'load'});
    await page.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:60000});
    assert.ok(await page.evaluate(async cache=>(await caches.keys()).includes(cache),surface.cache));
    await context.setOffline(true);
    await page.reload({waitUntil:'load'});
    await page.waitForFunction(()=>window.MojaSilowniaModules&&window.MojaExerciseKnowledgeUI);
    await page.evaluate(()=>openTechnique('seed-0'));
    await detail.locator('summary').first().click();
    assert.match(await detail.innerText(),/Mięsień piersiowy większy/);
    assert.equal(await page.evaluate(()=>localStorage.getItem(window.__kbOther)),'kb-other-sentinel');
    assert.deepEqual(errors,[]);
    console.log('KB 173 Polish profiles, five generic cases, mobility/cardio, unknown/XSS, offline/isolation PASS '+width);
   }finally{await context.close();}
  }
  const context=await browser.newContext({serviceWorkers:'block'});
  try{
   const page=await context.newPage();
   await page.route('**/modules/exercise-knowledge-data.js*',r=>r.abort());
   await page.goto(url);
   await page.waitForFunction(()=>window.MojaExerciseKnowledgeUI&&window.MojaSilowniaModules);
   await page.evaluate(()=>openTechnique('seed-0'));
   await page.locator('.knowledge-detail summary').first().click();
   assert.match(await page.locator('.knowledge-detail').innerText(),/chwilowo niedostępna/);
   assert.ok(await page.locator('#techContent .tech-steps').count());
   await page.evaluate(()=>{closeTechnique();tab('workout');});
   assert.ok(await page.locator('#workout').isVisible());
   console.log('KB unavailable data fallback and workout navigation PASS');
  }finally{await context.close();}
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
