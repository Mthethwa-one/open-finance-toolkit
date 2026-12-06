# Open Finance Toolkit

[![Tests](https://github.com/Mthethwa-one/open-finance-toolkit/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/Mthethwa-one/open-finance-toolkit/actions/workflows/test.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A small, independent TypeScript toolkit for building and teaching accounting software. It is not MO-1 and contains no copied proprietary source or real client records. Version 0.3.0-rc.3 is an open-source educational and developer release candidate, not a production accounting system.

## Getting started
Start with the [installation guide](docs/getting-started.md), [worked accounting case](docs/worked-example.md), [API map](docs/api-guide.md), [reproducibility findings](docs/reproducibility.md) and [RC.3 release notes](docs/release-rc3.md). The [static documentation site source](docs/index.html) is prepared for optional free GitHub Pages hosting; deployment is not claimed.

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
Students, educators and developers are welcome to reproduce the fictional case, report discrepancies and contribute independently calculated test fixtures. Start with the [contributor opportunity board](docs/contributor-opportunities.md), then use [GitHub issues](https://github.com/Mthethwa-one/open-finance-toolkit/issues) for substantive feedback. Read [CONTRIBUTING.md](CONTRIBUTING.md), the [code of conduct](CODE_OF_CONDUCT.md) and [governance](GOVERNANCE.md). See [SUPPORT.md](SUPPORT.md) for usage questions and [SECURITY.md](SECURITY.md) for security issues. No confidential records, credentials or copied commercial source are permitted.

## Extended accounting modules

- `financialSummary(journals, chart)` returns classified balances, profit, equity including profit and the equation difference. Supply a Map from account IDs to asset, liability, equity, income or expense. Supply complete balances including opening entries; this is not a period-aware reporting engine or IFRS financial statements.
- `financialRatios(input)` returns exact rational current, quick and profit-margin ratios; a zero denominator returns null.
- `straightLineSchedule(cost, residual, periods)` allocates depreciation in whole periods, distributing remainder cents early. Caller determines useful life, residual value, timing and accounting policy. No tax allowances or impairment handling.
- `payrollSummary(input)` sums supplied earnings, deductions and employer contributions. It does not compute PAYE, UIF or statutory deductions.
- Run `npm run build` then `node examples/synthetic.mjs` to explore fictional data.

## Roadmap
See the [roadmap](ROADMAP.md), [architecture](ARCHITECTURE.md), [methodology and FAQ](docs/methodology.md), [tax boundary](docs/tax.md), and [governance](GOVERNANCE.md) for assumptions, priorities and the review process. The [fictional dataset](datasets/fictional-business.json) is synthetic and uses strings for JSON amounts so it can be loaded without losing integer precision.

## Dated trial balance

`periodTrialBalance(journals, startDate, endDate)` accepts dated journals and inclusive ISO calendar dates. It returns net opening and closing balances and separate period debit and credit movements in bigint minor units. Net debit is positive for a debit balance and negative for a credit balance. Supply all opening history in the same currency; this helper does not close or lock a period.

## Open invoices and ageing

The library includes `openItemsAsOf` for customer and supplier balances with explicit payment or credit allocations. See [Accounting methodology](docs/methodology.md#open-invoice-ageing-review-draft) for assumptions and a synthetic example.

## Licence
MIT. Package publication is disabled until release review.

## Phase 2 review candidate

See [source-reviewed tax estimates](docs/tax.md) and [validation and remaining release gates](docs/phase2-validation.md). Run `npm run build && node examples/end-to-end.mjs` for an asserted synthetic accounting cycle. The grouped reconciliation, period reporting, detailed payroll, portfolio and financial mathematics utilities are implemented and regression-tested, but remain review candidates rather than production-approved accounting policy. Full statutory PAYE remains unimplemented; npm publishing stays disabled.

### Consolidated engineering candidate
The candidate preserves Phase 2 controls and incorporates selected detailed-payroll and finance features from the parallel candidate. `periodFinancialReport` derives pre-close period results from complete dated history, rejecting nonzero opening nominal balances; callers must exclude the current closing journal. `compareFinancialPeriods` compares nonoverlapping periods. `calculateDetailedPayroll` and `detailedPayrollJournal` compute and separate supplied earnings and deduction components. Portfolio return/variance/standard deviation validate weights, covariance symmetry and positive semidefiniteness within a numerical tolerance; schedule lengths and covariance dimensions are bounded. `zaAnnualizedPayeEstimate` is explicitly not statutory withholding. See [consolidation review notes](docs/consolidation-review.md).

### Numerical controls
See [numerical release review](docs/numerical-release-review.md) for conventional IRR assumptions, correct turnover numerators, undefined-ratio handling and asset schedule bounds. This is a scoped development library; unsupported statutory functions must not be used as certified calculations.
