# Calculation methodology

## Monetary units and signs

Use a single currency and one minor unit scale per calculation; the toolkit does not perform exchange-rate conversion. Amounts are generally `bigint`: for example, in rand, `12345n` represents R123.45. Convert for display at the application boundary and serialise integers as strings in JSON. An account with a positive net debit has a debit balance; a negative net debit has a credit balance.

## Journals and reports

Postings have one positive side, debit or credit. Each journal must balance exactly, and trial balance rejects duplicate journal IDs. A balanced report does not prove all transactions were captured, classified correctly, posted in the right period or independently approved. The financial summary relies on the caller's chart of accounts and records. It is not a full statement of financial position, an IFRS statement or a statutory filing.

## Tax and payroll

Tax splitting accepts caller-supplied basis points: 1500 basis points is 15%. Results use half-up rounding on nonnegative amounts for the supplied amount. Whether actual tax should be rounded per line, per invoice or on a return is outside this helper. Payroll sums supplied values; it does not determine who is liable, compute PAYE/UIF/SDL, publish payslips or transmit employee data.

## Depreciation and reconciliation

Straight-line allocation spreads cost less residual value across supplied whole periods and allocates remainder cents to earlier periods. A depreciation schedule does not establish a tax allowance, date of recognition or accounting policy. Reconciliation suggestions match signed amounts within the caller's date tolerance; every candidate requires human review before any action in the caller's system.

## FAQ

- **Can I run this against client data?** The repo is for development and education. Use synthetic data in this repo and independently review any real-world use.
- **Do the ratios involve rounding?** The ratio helper returns exact numerator/denominator pairs; the caller decides display format and rounding. When the denominator is zero the result is `null`.
- **Where is the public API?** Build the project and read `dist/index.d.ts`; the [synthetic example](../examples/synthetic.mjs) shows several calls together. Package publication is disabled.
