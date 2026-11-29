# Architecture & Data Integrity — 4.6.1-alpha.2

Baseline `7503dad343633e958668c557ed6b70b4e3eec4a2` (4.6.0), characterization `99da51914dba181edca220461903d5b5d268836a`, workflow [46270660636](https://github.com/durart/moja-silownia/actions/runs/46270660636). Both surfaces reproduced AR-01 stale tab overwriting the primary snapshot (the old primary survived only in previous-valid) and AR-03 dashboard tonnage 330 versus validated included tonnage 100. Synthetic local data only.

| Finding | Disposition |
|---|---|
| AR-01 P0 | Confirmed by browser test; isolated preview adds exclusive Web Locks writer per storage namespace and snapshot guard before save, migration and recovery. No automatic history merge. Unsupported locks fail closed. |
| AR-02 P1 | 271 kB index.html, classic/ES modules and global state confirmed statically; no rewrite, extract writer responsibility only. |
| AR-03 P1 | Confirmed dashboard discrepancy. Reuse the existing ProgressCore volume and validSet predicates; exclude explicitly marked test sessions from dashboard tonnage/repetitions, not history, training count/time or safety evidence. Preserve warmup-inclusive gross tonnage; no new physiological metrics. |
| AR-04 P1 | Muscle-profile similarity in swapSuggestions confirmed statically, movement/equipment compatibility remains 4.9 scope. No functional defect reproduced in this release. |
| AR-05 P1 | savePlanRow overwrites at on editing confirmed statically; separate execution/record/edit times in 4.9 after characterization, no migration now. |
| AR-06 P1 | Same-origin logical isolation remains; keys/cache separate, not a security boundary. Distinct writer lock keys, no origin relocation without approval. |
| AR-07 P2 | Independent analyzer/resolver initialization in IMS/IPO/PCE confirmed statically. Benchmark before optimizing. |
| AR-08 P2 | Inventory contains 33 workflow definitions; historical gates and active trigger count require separate cleanup review, no workflow disabling or guard weakening. |

Runtime candidate `daa6667d3a8ecad6001cfbb7f97d6071b1242770`: preview only, v89 cache; production 4.6.0 remains pinned. Web Locks required for writes in the candidate; same-version tabs cooperate, older/noncooperating scripts cannot be prevented from writing, so close all old tabs before a future approved rollout. The guard rejects observed stale snapshots and does not guarantee atomicity against arbitrary noncooperating code. Export unsaved in-memory state before reloading after conflicts. No real data accessed. No approval to merge or publish. Pending full regression and acceptance; rollback to reviewed 4.6.0 runtime with a fresh cache generation, never clear history. No independent penetration testing.

Alpha.1 isolated gate 46271516872: unit regression 1377 total, 1376 passed, one real-document skip; browser startup and upgrade failed. Alpha.2 removes the incompatible new observation method, loads the existing ProgressCore before the classic dashboard script, restores synchronous UI rendering, logs storage startup failures, and versions the new writer asset. No weakening of acceptance criteria. Final evidence pending.

Alpha.2 gate 46271969151: real Chromium tests passed AR-01 (second tab, handover, stale external snapshot, unsupported locks) and AR-03 (100 kg×reps, 10 reps); storage recovery and compatibility passed. AR-04 reproduced: seed-0 horizontal_push suggests seed-1 horizontal_adduction. PCE regression correctly detected MojaAnalysisSessions ReferenceError during initial synchronous dashboard render. Alpha.3 loads the existing analysis-session script synchronously before dashboard initialization; new v90 cache, strict no-page-error assertion. Runtime `429ba93593ed158001ca8bdc180a152a07526bc1`. Final evidence pending.
