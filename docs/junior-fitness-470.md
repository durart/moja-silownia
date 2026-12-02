# Moja Siłownia 4.7.0-alpha.1 — Junior Fitness

## HLD
The Plans hub gains a fourth tile, Junior, for supervised ages 8–12. A single reusable bodyweight circuit offers three manually selected difficulty levels. Junior never enters the adult workout pipeline, program history, progression, stimulus, adaptive volume, optimizer, or coach. No names, birth dates, body weight, health measurements or cloud transfers are required.

## LLD
- `preview/index.html`: adds a sibling panel and lazy mounts the UI.
- `preview/modules/junior-core.js`: defines ten stable exercises, maps level to the existing circuit engine, supports skipping without recording a completed set, validates summaries and provides an isolated storage adapter.
- `preview/modules/junior-ui.js`: static text and safe DOM APIs, exercise instructions, existing cached graphics and dedicated schematic illustrations for two movements, controls for repetitions/timers/rest/skip, and local history with JSON export.
- `preview/sw.js`: adds two versioned scripts and increments preview shell cache only.

The existing `MojaCircuitCore` builds and executes the circuit. Each round includes eleven executable exercise steps because standing balance has two timed sides. Between movements: 60 seconds; between rounds: 90 seconds. Levels use one, two or three rounds. The UI defaults to one round, requires adult supervision confirmation and avoids performance rankings.

## ADR — isolated history instead of adult session type
Status: proposed for staging. Store validated completed-run summaries as immutable independent localStorage entries under `<environment-key>:junior:<uuid>`. Separate keys prevent Junior history from affecting adult analytics and avoid migration of existing data. The stage and production namespaces differ. Repeated identical writes are idempotent; conflicting writes and corrupt history produce an error rather than overwriting. The active run is in memory; reload or close loses unsaved progress, and the UI explicitly warns about this. Completed history survives reload. Export Junior history separately; adult JSON backups do not include it. No import or reset feature is added in this iteration.

## Test matrix
| Requirement | Verification |
| --- | --- |
| Ten movements, levels, repetition and timer targets | junior.test.cjs |
| Pause, resume, skipping without fabricated records | junior.test.cjs; junior-browser.cjs |
| Separate data, idempotency, invalid input and quota failure | junior.test.cjs |
| Mobile tile, completed history and export | junior-browser.cjs |
| Offline, reload, cancellation and no adult workout changes | junior-browser.cjs |
| Exact preview runtime and unchanged production | verify-staging-release.cjs |
| Existing app and PWA upgrade/rollback | existing regression workflows |

## Rollback
Preview changes are additive; revert only the approved preview runtime to the baseline and use a new preview shell cache identifier. Preserve all adult and Junior storage keys. Existing adult history requires no schema migration. The production shell and all production runtime files remain untouched by the staging candidate.

## Manual acceptance
1. On Android open Plans > Junior; inspect ten movements and all three levels.
2. Run one circuit, verify repetition count, timed sides, pause and rests.
3. Skip an exercise; finish a circuit; verify separate history and no adult workout changes.
4. Reload and verify completed history; export Junior JSON.
5. After cache installation, enable airplane mode and verify Junior entry and exercise controls.
6. Verify existing adult training plans, program history and recommendations remain unchanged.
