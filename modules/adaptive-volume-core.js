// Read-only volume advice. Reuse IMS and comparable performance evidence; never write a prescription.
(function(root,factory){
 const analysisSessions=typeof module==='object'&&module.exports?require('./analysis-sessions.js'):root.MojaAnalysisSessions;
 const api=factory(analysisSessions);
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.MojaAdaptiveVolume=api;
})(globalThis,function(analysisSessions){
 'use strict';
 const VERSION=1,DAY=86400000;
 const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 const finite=v=>typeof v==='number'&&Number.isFinite(v);
 const count=v=>Number.isSafeInteger(v)&&v>=0;
 const timestamp=s=>typeof s?.date==='string'&&s.date.length<=64?Date.parse(s.date):NaN;
 const list=v=>Array.isArray(v)?v:[];
 const idPattern=/^(?:seed-\d{1,3}|cali-\d{2})$/;
 const freeze=value=>{if(object(value)||Array.isArray(value)){for(const child of Object.values(value))freeze(child);Object.freeze(value);}return value;};
 const no=(reason,groupId=null)=>freeze({version:VERSION,action:'insufficient_data',reason,groupId,deltaSets:null,dose:null,signals:[]});
 const explicit=r=>r.setType==='W'||r.setType==='working'||r.type==='W'||r.type==='working';
 function createAdvisor({imsAnalyzer,evidence,trends,observation,groupIds,dayKey}={}){
  const ids=new Set(Array.isArray(groupIds)?groupIds:[]);
  const ready=ids.size===15&&ids.size===groupIds.length&&[...ids].every(id=>typeof id==='string'&&/^[a-z_]+$/.test(id))&&
   imsAnalyzer?.ready===true&&typeof imsAnalyzer.analyze==='function'&&typeof imsAnalyzer.getPolicy==='function'&&
   typeof evidence?.analyze==='function'&&typeof trends?.classify==='function'&&typeof dayKey==='function'&&
   ['setClass','isTrustedWorking','validRepetitions','number','rir','isAssistedLoad'].every(k=>typeof observation?.[k]==='function');
  function evaluate(input){
   const {sessions,exercises,nowMs,groupId,priority=false,readiness='unknown'}=object(input)?input:{};
   if(!ready)return no('unavailable');
   if(!ids.has(groupId)||!Array.isArray(sessions)||!Array.isArray(exercises)||!finite(nowMs)||
    Math.abs(nowMs)>8.64e15-56*DAY||typeof priority!=='boolean'||!['unknown','clear','fatigued','pain'].includes(readiness))return no('invalid_input');
   const result=(action,reason,deltaSets=null,dose=null,signals=[])=>freeze({version:VERSION,action,reason,groupId,deltaSets,dose,signals});
   if(readiness==='pain')return result('review','pain');
   try{
    const week=imsAnalyzer.analyze({sessions,exercises,nowMs,periodDays:7});
    const month=imsAnalyzer.analyze({sessions,exercises,nowMs,periodDays:28});
    if(week.modelVersion!==1||month.modelVersion!==1||!week.current||!week.previous||!month.current)return no('ims_unavailable',groupId);
    const select=w=>w.rows.find(r=>r.groupId===groupId);
    const a=select(week.current),b=select(week.previous),m=select(month.current);
    const validRow=r=>r&&['direct','indirect','dynamicDayCount','recoveryDirect','recoveryIndirect'].every(k=>count(r[k]))&&
     finite(r.equivalents)&&r.equivalents===r.direct+r.indirect/2&&count(r.rirCoverage?.valid)&&r.rirCoverage.total===r.direct+r.indirect&&r.rirCoverage.valid<=r.rirCoverage.total&&count(r.effort?.near)&&Array.isArray(r.exercises);
    if(![a,b,m].every(validRow)||m.equivalents<a.equivalents+b.equivalents)return no('invalid_ims',groupId);
    const baseline=(m.equivalents-a.equivalents)/3;
    const dose={current:a.equivalents,previous:b.equivalents,weeklyAverage:m.equivalents/4,baseline,direct:a.direct,indirect:a.indirect,days:a.dynamicDayCount};
    let scoped=false;
    const out=(action,reason,delta=null,signals=[])=>{const r=result(action,reason,delta,dose,signals);return scoped?freeze({...r,qualityScope:'known_disjoint_rows'}):r;};
    if(!a.equivalents||!a.direct)return out('insufficient_data','no_direct_exposure');
    if(readiness==='unknown')return out('review','readiness_unknown');
    const bad=w=>{
      if(w.totals.invalidSessions>0||w.totals.duplicateAmbiguities>0||w.totals.fallbackRows>0)return true;
      const global=Object.entries(w.reasonCounts).some(([k,v])=>v>0&&!['warmup','non_resistance'].includes(k));
      if(!global)return false;
      const q=w.quality;
      // Only a complete, validated scope can narrow a global diagnostic.
      return !q||!count(q.unscoped)||q.unscoped>0||!q.groups||Object.keys(q.groups).length!==ids.size||
       [...ids].some(id=>!Object.hasOwn(q.groups,id)||!count(q.groups[id]))||q.groups[groupId]>0;
    };
    if(bad(month.current)||bad(week.current)||bad(week.previous)||month.diagnostics.invalidDateSessions||month.diagnostics.futureSessions||sessions.some(s=>!Number.isFinite(timestamp(s))||timestamp(s)>nowMs))
     return out('review','data_quality');
    scoped=[month.current,week.current,week.previous].some(w=>Object.entries(w.reasonCounts).some(([k,v])=>v>0&&!['warmup','non_resistance'].includes(k)));
    const rawRecent=sessions.filter(s=>{const t=timestamp(s);return t>=nowMs-28*DAY&&t<=nowMs;});
    if(rawRecent.some(s=>!Array.isArray(s.sets)||(s.sessionMode!=null&&!['standard','recovery'].includes(s.sessionMode))))return out('review','data_quality');
    if(rawRecent.some(s=>object(s.exerciseNotes)&&Object.values(s.exerciseNotes).some(n=>['pain','equipment','technique'].includes(n?.flag))))
     return out('review','adverse_notes');
    if(m.recoveryDirect+m.recoveryIndirect>0||month.current.totals.recoveryRows>0||rawRecent.some(s=>s.sessionMode==='recovery'))return out('review','recovery_history');
    const selected=analysisSessions?.select(sessions);if(!selected)return out('review','data_quality');
    // Exclusion is explicit, but can never hide adverse notes, recovery, or malformed dates.
    const recent=selected.included.filter(s=>{const t=timestamp(s);return t>=nowMs-28*DAY&&t<=nowMs;});
    if(m.rirCoverage.valid!==m.rirCoverage.total||a.rirCoverage.valid!==a.rirCoverage.total)return out('review','rir_incomplete');
    if(a.effort.near*2<a.rirCoverage.total)return out('review','effort_context');
    const dates=m.exercises.flatMap(e=>list(e.dates).filter(d=>d.direct+d.indirect>0).map(d=>Date.parse(d.day))).filter(Number.isFinite);
    if(a.dynamicDayCount<2||b.dynamicDayCount<2||m.dynamicDayCount<6||!dates.length||Math.max(...dates)-Math.min(...dates)<21*DAY)
     return out('insufficient_data','history_coverage');
    if(Math.abs(a.equivalents-b.equivalents)>0.5||Math.abs(a.equivalents-baseline)>Math.max(0.5,baseline*0.1))
     return out('review','volume_changed');
    const dynamicMap=r=>new Map(r.exercises.filter(e=>e.direct+e.indirect>0).map(e=>[e.exerciseId,e.equivalents]));
    const am=dynamicMap(a),bm=dynamicMap(b);
    if(am.size!==bm.size||[...am].some(([id,value])=>!bm.has(id)||Math.abs(value-bm.get(id))>0.5))return out('review','composition_changed');
    const canonical=new Map();
    for(const e of m.exercises.filter(e=>e.direct+e.indirect>0)){
     if(canonical.has(e.canonicalId)&&canonical.get(e.canonicalId)!==e.exerciseId)return out('review','alias_context');
     canonical.set(e.canonicalId,e.exerciseId);
    }
    const anchors=m.exercises.filter(e=>e.direct>0&&idPattern.test(e.exerciseId)).filter(e=>{
     const p=imsAnalyzer.getPolicy(e.exerciseId);
     return p?.lane==='dynamic'&&p.resistanceKind==='external_load'&&p.reviewStatus==='anatomy_inference'&&p.direct.includes(groupId);
    });
    if(!anchors.length||anchors.length>6)return out('insufficient_data','no_comparable_anchor');
    const signals=[];
    for(const anchor of anchors){
     const id=anchor.exerciseId;
     const relevant=recent.filter(s=>list(s.sets).some(r=>r?.exerciseId===id)).sort((x,y)=>timestamp(y)-timestamp(x));
     const rows=s=>list(s.sets).filter(r=>r?.exerciseId===id&&observation.setClass(r)!=='warmup');
     if(relevant.some(s=>s.sessionMode!=null&&s.sessionMode!=='standard'||rows(s).some(r=>!explicit(r)||!observation.isTrustedWorking(r)||
       !observation.validRepetitions(r)||observation.number(r.weight)<=0||observation.rir(r.rir).status!=='valid'||
       observation.isAssistedLoad(r)||(r.measurementType!=null&&r.measurementType!==''&&r.measurementType!=='reps'))))
      return out('review','anchor_quality');
     const usable=relevant.filter(s=>rows(s).length);
     const context=s=>JSON.stringify(rows(s).map(r=>[r.planId??null,r.planSlotIndex??null]));
     if(!usable.length||usable.some(s=>context(s)!==context(usable[0])))return out('review','anchor_context');
     const observed=evidence.analyze(usable,id,{expectedWorkingSets:rows(usable[0]).length,now:nowMs});
     const samples=list(observed?.samples);
     const days=samples.map(s=>dayKey(timestamp(s)));
     const span=samples.length?timestamp(samples[0])-timestamp(samples[samples.length-1]):0;
     if(observed?.status!=='comparable'||samples.length<4||samples.length>6||days.some(d=>typeof d!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(d))||
        new Set(days).size!==days.length||span<14*DAY||nowMs-timestamp(samples[0])>7*DAY)
       return out('insufficient_data','anchor_history');
     const trend=trends.classify(samples);
     if(!['declining','improving','stagnation','stable','observe'].includes(trend?.status)||trend.confidence!=='high')return out('insufficient_data','anchor_history');
     const recentRows=samples.slice(0,2).flatMap(s=>s.rows);
     const recentZeroRir=recentRows.filter(r=>r.rir===0).length;
     signals.push({exerciseId:id,observations:samples.length,trend:trend.status,recentZeroRir,recentRows:recentRows.length});
    }
    const decline=signals.some(s=>s.trend==='declining'),unclear=signals.some(s=>s.trend==='observe');
    if(readiness==='fatigued'){
     if(decline&&a.direct>=3)return out('consider_reduce','fatigue_and_decline',-1,signals);
     return out('review','fatigue',null,signals);
    }
    if(decline||unclear)return out('review','performance_caution',null,signals);
    if(!signals.every(s=>s.trend==='stagnation'))return out('maintain','progress_or_stable',0,signals);
    if(!priority)return out('maintain','not_priority',0,signals);
    if(signals.some(s=>s.recentRows>0&&s.recentZeroRir*2>=s.recentRows))return out('review','frequent_zero_rir',null,signals);
    if(a.direct<2||a.equivalents<5||a.equivalents+1>18)return out('review','dose_guard',null,signals);
    return out('consider_increase','stable_plateau',1,signals);
   }catch{return no('calculation_unavailable',groupId);}
  }
  return Object.freeze({ready,evaluate});
 }
 return Object.freeze({VERSION,createAdvisor});
});
