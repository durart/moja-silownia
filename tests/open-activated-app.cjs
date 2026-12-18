'use strict';

const {setTimeout: delay}=require('node:timers/promises');

module.exports=async function openActivatedApp(page,url,versionTag,activeCache,prefix){
 const context=page.context();
 await page.close();
 const client=await context.newPage();
 // A navigation started during activation can still reach the outgoing worker.
 // Leave its scope between attempts so a temporary client cannot hold it open.
 const deadline=Date.now()+15000;
 let observed;
 do{
  await client.goto(url);
  observed=await client.evaluate(async ({versionTag,activeCache,prefix})=>{
   const cacheNames=await caches.keys();
   const controller=navigator.serviceWorker.controller?.state;
   return {
    title:document.title,
    controller,
    cacheNames,
    ready:document.title.includes(versionTag)&&controller==='activated'&&cacheNames.includes(activeCache)&&!cacheNames.some(name=>name.startsWith(prefix)&&name!==activeCache)
   };
  },{versionTag,activeCache,prefix});
  if(observed.ready)return client;
  await client.goto('about:blank');
  await delay(250);
 }while(Date.now()<deadline);
 throw new Error('Activated app did not match '+versionTag+': '+JSON.stringify(observed));
};
