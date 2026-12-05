# RC.3 — prerelease notes

**Version:** 0.3.0-rc.3  
**Verified engineering snapshot:** [9fb536049c162824ebcc0c2a136e04b8fb0dfd17](https://github.com/Mthethwa-one/open-finance-toolkit/commit/9fb536049c162824ebcc0c2a136e04b8fb0dfd17)  
**GitHub prerelease:** [v0.3.0-rc.3](https://github.com/Mthethwa-one/open-finance-toolkit/releases/tag/v0.3.0-rc.3)  
**Status:** Conditional GO for educational and developer review. Not approved for production statutory use.

## What is available

- Double-entry journals, period trial balance, open items and control-account reconciliation.
- Bounded bank reconciliation suggestions, period and comparative reporting, payroll arithmetic and asset schedules.
- Financial mathematics and investment risk utilities.
- Dated South African tax reference estimates with explicit exclusions.

## Verified evidence

[Hosted workflow 47566294390](https://github.com/Mthethwa-one/open-finance-toolkit/actions/runs/47566294390) passed 107 tests on each of Node 22 and 24; zero failures, skips or dependency vulnerabilities. The synthetic accounting lifecycle and clean consumer installation passed. Both hosted jobs reported a 30.5 kB package and SHA-256:

`68cd06d144ccd06e513e1e6939a0e8f35113767d28445952b45d4d9740524fb8`

A separate local report listed `1256a1742b3f83e311678a5a5ccedcc8c6b9de4c6388b04a9b6b83be20679256`. Its archive and toolchain metadata have not been supplied. Do not treat these hashes as equivalent or claim cross-environment reproducibility. The hosted digest applies to the pinned engineering snapshot, not later documentation changes.

## Install and learn

Follow [Getting started](getting-started.md), the [worked case](worked-example.md), and [API guide](api-guide.md). The package is marked private to prevent accidental npm publishing; the GitHub source itself is public and MIT-licensed.

## Exclusions and known limitations

No complete statutory PAYE withholding, medical-credit calculation, statutory filings, IFRS financial statements, certified professional review, secure production storage, multicurrency settlement or automatic bank posting. Number-valued finance utilities are approximate; monetary bookkeeping uses bigint minor units.

No formal external accounting or security certification is implied. Technical review of the numerical correction is recorded in [PR #11](https://github.com/Mthethwa-one/open-finance-toolkit/pull/11). New distribution artifacts still require exact-commit verification and maintainer review.

## Distribution checklist

- [x] Public repository and licence
- [x] Engineering snapshot and hosted verification
- [x] Source install instructions and executable worked case
- [x] Review final release documentation
- [x] Document bounded same-toolchain reproducibility and the unresolved historical cross-environment archive difference; see [reproducibility findings](reproducibility.md)
- [x] Create GitHub prerelease tag `v0.3.0-rc.3` and notes on the approved commit
- [ ] Enable GitHub Pages; owner action remains required because the available GitHub integration cannot administer Pages
- [ ] Collect genuine feedback
- [ ] npm distribution (separate owner approval required)

No claim of programme eligibility or adoption metrics is made.
