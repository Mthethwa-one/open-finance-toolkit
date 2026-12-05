# Phase 2 validation and release gates

## Changes
- Correct generic progressive tax boundary and rounding; reject invalid VAT classification and excess deductions.
- Payroll journals omit zero postings and validate their double-entry structure.
- Direct cash flow allocates simple compound journals by actual counterposting; mixed-sign compound cases require explicit allocation instead of guessing.
- Bounded grouped matching returns candidates, signed differences, globally overlapping ambiguity and unmatched records. No automatic approval. Same-sign groups only, reference conflicts excluded, search/output limits throw rather than truncate silently. Use grouped matching rather than the legacy greedy one-to-one helper when shared candidates matter.
- Source-reviewed ZA reference estimates; PAYE remains disabled. See tax.md.
- Financial mathematics adds MIRR, conventional payback, discounted payback, perpetuity, CAPM, risk ratios, WACC and cash conversion cycle. Nonconventional IRR inputs are rejected rather than selecting an arbitrary root. Number-valued results are estimates, not integer-money postings.

## Independently derived fictional lifecycle expectations (ZAR cents)
Opening cash 200000; AR 115000 - 50000 - 11500 = 53500; AP 46000 - 20000 = 26000. VAT 15000 - 1500 - 6000 = 7500. Payroll cost 30600; net paid 27000; remaining liabilities 3600. Asset 60000 less depreciation 5000 = 55000. Cash closing 142000. Profit 90000 - 40000 - 30600 - 5000 - 1000 = 13400. Assets 250500, liabilities 37100, equity 213400. Direct and indirect operating cash movement 2000; investing -60000; total -58000. Closing transfers 13400 to retained earnings; February opens with cash 142000 and zero income/expense balances.

Run npm ci --ignore-scripts, npm test, node examples/end-to-end.mjs, npm run package:check. Hosted CI must pass on the exact candidate and integrated main before promotion. No professional accounting approval is implied. Remaining scope: PAYE and full statutory cases, full period-aware financial statements, complex cash flow allocation, detailed payroll rules, asset journals and broader finance calculations, independent accounting review, verified consumer install, reproducible build and release readiness. Stable 1.0.0 remains NO-GO.
