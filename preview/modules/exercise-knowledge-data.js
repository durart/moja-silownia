// Generated from accepted catalog-audit.md v0.2; qualitative knowledge only.
(function(root,factory){
  const data=factory();
  if(typeof module==='object'&&module.exports)module.exports=data;
  else root.MojaExerciseKnowledgeData=data;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  function freeze(value){
    if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value);}
    return value;
  }
  return freeze({
  "knowledgeVersion": 1,
  "sourceRevision": "v0.2",
  "sourceCommit": "b396360b19659bfac86fc9f1319628022459ee35",
  "profiles": [
    {
      "exerciseId": "seed-0",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "horizontal_push",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "pec_major"
      ],
      "secondaryMuscleIds": [
        "triceps",
        "deltoid_anterior"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Flat barbell; preserve old fatigue 1/.6/.5."
      ]
    },
    {
      "exerciseId": "seed-1",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "horizontal_adduction",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "pec_major"
      ],
      "secondaryMuscleIds": [
        "deltoid_anterior"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Machine trajectory and elbow support vary; no dynamic triceps role."
      ]
    },
    {
      "exerciseId": "seed-2",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "horizontal_push",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "pec_major"
      ],
      "secondaryMuscleIds": [
        "triceps",
        "deltoid_anterior"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Machine path/handle conditional."
      ]
    },
    {
      "exerciseId": "seed-3",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "vertical_pull",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "latissimus",
        "teres_major"
      ],
      "secondaryMuscleIds": [
        "elbow_flexors",
        "scapular_retractors"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff",
        "grip"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "seed-4",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "horizontal_pull",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "latissimus",
        "scapular_retractors"
      ],
      "secondaryMuscleIds": [
        "elbow_flexors",
        "deltoid_posterior"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff",
        "grip"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "seed-5",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "shoulder_abduction",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "deltoid_lateral"
      ],
      "secondaryMuscleIds": [
        "supraspinatus",
        "trapezius",
        "serratus_anterior"
      ],
      "stabilizerMuscleIds": [
        "shoulder_stabilizers"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Supraspinatus assists shoulder abduction; scapular upward rotation depends on range; no duplicate named muscle and cuff aggregate."
      ]
    },
    {
      "exerciseId": "seed-6",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "elbow_flexion",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "biceps_brachii",
        "brachialis"
      ],
      "secondaryMuscleIds": [
        "brachioradialis"
      ],
      "stabilizerMuscleIds": [
        "wrist_stabilizers"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "seed-7",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "elbow_flexion",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "biceps_brachii",
        "brachialis"
      ],
      "secondaryMuscleIds": [
        "brachioradialis"
      ],
      "stabilizerMuscleIds": [
        "wrist_stabilizers"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "seed-8",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "elbow_extension",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "triceps"
      ],
      "secondaryMuscleIds": [
        "anconeus"
      ],
      "stabilizerMuscleIds": [
        "shoulder_stabilizers"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "seed-9",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "knee_hip_extension",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "quadriceps",
        "gluteus_maximus"
      ],
      "secondaryMuscleIds": [
        "adductors"
      ],
      "stabilizerMuscleIds": [
        "core"
      ],
      "sourceRefs": [
        "L",
        "A"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "seed-10",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "knee_extension",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "quadriceps"
      ],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [],
      "sourceRefs": [
        "L"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "seed-11",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "knee_flexion",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "hamstrings"
      ],
      "secondaryMuscleIds": [
        "gastrocnemius"
      ],
      "stabilizerMuscleIds": [],
      "sourceRefs": [
        "L"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "seed-12",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "plantarflexion",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "gastrocnemius",
        "soleus"
      ],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [
        "ankle_stabilizers"
      ],
      "sourceRefs": [
        "L",
        "C"
      ],
      "reviewStatus": "needs_review",
      "limitations": [
        "Technique confirms heel raising with forefoot support; knee angle unspecified; both calf muscles, no seated/standing subtype."
      ]
    },
    {
      "exerciseId": "seed-13",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "horizontal_push",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "pec_major",
        "triceps"
      ],
      "secondaryMuscleIds": [
        "deltoid_anterior",
        "serratus_anterior"
      ],
      "stabilizerMuscleIds": [
        "core",
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U",
        "A"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Closed chain, serratus and trunk control; alias cali-02."
      ]
    },
    {
      "exerciseId": "seed-14",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "anti_extension",
      "jointClass": "not_applicable",
      "contractionKind": "isometric",
      "primaryMuscleIds": [
        "rectus_abdominis",
        "obliques",
        "transversus_abdominis"
      ],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [
        "gluteus_maximus",
        "shoulder_stabilizers"
      ],
      "sourceRefs": [
        "A",
        "L",
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "seed-15",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "horizontal_push",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "pec_major"
      ],
      "secondaryMuscleIds": [
        "triceps",
        "deltoid_anterior"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Independent implements; weight convention must not be inferred."
      ]
    },
    {
      "exerciseId": "seed-16",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "incline_push",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "pec_major"
      ],
      "secondaryMuscleIds": [
        "triceps",
        "deltoid_anterior"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U",
        "B"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Incline angle unknown; no numeric regional dominance."
      ]
    },
    {
      "exerciseId": "seed-17",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "incline_push",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "pec_major"
      ],
      "secondaryMuscleIds": [
        "triceps",
        "deltoid_anterior"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U",
        "B"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Incline angle and weight convention unknown."
      ]
    },
    {
      "exerciseId": "seed-18",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "incline_push",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "pec_major"
      ],
      "secondaryMuscleIds": [
        "triceps",
        "deltoid_anterior"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U",
        "B"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Machine incline/trajectory unknown."
      ]
    },
    {
      "exerciseId": "seed-19",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "horizontal_adduction",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "pec_major"
      ],
      "secondaryMuscleIds": [
        "deltoid_anterior"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "No dynamic elbow extension; shoulder path conditional."
      ]
    },
    {
      "exerciseId": "seed-20",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "horizontal_adduction",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "pec_major"
      ],
      "secondaryMuscleIds": [
        "deltoid_anterior"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Cable line and arm path conditional."
      ]
    },
    {
      "exerciseId": "seed-21",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "horizontal_adduction",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "pec_major"
      ],
      "secondaryMuscleIds": [
        "deltoid_anterior"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Low-to-high line; clavicular emphasis plausible, unquantified."
      ]
    },
    {
      "exerciseId": "seed-22",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "horizontal_adduction",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "pec_major"
      ],
      "secondaryMuscleIds": [
        "deltoid_anterior"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "High-to-low line; sternocostal emphasis plausible, unquantified."
      ]
    },
    {
      "exerciseId": "seed-23",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "chest_press_angle_unknown",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "pec_major"
      ],
      "secondaryMuscleIds": [
        "triceps",
        "deltoid_anterior"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "needs_review",
      "limitations": [
        "Smith bench angle unknown; general chest press only, no flat/incline assertion."
      ]
    },
    {
      "exerciseId": "seed-24",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "dip",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "pec_major",
        "triceps"
      ],
      "secondaryMuscleIds": [
        "deltoid_anterior"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff",
        "scapular_stabilizers"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Forward lean; pec emphasis conditional."
      ]
    },
    {
      "exerciseId": "seed-25",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "horizontal_push",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "pec_major",
        "triceps"
      ],
      "secondaryMuscleIds": [
        "deltoid_anterior",
        "serratus_anterior"
      ],
      "stabilizerMuscleIds": [
        "core",
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U",
        "A"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Feet elevated; shoulder angle changes, not a measured regional allocation."
      ]
    },
    {
      "exerciseId": "seed-26",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "vertical_pull",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "latissimus",
        "teres_major"
      ],
      "secondaryMuscleIds": [
        "elbow_flexors",
        "scapular_retractors"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff",
        "grip"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Pronated grip; not equal to supinated variant for load transfer."
      ]
    },
    {
      "exerciseId": "seed-27",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "vertical_pull",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "latissimus",
        "teres_major"
      ],
      "secondaryMuscleIds": [
        "elbow_flexors",
        "scapular_retractors"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff",
        "grip"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Supinated grip; elbow flexor contribution conditional."
      ]
    },
    {
      "exerciseId": "seed-28",
      "activityKind": "resistance",
      "resistanceKind": "assisted_load",
      "movementPattern": "vertical_pull",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "latissimus",
        "teres_major"
      ],
      "secondaryMuscleIds": [
        "elbow_flexors",
        "scapular_retractors"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff",
        "grip"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Assisted load; displayed kg represents assistance, not external resistance."
      ]
    },
    {
      "exerciseId": "seed-29",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "vertical_pull",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "latissimus",
        "teres_major"
      ],
      "secondaryMuscleIds": [
        "elbow_flexors",
        "scapular_retractors"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff",
        "grip"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "seed-30",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "vertical_pull",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "latissimus",
        "teres_major"
      ],
      "secondaryMuscleIds": [
        "elbow_flexors",
        "scapular_retractors"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff",
        "grip"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Neutral grip; machine/attachment differs."
      ]
    },
    {
      "exerciseId": "seed-31",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "shoulder_extension",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "latissimus",
        "teres_major"
      ],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [
        "rotator_cuff",
        "core"
      ],
      "sourceRefs": [
        "U",
        "A"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Straight-arm shoulder extension, no dynamic elbow flexor role."
      ]
    },
    {
      "exerciseId": "seed-32",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "horizontal_pull",
      "jointClass": "multi",
      "contractionKind": "mixed",
      "primaryMuscleIds": [
        "latissimus",
        "scapular_retractors"
      ],
      "secondaryMuscleIds": [
        "elbow_flexors",
        "deltoid_posterior"
      ],
      "stabilizerMuscleIds": [
        "erector_spinae",
        "core",
        "grip",
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U",
        "A"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Unsupported torso; erectors stabilize."
      ]
    },
    {
      "exerciseId": "seed-33",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "horizontal_pull",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "latissimus",
        "scapular_retractors"
      ],
      "secondaryMuscleIds": [
        "elbow_flexors",
        "deltoid_posterior"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff",
        "grip"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "One arm; support configuration unspecified."
      ]
    },
    {
      "exerciseId": "seed-34",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "horizontal_pull",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "latissimus",
        "scapular_retractors"
      ],
      "secondaryMuscleIds": [
        "elbow_flexors",
        "deltoid_posterior"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff",
        "grip"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Chest support reduces trunk demand; no numerical estimate."
      ]
    },
    {
      "exerciseId": "seed-35",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "horizontal_pull",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "latissimus",
        "scapular_retractors"
      ],
      "secondaryMuscleIds": [
        "elbow_flexors",
        "deltoid_posterior"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff",
        "grip"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Wide grip; elbow path can emphasize posterior deltoid/scapular retraction."
      ]
    },
    {
      "exerciseId": "seed-36",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "row_path_unknown",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "latissimus",
        "scapular_retractors"
      ],
      "secondaryMuscleIds": [
        "elbow_flexors"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff",
        "grip"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "needs_review",
      "limitations": [
        "Technique confirms pulling levers; exact path, support and elbow angle unknown; no horizontal/vertical or posterior-delt emphasis."
      ]
    },
    {
      "exerciseId": "seed-37",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "shoulder_extension",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "latissimus",
        "teres_major"
      ],
      "secondaryMuscleIds": [
        "pec_major"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Machine arc varies; shoulder extension, no automatic biceps role."
      ]
    },
    {
      "exerciseId": "seed-38",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "shoulder_extension",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "latissimus",
        "teres_major"
      ],
      "secondaryMuscleIds": [
        "pec_major"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Shoulder angle/arc alters pec versus lat contribution; relative primary role conditional."
      ]
    },
    {
      "exerciseId": "seed-39",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "hip_hinge",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "gluteus_maximus",
        "hamstrings"
      ],
      "secondaryMuscleIds": [
        "adductor_magnus"
      ],
      "stabilizerMuscleIds": [
        "erector_spinae",
        "core"
      ],
      "sourceRefs": [
        "A",
        "L"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Technique directs hip bending with pad below hip crease; intended hip hinge; erectors stabilize, actual execution conditional."
      ]
    },
    {
      "exerciseId": "seed-40",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "vertical_push",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "deltoid_anterior",
        "deltoid_lateral",
        "triceps"
      ],
      "secondaryMuscleIds": [
        "serratus_anterior",
        "trapezius"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Seated, dumbbell load convention unknown."
      ]
    },
    {
      "exerciseId": "seed-41",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "vertical_push",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "deltoid_anterior",
        "deltoid_lateral",
        "triceps"
      ],
      "secondaryMuscleIds": [
        "serratus_anterior",
        "trapezius"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Seated, path/grip conditional."
      ]
    },
    {
      "exerciseId": "seed-42",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "vertical_push",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "deltoid_anterior",
        "deltoid_lateral",
        "triceps"
      ],
      "secondaryMuscleIds": [
        "serratus_anterior",
        "trapezius"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Machine angle/path conditional."
      ]
    },
    {
      "exerciseId": "seed-43",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "shoulder_abduction",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "deltoid_lateral"
      ],
      "secondaryMuscleIds": [
        "supraspinatus",
        "trapezius",
        "serratus_anterior"
      ],
      "stabilizerMuscleIds": [
        "shoulder_stabilizers"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Supraspinatus assists shoulder abduction; scapular upward rotation depends on range; no duplicate named muscle and cuff aggregate."
      ]
    },
    {
      "exerciseId": "seed-44",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "shoulder_abduction",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "deltoid_lateral"
      ],
      "secondaryMuscleIds": [
        "supraspinatus",
        "trapezius",
        "serratus_anterior"
      ],
      "stabilizerMuscleIds": [
        "shoulder_stabilizers"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Supraspinatus assists shoulder abduction; scapular upward rotation depends on range; no duplicate named muscle and cuff aggregate."
      ]
    },
    {
      "exerciseId": "seed-45",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "shoulder_flexion",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "deltoid_anterior"
      ],
      "secondaryMuscleIds": [
        "pec_clavicular"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff",
        "scapular_stabilizers"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "seed-46",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "horizontal_abduction",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "deltoid_posterior"
      ],
      "secondaryMuscleIds": [
        "scapular_retractors"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "seed-47",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "horizontal_abduction",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "deltoid_posterior"
      ],
      "secondaryMuscleIds": [
        "scapular_retractors"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "seed-48",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "horizontal_pull_external_rotation_optional",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "deltoid_posterior",
        "scapular_retractors"
      ],
      "secondaryMuscleIds": [
        "infraspinatus",
        "teres_minor",
        "elbow_flexors"
      ],
      "stabilizerMuscleIds": [
        "core"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "External rotation depends on rope and arm path; rear deltoid and scapular retraction."
      ]
    },
    {
      "exerciseId": "seed-49",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "horizontal_abduction",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "deltoid_posterior"
      ],
      "secondaryMuscleIds": [
        "scapular_retractors"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "seed-50",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "scapular_elevation",
      "jointClass": "unknown",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "trapezius_upper",
        "levator_scapulae"
      ],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [
        "grip",
        "core"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Scapular elevation; upper trapezius, not shoulder press."
      ]
    },
    {
      "exerciseId": "seed-51",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "elbow_flexion",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "biceps_brachii",
        "brachialis"
      ],
      "secondaryMuscleIds": [
        "brachioradialis"
      ],
      "stabilizerMuscleIds": [
        "wrist_stabilizers"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "seed-52",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "elbow_flexion",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "biceps_brachii",
        "brachialis"
      ],
      "secondaryMuscleIds": [
        "brachioradialis"
      ],
      "stabilizerMuscleIds": [
        "wrist_stabilizers"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "seed-53",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "elbow_flexion",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "biceps_brachii",
        "brachialis"
      ],
      "secondaryMuscleIds": [
        "brachioradialis"
      ],
      "stabilizerMuscleIds": [
        "wrist_stabilizers"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "seed-54",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "elbow_flexion",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "biceps_brachii",
        "brachialis"
      ],
      "secondaryMuscleIds": [
        "brachioradialis"
      ],
      "stabilizerMuscleIds": [
        "wrist_stabilizers"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "seed-55",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "elbow_flexion_neutral",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "brachialis",
        "brachioradialis",
        "biceps_brachii"
      ],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [
        "wrist_stabilizers"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Neutral forearm; no claim of exclusive brachialis."
      ]
    },
    {
      "exerciseId": "seed-56",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "elbow_flexion",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "biceps_brachii",
        "brachialis"
      ],
      "secondaryMuscleIds": [
        "brachioradialis"
      ],
      "stabilizerMuscleIds": [
        "wrist_stabilizers"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Shoulder extension changes biceps length; no isolated head claim."
      ]
    },
    {
      "exerciseId": "seed-57",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "elbow_flexion",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "biceps_brachii",
        "brachialis"
      ],
      "secondaryMuscleIds": [
        "brachioradialis"
      ],
      "stabilizerMuscleIds": [
        "wrist_stabilizers"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "seed-58",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "elbow_flexion",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "biceps_brachii",
        "brachialis"
      ],
      "secondaryMuscleIds": [
        "brachioradialis"
      ],
      "stabilizerMuscleIds": [
        "wrist_stabilizers"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Cable height/upper arm position unspecified."
      ]
    },
    {
      "exerciseId": "seed-59",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "elbow_flexion",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "biceps_brachii",
        "brachialis"
      ],
      "secondaryMuscleIds": [
        "brachioradialis"
      ],
      "stabilizerMuscleIds": [
        "wrist_stabilizers"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "seed-60",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "elbow_extension",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "triceps"
      ],
      "secondaryMuscleIds": [
        "anconeus"
      ],
      "stabilizerMuscleIds": [
        "shoulder_stabilizers"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Rope, elbow extension; no claim of head isolation."
      ]
    },
    {
      "exerciseId": "seed-61",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "elbow_extension",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "triceps"
      ],
      "secondaryMuscleIds": [
        "anconeus"
      ],
      "stabilizerMuscleIds": [
        "shoulder_stabilizers"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Straight bar, elbow extension; no claim of head isolation."
      ]
    },
    {
      "exerciseId": "seed-62",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "elbow_extension",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "triceps"
      ],
      "secondaryMuscleIds": [
        "anconeus"
      ],
      "stabilizerMuscleIds": [
        "shoulder_stabilizers"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Overhead; long head length differs; no isolated head claim."
      ]
    },
    {
      "exerciseId": "seed-63",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "elbow_extension",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "triceps"
      ],
      "secondaryMuscleIds": [
        "anconeus"
      ],
      "stabilizerMuscleIds": [
        "shoulder_stabilizers"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Overhead; no isolated head claim."
      ]
    },
    {
      "exerciseId": "seed-64",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "elbow_extension",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "triceps"
      ],
      "secondaryMuscleIds": [
        "anconeus"
      ],
      "stabilizerMuscleIds": [
        "shoulder_stabilizers"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Lying; upper arm angle affects length."
      ]
    },
    {
      "exerciseId": "seed-65",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "elbow_extension",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "triceps"
      ],
      "secondaryMuscleIds": [
        "anconeus"
      ],
      "stabilizerMuscleIds": [
        "shoulder_stabilizers"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Seated; upper arm angle affects length."
      ]
    },
    {
      "exerciseId": "seed-66",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "horizontal_push_close_grip",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "triceps",
        "pec_major"
      ],
      "secondaryMuscleIds": [
        "deltoid_anterior"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Close grip; triceps and pec both contribute, no percentage."
      ]
    },
    {
      "exerciseId": "seed-67",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "dip",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "triceps",
        "pec_major"
      ],
      "secondaryMuscleIds": [
        "deltoid_anterior"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff",
        "scapular_stabilizers"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Dip torso angle affects contribution; canonical for cali-11."
      ]
    },
    {
      "exerciseId": "seed-68",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "elbow_extension",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "triceps"
      ],
      "secondaryMuscleIds": [
        "anconeus"
      ],
      "stabilizerMuscleIds": [
        "shoulder_stabilizers"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Technique aligns machine axis with elbows and describes elbow extension; exact geometry and stabilizers conditional."
      ]
    },
    {
      "exerciseId": "seed-69",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "knee_hip_extension",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "quadriceps",
        "gluteus_maximus"
      ],
      "secondaryMuscleIds": [
        "adductors"
      ],
      "stabilizerMuscleIds": [
        "core",
        "gluteus_medius"
      ],
      "sourceRefs": [
        "L",
        "A"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Smith stance and bar path conditional."
      ]
    },
    {
      "exerciseId": "seed-70",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "knee_hip_extension",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "quadriceps",
        "gluteus_maximus"
      ],
      "secondaryMuscleIds": [
        "adductors"
      ],
      "stabilizerMuscleIds": [
        "core",
        "gluteus_medius"
      ],
      "sourceRefs": [
        "L",
        "A"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Hack machine angle and foot placement conditional."
      ]
    },
    {
      "exerciseId": "seed-71",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "knee_hip_extension",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "quadriceps",
        "gluteus_maximus"
      ],
      "secondaryMuscleIds": [
        "adductors"
      ],
      "stabilizerMuscleIds": [
        "core",
        "gluteus_medius"
      ],
      "sourceRefs": [
        "L",
        "A"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Squat depth/stance conditional."
      ]
    },
    {
      "exerciseId": "seed-72",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "knee_hip_extension",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "quadriceps",
        "gluteus_maximus"
      ],
      "secondaryMuscleIds": [
        "adductors"
      ],
      "stabilizerMuscleIds": [
        "core",
        "gluteus_medius"
      ],
      "sourceRefs": [
        "L",
        "A"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Goblet; trunk stabilization, no load convention change."
      ]
    },
    {
      "exerciseId": "seed-73",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "unilateral_knee_hip_extension",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "quadriceps",
        "gluteus_maximus"
      ],
      "secondaryMuscleIds": [
        "adductors"
      ],
      "stabilizerMuscleIds": [
        "gluteus_medius",
        "core"
      ],
      "sourceRefs": [
        "L",
        "A"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "seed-74",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "unilateral_knee_hip_extension",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "quadriceps",
        "gluteus_maximus"
      ],
      "secondaryMuscleIds": [
        "adductors"
      ],
      "stabilizerMuscleIds": [
        "gluteus_medius",
        "core"
      ],
      "sourceRefs": [
        "L",
        "A"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "seed-75",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "unilateral_knee_hip_extension",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "quadriceps",
        "gluteus_maximus"
      ],
      "secondaryMuscleIds": [
        "adductors"
      ],
      "stabilizerMuscleIds": [
        "gluteus_medius",
        "core"
      ],
      "sourceRefs": [
        "L",
        "A"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "seed-76",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "knee_hip_extension",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "quadriceps",
        "gluteus_maximus"
      ],
      "secondaryMuscleIds": [
        "adductors"
      ],
      "stabilizerMuscleIds": [
        "core"
      ],
      "sourceRefs": [
        "L",
        "A"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Unilateral; no inference of recorded per-side unit."
      ]
    },
    {
      "exerciseId": "seed-77",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "knee_flexion",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "hamstrings"
      ],
      "secondaryMuscleIds": [
        "gastrocnemius"
      ],
      "stabilizerMuscleIds": [],
      "sourceRefs": [
        "L"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "seed-78",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "knee_flexion",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "hamstrings"
      ],
      "secondaryMuscleIds": [
        "gastrocnemius"
      ],
      "stabilizerMuscleIds": [],
      "sourceRefs": [
        "L"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "seed-79",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "hip_adduction",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "adductors"
      ],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [
        "core"
      ],
      "sourceRefs": [
        "L",
        "A"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Hip adduction, not knee extension."
      ]
    },
    {
      "exerciseId": "seed-80",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "hip_abduction",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "gluteus_medius",
        "gluteus_minimus"
      ],
      "secondaryMuscleIds": [
        "tensor_fasciae_latae"
      ],
      "stabilizerMuscleIds": [
        "core"
      ],
      "sourceRefs": [
        "L",
        "A"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Hip abduction; hip flexion/position influences contribution."
      ]
    },
    {
      "exerciseId": "seed-81",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "hip_extension",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "gluteus_maximus"
      ],
      "secondaryMuscleIds": [
        "hamstrings",
        "adductor_magnus"
      ],
      "stabilizerMuscleIds": [
        "core"
      ],
      "sourceRefs": [
        "L",
        "A"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Machine pad/trajectory conditional."
      ]
    },
    {
      "exerciseId": "seed-82",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "hip_extension",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "gluteus_maximus"
      ],
      "secondaryMuscleIds": [
        "hamstrings",
        "adductor_magnus"
      ],
      "stabilizerMuscleIds": [
        "core"
      ],
      "sourceRefs": [
        "L",
        "A"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "seed-83",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "hip_hinge",
      "jointClass": "single",
      "contractionKind": "mixed",
      "primaryMuscleIds": [
        "hamstrings",
        "gluteus_maximus"
      ],
      "secondaryMuscleIds": [
        "adductor_magnus"
      ],
      "stabilizerMuscleIds": [
        "erector_spinae",
        "core",
        "grip"
      ],
      "sourceRefs": [
        "L",
        "A",
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Technique specifies hip hinge with slight knee bend; intended hip motion, erectors stabilize."
      ]
    },
    {
      "exerciseId": "seed-84",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "plantarflexion_knee_flexed",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "soleus",
        "gastrocnemius"
      ],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [
        "ankle_stabilizers"
      ],
      "sourceRefs": [
        "L",
        "C"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Knee flexed, gastrocnemius shorter; both active, no soleus exclusivity."
      ]
    },
    {
      "exerciseId": "seed-85",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "plantarflexion_knee_extended",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "gastrocnemius",
        "soleus"
      ],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [
        "ankle_stabilizers"
      ],
      "sourceRefs": [
        "L",
        "C"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Knee extended; study supports greater gastrocnemius hypertrophy vs seated."
      ]
    },
    {
      "exerciseId": "seed-86",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "hip_extension",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "gluteus_maximus"
      ],
      "secondaryMuscleIds": [
        "hamstrings",
        "adductor_magnus"
      ],
      "stabilizerMuscleIds": [
        "core"
      ],
      "sourceRefs": [
        "L",
        "A"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Knee position and cable line conditional."
      ]
    },
    {
      "exerciseId": "seed-87",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "trunk_flexion",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "rectus_abdominis"
      ],
      "secondaryMuscleIds": [
        "obliques"
      ],
      "stabilizerMuscleIds": [],
      "sourceRefs": [
        "A"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "seed-88",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "trunk_flexion",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "rectus_abdominis"
      ],
      "secondaryMuscleIds": [
        "obliques"
      ],
      "stabilizerMuscleIds": [],
      "sourceRefs": [
        "A"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "seed-89",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "hip_flexion_pelvic_control",
      "jointClass": "multi",
      "contractionKind": "mixed",
      "primaryMuscleIds": [
        "hip_flexors"
      ],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [
        "rectus_abdominis",
        "obliques",
        "transversus_abdominis",
        "grip",
        "scapular_stabilizers"
      ],
      "sourceRefs": [
        "A",
        "L",
        "U"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Technique specifies knee raise and slight posterior pelvic tilt; abdominals control pelvis and may contribute dynamically when pelvis curls."
      ]
    },
    {
      "exerciseId": "seed-90",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "hip_flexion_pelvic_control",
      "jointClass": "multi",
      "contractionKind": "mixed",
      "primaryMuscleIds": [
        "hip_flexors"
      ],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [
        "rectus_abdominis",
        "obliques",
        "transversus_abdominis"
      ],
      "sourceRefs": [
        "A",
        "L"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Technique specifies raising legs with lumbar/pelvic control; dynamic abdominal contribution depends on pelvic curl."
      ]
    },
    {
      "exerciseId": "seed-91",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "anti_extension_limb_motion",
      "jointClass": "multi",
      "contractionKind": "mixed",
      "primaryMuscleIds": [
        "rectus_abdominis",
        "obliques",
        "transversus_abdominis"
      ],
      "secondaryMuscleIds": [
        "hip_flexors"
      ],
      "stabilizerMuscleIds": [],
      "sourceRefs": [
        "A",
        "L"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Trunk anti-extension target with moving limbs; named abdominals, no duplicate core aggregate."
      ]
    },
    {
      "exerciseId": "seed-92",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "trunk_rotation",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "obliques"
      ],
      "secondaryMuscleIds": [
        "rectus_abdominis"
      ],
      "stabilizerMuscleIds": [
        "core"
      ],
      "sourceRefs": [
        "A"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Rotation amplitude and hip position vary."
      ]
    },
    {
      "exerciseId": "seed-93",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "anti_lateral_flexion",
      "jointClass": "not_applicable",
      "contractionKind": "isometric",
      "primaryMuscleIds": [
        "obliques",
        "quadratus_lumborum"
      ],
      "secondaryMuscleIds": [
        "gluteus_medius"
      ],
      "stabilizerMuscleIds": [
        "shoulder_stabilizers"
      ],
      "sourceRefs": [
        "A",
        "L",
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "seed-94",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "anti_rotation",
      "jointClass": "multi",
      "contractionKind": "mixed",
      "primaryMuscleIds": [
        "obliques",
        "transversus_abdominis"
      ],
      "secondaryMuscleIds": [
        "rectus_abdominis"
      ],
      "stabilizerMuscleIds": [
        "shoulder_stabilizers"
      ],
      "sourceRefs": [
        "A",
        "U"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Arms press out and return dynamically while trunk resists rotation; mixed contraction."
      ]
    },
    {
      "exerciseId": "seed-95",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "trunk_flexion",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "rectus_abdominis"
      ],
      "secondaryMuscleIds": [
        "obliques"
      ],
      "stabilizerMuscleIds": [],
      "sourceRefs": [
        "A"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "seed-96",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "wrist_flexion",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "wrist_flexors"
      ],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [
        "finger_flexors"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "seed-97",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "wrist_extension",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "wrist_extensors"
      ],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [
        "grip"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "seed-98",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "loaded_carry",
      "jointClass": "multi",
      "contractionKind": "mixed",
      "primaryMuscleIds": [
        "finger_flexors"
      ],
      "secondaryMuscleIds": [
        "trapezius",
        "gluteus_maximus",
        "quadriceps"
      ],
      "stabilizerMuscleIds": [
        "core",
        "wrist_stabilizers"
      ],
      "sourceRefs": [
        "U",
        "L",
        "A"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Grip and gait; not automatically timed in baseline."
      ]
    },
    {
      "exerciseId": "seed-99",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "grip_hold",
      "jointClass": "not_applicable",
      "contractionKind": "isometric",
      "primaryMuscleIds": [
        "finger_flexors"
      ],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [
        "scapular_stabilizers",
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Active vs passive hang changes shoulder demand; grip is primary hold task; timed baseline."
      ]
    },
    {
      "exerciseId": "seed-100",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "plantarflexion",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "gastrocnemius",
        "soleus"
      ],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [
        "ankle_stabilizers"
      ],
      "sourceRefs": [
        "L",
        "C"
      ],
      "reviewStatus": "needs_review",
      "limitations": [
        "Technique confirms platform push by feet with stable knees; angle unspecified; both calf muscles, no thigh inference."
      ]
    },
    {
      "exerciseId": "seed-101",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "plantarflexion_knee_extended",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "gastrocnemius",
        "soleus"
      ],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [
        "ankle_stabilizers"
      ],
      "sourceRefs": [
        "L",
        "C"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Single-leg standing; support conditional."
      ]
    },
    {
      "exerciseId": "seed-102",
      "activityKind": "resistance",
      "resistanceKind": "external_load",
      "movementPattern": "plantarflexion_knee_flexed",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "soleus",
        "gastrocnemius"
      ],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [
        "ankle_stabilizers"
      ],
      "sourceRefs": [
        "L",
        "C"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Knee flexed; distinct ID retained despite similarity to seed-84."
      ]
    },
    {
      "exerciseId": "cali-01",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "incline_pushup",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "pec_major",
        "triceps"
      ],
      "secondaryMuscleIds": [
        "deltoid_anterior",
        "serratus_anterior"
      ],
      "stabilizerMuscleIds": [
        "core",
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U",
        "A"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Hands elevated; no inferred exact bench angle."
      ]
    },
    {
      "exerciseId": "cali-03",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "horizontal_push_close_grip",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "triceps",
        "pec_major"
      ],
      "secondaryMuscleIds": [
        "deltoid_anterior"
      ],
      "stabilizerMuscleIds": [
        "core",
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U",
        "A"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Narrow hand position; pec and triceps both contribute."
      ]
    },
    {
      "exerciseId": "cali-04",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "vertical_push",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "deltoid_anterior",
        "deltoid_lateral",
        "triceps"
      ],
      "secondaryMuscleIds": [
        "serratus_anterior",
        "trapezius"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "cali-05",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "horizontal_push",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "pec_major",
        "triceps"
      ],
      "secondaryMuscleIds": [
        "deltoid_anterior",
        "serratus_anterior"
      ],
      "stabilizerMuscleIds": [
        "core",
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U",
        "A"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Asymmetric loading; do not infer side unit."
      ]
    },
    {
      "exerciseId": "cali-06",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "horizontal_pull",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "latissimus",
        "scapular_retractors"
      ],
      "secondaryMuscleIds": [
        "elbow_flexors",
        "deltoid_posterior"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff",
        "grip"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "cali-07",
      "activityKind": "resistance",
      "resistanceKind": "elastic_assistance",
      "movementPattern": "vertical_pull",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "latissimus",
        "teres_major"
      ],
      "secondaryMuscleIds": [
        "elbow_flexors",
        "scapular_retractors"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff",
        "grip"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Elastic assistance despite bodyweight equipment label; no kg conversion."
      ]
    },
    {
      "exerciseId": "cali-08",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "vertical_pull",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "latissimus",
        "teres_major"
      ],
      "secondaryMuscleIds": [
        "elbow_flexors",
        "scapular_retractors"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff",
        "grip"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Eccentric emphasis; no automatic equivalence to standard pull-up."
      ]
    },
    {
      "exerciseId": "cali-12",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "knee_hip_extension",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "quadriceps",
        "gluteus_maximus"
      ],
      "secondaryMuscleIds": [
        "adductors"
      ],
      "stabilizerMuscleIds": [
        "core",
        "gluteus_medius"
      ],
      "sourceRefs": [
        "L",
        "A"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "cali-13",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "unilateral_knee_hip_extension",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "quadriceps",
        "gluteus_maximus"
      ],
      "secondaryMuscleIds": [
        "adductors"
      ],
      "stabilizerMuscleIds": [
        "gluteus_medius",
        "core"
      ],
      "sourceRefs": [
        "L",
        "A"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "cali-14",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "unilateral_knee_hip_extension",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "quadriceps",
        "gluteus_maximus"
      ],
      "secondaryMuscleIds": [
        "adductors"
      ],
      "stabilizerMuscleIds": [
        "gluteus_medius",
        "core"
      ],
      "sourceRefs": [
        "L",
        "A"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "cali-15",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight_support_unknown",
      "movementPattern": "unilateral_knee_hip_extension",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "quadriceps",
        "gluteus_maximus"
      ],
      "secondaryMuscleIds": [
        "adductors"
      ],
      "stabilizerMuscleIds": [
        "gluteus_medius",
        "core"
      ],
      "sourceRefs": [
        "L",
        "A"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Support/assistance not quantified; no kg conversion."
      ]
    },
    {
      "exerciseId": "cali-16",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "hip_extension",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "gluteus_maximus"
      ],
      "secondaryMuscleIds": [
        "hamstrings",
        "adductor_magnus"
      ],
      "stabilizerMuscleIds": [
        "core"
      ],
      "sourceRefs": [
        "L",
        "A"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "cali-17",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "anti_extension",
      "jointClass": "not_applicable",
      "contractionKind": "isometric",
      "primaryMuscleIds": [
        "rectus_abdominis",
        "obliques",
        "transversus_abdominis"
      ],
      "secondaryMuscleIds": [
        "hip_flexors"
      ],
      "stabilizerMuscleIds": [
        "gluteus_maximus",
        "shoulder_stabilizers"
      ],
      "sourceRefs": [
        "A",
        "L",
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Hip flexors support raised legs; abdominal wall resists extension. Effective duration from existing helper."
      ]
    },
    {
      "exerciseId": "cali-20",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "hip_flexion_hold",
      "jointClass": "not_applicable",
      "contractionKind": "isometric",
      "primaryMuscleIds": [
        "hip_flexors"
      ],
      "secondaryMuscleIds": [
        "quadriceps"
      ],
      "stabilizerMuscleIds": [
        "rectus_abdominis",
        "obliques",
        "triceps",
        "scapular_stabilizers"
      ],
      "sourceRefs": [
        "A",
        "L",
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Hip flexors hold raised legs, quadriceps maintain knee extension, abdominal and arm support sustain position; timed baseline."
      ]
    },
    {
      "exerciseId": "cali-21",
      "activityKind": "balance_skill",
      "resistanceKind": "bodyweight",
      "movementPattern": "inverted_support",
      "jointClass": "not_applicable",
      "contractionKind": "isometric",
      "primaryMuscleIds": [
        "deltoid_anterior",
        "triceps",
        "serratus_anterior"
      ],
      "secondaryMuscleIds": [
        "trapezius"
      ],
      "stabilizerMuscleIds": [
        "core",
        "wrist_stabilizers",
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U",
        "A"
      ],
      "reviewStatus": "needs_review",
      "limitations": [
        "Wall-supported handstand described; baseline reps preserved despite hold; no conversion to time."
      ]
    },
    {
      "exerciseId": "cali-22",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "scapular_depression",
      "jointClass": "unknown",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "trapezius_lower",
        "latissimus"
      ],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [
        "grip",
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Straight-arm scapular movement, no dynamic elbow flexor; roles depend on scapular path."
      ]
    },
    {
      "exerciseId": "cali-23",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "unilateral_knee_hip_extension",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "quadriceps",
        "gluteus_maximus"
      ],
      "secondaryMuscleIds": [
        "adductors"
      ],
      "stabilizerMuscleIds": [
        "gluteus_medius",
        "core"
      ],
      "sourceRefs": [
        "L",
        "A"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "cali-24",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "lateral_lunge",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "quadriceps",
        "gluteus_maximus",
        "adductors"
      ],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [
        "gluteus_medius",
        "core"
      ],
      "sourceRefs": [
        "L",
        "A"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "cali-25",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "hip_extension",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "gluteus_maximus"
      ],
      "secondaryMuscleIds": [
        "hamstrings",
        "adductor_magnus"
      ],
      "stabilizerMuscleIds": [
        "core"
      ],
      "sourceRefs": [
        "L",
        "A"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "cali-26",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "plantarflexion_knee_extended",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "gastrocnemius",
        "soleus"
      ],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [
        "ankle_stabilizers"
      ],
      "sourceRefs": [
        "L",
        "C"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "cali-27",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "knee_hip_hold",
      "jointClass": "not_applicable",
      "contractionKind": "isometric",
      "primaryMuscleIds": [
        "quadriceps",
        "gluteus_maximus"
      ],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [
        "core"
      ],
      "sourceRefs": [
        "L",
        "A"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Isometric knee/hip hold."
      ]
    },
    {
      "exerciseId": "cali-28",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "horizontal_push",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "pec_major",
        "triceps"
      ],
      "secondaryMuscleIds": [
        "deltoid_anterior",
        "serratus_anterior"
      ],
      "stabilizerMuscleIds": [
        "core",
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U",
        "A"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "cali-29",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "horizontal_push",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "pec_major",
        "triceps"
      ],
      "secondaryMuscleIds": [
        "deltoid_anterior",
        "serratus_anterior"
      ],
      "stabilizerMuscleIds": [
        "core",
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U",
        "A"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "cali-30",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "trunk_hip_extension",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "erector_spinae",
        "gluteus_maximus"
      ],
      "secondaryMuscleIds": [
        "hamstrings",
        "deltoid_posterior"
      ],
      "stabilizerMuscleIds": [
        "core"
      ],
      "sourceRefs": [
        "A",
        "L",
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "cali-31",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "shoulder_circumduction_prone",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "deltoid_posterior",
        "scapular_retractors"
      ],
      "secondaryMuscleIds": [
        "trapezius",
        "rotator_cuff"
      ],
      "stabilizerMuscleIds": [
        "erector_spinae"
      ],
      "sourceRefs": [
        "U",
        "A"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Prone arc; roles vary through range."
      ]
    },
    {
      "exerciseId": "cali-32",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "contralateral_extension",
      "jointClass": "multi",
      "contractionKind": "mixed",
      "primaryMuscleIds": [
        "gluteus_maximus",
        "deltoid_anterior"
      ],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [
        "erector_spinae",
        "core",
        "gluteus_medius"
      ],
      "sourceRefs": [
        "A",
        "L",
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Opposite arm shoulder flexion and hip extension; erectors and trunk resist motion."
      ]
    },
    {
      "exerciseId": "cali-33",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "trunk_and_hip_flexion",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "rectus_abdominis",
        "hip_flexors"
      ],
      "secondaryMuscleIds": [
        "obliques"
      ],
      "stabilizerMuscleIds": [],
      "sourceRefs": [
        "A",
        "L"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "cali-34",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "alternating_hip_flexion",
      "jointClass": "multi",
      "contractionKind": "mixed",
      "primaryMuscleIds": [
        "hip_flexors"
      ],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [
        "rectus_abdominis",
        "obliques",
        "transversus_abdominis"
      ],
      "sourceRefs": [
        "L",
        "A"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Alternating hip flexion; abdominal wall resists lumbar extension."
      ]
    },
    {
      "exerciseId": "cali-35",
      "activityKind": "conditioning",
      "resistanceKind": "bodyweight",
      "movementPattern": "gait",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "gluteus_maximus",
        "quadriceps",
        "soleus",
        "gastrocnemius"
      ],
      "secondaryMuscleIds": [
        "hip_flexors",
        "hamstrings",
        "gluteus_medius"
      ],
      "stabilizerMuscleIds": [
        "core"
      ],
      "sourceRefs": [
        "L",
        "A",
        "W"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "March in place, cycle counts left knee; roles vary by phase, no forward propulsion assumption."
      ]
    },
    {
      "exerciseId": "cali-36",
      "activityKind": "conditioning",
      "resistanceKind": "bodyweight",
      "movementPattern": "gait",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "gluteus_maximus",
        "quadriceps",
        "soleus",
        "gastrocnemius"
      ],
      "secondaryMuscleIds": [
        "hip_flexors",
        "hamstrings",
        "gluteus_medius"
      ],
      "stabilizerMuscleIds": [
        "core"
      ],
      "sourceRefs": [
        "L",
        "A",
        "W"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "High knees in place; cycle counts left knee; hip flexors move lifted limb, ankle demand depends on contact phase."
      ]
    },
    {
      "exerciseId": "cali-37",
      "activityKind": "conditioning",
      "resistanceKind": "bodyweight",
      "movementPattern": "step_abduction",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "hip_abductors",
        "deltoid_lateral"
      ],
      "secondaryMuscleIds": [
        "quadriceps",
        "gluteus_maximus"
      ],
      "stabilizerMuscleIds": [
        "core"
      ],
      "sourceRefs": [
        "L",
        "U",
        "A"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Step variant without jumping; each side step counted; no implied jump propulsion."
      ]
    },
    {
      "exerciseId": "cali-38",
      "activityKind": "conditioning",
      "resistanceKind": "bodyweight",
      "movementPattern": "supported_alternating_hip_flexion",
      "jointClass": "multi",
      "contractionKind": "mixed",
      "primaryMuscleIds": [
        "hip_flexors"
      ],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [
        "rectus_abdominis",
        "obliques",
        "transversus_abdominis",
        "shoulder_stabilizers"
      ],
      "sourceRefs": [
        "L",
        "A",
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Alternating hip flexion in supported plank; abdominal wall and shoulder girdle stabilize; per-side reps retained."
      ]
    },
    {
      "exerciseId": "cali-39",
      "activityKind": "conditioning",
      "resistanceKind": "bodyweight",
      "movementPattern": "hinge_walkout",
      "jointClass": "multi",
      "contractionKind": "mixed",
      "primaryMuscleIds": [],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [
        "shoulder_stabilizers",
        "core"
      ],
      "sourceRefs": [
        "L",
        "A",
        "U"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Hinge, hand walkout and return are distinct phases; hamstrings may stretch rather than act as prime movers; no single hierarchy."
      ]
    },
    {
      "exerciseId": "cali-40",
      "activityKind": "conditioning",
      "resistanceKind": "bodyweight",
      "movementPattern": "squat_step_to_plank",
      "jointClass": "multi",
      "contractionKind": "mixed",
      "primaryMuscleIds": [
        "quadriceps",
        "gluteus_maximus"
      ],
      "secondaryMuscleIds": [
        "hip_flexors",
        "deltoid_anterior"
      ],
      "stabilizerMuscleIds": [
        "core",
        "shoulder_stabilizers"
      ],
      "sourceRefs": [
        "L",
        "A",
        "U"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "No jump; multi-phase conditioning."
      ]
    },
    {
      "exerciseId": "cali-41",
      "activityKind": "mobility",
      "resistanceKind": "bodyweight",
      "movementPattern": "spinal_flexion_extension_mobility",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [],
      "sourceRefs": [
        "A",
        "L",
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Gentle spinal flexion/extension; mobility target spine, erectors and abdominals; no strength-role assignment."
      ]
    },
    {
      "exerciseId": "cali-42",
      "activityKind": "conditioning",
      "resistanceKind": "bodyweight",
      "movementPattern": "gait",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "gluteus_maximus",
        "quadriceps",
        "soleus",
        "gastrocnemius"
      ],
      "secondaryMuscleIds": [
        "hip_flexors",
        "hamstrings",
        "gluteus_medius"
      ],
      "stabilizerMuscleIds": [
        "core"
      ],
      "sourceRefs": [
        "L",
        "A",
        "W"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Gentle aerobic walk; roles vary by phase; no strength-set conversion."
      ]
    },
    {
      "exerciseId": "cali-43",
      "activityKind": "conditioning",
      "resistanceKind": "bodyweight",
      "movementPattern": "jump_abduction",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "hip_abductors",
        "deltoid_lateral",
        "gastrocnemius",
        "soleus"
      ],
      "secondaryMuscleIds": [
        "quadriceps",
        "gluteus_maximus"
      ],
      "stabilizerMuscleIds": [
        "core"
      ],
      "sourceRefs": [
        "L",
        "U",
        "A"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Jump and landing phases plus arm/hip abduction; no measured role ranking."
      ]
    },
    {
      "exerciseId": "cali-44",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "jump_squat",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "quadriceps",
        "gluteus_maximus"
      ],
      "secondaryMuscleIds": [
        "gastrocnemius",
        "soleus"
      ],
      "stabilizerMuscleIds": [
        "core"
      ],
      "sourceRefs": [
        "L",
        "A"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Power/ballistic movement; resistance classification conditional on intended use."
      ]
    },
    {
      "exerciseId": "cali-45",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "squat_plantarflexion",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "quadriceps",
        "gluteus_maximus",
        "gastrocnemius",
        "soleus"
      ],
      "secondaryMuscleIds": [
        "adductors"
      ],
      "stabilizerMuscleIds": [
        "core"
      ],
      "sourceRefs": [
        "L",
        "A"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "cali-46",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "horizontal_push_close_grip",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "triceps",
        "pec_major"
      ],
      "secondaryMuscleIds": [
        "deltoid_anterior"
      ],
      "stabilizerMuscleIds": [
        "core",
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U",
        "A"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "cali-47",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "vertical_push",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "deltoid_anterior",
        "deltoid_lateral",
        "triceps"
      ],
      "secondaryMuscleIds": [
        "serratus_anterior",
        "trapezius"
      ],
      "stabilizerMuscleIds": [
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "cali-48",
      "activityKind": "conditioning",
      "resistanceKind": "bodyweight",
      "movementPattern": "hinge_walkout_pushup",
      "jointClass": "multi",
      "contractionKind": "mixed",
      "primaryMuscleIds": [
        "pec_major",
        "triceps",
        "deltoid_anterior"
      ],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [
        "core",
        "rotator_cuff"
      ],
      "sourceRefs": [
        "U",
        "A",
        "L"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Push-up phase has named prime movers; hinge/walkout phases separate, hamstrings may stretch; no split into strength sets."
      ]
    },
    {
      "exerciseId": "cali-49",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "anti_lateral_flexion_hip_abduction",
      "jointClass": "not_applicable",
      "contractionKind": "isometric",
      "primaryMuscleIds": [
        "obliques",
        "quadratus_lumborum",
        "gluteus_medius"
      ],
      "secondaryMuscleIds": [
        "gluteus_minimus"
      ],
      "stabilizerMuscleIds": [
        "shoulder_stabilizers"
      ],
      "sourceRefs": [
        "A",
        "L",
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "cali-50",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "plantarflexion_knee_extended",
      "jointClass": "single",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "gastrocnemius",
        "soleus"
      ],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [
        "ankle_stabilizers"
      ],
      "sourceRefs": [
        "L",
        "C"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Standard variant as catalogued; no quantitative role or load equivalence inferred."
      ]
    },
    {
      "exerciseId": "cali-51",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "knee_hip_hold",
      "jointClass": "not_applicable",
      "contractionKind": "isometric",
      "primaryMuscleIds": [
        "quadriceps",
        "gluteus_maximus"
      ],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [
        "core"
      ],
      "sourceRefs": [
        "L",
        "A"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "switchHalfway duration is total prescribed time, not each side."
      ]
    },
    {
      "exerciseId": "cali-52",
      "activityKind": "resistance",
      "resistanceKind": "bodyweight",
      "movementPattern": "anti_rotation_extension",
      "jointClass": "multi",
      "contractionKind": "mixed",
      "primaryMuscleIds": [
        "rectus_abdominis",
        "obliques",
        "transversus_abdominis"
      ],
      "secondaryMuscleIds": [
        "deltoid_anterior"
      ],
      "stabilizerMuscleIds": [
        "shoulder_stabilizers",
        "gluteus_maximus"
      ],
      "sourceRefs": [
        "A",
        "U",
        "L"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Mixed: alternating shoulder flexion and trunk anti-rotation/extension; total duration retained."
      ]
    },
    {
      "exerciseId": "cali-53",
      "activityKind": "mobility",
      "resistanceKind": "bodyweight",
      "movementPattern": "shoulder_circumduction",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [],
      "sourceRefs": [
        "A",
        "L",
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Shoulder circumduction; mobility target shoulder girdle."
      ]
    },
    {
      "exerciseId": "cali-54",
      "activityKind": "mobility",
      "resistanceKind": "bodyweight",
      "movementPattern": "scapular_mobility",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [],
      "sourceRefs": [
        "A",
        "L",
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Scapular elevation/retraction/depression; mobility target shoulder girdle."
      ]
    },
    {
      "exerciseId": "cali-55",
      "activityKind": "mobility",
      "resistanceKind": "bodyweight",
      "movementPattern": "gentle_trunk_rotation",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [],
      "sourceRefs": [
        "A",
        "L",
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Gentle trunk rotation; target trunk."
      ]
    },
    {
      "exerciseId": "cali-56",
      "activityKind": "mobility",
      "resistanceKind": "bodyweight",
      "movementPattern": "pelvic_circumduction",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [],
      "sourceRefs": [
        "A",
        "L",
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Pelvic circumduction; target hip/trunk."
      ]
    },
    {
      "exerciseId": "cali-57",
      "activityKind": "mobility",
      "resistanceKind": "bodyweight",
      "movementPattern": "hip_swing",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [],
      "sourceRefs": [
        "A",
        "L",
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Dynamic hip swing; target hip flexors/extensors."
      ]
    },
    {
      "exerciseId": "cali-58",
      "activityKind": "mobility",
      "resistanceKind": "bodyweight",
      "movementPattern": "hip_flexion_mobility",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [],
      "sourceRefs": [
        "A",
        "L",
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Hip flexion mobility; target gluteal region of lifted leg."
      ]
    },
    {
      "exerciseId": "cali-59",
      "activityKind": "mobility",
      "resistanceKind": "bodyweight",
      "movementPattern": "hip_hinge_stretch",
      "jointClass": "not_applicable",
      "contractionKind": "unknown",
      "primaryMuscleIds": [],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [],
      "sourceRefs": [
        "A",
        "L",
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Stretch target hamstrings/back; stretched muscle is not prime mover."
      ]
    },
    {
      "exerciseId": "cali-60",
      "activityKind": "mobility",
      "resistanceKind": "bodyweight",
      "movementPattern": "quadriceps_stretch",
      "jointClass": "not_applicable",
      "contractionKind": "unknown",
      "primaryMuscleIds": [],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [],
      "sourceRefs": [
        "A",
        "L",
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Stretch target quadriceps; not knee-extension strength work."
      ]
    },
    {
      "exerciseId": "cali-61",
      "activityKind": "mobility",
      "resistanceKind": "bodyweight",
      "movementPattern": "hip_external_rotator_stretch",
      "jointClass": "not_applicable",
      "contractionKind": "unknown",
      "primaryMuscleIds": [],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [],
      "sourceRefs": [
        "A",
        "L",
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Stretch target gluteal/external rotator region; not strength set."
      ]
    },
    {
      "exerciseId": "cali-62",
      "activityKind": "mobility",
      "resistanceKind": "bodyweight",
      "movementPattern": "pectoral_stretch",
      "jointClass": "not_applicable",
      "contractionKind": "unknown",
      "primaryMuscleIds": [],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [],
      "sourceRefs": [
        "A",
        "L",
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Stretch target pec/anterior shoulder; not strength set."
      ]
    },
    {
      "exerciseId": "cali-63",
      "activityKind": "mobility",
      "resistanceKind": "bodyweight",
      "movementPattern": "gentle_spinal_rotation",
      "jointClass": "not_applicable",
      "contractionKind": "unknown",
      "primaryMuscleIds": [],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [],
      "sourceRefs": [
        "A",
        "L",
        "U"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Gentle spinal rotation; target trunk; not strength set."
      ]
    },
    {
      "exerciseId": "cali-64",
      "activityKind": "breathing",
      "resistanceKind": "bodyweight",
      "movementPattern": "breathing",
      "jointClass": "not_applicable",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "diaphragm"
      ],
      "secondaryMuscleIds": [],
      "stabilizerMuscleIds": [],
      "sourceRefs": [
        "A"
      ],
      "reviewStatus": "anatomy_inference",
      "limitations": [
        "Breathing; diaphragm; breaths, not strength repetitions."
      ]
    },
    {
      "exerciseId": "cardio-treadmill-walk",
      "activityKind": "cardio",
      "resistanceKind": "cardio",
      "movementPattern": "gait",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "gluteus_maximus",
        "quadriceps",
        "soleus",
        "gastrocnemius"
      ],
      "secondaryMuscleIds": [
        "hip_flexors",
        "hamstrings",
        "gluteus_medius"
      ],
      "stabilizerMuscleIds": [
        "core"
      ],
      "sourceRefs": [
        "L",
        "A",
        "W"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Pace, incline and gait phase affect contribution; no measured rank or strength-set conversion."
      ]
    },
    {
      "exerciseId": "cardio-treadmill-run",
      "activityKind": "cardio",
      "resistanceKind": "cardio",
      "movementPattern": "gait",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "gluteus_maximus",
        "quadriceps",
        "soleus",
        "gastrocnemius"
      ],
      "secondaryMuscleIds": [
        "hip_flexors",
        "hamstrings",
        "gluteus_medius"
      ],
      "stabilizerMuscleIds": [
        "core"
      ],
      "sourceRefs": [
        "L",
        "A",
        "W"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Pace, incline and gait phase affect contribution; no measured rank or strength-set conversion."
      ]
    },
    {
      "exerciseId": "cardio-bike",
      "activityKind": "cardio",
      "resistanceKind": "cardio",
      "movementPattern": "cycling",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "quadriceps",
        "gluteus_maximus"
      ],
      "secondaryMuscleIds": [
        "hamstrings",
        "gastrocnemius",
        "soleus"
      ],
      "stabilizerMuscleIds": [
        "core"
      ],
      "sourceRefs": [
        "L",
        "A"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Pedal geometry and resistance vary."
      ]
    },
    {
      "exerciseId": "cardio-stairmaster",
      "activityKind": "cardio",
      "resistanceKind": "cardio",
      "movementPattern": "step_ascent",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "quadriceps",
        "gluteus_maximus"
      ],
      "secondaryMuscleIds": [
        "gastrocnemius",
        "soleus",
        "hamstrings"
      ],
      "stabilizerMuscleIds": [
        "core"
      ],
      "sourceRefs": [
        "L",
        "A"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Step height and hand support vary."
      ]
    },
    {
      "exerciseId": "cardio-elliptical",
      "activityKind": "cardio",
      "resistanceKind": "cardio",
      "movementPattern": "elliptical_gait",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "quadriceps",
        "gluteus_maximus"
      ],
      "secondaryMuscleIds": [
        "hamstrings",
        "gastrocnemius",
        "soleus"
      ],
      "stabilizerMuscleIds": [
        "core"
      ],
      "sourceRefs": [
        "L",
        "A"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Moving handles may involve upper limbs; configuration unknown."
      ]
    },
    {
      "exerciseId": "cardio-rowing",
      "activityKind": "cardio",
      "resistanceKind": "cardio",
      "movementPattern": "rowing_ergometer",
      "jointClass": "multi",
      "contractionKind": "dynamic",
      "primaryMuscleIds": [
        "quadriceps",
        "gluteus_maximus",
        "latissimus",
        "scapular_retractors",
        "erector_spinae",
        "elbow_flexors"
      ],
      "secondaryMuscleIds": [
        "hamstrings"
      ],
      "stabilizerMuscleIds": [
        "core",
        "grip"
      ],
      "sourceRefs": [
        "L",
        "U",
        "A",
        "R"
      ],
      "reviewStatus": "conditional",
      "limitations": [
        "Leg drive, hip/trunk swing and arm pull are distinct stroke phases; grip stabilizes; no single rank or strength-set conversion."
      ]
    }
  ],
  "taxonomy": [
    {
      "id": "adductor_magnus",
      "label": "Mięsień przywodziciel wielki",
      "kind": "entity",
      "overlaps": []
    },
    {
      "id": "adductors",
      "label": "Przywodziciele biodra",
      "kind": "aggregate",
      "overlaps": [
        "adductor_magnus"
      ]
    },
    {
      "id": "anconeus",
      "label": "Mięsień łokciowy",
      "kind": "entity",
      "overlaps": []
    },
    {
      "id": "ankle_stabilizers",
      "label": "Stabilizacja stawu skokowego",
      "kind": "aggregate",
      "overlaps": []
    },
    {
      "id": "biceps_brachii",
      "label": "Mięsień dwugłowy ramienia",
      "kind": "entity",
      "overlaps": []
    },
    {
      "id": "brachialis",
      "label": "Mięsień ramienny",
      "kind": "entity",
      "overlaps": []
    },
    {
      "id": "brachioradialis",
      "label": "Mięsień ramienno-promieniowy",
      "kind": "entity",
      "overlaps": []
    },
    {
      "id": "core",
      "label": "Stabilizacja tułowia",
      "kind": "aggregate",
      "overlaps": [
        "rectus_abdominis",
        "obliques",
        "transversus_abdominis",
        "quadratus_lumborum",
        "erector_spinae"
      ]
    },
    {
      "id": "deltoid_anterior",
      "label": "Przednia część mięśnia naramiennego",
      "kind": "region",
      "overlaps": []
    },
    {
      "id": "deltoid_lateral",
      "label": "Boczna część mięśnia naramiennego",
      "kind": "region",
      "overlaps": []
    },
    {
      "id": "deltoid_posterior",
      "label": "Tylna część mięśnia naramiennego",
      "kind": "region",
      "overlaps": []
    },
    {
      "id": "diaphragm",
      "label": "Przepona",
      "kind": "entity",
      "overlaps": []
    },
    {
      "id": "elbow_flexors",
      "label": "Zginacze łokcia",
      "kind": "aggregate",
      "overlaps": [
        "biceps_brachii",
        "brachialis",
        "brachioradialis"
      ]
    },
    {
      "id": "erector_spinae",
      "label": "Prostowniki grzbietu",
      "kind": "aggregate",
      "overlaps": []
    },
    {
      "id": "finger_flexors",
      "label": "Zginacze palców",
      "kind": "aggregate",
      "overlaps": []
    },
    {
      "id": "gastrocnemius",
      "label": "Mięsień brzuchaty łydki",
      "kind": "entity",
      "overlaps": []
    },
    {
      "id": "gluteus_maximus",
      "label": "Mięsień pośladkowy wielki",
      "kind": "entity",
      "overlaps": []
    },
    {
      "id": "gluteus_medius",
      "label": "Mięsień pośladkowy średni",
      "kind": "entity",
      "overlaps": []
    },
    {
      "id": "gluteus_minimus",
      "label": "Mięsień pośladkowy mały",
      "kind": "entity",
      "overlaps": []
    },
    {
      "id": "grip",
      "label": "Utrzymanie chwytu",
      "kind": "aggregate",
      "overlaps": [
        "finger_flexors"
      ]
    },
    {
      "id": "hamstrings",
      "label": "Mięśnie kulszowo-goleniowe",
      "kind": "aggregate",
      "overlaps": []
    },
    {
      "id": "hip_abductors",
      "label": "Odwodziciele biodra",
      "kind": "aggregate",
      "overlaps": [
        "gluteus_medius",
        "gluteus_minimus",
        "tensor_fasciae_latae"
      ]
    },
    {
      "id": "hip_flexors",
      "label": "Zginacze biodra",
      "kind": "aggregate",
      "overlaps": []
    },
    {
      "id": "infraspinatus",
      "label": "Mięsień podgrzebieniowy",
      "kind": "entity",
      "overlaps": []
    },
    {
      "id": "latissimus",
      "label": "Mięsień najszerszy grzbietu",
      "kind": "entity",
      "overlaps": []
    },
    {
      "id": "levator_scapulae",
      "label": "Mięsień dźwigacz łopatki",
      "kind": "entity",
      "overlaps": []
    },
    {
      "id": "obliques",
      "label": "Mięśnie skośne brzucha",
      "kind": "aggregate",
      "overlaps": []
    },
    {
      "id": "pec_clavicular",
      "label": "Część obojczykowa mięśnia piersiowego większego",
      "kind": "region",
      "overlaps": []
    },
    {
      "id": "pec_major",
      "label": "Mięsień piersiowy większy",
      "kind": "entity",
      "overlaps": [
        "pec_clavicular"
      ]
    },
    {
      "id": "quadratus_lumborum",
      "label": "Mięsień czworoboczny lędźwi",
      "kind": "entity",
      "overlaps": []
    },
    {
      "id": "quadriceps",
      "label": "Mięsień czworogłowy uda",
      "kind": "entity",
      "overlaps": []
    },
    {
      "id": "rectus_abdominis",
      "label": "Mięsień prosty brzucha",
      "kind": "entity",
      "overlaps": []
    },
    {
      "id": "rotator_cuff",
      "label": "Stożek rotatorów",
      "kind": "aggregate",
      "overlaps": [
        "supraspinatus",
        "infraspinatus",
        "teres_minor"
      ]
    },
    {
      "id": "scapular_retractors",
      "label": "Mięśnie cofające łopatki",
      "kind": "aggregate",
      "overlaps": [
        "trapezius",
        "trapezius_lower"
      ]
    },
    {
      "id": "scapular_stabilizers",
      "label": "Stabilizacja łopatek",
      "kind": "aggregate",
      "overlaps": [
        "trapezius",
        "trapezius_lower",
        "trapezius_upper",
        "serratus_anterior",
        "scapular_retractors",
        "levator_scapulae"
      ]
    },
    {
      "id": "serratus_anterior",
      "label": "Mięsień zębaty przedni",
      "kind": "entity",
      "overlaps": []
    },
    {
      "id": "shoulder_stabilizers",
      "label": "Stabilizacja obręczy barkowej",
      "kind": "aggregate",
      "overlaps": [
        "rotator_cuff",
        "scapular_stabilizers",
        "supraspinatus",
        "infraspinatus",
        "teres_minor"
      ]
    },
    {
      "id": "soleus",
      "label": "Mięsień płaszczkowaty",
      "kind": "entity",
      "overlaps": []
    },
    {
      "id": "supraspinatus",
      "label": "Mięsień nadgrzebieniowy",
      "kind": "entity",
      "overlaps": []
    },
    {
      "id": "tensor_fasciae_latae",
      "label": "Mięsień naprężacz powięzi szerokiej",
      "kind": "entity",
      "overlaps": []
    },
    {
      "id": "teres_major",
      "label": "Mięsień obły większy",
      "kind": "entity",
      "overlaps": []
    },
    {
      "id": "teres_minor",
      "label": "Mięsień obły mniejszy",
      "kind": "entity",
      "overlaps": []
    },
    {
      "id": "transversus_abdominis",
      "label": "Mięsień poprzeczny brzucha",
      "kind": "entity",
      "overlaps": []
    },
    {
      "id": "trapezius",
      "label": "Mięsień czworoboczny",
      "kind": "entity",
      "overlaps": [
        "trapezius_lower",
        "trapezius_upper"
      ]
    },
    {
      "id": "trapezius_lower",
      "label": "Dolna część mięśnia czworobocznego",
      "kind": "region",
      "overlaps": []
    },
    {
      "id": "trapezius_upper",
      "label": "Górna część mięśnia czworobocznego",
      "kind": "region",
      "overlaps": []
    },
    {
      "id": "triceps",
      "label": "Mięsień trójgłowy ramienia",
      "kind": "entity",
      "overlaps": []
    },
    {
      "id": "wrist_extensors",
      "label": "Prostowniki nadgarstka",
      "kind": "aggregate",
      "overlaps": []
    },
    {
      "id": "wrist_flexors",
      "label": "Zginacze nadgarstka",
      "kind": "aggregate",
      "overlaps": []
    },
    {
      "id": "wrist_stabilizers",
      "label": "Stabilizacja nadgarstka",
      "kind": "aggregate",
      "overlaps": [
        "wrist_flexors",
        "wrist_extensors"
      ]
    }
  ],
  "sources": [
    {
      "id": "U",
      "label": "OpenStax Anatomy & Physiology 2e, 11.5",
      "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/11-5-muscles-of-the-pectoral-girdle-and-upper-limbs"
    },
    {
      "id": "L",
      "label": "OpenStax Anatomy & Physiology 2e, 11.6",
      "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/11-6-appendicular-muscles-of-the-pelvic-girdle-and-lower-limbs"
    },
    {
      "id": "A",
      "label": "OpenStax Anatomy & Physiology 2e, 11.4",
      "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/11-4-axial-muscles-of-the-abdominal-wall-and-thorax"
    },
    {
      "id": "F",
      "label": "OpenStax Anatomy & Physiology 2e, 11.1",
      "url": "https://openstax.org/books/anatomy-and-physiology-2e/pages/11-1-interactions-of-skeletal-muscles-their-fascicle-arrangement-and-their-lever-systems"
    },
    {
      "id": "B",
      "label": "Rodríguez-Ridao et al. (2020)",
      "url": "https://pubmed.ncbi.nlm.nih.gov/33049982/"
    },
    {
      "id": "C",
      "label": "Kinoshita et al. (2023)",
      "url": "https://doi.org/10.3389/fphys.2023.1272106"
    },
    {
      "id": "W",
      "label": "Pandy and Andriacchi (2010)",
      "url": "https://pubmed.ncbi.nlm.nih.gov/20617942/"
    },
    {
      "id": "R",
      "label": "Concept2 — rowing technique",
      "url": "https://www.concept2.co.uk/training/rowing-technique"
    }
  ]
});
});
