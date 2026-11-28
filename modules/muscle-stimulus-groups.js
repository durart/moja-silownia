// IMS v1 reporting policy, separate from anatomical knowledge and fatigue.
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.MojaMuscleStimulusGroups=api;
})(globalThis,function(){
 'use strict';
 const VERSION=1;
 const GROUPS=Object.freeze({
  chest:'Klatka piersiowa',back:'Plecy (w tym prostowniki grzbietu)',
  deltoid_anterior:'Barki przednie',deltoid_lateral:'Barki boczne',deltoid_posterior:'Barki tylne',
  elbow_flexors:'Zginacze łokcia (w tym biceps)',triceps:'Triceps / prostowniki łokcia',
  forearms:'Przedramiona / chwyt',core:'Brzuch i boczna stabilizacja tułowia',
  quadriceps:'Czworogłowe uda',hamstrings:'Kulszowo-goleniowe',glutes:'Pośladki',
  calves:'Łydki',hip_adductors:'Przywodziciele biodra',hip_flexors:'Zginacze biodra'
 });
 const buckets={
  chest:'pec_major pec_clavicular',
  back:'latissimus teres_major scapular_retractors trapezius trapezius_lower trapezius_upper levator_scapulae erector_spinae',
  deltoid_anterior:'deltoid_anterior',deltoid_lateral:'deltoid_lateral',deltoid_posterior:'deltoid_posterior',
  elbow_flexors:'biceps_brachii brachialis brachioradialis elbow_flexors',
  triceps:'triceps anconeus',forearms:'finger_flexors grip wrist_flexors wrist_extensors',
  core:'rectus_abdominis obliques transversus_abdominis quadratus_lumborum',
  quadriceps:'quadriceps',hamstrings:'hamstrings',glutes:'gluteus_maximus gluteus_medius gluteus_minimus',
  calves:'gastrocnemius soleus',hip_adductors:'adductors adductor_magnus',hip_flexors:'hip_flexors'
 };
 const qualitative='ankle_stabilizers core diaphragm hip_abductors infraspinatus rotator_cuff scapular_stabilizers serratus_anterior shoulder_stabilizers supraspinatus tensor_fasciae_latae teres_minor wrist_stabilizers'.split(' ');
 const entries=Object.entries(buckets).flatMap(([group,nodes])=>nodes.split(' ').map(node=>[node,group]));
 entries.push(...qualitative.map(node=>[node,null]));
 const nodeGroups=new Map(entries);
 const NODE_GROUPS=Object.freeze(Object.fromEntries(entries));
 const withheld=new Set(['seed-38','seed-91','seed-94','seed-98','cali-44']);
 const suppressBack=new Set(['seed-5','seed-40','seed-41','seed-42','seed-43','seed-44','cali-04','cali-47']);
 const roles=['primaryMuscleIds','secondaryMuscleIds','stabilizerMuscleIds'];
 const reviews=new Set(['anatomy_inference','conditional','needs_review']);
 const activities=new Set(['resistance','mobility','conditioning','breathing','balance_skill','cardio']);
 const resistance=new Set(['external_load','bodyweight','assisted_load','elastic_assistance','bodyweight_support_unknown','cardio']);
 const contractions=new Set(['dynamic','mixed','isometric','unknown']);
 function validateTaxonomy(taxonomy){
  if(!Array.isArray(taxonomy)||taxonomy.length!==50||nodeGroups.size!==50||entries.length!==50)return false;
  const ids=new Set(taxonomy.map(node=>node?.id));
  return ids.size===50&&[...ids].every(id=>nodeGroups.has(id));
 }
 function project(dto){
  const p=dto?.profile, id=dto?.canonicalId, unit=dto?.measurement?.type;
  if(!p||typeof id!=='string'||p.exerciseId!==id||dto.knowledgeVersion!==1||
   !reviews.has(p.reviewStatus)||!activities.has(p.activityKind)||!resistance.has(p.resistanceKind)||
   !contractions.has(p.contractionKind)||!['reps','duration','cardio'].includes(unit)||
   !roles.every(role=>Array.isArray(p[role])&&p[role].every(n=>nodeGroups.has(n))))return null;
  const assigned=new Map(),notes=new Set();
  for(let i=0;i<roles.length;i++)for(const node of p[roles[i]]){
   const group=nodeGroups.get(node);
   if(!group||i===2){notes.add(node);continue;}
   if(!assigned.has(group))assigned.set(group,i===0?'direct':'indirect');
  }
  const suppressed=[];
  if(suppressBack.has(id)&&assigned.get('back')==='indirect'){assigned.delete('back');suppressed.push('back');}
  if(id==='seed-37'&&assigned.get('chest')==='indirect'){assigned.delete('chest');suppressed.push('chest');}
  let lane='dynamic',reason=null;
  if(p.activityKind!=='resistance'){lane='excluded';reason='non_resistance';}
  else if(p.reviewStatus==='needs_review'){lane='withheld';reason='needs_review';}
  else if(withheld.has(id)){lane='withheld';reason='ambiguous_movement';}
  else if(unit==='duration'){lane='timed';}
  else if(unit!=='reps'||p.contractionKind==='isometric'||p.contractionKind==='unknown'){lane='withheld';reason='ambiguous_measurement';}
  const eligible=lane==='dynamic'||lane==='timed';
  const direct=eligible?[...assigned].filter(([,r])=>r==='direct').map(([g])=>g).sort():[];
  const indirect=eligible?[...assigned].filter(([,r])=>r==='indirect').map(([g])=>g).sort():[];
  if(eligible&&!direct.length)return null;
  return Object.freeze({canonicalId:id,unit,lane,reason,reviewStatus:p.reviewStatus,resistanceKind:p.resistanceKind,
   direct:Object.freeze(direct),indirect:Object.freeze(indirect),qualitative:Object.freeze([...notes].sort()),suppressed:Object.freeze(suppressed)});
 }
 return Object.freeze({VERSION,GROUPS,NODE_GROUPS,validateTaxonomy,project});
});
