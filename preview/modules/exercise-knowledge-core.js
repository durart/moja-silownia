// Read-only exercise knowledge. No DOM, storage, network or training algorithm dependencies.
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.MojaExerciseKnowledge=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const VERSION=1;
  const roles=['primaryMuscleIds','secondaryMuscleIds','stabilizerMuscleIds'];
  const enums={
    activityKind:['resistance','mobility','conditioning','breathing','balance_skill','cardio'],
    resistanceKind:['external_load','bodyweight','assisted_load','elastic_assistance','bodyweight_support_unknown','cardio'],
    jointClass:['single','multi','unknown','not_applicable'],
    contractionKind:['dynamic','isometric','mixed','unknown'],
    reviewStatus:['anatomy_inference','conditional','needs_review']
  };
  const patterns=new Set(('horizontal_push horizontal_adduction vertical_pull horizontal_pull shoulder_abduction elbow_flexion elbow_extension knee_hip_extension knee_extension knee_flexion plantarflexion anti_extension incline_push chest_press_angle_unknown dip shoulder_extension row_path_unknown hip_hinge vertical_push shoulder_flexion horizontal_abduction horizontal_pull_external_rotation_optional scapular_elevation elbow_flexion_neutral horizontal_push_close_grip unilateral_knee_hip_extension hip_adduction hip_abduction hip_extension plantarflexion_knee_flexed plantarflexion_knee_extended trunk_flexion hip_flexion_pelvic_control anti_extension_limb_motion trunk_rotation anti_lateral_flexion anti_rotation wrist_flexion wrist_extension loaded_carry grip_hold incline_pushup hip_flexion_hold inverted_support scapular_depression lateral_lunge knee_hip_hold trunk_hip_extension shoulder_circumduction_prone contralateral_extension trunk_and_hip_flexion alternating_hip_flexion gait step_abduction supported_alternating_hip_flexion hinge_walkout squat_step_to_plank spinal_flexion_extension_mobility jump_abduction jump_squat squat_plantarflexion hinge_walkout_pushup anti_lateral_flexion_hip_abduction anti_rotation_extension shoulder_circumduction scapular_mobility gentle_trunk_rotation pelvic_circumduction hip_swing hip_flexion_mobility hip_hinge_stretch quadriceps_stretch hip_external_rotator_stretch pectoral_stretch gentle_spinal_rotation breathing cycling step_ascent elliptical_gait rowing_ergometer').split(' '));
  const sourceHosts=new Set(['openstax.org','pubmed.ncbi.nlm.nih.gov','doi.org','www.concept2.co.uk']);
  const sourceIds=new Set(['U','L','A','F','B','C','W','R']);
  const profileKeys=['exerciseId',...Object.keys(enums),'movementPattern',...roles,'sourceRefs','limitations'];
  const own=(object,key)=>Object.hasOwn(object,key);
  const object=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
  const nonempty=value=>typeof value==='string'&&value.trim().length>0;
  const idValid=id=>typeof id==='string'&&/^(?:seed-\d+|cali-\d+|cardio-[a-z-]+)$/.test(id);
  const exactKeys=(value,keys)=>object(value)&&Object.keys(value).length===keys.length&&keys.every(key=>own(value,key));
  const arrayOf=(value,check)=>Array.isArray(value)&&value.every(check)&&new Set(value).size===value.length;
  function freeze(value){
    if(value&&typeof value==='object'&&!Object.isFrozen(value)){
      Object.values(value).forEach(freeze);Object.freeze(value);
    }
    return value;
  }
  function safeSource(source){
    if(!exactKeys(source,['id','label','url'])||!sourceIds.has(source.id)||!nonempty(source.label)||!nonempty(source.url))return false;
    try{const u=new URL(source.url);return u.protocol==='https:'&&sourceHosts.has(u.hostname)&&!u.username&&!u.password&&!u.port&&!u.search&&!u.hash;}catch{return false;}
  }
  function validateKnowledge(bundle,{catalog,canonicalExerciseId}={}){
    const errors=[];
    const fail=(code,id='')=>errors.push(id?code+':'+id:code);
    if(!exactKeys(bundle,['knowledgeVersion','sourceRevision','sourceCommit','profiles','taxonomy','sources'])||bundle.knowledgeVersion!==VERSION||bundle.sourceRevision!=='v0.2'||!/^([a-f0-9]{40})$/.test(bundle.sourceCommit||'')){
      fail('invalid_bundle');return freeze({ok:false,errors});
    }
    if(!Array.isArray(bundle.profiles)||!Array.isArray(bundle.taxonomy)||!Array.isArray(bundle.sources)){fail('invalid_arrays');return freeze({ok:false,errors});}
    const taxonomy=new Map(),sources=new Map(),profiles=new Map();
    for(const node of bundle.taxonomy){
      if(!exactKeys(node,['id','label','kind','overlaps'])||typeof node.id!=='string'||!/^[a-z][a-z_]*$/.test(node.id)||['constructor','prototype','__proto__'].includes(node.id)||!nonempty(node.label)||!['entity','region','aggregate'].includes(node.kind)||!arrayOf(node.overlaps,nonempty)){fail('invalid_taxonomy');continue;}
      if(taxonomy.has(node.id))fail('duplicate_taxonomy',node.id);taxonomy.set(node.id,node);
    }
    for(const node of taxonomy.values())for(const id of node.overlaps)if(id===node.id||!taxonomy.has(id))fail('invalid_overlap',node.id);
    for(const source of bundle.sources){
      if(!safeSource(source)){fail('invalid_source');continue;}
      if(sources.has(source.id))fail('duplicate_source',source.id);sources.set(source.id,source);
    }
    for(const profile of bundle.profiles){
      if(!exactKeys(profile,profileKeys)||!idValid(profile.exerciseId)){fail('invalid_profile');continue;}
      const id=profile.exerciseId;
      if(profiles.has(id))fail('duplicate_profile',id);profiles.set(id,profile);
      for(const [key,allowed] of Object.entries(enums))if(!allowed.includes(profile[key]))fail('invalid_'+key,id);
      if(!patterns.has(profile.movementPattern))fail('invalid_pattern',id);
      const used=new Set();
      for(const key of roles){
        if(!arrayOf(profile[key],value=>typeof value==='string'&&taxonomy.has(value))){fail('invalid_role',id);continue;}
        for(const muscle of profile[key]){if(used.has(muscle))fail('overlapping_role',id);used.add(muscle);}
      }
      if(!arrayOf(profile.sourceRefs,value=>typeof value==='string'&&sources.has(value))||!profile.sourceRefs.length)fail('invalid_source_refs',id);
      if(!arrayOf(profile.limitations,nonempty)||!profile.limitations.length)fail('missing_limitation',id);
      if(profile.activityKind==='mobility'&&used.size)fail('mobility_strength_role',id);
      if(profile.contractionKind==='isometric'&&profile.jointClass!=='not_applicable')fail('hold_joint_class',id);
    }
    if(taxonomy.size!==50||profiles.size!==167||sources.size!==8)fail('unexpected_bundle_count');
    if(!Array.isArray(catalog)||typeof canonicalExerciseId!=='function'){fail('missing_catalog_dependency');return freeze({ok:false,errors});}
    const ids=new Set(),canonicalIds=new Set();
    for(const exercise of catalog){
      const id=exercise?.id;
      if(!idValid(id)||ids.has(id)){fail('invalid_catalog_id');continue;}
      ids.add(id);
      try{
        const canonical=canonicalExerciseId(id);
        if(!idValid(canonical)||canonicalExerciseId(canonical)!==canonical||!profiles.has(canonical)){fail('invalid_canonical',id);continue;}
        canonicalIds.add(canonical);
      }catch{fail('invalid_canonical',id);}
    }
    if(ids.size!==173||canonicalIds.size!==167||[...canonicalIds].some(id=>!ids.has(id))||[...profiles.keys()].some(id=>!canonicalIds.has(id)))fail('catalog_coverage');
    return freeze({ok:errors.length===0,errors});
  }
  function unavailable(id,status){return freeze({exerciseId:typeof id==='string'?id:null,canonicalId:null,knowledgeVersion:VERSION,reviewStatus:status,profile:null,measurement:null,sourceRefs:[]});}
  // Catalog must contain the immutable built-in definitions, not the mutable user catalog.
  function createResolver({bundle,catalog,canonicalExerciseId,measurementType,isCardio}={}){
    let validation;
    try{validation=validateKnowledge(bundle,{catalog,canonicalExerciseId});}catch{validation={ok:false};}
    const ready=validation.ok&&typeof measurementType==='function'&&typeof isCardio==='function';
    const profiles=ready?new Map(bundle.profiles.map(p=>[p.exerciseId,freeze(JSON.parse(JSON.stringify(p)))])):new Map();
    const known=ready?new Set(catalog.map(e=>e.id)):new Set();
    function resolveKnowledge(exercise){
      const id=exercise?.id;
      if(!ready)return unavailable(id,'unavailable');
      if(!idValid(id)||!known.has(id))return unavailable(id,'unknown_custom');
      try{
        const canonicalId=canonicalExerciseId(id);
        const profile=profiles.get(canonicalId);
        if(!profile)return unavailable(id,'unavailable');
        const type=isCardio(exercise)?'cardio':measurementType(exercise);
        if(!['reps','duration','cardio'].includes(type))return unavailable(id,'unavailable');
        const candidate=type==='duration'?exercise.durationMode:type==='reps'?exercise.repetitionUnit:null;
        const allowed=type==='duration'?['perSide','switchHalfway']:type==='reps'?['reps','perSide','cycle','breaths']:[];
        const mode=allowed.includes(candidate)?candidate:null;
        return freeze({exerciseId:id,canonicalId,knowledgeVersion:VERSION,reviewStatus:profile.reviewStatus,profile,measurement:{type,mode},sourceRefs:[...profile.sourceRefs]});
      }catch{return unavailable(id,'unavailable');}
    }
    return Object.freeze({ready,resolveKnowledge});
  }
  function buildKnowledgeView(dto,bundle){
    if(!dto?.profile||!bundle||!Array.isArray(bundle.taxonomy)||!Array.isArray(bundle.sources))return freeze({reviewStatus:dto?.reviewStatus||'unavailable',roles:[],functionalNotes:[],sources:[],limitations:[]});
    const nodes=new Map(bundle.taxonomy.map(node=>[node.id,node]));
    const all=new Set(roles.flatMap(key=>dto.profile[key]));
    const functionalNotes=[],displayRoles=[];
    for(const role of roles)for(const id of dto.profile[role]){
      const node=nodes.get(id);if(!node)continue;
      const item={id,label:node.label,kind:node.kind,role};
      // A broad region/function and its named constituent are not separate contributions.
      if(node.overlaps.some(member=>all.has(member)))functionalNotes.push(item);
      else displayRoles.push(item);
    }
    return freeze({reviewStatus:dto.reviewStatus,roles:displayRoles,functionalNotes,sources:bundle.sources.filter(source=>dto.sourceRefs.includes(source.id)&&safeSource(source)).map(source=>({...source})),limitations:[...dto.profile.limitations]});
  }
  return Object.freeze({VERSION,validateKnowledge,createResolver,buildKnowledgeView});
});
