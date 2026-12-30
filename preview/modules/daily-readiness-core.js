/* Read-only estimate for today's resistance training; not a physiological measurement. */
(function(root,factory){
 const common=typeof module==='object'&&module.exports;
 const api=factory(common?require('./set-observation.js'):root.MojaSetObservation,
  common?require('./analysis-sessions.js'):root.MojaAnalysisSessions,
  common?require('../muscle-fatigue-core.js'):root.MuscleFatigueCore);
 if(common)module.exports=api;else root.MojaDailyReadiness=api;
})(globalThis,function(observation,analysis,fatigue){
 'use strict';
 const HOUR=3600000,WINDOW=72*HOUR;
 const list=x=>Array.isArray(x)?x:[];
 const localDay=t=>{const d=new Date(t);return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');};
 const validRow=r=>observation.isTrustedWorking(r)&&(observation.validRepetitions(r)||
  r?.measurementType==='duration'&&Number.isSafeInteger(r.durationSeconds)&&r.durationSeconds>0&&r.durationSeconds<=86400);
 const directGroups=ex=>fatigue.profile(ex).filter(([g,w])=>g!=='Inne'&&w>=.65).map(([g])=>g);
 const settings=Object.freeze({recentHours:72,lastHardHours:30,highLoad:65,substantialSets:24,hardSets:8,overlappingGroups:2});
 function evaluate({sessions=[],exercises=[],now=Date.now(),feeling='unknown'}={}){
  if(!Number.isFinite(now))return {status:'unknown',reason:'invalid_date',recentSessions:0,workingSets:0,hardSets:0,rirKnown:0,overlap:[],highGroups:[],lastHours:null};
  const known=new Map(list(exercises).filter(e=>e&&e.id!=null).map(e=>[String(e.id),e]));
  const source=analysis.select(list(sessions)).included;
  const keys=new Map();
  for(const s of source){
   const key=s?.id!=null&&typeof s.date==='string'?JSON.stringify([s.id,s.date]):null;
   if(key)keys.set(key,(keys.get(key)||0)+1);
  }
  const eligible=source.flatMap(s=>{
   const at=Date.parse(s?.date??'');
   const key=s?.id!=null&&typeof s.date==='string'?JSON.stringify([s.id,s.date]):null;
   if(!Number.isFinite(at)||at>now||(key&&keys.get(key)!==1))return [];
   const sets=list(s.sets).filter(r=>{
    const ex=known.get(String(r?.exerciseId));
    return ex&&ex.group!=='Kardio'&&ex.measurementType!=='cardio'&&validRow(r);
   });
   return sets.length?[{at,sets,standard:s.sessionMode!=='recovery'}]:[];
  }).sort((a,b)=>b.at-a.at);
  const recent=eligible.filter(s=>now-s.at<=WINDOW);
  const rows=recent.flatMap(s=>s.sets);
  const hardSets=rows.filter(r=>{const rir=observation.rir(r.rir);return rir.status==='valid'&&rir.value<=2;}).length;
  const rirKnown=rows.filter(r=>observation.rir(r.rir).status==='valid').length;
  const standard=recent.filter(s=>s.standard),standardRows=standard.flatMap(s=>s.sets);
  const standardHard=standardRows.filter(r=>{const rir=observation.rir(r.rir);return rir.status==='valid'&&rir.value<=2;}).length;
  const days=new Map();
  for(const s of standard){
   const key=localDay(s.at),counts=days.get(key)||new Map();
   for(const r of s.sets)for(const group of directGroups(known.get(String(r.exerciseId))))counts.set(group,(counts.get(group)||0)+1);
   days.set(key,counts);
  }
  const occurrences=new Map();
  for(const counts of days.values())for(const [group,count] of counts)if(count>=2)occurrences.set(group,(occurrences.get(group)||0)+1);
  const overlap=[...occurrences].filter(([,n])=>n>=2).map(([g])=>g);
  // Reuse the same fatigue engine as the dashboard, but use only reliable working
  // sets from completed, non-test sessions (no warm-ups or inferred legacy impulse).
  const load=fatigue.fatigue(eligible.filter(s=>now-s.at<=14*24*HOUR).map(s=>({date:new Date(s.at).toISOString(),sets:s.sets})),exercises,now);
  const highGroups=Object.entries(load).filter(([g,v])=>g!=='Inne'&&v>=settings.highLoad)
   .sort((a,b)=>b[1]-a[1]).map(([group,value])=>({group,value}));
  const lastHours=eligible.length?(now-eligible[0].at)/HOUR:null;
  const repeatedHard=days.size>=2&&lastHours<=settings.lastHardHours&&standardRows.length>=settings.substantialSets&&
   standardHard>=settings.hardSets&&overlap.length>=settings.overlappingGroups;
  let status='train',reason='rested_history';
  if(feeling==='pain'){status='rest';reason='pain';}
  else if(repeatedHard){status='rest';reason='repeated_hard';}
  else if(feeling==='tired'&&highGroups.length){status='rest';reason='fatigue_and_load';}
  else if(feeling==='tired'){status='light';reason='self_report';}
  else if(!eligible.length){status='unknown';reason='no_history';}
  else if(highGroups.length||lastHours<24&&recent[0]?.sets.length>=12||overlap.length>=1&&lastHours<=settings.lastHardHours){
   status='light';reason=highGroups.length?'high_load':'recent_work';
  }
  return {status,reason,recentSessions:recent.length,workingSets:rows.length,hardSets,rirKnown,overlap,highGroups,lastHours};
 }
 return Object.freeze({evaluate,settings});
});
