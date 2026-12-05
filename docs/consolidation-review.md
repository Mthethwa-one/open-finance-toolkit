# Consolidation review

Base: PR #5, c3b08e6058d93d70d8df4fbe0cff9ca22564d88b. Parallel candidate: PR #6, bc303ec1788b531077f6525dc20cd1dd827ead51. Both reported green hosted CI separately, but overlapping changes are not safe to merge independently.

## Selected integration
- Preserve #5 tax estimates and bounded grouped reconciliation, cash-flow fixes and reproducibility gates. Do not introduce a second statutory table or competing grouped matcher.
- Adapt #6 detailed payroll/payslip and period-report structures; add separate liability postings and reconcile both expected credits and debits.
- Add dated pre-close reporting, comparison, strict period lock validation and closing input checks.
- Add annualized PAYE estimate using existing published annual table bases rather than accumulating marginal slices. It is not payroll withholding.
- Add loan schedule, portfolio return and covariance validation, bounded dimensions, annuity future value, working capital and margin of safety. Multiple-IRR search from #6 is not carried over: fixed-grid sign-change search cannot establish all roots and requires stronger numerical review. Existing nonconventional IRR rejection remains.
- #6 fixed-grid IRR search, alternative statutory API names, alternative grouped matching and separate examples are not automatically integrated; review intended compatibility before superseding #6.

## Remaining review gates
Do not merge competing PRs independently. Review #5 and this dependent candidate together; after #5 is approved/merged, retarget this PR to main, verify exact updated merge candidate and run hosted CI. Preserve #6 as review evidence until all unique desired changes are reconciled. PR #4 compiler major update is separate. No stable release, npm publishing or tax/IFRS certification. Independent professional review remains mandatory; full statutory PAYE, detailed statutory exceptions, complete reporting and security audits are outstanding.

## Follow-up controls
PR #5 has merged; its main integration run 47562967421 passed. PR #6 is closed without merge. PR #7 now targets main. The one-to-one matcher requires mutual uniqueness rather than consuming shared records in input order, and bounds remain enforced even when callers supply options. Generated period-close journals are tagged; current-period closing journals must be excluded from pre-close reporting. A separate detailed payroll reconciliation compares each posting account and side to detect liability misclassification even if total debits and credits agree. These remain development candidates pending exact-head CI and independent review; no stable release or publication.
