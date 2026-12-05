# Phase 2 validation and release gates

## Changes
- Correct generic progressive tax boundary and rounding; reject invalid VAT classification and excess deductions.
- Payroll journals omit zero postings and validate their double-entry structure.
- Direct cash flow allocates simple compound journals by actual counterposting; mixed-sign compound cases require explicit allocation instead of guessing.
- Bounded grouped matching returns candidates, signed differences, globally overlapping ambiguity and unmatched records. No automatic approval. Same-sign groups only, reference conflicts excluded, search/output limits throw rather than truncate silently. Use grouped matching rather than the legacy greedy one-to-one helper when shared candidates matter.
- Source-reviewed ZA reference estimates; only a clearly labelled annualized PAYE estimate is present, and statutory withholding remains disabled. See tax.md.
- Financial mathematics adds MIRR, conventional payback, discounted payback, perpetuity, CAPM, risk ratios, WACC, cash conversion cycle, bounded amortization, portfolio return/variance and additional working-capital utilities. Nonconventional IRR inputs are rejected rather than selecting an arbitrary root. Number-valued results are estimates, not integer-money postings.
- Consolidation adds pre-close period reporting, comparative periods, separate payroll liability postings, account-level payroll reconciliation and mutual-uniqueness matching. These utilities validate supplied data; they do not provide persistence, statutory filing or automatic approval.

## Independently derived fictional lifecycle expectations (ZAR cents)
Opening cash 200000; AR 115000 - 50000 - 11500 = 53500; AP 46000 - 20000 = 26000. VAT 15000 - 1500 - 6000 = 7500. Payroll cost 30600; net paid 27000; remaining liabilities 3600. Asset 60000 less depreciation 5000 = 55000. Cash closing 142000. Profit 90000 - 40000 - 30600 - 5000 - 1000 = 13400. Assets 250500, liabilities 37100, equity 213400. Direct and indirect operating cash movement 2000; investing -60000; total -58000. Closing transfers 13400 to retained earnings; February opens with cash 142000 and zero income/expense balances.

Run `npm ci --ignore-scripts`, `npm test`, `node examples/end-to-end.mjs`, `npm run package:check` and `node scripts/verify-package.mjs`. Hosted CI must pass on the exact candidate and integrated main before promotion. The RC.2 gates pass locally and on hosted CI with 99 tests on Node 22 and 24. No professional accounting approval is implied. Remaining scope is explicitly excluded from this development release: statutory PAYE withholding, medical credits, detailed statutory exceptions, IFRS/statutory statements, automatic posting, persistence, professional accounting/tax review and a formal independent security audit. Stable 1.0.0 remains NO-GO.
