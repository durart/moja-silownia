# Architecture Review — 4.2.0 v0.2
Baseline 9f4389c07182c194ae2a4361abb089f3a348b7e3, reviewed f2ce73f20ee83299acae31f3f5c1053233c56e21, standard 1.5. Documentation only. Conditional GO for isolated implementation after explicit approval; not deployment authorization. All 173 reviewed, original 53 conditional and 7 needs_review considered. No independent professional/experimental validation.

## Findings
| ID | Severity | Disposition | Correction |
|---|---|---|---|
| AR-01 | High | Corrected | Canonical status and caveats synchronized, raw metadata retained |
| AR-02 | High | Corrected | Separate joint count and contraction; Pallof mixed, holds not_applicable |
| AR-03 | High | Corrected | Unknown Smith/Hammer trajectory; exact technique resolves seed-39 hip hinge and seed-68 elbow extension |
| AR-04 | High | Corrected | Hip flexors move thigh, abdominal dynamic role conditional on pelvic curl |
| AR-05 | Medium | Corrected | Aggregate overlap, locomotion phases, mobility and stretching |
| AR-06 | High | Design clarification | Inject existing canonical resolver; unavailable dependency graceful, no duplicate aliases |
| AR-07 | High | Design clarification | Strict static validator; unknown/custom runtime graceful; compare identical existing normalization and no added writes |
| AR-08 | Medium | Corrected | Evidence distinctions W/R, no claim of exercise-specific validation |
| AR-09 | Medium | Safely deferred | Five remaining needs_review, generic only; no geometry guess or unit conversion |
| AR-10 | Medium | Residual | No independent professional review, no physical device test or full systematic review |

## Metrics
{"rows":173,"unique":173,"canonical":167,"counts":{"anatomy_inference":103,"conditional":65,"needs_review":5},"edits":54,"tax":50,"originalSpecial":60,"invalid":[],"aliasMismatch":[],"overlap":[]}. All 173 got separate contraction axis. Review statuses reflect evidence and scope, not pass/fail of scientific trial. All 12 ADR remain proposed, recommendation accept scope; 80 scenarios reviewed, no execution. See appended HLD/LLD/ADR/test-matrix clarifications.

## Original 53 conditional and 7 unresolved — individual dispositions
| ID | Original | Final | Action | Rationale |
|---|---|---|---|---|
| seed-1 | conditional | conditional | retained | Conditional limitation retained: Machine trajectory and elbow support vary; no dynamic triceps role. |
| seed-2 | conditional | conditional | retained | Conditional limitation retained: Machine path/handle conditional. |
| seed-12 | needs_review | needs_review | revised | Retain generic plantarflexion.  |
| seed-16 | conditional | conditional | retained | Conditional limitation retained: Incline angle unknown; no numeric regional dominance. |
| seed-17 | conditional | conditional | retained | Conditional limitation retained: Incline angle and weight convention unknown. |
| seed-18 | conditional | conditional | retained | Conditional limitation retained: Machine incline/trajectory unknown. |
| seed-19 | conditional | conditional | retained | Conditional limitation retained: No dynamic elbow extension; shoulder path conditional. |
| seed-20 | conditional | conditional | retained | Conditional limitation retained: Cable line and arm path conditional. |
| seed-23 | needs_review | needs_review | revised | Suppress unproven angle.  |
| seed-24 | conditional | conditional | retained | Conditional limitation retained: Forward lean; pec emphasis conditional. |
| seed-25 | conditional | conditional | retained | Conditional limitation retained: Feet elevated; shoulder angle changes, not a measured regional allocation. |
| seed-27 | conditional | conditional | retained | Conditional limitation retained: Supinated grip; elbow flexor contribution conditional. |
| seed-28 | conditional | conditional | retained | Conditional limitation retained: Assisted load; displayed kg represents assistance, not external resistance. |
| seed-30 | conditional | conditional | retained | Conditional limitation retained: Neutral grip; machine/attachment differs. |
| seed-32 | conditional | conditional | retained | Conditional limitation retained: Unsupported torso; erectors stabilize. |
| seed-33 | conditional | conditional | retained | Conditional limitation retained: One arm; support configuration unspecified. |
| seed-34 | conditional | conditional | retained | Conditional limitation retained: Chest support reduces trunk demand; no numerical estimate. |
| seed-35 | conditional | conditional | retained | Conditional limitation retained: Wide grip; elbow path can emphasize posterior deltoid/scapular retraction. |
| seed-36 | needs_review | needs_review | revised | Suppress unproven trajectory.  |
| seed-37 | conditional | conditional | retained | Conditional limitation retained: Machine arc varies; shoulder extension, no automatic biceps role. |
| seed-38 | conditional | conditional | retained | Conditional limitation retained: Shoulder angle/arc alters pec versus lat contribution; relative primary role conditional. |
| seed-39 | needs_review | conditional | revised | Resolved intended hip movement from exact instruction.  |
| seed-40 | conditional | conditional | retained | Conditional limitation retained: Seated, dumbbell load convention unknown. |
| seed-41 | conditional | conditional | retained | Conditional limitation retained: Seated, path/grip conditional. |
| seed-42 | conditional | conditional | retained | Conditional limitation retained: Machine angle/path conditional. |
| seed-48 | conditional | conditional | revised | Do not assert external rotation always.  |
| seed-58 | conditional | conditional | retained | Conditional limitation retained: Cable height/upper arm position unspecified. |
| seed-62 | conditional | conditional | retained | Conditional limitation retained: Overhead; long head length differs; no isolated head claim. |
| seed-64 | conditional | conditional | retained | Conditional limitation retained: Lying; upper arm angle affects length. |
| seed-65 | conditional | conditional | retained | Conditional limitation retained: Seated; upper arm angle affects length. |
| seed-67 | conditional | conditional | retained | Conditional limitation retained: Dip torso angle affects contribution; canonical for cali-11. |
| seed-68 | needs_review | conditional | revised | Resolved intended elbow action from exact instruction.  |
| seed-69 | conditional | conditional | retained | Conditional limitation retained: Smith stance and bar path conditional. |
| seed-70 | conditional | conditional | retained | Conditional limitation retained: Hack machine angle and foot placement conditional. |
| seed-71 | conditional | conditional | retained | Conditional limitation retained: Squat depth/stance conditional. |
| seed-81 | conditional | conditional | retained | Conditional limitation retained: Machine pad/trajectory conditional. |
| seed-85 | conditional | conditional | retained | Conditional limitation retained: Knee extended; study supports greater gastrocnemius hypertrophy vs seated. |
| seed-86 | conditional | conditional | retained | Conditional limitation retained: Knee position and cable line conditional. |
| seed-89 | conditional | conditional | revised | Hip flexors move thigh; dynamic abdominal contribution conditional on pelvic curl. Retain grip and scapular stabilization.  |
| seed-90 | conditional | conditional | revised | Hip flexors move thigh; dynamic abdominal contribution conditional on pelvic curl. No guaranteed abdominal prime mover.  |
| seed-92 | conditional | conditional | retained | Conditional limitation retained: Rotation amplitude and hip position vary. |
| seed-94 | conditional | conditional | revised | Pallof not wholly isometric.  |
| seed-100 | needs_review | needs_review | revised | Retain generic ankle action.  |
| seed-101 | conditional | conditional | retained | Conditional limitation retained: Single-leg standing; support conditional. |
| cali-01 | conditional | conditional | retained | Conditional limitation retained: Hands elevated; no inferred exact bench angle. |
| cali-05 | conditional | conditional | retained | Conditional limitation retained: Asymmetric loading; do not infer side unit. |
| cali-07 | conditional | conditional | retained | Conditional limitation retained: Elastic assistance despite bodyweight equipment label; no kg conversion. |
| cali-11 | conditional | conditional | revised | Canonical role/status/limitation synchronized. |
| cali-15 | conditional | conditional | retained | Conditional limitation retained: Support/assistance not quantified; no kg conversion. |
| cali-21 | needs_review | needs_review | revised | Defer measurement mismatch.  |
| cali-31 | conditional | conditional | retained | Conditional limitation retained: Prone arc; roles vary through range. |
| cali-39 | conditional | conditional | revised | Avoid stretch as contraction.  |
| cali-40 | conditional | conditional | retained | Conditional limitation retained: No jump; multi-phase conditioning. |
| cali-44 | conditional | conditional | retained | Conditional limitation retained: Power/ballistic movement; resistance classification conditional on intended use. |
| cali-48 | conditional | conditional | revised | Restrict role claim to phase.  |
| cardio-treadmill-run | conditional | conditional | revised | Phase-dependent gait; ankle contribution not merely incidental. Explicit phase uncertainty.  |
| cardio-bike | conditional | conditional | retained | Conditional limitation retained: Pedal geometry and resistance vary. |
| cardio-stairmaster | conditional | conditional | retained | Conditional limitation retained: Step height and hand support vary. |
| cardio-elliptical | conditional | conditional | retained | Conditional limitation retained: Moving handles may involve upper limbs; configuration unknown. |
| cardio-rowing | conditional | conditional | revised | Phase-dependent role using manufacturer technique.  |

## Other 113 original inference records
| ID | Original | Final | Action | Rationale |
|---|---|---|---|---|
| seed-0 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-3 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-4 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-5 | anatomy_inference | anatomy_inference | revised | Separate cuff member and stabilization function.  |
| seed-6 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-7 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-8 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-9 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-10 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-11 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-13 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-14 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-15 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-21 | anatomy_inference | conditional | revised | Regional emphasis only hypothesis, not confirmed.  |
| seed-22 | anatomy_inference | conditional | revised | Regional emphasis only hypothesis, not confirmed.  |
| seed-26 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-29 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-31 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-43 | anatomy_inference | anatomy_inference | revised | Separate cuff member and stabilization function.  |
| seed-44 | anatomy_inference | anatomy_inference | revised | Separate cuff member and stabilization function.  |
| seed-45 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-46 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-47 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-49 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-50 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-51 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-52 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-53 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-54 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-55 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-56 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-57 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-59 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-60 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-61 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-63 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-66 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-72 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-73 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-74 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-75 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-76 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-77 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-78 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-79 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-80 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-82 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-83 | anatomy_inference | anatomy_inference | revised | Classify intended moving major joint.  |
| seed-84 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-87 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-88 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-91 | anatomy_inference | anatomy_inference | revised | Remove aggregate redundancy.  |
| seed-93 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-95 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-96 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-97 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-98 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| seed-99 | anatomy_inference | conditional | revised | Explicit variant uncertainty.  |
| seed-102 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| cali-02 | anatomy_inference | anatomy_inference | revised | Canonical role/status/limitation synchronized. |
| cali-03 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| cali-04 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| cali-06 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| cali-08 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| cali-09 | anatomy_inference | anatomy_inference | revised | Canonical role/status/limitation synchronized. |
| cali-10 | anatomy_inference | conditional | revised | Canonical role/status/limitation synchronized. |
| cali-12 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| cali-13 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| cali-14 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| cali-16 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| cali-17 | anatomy_inference | anatomy_inference | revised | Include leg hold demand.  |
| cali-18 | anatomy_inference | anatomy_inference | revised | Canonical role/status/limitation synchronized. |
| cali-19 | anatomy_inference | conditional | revised | Canonical role/status/limitation synchronized. |
| cali-20 | anatomy_inference | anatomy_inference | revised | Separate holding roles.  |
| cali-22 | anatomy_inference | anatomy_inference | revised | Remove redundant scapular aggregate.  |
| cali-23 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| cali-24 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| cali-25 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| cali-26 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| cali-27 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| cali-28 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| cali-29 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| cali-30 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| cali-32 | anatomy_inference | anatomy_inference | revised | Trunk stabilization not dynamic extension.  |
| cali-33 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| cali-34 | anatomy_inference | anatomy_inference | revised | No duplicate core aggregate.  |
| cali-35 | anatomy_inference | conditional | revised | Phase-dependent gait; ankle contribution not merely incidental. Preserve task and unit.  |
| cali-36 | anatomy_inference | conditional | revised | Phase-dependent gait; ankle contribution not merely incidental. Preserve task and unit.  |
| cali-37 | anatomy_inference | anatomy_inference | revised | Distinguish stepping from jumping.  |
| cali-38 | anatomy_inference | anatomy_inference | revised | Correct abdominal role.  |
| cali-41 | anatomy_inference | anatomy_inference | revised | Describe mobility individually without inferred prime movers.  |
| cali-42 | anatomy_inference | conditional | revised | Phase-dependent gait; ankle contribution not merely incidental. No hypertrophy claim.  |
| cali-43 | anatomy_inference | conditional | revised | Explicit jump role.  |
| cali-45 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| cali-46 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| cali-47 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| cali-49 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| cali-50 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| cali-51 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| cali-52 | anatomy_inference | anatomy_inference | revised | Separate contraction and measurement.  |
| cali-53 | anatomy_inference | anatomy_inference | revised | Describe mobility individually without inferred prime movers.  |
| cali-54 | anatomy_inference | anatomy_inference | revised | Describe mobility individually without inferred prime movers.  |
| cali-55 | anatomy_inference | anatomy_inference | revised | Describe mobility individually without inferred prime movers.  |
| cali-56 | anatomy_inference | anatomy_inference | revised | Describe mobility individually without inferred prime movers.  |
| cali-57 | anatomy_inference | anatomy_inference | revised | Describe mobility individually without inferred prime movers.  |
| cali-58 | anatomy_inference | anatomy_inference | revised | Describe mobility individually without inferred prime movers.  |
| cali-59 | anatomy_inference | anatomy_inference | revised | Describe mobility individually without inferred prime movers.  |
| cali-60 | anatomy_inference | anatomy_inference | revised | Describe mobility individually without inferred prime movers.  |
| cali-61 | anatomy_inference | anatomy_inference | revised | Describe mobility individually without inferred prime movers.  |
| cali-62 | anatomy_inference | anatomy_inference | revised | Describe mobility individually without inferred prime movers.  |
| cali-63 | anatomy_inference | anatomy_inference | revised | Describe mobility individually without inferred prime movers.  |
| cali-64 | anatomy_inference | anatomy_inference | retained | Qualitative role retained for stated movement; no numeric or experimental claim. |
| cardio-treadmill-walk | anatomy_inference | conditional | revised | Phase-dependent gait; ankle contribution not merely incidental. Explicit phase uncertainty.  |

Remaining five safe generic records: seed-12/100 knee angle, seed-23 bench angle, seed-36 machine path, cali-21 measurement mismatch. Two resolved intended actions remain conditional. No physical equipment assumptions. Delavier scans unavailable, no independent reviewer. No runtime tests executed. Next: approve design, characterize baseline, implement isolated preview only, then full regression and separately authorized staging and production.
