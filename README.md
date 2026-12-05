# Open Finance Toolkit

A small, independent TypeScript toolkit for building and teaching accounting software. It is not MO-1 and contains no copied proprietary source or real client records. This is an initial open-source starter, not a production accounting system.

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

## Roadmap
Account classifications and reporting primitives; configurable tax rules with dated sources; richer reconciliation review; synthetic datasets and documented examples. These are planned, not implemented.

## Licence
MIT. Package publication is disabled until release review.
