'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
 let file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
 if(file===root||file===path.join(root,'preview'))file=path.join(file,'index.html');
 if(!file.startsWith(root+path.sep)){res.writeHead(404).end();return;}
 const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json'};
 if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
 res.writeHead(200,{'content-type':mime[path.extname(file)]||'application/octet-stream'});
 fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try {
  browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const surface=process.env.MANUAL_PROGRESSION_SURFACE==='production'?'production':'preview';
  await page.goto('http://127.0.0.1:'+server.address().port+(surface==='production'?'/':'/preview/'));
  await page.waitForFunction(()=>!!window.MojaTrainerWorkoutUI&&!!window.MojaSilowniaModules);
  await page.evaluate(()=>{
   const id='manual-preacher-test',other='original-slot-test', goal={sets:2,reps:'8-12',rir:1};
   state.exercises.push({id,name:'Modlitewnik testowy',equipment:'Maszyna',group:'Biceps'},
    {id:other,name:'Inne ćwiczenie testowe',equipment:'Maszyna',group:'Biceps'});
   state.plans.push({id:'goal-test',name:'Test A',exerciseIds:[id],targets:[goal]},
    {id:'donor-test',name:'Test B',exerciseIds:[other],targets:[{sets:2,reps:'15-20',rir:3}]});
   const sample=(days,mode,weights)=>({id:'browser-'+days,date:new Date(Date.now()-days*86400000).toISOString(),sessionMode:mode,
    sets:weights.map((weight,i)=>({exerciseId:id,planId:'donor-test',planSlotIndex:0,planSetIndex:i,weight,reps:i?10:11,rir:4,setType:'W'}))});
   state.sessions.unshift(sample(1,'recovery',[15,15]),sample(2,'standard',[36,45]));
   state.trainerSettings={sets:true,weights:true,reps:true,explanation:true};
   state.activeSessionMode='standard';
   startManualWorkout();
   confirmWorkoutStart();
   document.getElementById('exercise').value=id;
   addManualExercise();
  });
  const card=page.locator('#manualToday [data-exercise-id="manual-preacher-test"]');
  await card.waitFor();
  assert.equal(await card.locator('.hevy-set').count(),2);
  const advice=await page.evaluate(()=>window.MojaTrainerDrafts.get(state,'manual-preacher-test',null)?.advice);
  assert.equal(advice?.historySource,'plan');
  assert.equal(advice?.ipeBlock,null);
  for(const [suffix,expected] of [['0_w','36'],['0_r','12'],['1_w','45'],['1_r','10']]){
   const field=card.locator('#m_manual-preacher-test_'+suffix);
   assert.equal(await field.inputValue(),expected,'Workout field '+suffix);
  }
  assert.equal(await page.evaluate(()=>state.sessions.length),2,'preparing a workout must not write history');
  console.log('PASS: standard free workout uses substituted same-exercise plan history; newer recovery ignored');
 }finally{
  await browser?.close();
  server.closeAllConnections();
  await new Promise(resolve=>server.close(resolve));
 }
})().catch(err=>{console.error(err);process.exitCode=1;});
