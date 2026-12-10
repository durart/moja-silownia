# Moja Siłownia 4.7.3

Promotion of the reviewed 4.7.3-alpha.1 advisor presentation only. The four advisor and style assets match the reviewed preview byte for byte; the preview assets remain unchanged. Production retains its existing storage key and advice rules. No plan, history, schema or migration changes.

Production cache: `moja-silownia-shell-v104-4.7.3`. Preview remains independently scoped. For rollback, restore only the seven promoted production files from the previous production tree (4.7.2); give the rollback worker a fresh production-only cache name. Do not clear local storage or restore an older workout backup. Reverify offline and data isolation after any rollback.
