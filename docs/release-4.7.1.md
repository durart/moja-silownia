# 4.7.1 — Cross-Plan Progression Fix

Accepted staging: e79f2524eab73e5e2bf794b63ff6f8af8980cbf2 (PR #118), all six Android acceptance checks confirmed by owner. Production baseline 4.7.0. Promote only four byte-identical assistant modules, accepted workout summary, version and cache pins. No algorithm changes, schema migration, user data or new dependencies. Preserve separate storage namespaces and production service worker preview exclusion.

Release gate: full regression, security checks, exact runtime pinning, identical synthetic browser fixture in production and preview, upgrade from production 4.7.0 and accepted preview 4.7.1-alpha.2, offline and rollback. No merge or deployment without separate explicit approval.

Rollback: restore production 4.7.0 runtime from accepted staging baseline with a fresh production cache generation; retain production data and preview data independently. Verify backup import, active draft and Junior history. Do not copy staging data into production.

Acceptance: version 4.7.1, existing plans/history, swapped exercise target, standard history priority, recovery exclusion, no forced load increase, single explanation, offline and isolation. Residual risk: legacy equipment identity may not uniquely identify physical machines; real Android test follows authorized deployment.
