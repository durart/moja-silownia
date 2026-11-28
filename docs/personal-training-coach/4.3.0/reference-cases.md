# IMS v1 — reference cases and test contract
Baseline ed30cb10476eb5f4552ae03e1928a590a6d1c02d; stage 2, proposed, documentation only. Expected values are independent explicit examples cross-checked against the audited projection in the design-generation script. No runtime engine or automated test suite executed. These examples supplement the 50 acceptance scenarios in design.md, not a claim of 74 independently tested scenarios.

## Dynamic reference cases (18)
D/I are raw direct and indirect working set counts, E=D+0.5I; all rows assumed finalized, valid timestamp, reliable W and valid logged weight/reps appropriate to resistance, unless explicitly noted. A warmup in G01 is additional excluded row. Missing output groups have no mapped contribution in that example, not zero physiological activation. G11 exclusions: 4 withheld, 1 non-resistance; G12: 4 withheld; G13: 2 withheld; G14: 4 non-resistance. Conditional flags must survive detail/aggregation.
| ID | Case | Input ID × rows | Expected group: D/I/E |
| --- | --- | --- | --- |
| G01 | bench 3 + fly 2; 1 warmup excluded | seed-0 × 3; seed-1 × 2 | chest: 5/0/5; deltoid_anterior: 0/5/2.5; triceps: 0/3/1.5 |
| G02 | lat pulldown 3 + row 2 | seed-3 × 3; seed-4 × 2 | back: 5/0/5; elbow_flexors: 0/5/2.5; deltoid_posterior: 0/2/1 |
| G03 | lateral raises 3; no incidental back credit | seed-43 × 3 | deltoid_lateral: 3/0/3 |
| G04 | shoulder press 3 conditional | seed-40 × 3 | deltoid_anterior: 3/0/3; deltoid_lateral: 3/0/3; triceps: 3/0/3 |
| G05 | curl 3; elbow flexor overlap once | seed-6 × 3 | elbow_flexors: 3/0/3 |
| G06 | calf raises 3; both named muscles one bucket | seed-84 × 3 | calves: 3/0/3 |
| G07 | leg press 3 + leg curl 2 | seed-9 × 3; seed-11 × 2 | quadriceps: 3/0/3; glutes: 3/0/3; hip_adductors: 0/3/1.5; hamstrings: 2/0/2; calves: 0/2/1 |
| G08 | two distinct pushup alias rows | seed-13 × 1; cali-02 × 1 | chest: 2/0/2; triceps: 2/0/2; deltoid_anterior: 0/2/1 |
| G09 | assisted pullup and band pullup | seed-28 × 1; cali-07 × 1 | back: 2/0/2; elbow_flexors: 0/2/1 |
| G10 | hip raise dynamic, abs only stabilize | seed-89 × 2; cali-34 × 1 | hip_flexors: 3/0/3 |
| G11 | five unresolved / skill cases | seed-12 × 1; seed-23 × 1; seed-36 × 1; seed-100 × 1; cali-21 × 1 | no numeric result |
| G12 | mixed unquantified and ballistic | seed-91 × 1; seed-94 × 1; seed-98 × 1; cali-44 × 1 | no numeric result |
| G13 | pullover conservative | seed-37 × 2; seed-38 × 2 | back: 2/0/2 |
| G14 | cardio/mobility/breathing/conditioning | cardio-bike × 1; cali-60 × 1; cali-64 × 1; cali-48 × 1 | no numeric result |
| G15 | face pull direct back and posterior deltoid | seed-48 × 2 | back: 2/0/2; deltoid_posterior: 2/0/2; elbow_flexors: 0/2/1 |
| G16 | close grip bench + triceps extension | seed-66 × 2; seed-8 × 2 | chest: 2/0/2; triceps: 4/0/4; deltoid_anterior: 0/2/1 |
| G17 | combined squat calf rise, once each | cali-45 × 2 | quadriceps: 2/0/2; glutes: 2/0/2; calves: 2/0/2; hip_adductors: 0/2/1 |
| G18 | hip hinge mixed with stable trunk | seed-83 × 3 | hamstrings: 3/0/3; glutes: 3/0/3; hip_adductors: 0/3/1.5 |

## Timed reference cases (6)
All are valid explicit duration W rows. Direct/indirect seconds reported separately, NOT multiplied by 0.5. Counts per contributing group equal number of logged rows, not limb count. Dynamic E remains absent. T02 perSide is one recorded row of 40 s, never multiply; T03 switchHalfway 60 s total.
| ID | Exercise | Rows × logged seconds | Expected group: direct/indirect seconds |
| --- | --- | --- | --- |
| T01 | seed-14 | 2 × 45 | core: 90/0 |
| T02 | cali-49 | 1 × 40 | core: 40/0; glutes: 40/0 |
| T03 | cali-51 | 1 × 60 | quadriceps: 60/0; glutes: 60/0 |
| T04 | cali-20 | 1 × 30 | hip_flexors: 30/0; quadriceps: 0/30 |
| T05 | cali-52 | 1 × 45 | core: 45/0; deltoid_anterior: 0/45 |
| T06 | seed-99 | 1 × 40 | forearms: 40/0 |

## Observation and aggregation fixtures (implementation tests pending)
- V01: three valid bench W rows at RIR 0, 5, missing; fourth valid W invalid RIR 6; chest D=4, E=4, effort buckets 0–3=1, 4–5=1, missing=1, invalid=1. Valid RIR coverage 2/4. Triceps I=4, E=2; effort counts per contributing row, not equivalents. No up-to-failure bonus.
- V02: same bench W with unreliable=true, R warmup, conflicting type W/R, missing legacy type (valid): only legacy row contributes; excluded counts reconcile with all 4 rows.
- V03: negative/NaN/empty external load, zero external load (ambiguous), zero bodyweight valid, assistance recorded 40 kg valid as assistance. No kg conversion; only last two qualify given valid reps.
- V04: plank legacy reps 45 without explicit duration, typed seconds 45, typed seconds -1: only explicit 45 s qualifies, other two distinct exclusions. Non-resistance timed mobility never credited.
- V05: now=2026-11-28T12:00:00Z, 7-day inclusive start=2026-11-21T12:00:00Z. Current rows at start and now included; previous start=2026-11-14T12:00:00Z, previous end exclusive at current start. Future row excluded. Distinct local dates and sessions counted separately; inject dayKey and test DST.
- V06: 28-day 12 chest direct, 8 indirect -> 16 equivalents, average 4/week over fixed 28-day window, not per active week. Previous 0 -> no percentage delta.
- V07: unknown custom named identically to bench, malicious ID __proto__, known built-in deleted from mutable catalog; first two unavailable, third may resolve via immutable original ID with fallback flag. No writes or unsafe keys.
- V08: two rows same date/weight/reps, no stable unique row ID; preserve both, optional ambiguity flag. Alias distinct actual row preserved.
- V09: recovery session with 2 valid bench rows -> chest D=2 and recovery D=2; no automatic change to IPE or other existing metrics.
- V10: missing knowledge resolver -> unavailable, no numeric values, existing UI and logging unaffected. Empty history -> no logged data; mapped rows for another group -> no logged exposure for selected group.
- V11: side plank time and dynamic fly in same report: separate units, no summation. No conversion by planned target.
- V12: same imported synthetic baseline vs candidate: deep equal raw history, plans, fatigue, e1RM, weekly reports, IPE, swaps and atlas; only new read-only projection; no localStorage writes.
- V13: 10,000 rows benchmark core target <250 ms on documented CI hardware; no result yet. Test finite output, full count, no silent truncation, deterministic repeat.
- V14: 390/1100 px, keyboard, screen-reader labels, no color-only meaning, no duplicate dashboard mount; reload offline, failed precache retains prior SW and storage, exact 668 root files unchanged before staging release.
- V15: reconcile all 173 IDs / 167 canonical / 50 taxonomy, 62 conditional / 5 needs_review and six aliases. Reject missing/extra mapping or unknown enum. Validate new model/version and exact reference fixtures; preserve original 4.2.0 knowledge bundle.
