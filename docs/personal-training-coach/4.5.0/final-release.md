# 4.5.0 — Intelligent Plan Optimizer final release candidate

2026-11-29. Standard 1.5. User confirmed all five staging acceptance tests for 4.5.0-alpha.1. Accepted staging 6ee385bac74eab4029874f445a89be34eb653b70. Prior production 4.4.0 f432250b88a72b7e1083fe5ca65cf46bbd383b4f. Runtime promotion fb5a612396cc5a82a443cccd06fc29ed46bebc5e.

Promote exactly the accepted IPO core, UI and CSS; only version, shell identity, cache and documentation change. Separate storage keys remain unchanged. No schema migration, automatic training modifications or new dependencies. Full regression, exact complete runtime trees, browser tests on both surfaces, failed preview precache, real 4.4.0 production upgrade/rollback, accepted alpha.1 preview upgrade/rollback and importer audit are mandatory before requesting production approval. Public asset verification runs only after separately authorized publication; now includes all three IPO assets.

Rollback: restore the verified prior 4.4.0 runtime with a distinct fresh cache generation, preserve production storage and user-created data, verify offline and public version before closure; no reset, deletion, or deployment without approval. Local fixture data only. No independent clinical validation or penetration test; heuristic guidance, explicit user-entered schedule and transient state remain limitations.
