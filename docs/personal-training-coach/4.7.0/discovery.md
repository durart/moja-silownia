# 4.7.0 — Muscle Volume & Balance — discovery and domain contract

Baseline: d2b4b0e28679ef8d3587ec12735889414c5ddc64 (accepted 4.6.1). Standard 1.5. Roadmap 2.0. No deployment without explicit owner approval.

## HLD / responsibility
Extend the existing "Rozwój muskulatury" IMS report; no fourth dashboard or alternative stimulus calculation. IMS supplies observed 7/28-day windows for 15 groups; IPO supplies nominal/explicit weekly planned volume for a selected 7/14-day cycle; ATV alone may recommend volume adjustment given priority, readiness and history; IPE retains weight/repetition decisions. PCE remains coordination only. A pure read-only comparator consumes DTOs, not raw history or plans, and never persists or modifies state. No new dependency, data migration, external service, physiological target or diagnosis.

## LLD / ADR-047-01
Use equal units: dynamic equivalents as IMS defines them (direct + 0.5 indirect), 28-day values /4, IPO 14-day values /2. Present direct/indirect and timed seconds/series independently; never combine units or sum muscle groups as whole-body volume. Comparison is a descriptive difference from selected plan, not adherence verification (sessions not attributed to that plan) or evidence of deficient/excessive training. Missing recorded exposure is not proof of no exercise. Suppress numeric differences for incomplete history/plan, no dynamic evidence, recovery work, zero plan, unconfirmed nominal series or uncertain mappings. Show recorded values with quality labels. No automatic changes. Existing ATV safety and readiness gates remain authoritative, no new recommendation logic. Use explicit schedule context (not inferred A/B rotation); never imply current plan was followed historically.

## Package
1. Inventory, HLD/LLD/ADR and scenarios.
2. Pure comparator with validation, read-only contract and unit/integration tests.
3. Extend existing IMS panel, connect explicit IPO cycle and ATV review context, no duplicate dashboard.
4. Integration and security regression, mobile, data integrity/cache/offline/rollback; prove unchanged production tree.
5. Versioned alpha.1 candidate, exact-head CI and draft staging PR; request approval before merge/publish.

## Acceptance
All 15 groups, 7/28-day window alignment, 7/14-day plan normalization, direct/indirect preserved, timed separate, recovery and incomplete data guarded, zero vs missing distinction, immutable inputs/results, no schema writes, no unsafe automatic recommendation. Mobile UI must remain usable with missing engines and old histories. Existing tests must remain positive. No physical-device testing until staging approval. Current commit adds an unconnected preview-domain module only, not a released feature. Remaining: real IMS/IPO DTO integration, UI, complete release regression.