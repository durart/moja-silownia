# Junior Fitness 4.7.0 final release

Accepted preview baseline: d333143a92cdbeeff5c1dac0d077035ff51ac567. Production baseline: 4.6.1.
Only promote the two accepted Junior modules, Plans tile/panel, and versioned cache references. Both modules must be byte-identical to the accepted preview. Use existing graphics including seed-95.webp, without changing exercise IDs.

## Release gate
- All PR workflows pass; run entire Node test suite, browser regression, production/preview upgrade, rollback and security checks on a separate release branch.
- No changes to adult state schema, storage keys, IPE/IMS/ATV/IPO/PCE or exercise assets.
- Verify production and preview cache scopes and namespaces remain separate.
- Compare public baseline against accepted SHA before merge. After authorized deployment compare public assets, including versioned Junior modules and crunch image, against merged commit.
- No automatic merge or production deployment from release branch.

## Rollback
Restore accepted 4.6.1 production runtime with a new production cache identifier and preserve all localStorage keys; leave Junior history untouched even when 4.6.1 cannot display it. Re-upgrade restores access. Do not copy staging history into production. Junior export remains separate from adult backup; active unfinished Junior runs are not persisted.

## Android acceptance
Verify version 4.7.0, adult plans/history, full-width Junior tile, all ten exercises and three levels, completed history and export, crunch image online/offline, and independent adult analytics. Keep staging data separate.
