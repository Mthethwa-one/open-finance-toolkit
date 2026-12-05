# Open Finance Toolkit

[![Tests](https://github.com/Mthethwa-one/open-finance-toolkit/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/Mthethwa-one/open-finance-toolkit/actions/workflows/test.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A small, independent TypeScript toolkit for building and teaching accounting software. It is not MO-1 and contains no copied proprietary source or real client records. Version 0.2.0 is an initial open-source library, not a production accounting system.

## Getting started
Requires Node.js 22+ and npm.

```sh
npm ci --ignore-scripts
npm test
node examples/synthetic.mjs
```

Build outputs are in `dist/`. Import `validateJournal`, `trialBalance`, `splitTax` and `reconciliationCandidates` from the built module.

```js
import { splitTax } from './dist/index.js';
console.log(splitTax(10000n, 1500n));
// { net: 10000n, tax: 1500n, gross: 11500n }
```

Use integer minor units in a single currency. Tax rates are caller-provided; the example rate is illustrative, not a statutory-rate lookup. Tax rounding is half-up per supplied amount and may differ from jurisdictional or invoice-level requirements. Reconciliation returns possible matches only; human review is required. Trial balance is calculated from supplied journals; it does not establish completeness, period accuracy or financial statement compliance. BigInt requires explicit conversion for JSON serialization.

## Contributing
Read [CONTRIBUTING.md](CONTRIBUTING.md) and the [code of conduct](CODE_OF_CONDUCT.md). See [SUPPORT.md](SUPPORT.md) for usage questions and [SECURITY.md](SECURITY.md) for security issues. No confidential records, credentials or copied commercial source are permitted.

## Extended accounting modules

- `financialSummary(journals, chart)` returns classified balances, profit, equity including profit and the equation difference. Supply a Map from account IDs to asset, liability, equity, income or expense. Supply complete balances including opening entries; this is not a period-aware reporting engine or IFRS financial statements.
- `financialRatios(input)` returns exact rational current, quick and profit-margin ratios; a zero denominator returns null.
- `straightLineSchedule(cost, residual, periods)` allocates depreciation in whole periods, distributing remainder cents early. Caller determines useful life, residual value, timing and accounting policy. No tax allowances or impairment handling.
- `payrollSummary(input)` sums supplied earnings, deductions and employer contributions. It does not compute PAYE, UIF or statutory deductions.
- `calculateDetailedPayroll(input)` returns synthetic payslips for salaries, hours, overtime, allowances, bonuses, voluntary deductions and supplied statutory deductions; `reconcilePayrollJournal` checks the journal totals.
- `reconcileGrouped(bank, ledger)` suggests bounded one-to-many and many-to-one bank matches. Every grouped result remains marked for review.
- `individualIncomeTax`, `corporateIncomeTax`, `uifContributions` and `sdlContribution` use the dated source register in `statutory.ts`. They are source-verified calculations, not SARS certification or complete PAYE-table emulation.
- `irrSolutions`, `mirr`, `paybackPeriod`, `loanAmortizationSchedule`, `weightedAverageCostOfCapital`, CAPM and portfolio metrics are documented-number calculations with explicit convergence and undefined-ratio errors.
- Run `npm run build` then `node examples/synthetic.mjs` to explore fictional data.

## Roadmap
See the [roadmap](ROADMAP.md), [architecture](ARCHITECTURE.md), [methodology and FAQ](docs/methodology.md), [tax boundary](docs/tax.md), and [governance](GOVERNANCE.md) for assumptions, priorities and the review process. The [fictional dataset](datasets/fictional-business.json) is synthetic and uses strings for JSON amounts so it can be loaded without losing integer precision.

## Dated trial balance

`periodTrialBalance(journals, startDate, endDate)` accepts dated journals and inclusive ISO calendar dates. It returns net opening and closing balances and separate period debit and credit movements in bigint minor units. Net debit is positive for a debit balance and negative for a credit balance. Supply all opening history in the same currency; this helper does not close or lock a period.

## Open invoices and ageing

The review draft includes `openItemsAsOf` for customer and supplier balances with explicit payment or credit allocations. See [Accounting methodology](docs/methodology.md#open-invoice-ageing-review-draft) for assumptions and a synthetic example.

## Licence
MIT. Package publication is disabled until release review.
