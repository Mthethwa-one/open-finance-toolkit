# Getting started with Open Finance Toolkit

An MIT-licensed educational and developer library. No registration, account, API key or runtime dependencies are required. The public source is available now; npm registry distribution is disabled.

## Install from the verified source snapshot

Requires Git, Node.js 22 or 24 and npm. Use a terminal:

```sh
git clone https://github.com/Mthethwa-one/open-finance-toolkit.git
cd open-finance-toolkit
git checkout --detach 9fb536049c162824ebcc0c2a136e04b8fb0dfd17
npm ci --ignore-scripts --no-audit --no-fund
npm test
node examples/synthetic.mjs
node examples/end-to-end.mjs
node scripts/verify-package.mjs
```

This pins the integrated RC.3 engineering baseline, rather than silently following changing main. Documentation-only updates may follow it. The version is a prerelease candidate and APIs may change.

To use a locally built package in another project, run `npm pack --ignore-scripts` after building; install that local tarball with `npm install --ignore-scripts /absolute/path/to/open-finance-toolkit-0.3.0-rc.3.tgz`. No npm publication is needed. Verify the contents before installation.

## Important conventions

- Currency arithmetic: bigint minor units (ZAR cents in the examples). Do not multiply a floating-point rand value by 100 and assume it is exact.
- Accounting dates: inclusive ISO calendar dates, YYYY-MM-DD.
- Positive net debit is a debit balance; negative net debit is a credit balance.
- Ratios and investment rates use number values; 0.15 means 15%, not 15.
- Bank matching produces review suggestions, not approved settlements.
- Tax estimates are limited references, not SARS withholding or filing engines.

## First journal

Create `quickstart.mjs` in the repository root after building:

```js
import { validateJournal, trialBalance } from './dist/index.js';
const capital = {
  id: 'capital-1',
  postings: [
    { account: 'bank', debit: 100000n, credit: 0n },
    { account: 'capital', debit: 0n, credit: 100000n },
  ],
};
console.log(validateJournal(capital));
console.log(trialBalance([capital]));
```

Run `node quickstart.mjs`. Debits and credits should each be 100000 cents (R1,000); the bank has a positive R1,000 net debit, and capital a negative R1,000 net debit. BigInt cannot be directly JSON-stringified; convert to decimal strings explicitly.

Continue with the [worked accounting case](worked-example.md) and [API map](api-guide.md). Do not use real client records in issues or examples.
