# 4.2.0 — test specification (80 proposed cases)
Baseline 9f4389c07182c194ae2a4361abb089f3a348b7e3; standard 1.5. NOT EXECUTED. Testy deterministyczne, dane syntetyczne. Każdy ID: fixture, expected result, exact SHA, actual, status i log. Testy anatomii weryfikują zgodność z zaakceptowaną macierzą, nie dowodzą fizjologii. Najpierw characterization baseline, potem nowa polityka, pełna regresja bez osłabiania istniejących asercji. Przypadki z wieloma wariantami mogą wymagać kilku asercji. 
| ID | Fixture / action | Expected |
|---|---|---|
| AN-01 | seed-0 flat bench | pec, triceps, anterior deltoid role; no numerical activation |
| AN-02 | seed-16/17 incline | incline distinct from flat; no inferred angle or dominance percentage |
| AN-03 | seed-1 pec deck | no dynamic elbow extension or triceps prime mover |
| AN-04 | seed-19 dumbbell fly | horizontal adduction distinct from push |
| AN-05 | seed-21/22 cable variants | direction preserved; regional emphasis conditional, never proven ranking |
| AN-06 | seed-5/43/44 lateral | lateral vs anterior deltoid; supraspinatus not duplicated through cuff aggregate; no dynamic triceps |
| AN-07 | seed-45 front raise | anterior deltoid distinct from lateral |
| AN-08 | seed-46/47/49 rear fly | posterior deltoid, scapular role; not shoulder press |
| AN-09 | seed-48 face pull | external rotation optional based on rope/arm path |
| AN-10 | seed-50 shrug | upper trapezius, scapular elevation, back group |
| AN-11 | seed-3/29 pulldown | vertical pull distinct from row |
| AN-12 | seed-4/32 horizontal row | horizontal pull; unsupported torso context |
| AN-13 | seed-31 straight arm pulldown | no dynamic elbow flexor primary/secondary |
| AN-14 | seed-37/38 pullover | extension roles and caveat; seed-39 intended hip hinge and seed-68 elbow extension per exact technique |
| AN-15 | seed-26/27 grips | distinct variant IDs; no forced head dominance |
| AN-16 | seed-55 hammer curl | neutral elbow flexion, brachialis/brachioradialis |
| AN-17 | seed-60/61 pushdown | triceps, anconeus; no exclusive triceps head |
| AN-18 | seed-62/63 overhead extension | position differs; no isolated head claim |
| AN-19 | seed-10 vs 11 | quadriceps knee extension vs hamstrings knee flexion |
| AN-20 | seed-79 vs 80 | adductors vs gluteal abductors; not generic leg extension |
| AN-21 | seed-83 Romanian deadlift | hip hinge, hamstrings/gluteal role, back stabilization |
| AN-22 | seed-84/85/102 calf | both calf muscles; seated vs standing knee context, no thigh mapping |
| AN-23 | seed-14/93 plank | holds jointClass not_applicable and contractionKind isometric; Pallof mixed; hip raise dynamic abdominal role conditional on pelvic curl |
| AN-24 | cali-59/60/64 stretch/breath | stretch targets or breathing diaphragm; no strength-role inference; gait/rowing phases not hypertrophy sets |
| CA-01 | all 103 seeds,64 cali,6 cardio | 173 unique source IDs, 167 canonical |
| CA-02 | 40 seed,64 cali explicit,63 fallback,6 separate | baseline counts reproduced |
| CA-03 | six known aliases | canonical role tuple, contraction/status and limitations agree; raw ID/name/unit retained; no new aliases |
| CA-04 | alias-only legacy catalogue | resolve canonical knowledge without rewriting alias record |
| CA-05 | canonical and alias in same session | two distinct raw sets retained |
| CA-06 | similar seed-84/102 | do not merge IDs |
| CA-07 | similar cali-50/seed-101 | do not merge IDs |
| CA-08 | custom same name as seed | unknown_custom, not name lookup |
| CA-09 | deleted custom historical exercise | raw preserved; safe unknown |
| CA-10 | unknown ID and blank id | unknown/blank user ID returns controlled unknown; unavailable dependency returns unavailable, no state writes |
| CA-11 | duplicate id/alias cycle/dangling canonical | reject knowledge candidate |
| CA-12 | exercise picker/atlas group count | unchanged existing category/filter behavior |
| DV-01 | unknown activityKind or resistanceKind | validator rejects enum |
| DV-02 | unknown muscle ID | validator rejects dangling reference |
| DV-03 | same exact ID in two role arrays | reject same exact ID in multiple roles; validate separate jointClass and contractionKind enums |
| DV-04 | parent and functional aggregate overlap | nonadditive display; named constituent and functional note, never duplicate independent contribution |
| DV-05 | missing source or invalid sourceRef | static built-in missing/invalid source fails build; unknown custom DTO can have empty sources |
| DV-06 | unsupported profile version | unsupported static bundle fails build; unavailable resolver graceful, no throw into workout or writes |
| DV-07 | seed-28/cali-07 assisted | separate assistance; no weight conversion |
| DV-08 | timed IDs seed-14/93/99, cali-17/20 | effective duration from baseline helper; cali-21 remains reps despite hold description |
| DV-09 | cali-35/36 cycle, cali-64 breaths | units preserved; not general reps |
| DV-10 | cali-51 switchHalfway, perSide duration/reps | preserve exact mode; no automatic doubling |
| HC-01 | 4.1.4 backup import into candidate | same baseline import normalization first; candidate equals baseline and knowledge read adds no writes |
| HC-02 | candidate export then 4.1.4 import | round-trip preserves newly logged results |
| HC-03 | legacy calf group and saved summary | prior normalization and numeric reporting identical for same baseline fixture; no new writes |
| HC-04 | alias and canonical in separate plan slots | plan order/targets unchanged |
| HC-05 | active workout with draft/manual edits | reload preserves draft and actual completed rows |
| HC-06 | legacy timed 99 reps | no conversion to seconds |
| HC-07 | completed timed 47 s, mode toggle | duration idempotent and raw unchanged |
| HC-08 | exercise unknown/deleted in old session | existing derived fallback behavior unchanged |
| HC-09 | invalid/truncated backup | controlled rejection and previous state preserved |
| HC-10 | snapshot of PR/e1RM and weekly report | actual baseline PR/e1RM, weekly reports, fatigue impulse/decay, similarity and plan muscles exact for same fixture |
| IP-01 | 40/45/50 kg pyramid | use accepted 4.1.4 fixture incl RIR/target/context; same 40/45/52.5 kg suggestion and 12 reps |
| IP-02 | one high reserve observation | same tentative status and reason |
| IP-03 | flat double progression | identical baseline decision |
| IP-04 | missing RIR and excessive equipment increment | same hold/review and reasons |
| IP-05 | pain, equipment and technique flags | same invalidation and no auto increase |
| IP-06 | manual edit of early set | same downstream correction, edited row protected |
| IP-07 | assisted seed-28 / unknown equipment | no unsafe automatic increase, unchanged baseline |
| IP-08 | recovery mode and stale draft restore | same protection and no unexpected increase |
| UI-01 | knowledge detail bench on 390 px | roles readable, no horizontal overflow |
| UI-02 | same detail on 1100 px | same semantics and no layout regression |
| UI-03 | conditional machine / needs_review | all five remaining needs_review safe generic roles and caveat; conditional limitations visible, no verified badge |
| UI-04 | custom unknown | clear fallback; existing manual log usable |
| UI-05 | mobility and cardio card | mobility target, breathing and phase-based cardio roles distinguish tasks; no misleading hypertrophy claim |
| UI-06 | keyboard/screen reader role labels | not color alone, focus order and accessible name |
| UI-07 | existing atlas front/back navigation | regions/colors/fatigue unchanged; optional detail links do not replace fatigue model |
| UI-08 | existing active workout interaction | no required new clicks or blocking dialog |
| SR-01 | all required new static assets and independent pins | artifact complete and hashes checked |
| SR-02 | successful upgrade from 4.1.4 with active data | new cache ready, old state preserved |
| SR-03 | partial cache/precache failure | partial precache/missing knowledge dependency retains logging/known-good worker, no mixed assets |
| SR-04 | offline reload details and workout | offline reload detail/workout, no new network after precache or storage writes on detail read |
| SR-05 | staging and production storage/cache sentinels in both directions | other surface unaffected; same-origin limitation documented |
| SR-06 | malicious __proto__/constructor and HTML in custom data | malicious __proto__/constructor, HTML and untrusted refs/URLs; no script injection or unsafe navigation |
| SR-07 | candidate-created training then rollback | data and old behavior retained, fresh cache, no clear |
| SR-08 | exact SHA root guard, deploy comparison, existing importer/security suites | exact SHA root guard, deploy comparison, existing importer/security suites; tamper fails; no deploy without explicit approval; PDF/DOCX valid and malformed cases |
## Execution gates
AN=24, CA=12, DV=10, HC=10, IP=8, UI=8, SR=8. Dodatkowo parametrized validation for each 173 definition and all 6 aliases; to nie dodatkowe wykonane testy. AN/CA/DV pure checks; HC/IP actual baseline and candidate modules; UI/SR Chromium at 390/1100 on both local candidate surfaces; actual public staging and production only after respective approvals. Compare pinned exact artifact. Keep prior 4.1.4 full suite and dedicated PDF/DOCX fixtures; new skip requires explicit documented justification, no CI weakening. 
Public acceptance proposal: version and 20+ key deployed assets exact; catalog and detail profile incl unknown; unchanged IPE pyramid + edit/safety; preserved timed and alias data; offline and isolation; update/rollback locally with synthetic state; public acceptance uses fresh isolated contexts, no real data. No claim about physical device. No execution in this documentation phase.

## Architecture Review v0.2 execution details
All 80 scenario IDs retained; 24 expectations clarified. Validate all 173 inventory records and six aliases before any runtime integration; 167 canonical records, exact baseline ID set. Check all original 53 conditional and seven ambiguous records for final status/limitation, plus newly conditional rows; five remaining generic cases, two resolved intended actions remain conditional. Compare actual functions/DOM and same existing normalization, no mocked baseline expectations for unchanged algorithms. Multiple assertions per scenario are not separately executed tests. No test code or execution in documentation phase.
