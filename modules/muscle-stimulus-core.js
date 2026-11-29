// Independent read-only IMS projection. No DOM, persistence, network or clock reads.
(function(root,factory){
 const groups=typeof module==='object'&&module.exports?require('./muscle-stimulus-groups.js'):root.MojaMuscleStimulusGroups;
 const analysisSessions=typeof module==='object'&&module.exports?require('./analysis-sessions.js'):root.MojaAnalysisSessions;
 const api=factory(groups,analysisSessions);
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.MojaMuscleStimulus=api;
})(globalThis,function(groups,analysisSessions){
 'use strict';
 const MODEL_VERSION=1, DAY=86400000;
 const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 const list=v=>Array.isArray(v)?v:[];
 const own=(o,k)=>Object.hasOwn(o,k);
 const safeId=id=>typeof id==='string'&&/^(?:seed-\d{1,3}|cali-\d{2}|cardio-[a-z-]{1,40})$/.test(id);
 const dateMs=value=>typeof value==='string'&&value.length<=64?Date.parse(value):NaN;
 const emptyEffort=()=>({near:0,far:0,missing:0,invalid:0});
 function effortBucket(observation,row){
  const r=observation.rir(row.rir);
  return r.status==='valid'?(r.value<=3?'near':'far'):r.status==='missing'?'missing':'invalid';
 }
 function counters(){
  return {direct:0,indirect:0,timedDirect:0,timedIndirect:0,directSeconds:0,indirectSeconds:0,
   recoveryDirect:0,recoveryIndirect:0,recoveryTimedDirect:0,recoveryTimedIndirect:0,
   recoveryDirectSeconds:0,recoveryIndirectSeconds:0,conditional:0,fallback:0,legacy:0,effort:emptyEffort()};
 }
 function groupState(){
  return {...counters(),sessions:new Set(),days:new Set(),dynamicSessions:new Set(),dynamicDays:new Set(),
   timedSessions:new Set(),timedDays:new Set(),exercises:new Map()};
 }
 function windowState(startMs,endMs,endInclusive){
  return {startMs,endMs,endInclusive,totalRows:0,dynamicRows:0,timedRows:0,conditionalRows:0,
   fallbackRows:0,legacyRows:0,recoveryRows:0,duplicateAmbiguities:0,cardioActivities:0,
   invalidSessions:0,reasonCounts:Object.create(null),quality:{unscoped:0,groups:Object.fromEntries(Object.keys(groups.GROUPS).map(id=>[id,0]))},effort:emptyEffort(),
   sessions:new Set(),days:new Set(),groups:new Map(Object.keys(groups.GROUPS).map(id=>[id,groupState()]))};
 }
 function countReason(w,reason){w.reasonCounts[reason]=(w.reasonCounts[reason]||0)+1;}
 function qualityIssue(w,policy,reason){
  // Scope only known anatomy-inference mappings. Withheld/conditional/unknown rows remain global.
  const scoped=['invalid_weight','invalid_repetitions','ambiguous_zero_load','measurement_mismatch','invalid_duration','unreliable','invalid_set_class'].includes(reason)&&policy?.reviewStatus==='anatomy_inference'&&['dynamic','timed'].includes(policy.lane);
  if(!scoped){w.quality.unscoped++;return;}
  const affected=new Set([...policy.direct,...policy.indirect,...policy.suppressed,...policy.qualitative.map(n=>groups.NODE_GROUPS[n]).filter(Boolean)]);
  if(!affected.size){w.quality.unscoped++;return;}
  for(const id of affected)w.quality.groups[id]++;
 }
 function resultStatus(w){
  if(!w.totalRows&&!w.cardioActivities&&!w.invalidSessions)return 'empty';
  if(!w.dynamicRows&&!w.timedRows)return 'no_mapped_data';
  return Object.keys(w.reasonCounts).some(key=>!['warmup','non_resistance'].includes(key))||
   w.effort.missing>0||w.effort.invalid>0||w.conditionalRows>0||w.fallbackRows>0||
   w.duplicateAmbiguities>0||w.invalidSessions>0?'partial':'available';
 }
 function add(c,role,policy,context){
  const direct=role==='direct';
  if(policy.lane==='dynamic'){
   c[role]++;
   c.effort[context.effort]++;
   if(context.recovery)c[direct?'recoveryDirect':'recoveryIndirect']++;
  }else{
   c[direct?'timedDirect':'timedIndirect']++;
   c[direct?'directSeconds':'indirectSeconds']+=context.seconds;
   if(context.recovery){
    c[direct?'recoveryTimedDirect':'recoveryTimedIndirect']++;
    c[direct?'recoveryDirectSeconds':'recoveryIndirectSeconds']+=context.seconds;
   }
  }
  if(context.conditional)c.conditional++;
  if(context.fallback)c.fallback++;
  if(context.legacy)c.legacy++;
 }
 function addGroup(w,group,role,policy,context){
  const g=w.groups.get(group);
  add(g,role,policy,context);
  g.sessions.add(context.sessionIndex);g.days.add(context.day);
  if(policy.lane==='dynamic'){g.dynamicSessions.add(context.sessionIndex);g.dynamicDays.add(context.day);}
  else{g.timedSessions.add(context.sessionIndex);g.timedDays.add(context.day);}
  let exercise=g.exercises.get(context.exerciseId);
  if(!exercise){
   exercise={exerciseId:context.exerciseId,canonicalId:policy.canonicalId,dates:new Map(),...counters()};
   g.exercises.set(context.exerciseId,exercise);
  }
  add(exercise,role,policy,context);
  // Aggregate detail by original ID and local day without duplicating raw records.
  let detail=exercise.dates.get(context.day);
  if(!detail){detail={day:context.day,...counters()};exercise.dates.set(context.day,detail);}
  add(detail,role,policy,context);
 }
 function dto(c){
  const {direct,indirect,timedDirect,timedIndirect,directSeconds,indirectSeconds,recoveryDirect,recoveryIndirect,
   recoveryTimedDirect,recoveryTimedIndirect,recoveryDirectSeconds,recoveryIndirectSeconds,conditional,fallback,legacy,effort}=c;
  return {direct,indirect,equivalents:(2*direct+indirect)/2,timedDirect,timedIndirect,directSeconds,indirectSeconds,
   recoveryDirect,recoveryIndirect,recoveryTimedDirect,recoveryTimedIndirect,recoveryDirectSeconds,recoveryIndirectSeconds,
   conditional,fallback,legacy,effort:{...effort},rirCoverage:{valid:effort.near+effort.far,total:direct+indirect}};
 }
 function freeze(value){
  if(value&&typeof value==='object'&&!Object.isFrozen(value)){for(const child of Object.values(value))freeze(child);Object.freeze(value);}
  return value;
 }
 function finishWindow(w,periodDays){
  const status=resultStatus(w);
  const rows=[...w.groups].map(([groupId,g])=>{
   const recorded=g.direct+g.indirect+g.timedDirect+g.timedIndirect>0;
   return {groupId,label:groups.GROUPS[groupId],status:recorded?'recorded':status==='empty'?'no_logged_data':
    status==='no_mapped_data'?'no_mapped_data':status==='partial'?'no_mapped_exposure':'no_logged_exposure',
    ...dto(g),weeklyAverage:periodDays===28?(2*g.direct+g.indirect)/8:null,
    sessionCount:g.sessions.size,dayCount:g.days.size,dynamicSessionCount:g.dynamicSessions.size,
    dynamicDayCount:g.dynamicDays.size,timedSessionCount:g.timedSessions.size,timedDayCount:g.timedDays.size,
    exercises:[...g.exercises.values()].sort((a,b)=>a.exerciseId.localeCompare(b.exerciseId)).map(e=>({
     exerciseId:e.exerciseId,canonicalId:e.canonicalId,...dto(e),
     dates:[...e.dates.values()].sort((a,b)=>a.day.localeCompare(b.day)).map(d=>({day:d.day,...dto(d)}))
    }))};
  });
  const {startMs,endMs,endInclusive,totalRows,dynamicRows,timedRows,conditionalRows,fallbackRows,legacyRows,
   recoveryRows,duplicateAmbiguities,cardioActivities,invalidSessions,reasonCounts,effort}=w;
  return {startMs,endMs,endInclusive,status,rows,totals:{totalRows,dynamicRows,timedRows,
   excludedRows:totalRows-dynamicRows-timedRows,conditionalRows,fallbackRows,legacyRows,recoveryRows,
   duplicateAmbiguities,cardioActivities,invalidSessions,sessionCount:w.sessions.size,dayCount:w.days.size,
   effort:{...effort},rirCoverage:{valid:effort.near+effort.far,total:dynamicRows}},reasonCounts:{...reasonCounts},quality:{unscoped:w.quality.unscoped,groups:{...w.quality.groups}}};
 }
 function classify(row,policy,observation,timed){
  if(!object(row))return 'invalid_row';
  const type=observation.setClass(row);
  if(type==='warmup')return 'warmup';
  if(type!=='working')return 'invalid_set_class';
  if(!observation.isReliable(row))return 'unreliable';
  if(!policy)return 'unknown_exercise';
  if(policy.reason)return policy.reason;
  // Unit mismatch takes precedence: a wrong unit must not be interpreted as load.
  if(policy.lane==='timed'){
   if(row.measurementType!=='duration')return 'measurement_mismatch';
  }else if(row.measurementType!=null&&row.measurementType!==''&&row.measurementType!=='reps')return 'measurement_mismatch';
  const kg=observation.number(row.weight);
  if(kg===null||kg<0)return 'invalid_weight';
  if(policy.resistanceKind==='external_load'&&kg===0)return 'ambiguous_zero_load';
  if(policy.lane==='timed'){
   if(!timed.isTimedSet(row)||typeof row.weight!=='number')return 'invalid_duration';
  }else if(!observation.validRepetitions(row))return 'invalid_repetitions';
  return null;
 }
 function signature(row){
  // Identical values do not prove duplicate identity; flag only, never discard.
  return JSON.stringify([row.exerciseId,row.measurementType??null,row.weight,row.reps??null,row.durationSeconds??null,
   row.rir??null,row.setType??null,row.type??null,row.at??null,row.planSlotIndex??null,row.planSetIndex??null,row.manualSetIndex??null]
   .map(v=>typeof v==='string'||typeof v==='number'||v===null?v:null));
 }
 function validDayKey(value){return typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value);}
 function createAnalyzer(options){
  const {catalog,taxonomy,resolver,observation,timed,dayKey}=object(options)?options:{};
  const policies=new Map();
  let ready=false;
  try{
   if(!groups?.validateTaxonomy(taxonomy)||!resolver?.ready||typeof resolver.resolveKnowledge!=='function'||
    !['setClass','isReliable','number','rir','validRepetitions'].every(k=>typeof observation?.[k]==='function')||
    typeof timed?.isTimedSet!=='function'||typeof dayKey!=='function'||!Array.isArray(catalog)||catalog.length!==173)throw Error('invalid_dependencies');
   const canonical=new Set();
   for(const exercise of catalog){
    if(!safeId(exercise?.id)||policies.has(exercise.id))throw Error('invalid_catalog');
    const data=resolver.resolveKnowledge(exercise),policy=groups.project(data);
    if(!policy||data.exerciseId!==exercise.id||!safeId(policy.canonicalId))throw Error('invalid_knowledge');
    policies.set(exercise.id,policy);canonical.add(policy.canonicalId);
   }
   if(canonical.size!==167||[...canonical].some(id=>!policies.has(id)))throw Error('invalid_identity');
   ready=true;
  }catch{policies.clear();}
  const unavailable=status=>freeze({modelVersion:MODEL_VERSION,knowledgeVersion:1,status,current:null,previous:null,comparison:null});
  function analyze(input){
   const {sessions:rawSessions,exercises,nowMs,periodDays=7}=object(input)?input:{};
   if(!ready)return unavailable('unavailable');
   if(!Array.isArray(rawSessions)||!Array.isArray(exercises)||![7,28].includes(periodDays)||
    typeof nowMs!=='number'||!Number.isFinite(nowMs)||Math.abs(nowMs)>8.64e15-56*DAY)return unavailable('invalid_input');
   const selection=analysisSessions?.select(rawSessions);if(!selection)return unavailable('unavailable');
   const sessions=selection.included;
   const start=nowMs-periodDays*DAY,previousStart=start-periodDays*DAY;
   const current=windowState(start,nowMs,true),previous=windowState(previousStart,start,false);
   const diagnostics={invalidDateSessions:0,futureSessions:0,outsideSessions:0};
   const catalogIds=new Set(exercises.filter(e=>object(e)&&safeId(e.id)).map(e=>e.id));
   for(let sessionIndex=0;sessionIndex<sessions.length;sessionIndex++){
    const session=sessions[sessionIndex],time=dateMs(session?.date);
    if(!Number.isFinite(time)){diagnostics.invalidDateSessions++;continue;}
    if(time>nowMs){diagnostics.futureSessions++;continue;}
    if(time<previousStart){diagnostics.outsideSessions++;continue;}
    const w=time>=start?current:previous;
    if(!object(session)||!Array.isArray(session.sets)){w.invalidSessions++;continue;}
    let day;
    try{day=dayKey(time);}catch{return unavailable('invalid_day_key');}
    if(!validDayKey(day))return unavailable('invalid_day_key');
    const recovery=session.sessionMode==='recovery';
    const modeValid=session.sessionMode==null||session.sessionMode==='standard'||recovery;
    const seen=new Set();
    w.cardioActivities+=list(session.cardio).length;
    for(const row of session.sets){
     w.totalRows++;
     const exerciseId=object(row)&&own(row,'exerciseId')&&safeId(row.exerciseId)?row.exerciseId:null;
     const policy=policies.get(exerciseId);
     const reason=modeValid?classify(row,policy,observation,timed):'invalid_session_mode';
     if(reason){countReason(w,reason);if(!['warmup','non_resistance'].includes(reason))qualityIssue(w,policy,reason);continue;}
     const sig=signature(row);
     if(seen.has(sig)){w.duplicateAmbiguities++;w.quality.unscoped++;}else seen.add(sig);
     const conditional=policy.reviewStatus==='conditional',fallback=!catalogIds.has(exerciseId);
     const legacy=(row.setType==null||row.setType==='')&&(row.type==null||row.type==='');
     const context={exerciseId,sessionIndex,day,recovery,conditional,fallback,legacy,
      effort:policy.lane==='dynamic'?effortBucket(observation,row):null,seconds:policy.lane==='timed'?row.durationSeconds:0};
     if(policy.lane==='dynamic'){w.dynamicRows++;w.effort[context.effort]++;}
     else w.timedRows++;
     if(conditional)w.conditionalRows++;
     if(fallback){w.fallbackRows++;w.quality.unscoped++;}
     if(legacy)w.legacyRows++;
     if(recovery)w.recoveryRows++;
     w.sessions.add(sessionIndex);w.days.add(day);
     for(const g of policy.direct)addGroup(w,g,'direct',policy,context);
     for(const g of policy.indirect)addGroup(w,g,'indirect',policy,context);
    }
   }
   const a=finishWindow(current,periodDays),b=finishWindow(previous,periodDays);
   const comparison=a.rows.map((r,i)=>{
    const prior=b.rows[i],comparable=a.totals.dynamicRows>0&&b.totals.dynamicRows>0;
    return {groupId:r.groupId,equivalentDelta:comparable?r.equivalents-prior.equivalents:null,
     equivalentPercent:comparable&&prior.equivalents>0?(r.equivalents-prior.equivalents)/prior.equivalents*100:null};
   });
   return freeze({modelVersion:MODEL_VERSION,knowledgeVersion:1,periodDays,status:a.status,current:a,previous:b,comparison,diagnostics,excludedTestSessions:selection.excluded.length});
  }
  return Object.freeze({ready,analyze,getPolicy:id=>policies.get(id)||null});
 }
 return Object.freeze({MODEL_VERSION,createAnalyzer});
});
