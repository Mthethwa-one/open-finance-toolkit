# Open Finance Toolkit

A small, independent TypeScript toolkit for building and teaching accounting software. It is not MO-1 and contains no copied proprietary source or real client records. Version 0.2.0 is an initial open-source library, not a production accounting system.

## Getting started
Requires Node.js 22+ and npm.

```sh
npm install
npm test
```

Build outputs are in `dist/`. Import `validateJournal`, `trialBalance`, `splitTax` and `reconciliationCandidates` from the built module.

```js
import { splitTax } from './dist/index.js';
console.log(splitTax(10000n, 1500n));
// { net: 10000n, tax: 1500n, gross: 11500n }
```

Use integer minor units in a single currency. Tax rates are caller-provided; the example rate is illustrative, not a statutory-rate lookup. Tax rounding is half-up per supplied amount and may differ from jurisdictional or invoice-level requirements. Reconciliation returns possible matches only; human review is required. Trial balance is calculated from supplied journals; it does not establish completeness, period accuracy or financial statement compliance. BigInt requires explicit conversion for JSON serialization.

## Contributing
Read CONTRIBUTING.md. Report security issues as described in SECURITY.md. No confidential records, credentials or copied commercial source are permitted.

## Extended accounting modules

- `financialSummary(journals, chart)` returns classified balances, profit, equity including profit and the equation difference. Supply a Map from account IDs to asset, liability, equity, income or expense. Supply complete balances including opening entries; this is not a period-aware reporting engine or IFRS financial statements.
- `financialRatios(input)` returns exact rational current, quick and profit-margin ratios; a zero denominator returns null.
- `straightLineSchedule(cost, residual, periods)` allocates depreciation in whole periods, distributing remainder cents early. Caller determines useful life, residual value, timing and accounting policy. No tax allowances or impairment handling.
- `payrollSummary(input)` sums supplied earnings, deductions and employer contributions. It does not compute PAYE, UIF or statutory deductions.
- Run `npm run build` then `node examples/synthetic.mjs` to explore fictional data.

## Roadmap
Dated and sourced statutory rules, period-aware reporting, richer reconciliation review, package publishing review, and independent accounting validation. These remain planned.

## Licence
MIT. Package publication is disabled until release review.
