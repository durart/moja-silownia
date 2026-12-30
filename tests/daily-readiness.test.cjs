'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const core=require('../preview/modules/daily-readiness-core.js');
const now=Date.parse('2026-12-30T08:45:00Z'),H=3600000;
const groups=['Klatka piersiowa','Plecy','Barki','Biceps','Triceps','Nogi'];
const exercises=groups.map((group,i)=>({id:'fixture-'+i,name:'Fixture '+i,group,equipment:'Maszyna'}));
const row=(group,rir=2,extra={})=>({exerciseId:'fixture-'+group,weight:40,reps:12,rir,setType:'W',...extra});
const rows=(counts,hard)=>counts.flatMap((count,i)=>Array.from({length:count},()=>row(i,hard-->0?1:3)));
const session=(hours,sets,extra={})=>({id:'s-'+hours,date:new Date(now-hours*H).toISOString(),sessionMode:'standard',sets,...extra});
const twoDays=[session(22,rows([8,3,3,2,2,2],11)),session(48,rows([3,6,2,2,2,0],6))];
const evaluate=(sessions=twoDays,feeling='unknown',at=now)=>core.evaluate({sessions,exercises,now:at,feeling});
test('two upper-focused sessions: 35 working sets, 17 hard, overlapping groups advise rest even with good feeling',()=>{
 const before=structuredClone(twoDays);
 for(const feeling of ['unknown','good']){
  const r=evaluate(twoDays,feeling);
  assert.equal(r.status,'rest');assert.equal(r.reason,'repeated_hard');
  assert.equal(r.workingSets,35);assert.equal(r.hardSets,17);assert.equal(r.recentSessions,2);
  assert.deepEqual(new Set(r.overlap),new Set(groups.slice(0,5)));
 }
 assert.deepEqual(twoDays,before);
});
test('rest is not simply two days: complementary groups do not trigger repeated-hard rule',()=>{
 const r=evaluate([session(22,rows([0,0,0,0,0,14],8)),session(46,rows([4,5,3,2,0,0],8))]);
 assert.notEqual(r.status,'rest');assert.equal(r.overlap.length,0);
});
test('after adequate elapsed time recommendation can ease; recent heavy work alone yields light',()=>{
 assert.equal(evaluate(twoDays,'unknown',now+12*H).status,'light');
 assert.equal(evaluate(twoDays,'unknown',now+7*24*H).status,'train');
 assert.equal(evaluate([session(5,rows([3,3,3,2,2,0],8))]).status,'light');
});
test('warmup, excluded test, unreliable, future, malformed and duplicate sessions do not fabricate training',()=>{
 const invalid=[session(2,[row(1,0,{setType:'R'}),row(1,0,{reliable:false}),row(1,0,{weight:null})]),
  session(3,rows([12,12,12,0,0,0],30),{analysisExcluded:true}),session(-1,rows([12,12,12,0,0,0],30)),
  session(4,[row(1)],{date:'bad'}),session(6,[row(1)]),session(6,[row(1)])];
 const r=evaluate(invalid);
 assert.equal(r.status,'unknown');assert.equal(r.workingSets,0);assert.equal(r.hardSets,0);
});
test('recovery session contributes to load but cannot count as a second standard day',()=>{
 const r=evaluate([twoDays[0],{...twoDays[1],sessionMode:'recovery'}]);
 assert.notEqual(r.status,'rest');assert.equal(r.workingSets,35);assert.equal(r.overlap.length,0);
});
test('incomplete RIR is not substituted with failure or used for repeated-hard decision',()=>{
 const history=twoDays.map(s=>({...s,sets:s.sets.map(r=>({...r,rir:null}))}));
 const r=evaluate(history);
 assert.equal(r.hardSets,0);assert.equal(r.rirKnown,0);assert.notEqual(r.reason,'repeated_hard');
});
test('no history is unknown, pain rests, fatigue never gives green',()=>{
 assert.equal(evaluate([]).status,'unknown');
 assert.equal(evaluate([],'tired').status,'light');assert.equal(evaluate([],'pain').status,'rest');
 assert.equal(evaluate(twoDays,'pain').reason,'pain');
});
test('new assets are pinned and cached only on the enabled surface',()=>{
 const config=require('./release-expectations.json');
 for(const [surface,prefix] of [['preview','preview/'],['production','']]){
  const enabled=!!config.assetVersions[surface]['modules/daily-readiness-core.js'];
  const html=fs.readFileSync(prefix+'index.html','utf8'),sw=fs.readFileSync(prefix+'sw.js','utf8');
  assert.equal(html.includes('id="dailyReadiness"'),enabled);
  for(const asset of ['modules/daily-readiness-core.js','modules/daily-readiness-ui.js','styles/daily-readiness.css']){
   assert.equal(html.includes(asset+'?v=1'),enabled);
   assert.equal(sw.includes(asset+'?v=1'),enabled);
  }
 }
});
