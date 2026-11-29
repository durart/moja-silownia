/* Read-only contextual review. Acknowledgement never overrides IPE/ATV or current safety. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MojaCoachContextSafety=api;})(globalThis,function(){
 'use strict';
 const DAY=86400000,FLAGS=new Set(['pain','equipment','technique']);
 const validId=v=>(typeof v==='string'&&v.length>0&&v.length<=200)||(typeof v==='number'&&Number.isSafeInteger(v));
 const record=v=>v&&typeof v==='object'&&!Array.isArray(v);
 function identityPolicy(policy){return policy&&validId(policy.canonicalId)&&['dynamic','timed'].includes(policy.lane)&&['anatomy_inference','conditional'].includes(policy.reviewStatus)?policy:null;}
 function scope(policy){return policy&&policy.lane==='dynamic'&&policy.reviewStatus==='anatomy_inference'&&validId(policy.canonicalId)&&Array.isArray(policy.direct)&&policy.direct.length>0&&Array.isArray(policy.indirect)&&Array.isArray(policy.suppressed)&&Array.isArray(policy.qualitative)?policy:null;}
 function collect(sessions,now,policyFor,acknowledged=[]){
  const notes=[],seen=new Map(),sessionCounts=new Map(),approved=new Set(Array.isArray(acknowledged)?acknowledged.filter(k=>typeof k==='string'&&k.length<=1000).slice(0,200):[]);
  let ambiguous=false;
  const sessionKey=s=>validId(s?.id)&&typeof s?.date==='string'?JSON.stringify([s.id,s.date]):null;
  for(const s of sessions){const k=sessionKey(s);if(k!==null)sessionCounts.set(k,(sessionCounts.get(k)||0)+1);}
  for(const s of sessions){
   const t=Date.parse(s?.date);
   if(Number.isFinite(t)&&t<now-28*DAY)continue;
   if(s?.exerciseNotes!=null&&!record(s.exerciseNotes)){ambiguous=true;continue;}
   for(const [id,n] of Object.entries(s?.exerciseNotes||{})){
    if(!FLAGS.has(n?.flag))continue;
    if(notes.length>=200){ambiguous=true;continue;}
    const valid=validId(s.id)&&validId(id)&&typeof s.date==='string'&&s.date.length<=64&&Number.isFinite(t)&&t<=now;
    const key=valid?JSON.stringify([s.id,s.date,id,n.flag]):null;
    const identity=identityPolicy(policyFor(id)),p=n.flag==='pain'?scope(identity):identity;
    if(!valid||!p||sessionCounts.get(sessionKey(s))!==1)ambiguous=true;
    if(key)seen.set(key,(seen.get(key)||0)+1);
    notes.push({key,exerciseId:id,date:Number.isFinite(t)&&t<=now?new Date(t).toISOString():null,flag:n.flag,policy:p,identityKnown:!!identity&&sessionCounts.get(sessionKey(s))===1,acknowledged:false,canAcknowledge:false});
   }
  }
  for(const n of notes){n.canAcknowledge=!!(n.key&&seen.get(n.key)===1&&n.identityKnown);if(!n.canAcknowledge)ambiguous=true;n.acknowledged=n.canAcknowledge&&approved.has(n.key);}
  notes.sort((a,b)=>(b.date||'').localeCompare(a.date||''));
  return {notes,ambiguous};
 }
 function related(note,exerciseId,policy){
  const p=note.flag==='pain'?scope(policy):identityPolicy(policy);
  if(!note.policy||!p)return true;
  if(String(note.exerciseId)===String(exerciseId)||note.policy.canonicalId===p.canonicalId)return true;
  if(note.flag!=='pain')return false;
  // Pain is not a diagnosis. Overlapping mapped groups or qualitative roles remain uncertain.
  if(note.policy.qualitative.length||p.qualitative.length)return true;
  const affected=new Set([...note.policy.direct,...note.policy.indirect,...note.policy.suppressed]);
  return [...p.direct,...p.indirect,...p.suppressed].some(g=>affected.has(g));
 }
 function classify(context,id,policy){
  if(context.ambiguous)return 'uncertain';
  const matches=context.notes.filter(n=>related(n,id,policy));
  if(!matches.length)return 'unrelated';
  return matches.every(n=>n.acknowledged)?'acknowledged':'historical';
 }
 return Object.freeze({collect,classify});
});
