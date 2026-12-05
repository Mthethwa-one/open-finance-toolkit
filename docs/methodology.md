# Calculation methodology

## Monetary units and signs

Use a single currency and one minor unit scale per calculation; the toolkit does not perform exchange-rate conversion. Amounts are generally `bigint`: for example, in rand, `12345n` represents R123.45. Convert for display at the application boundary and serialise integers as strings in JSON. An account with a positive net debit has a debit balance; a negative net debit has a credit balance.

## Journals and reports

Postings have one positive side, debit or credit. Each journal must balance exactly, and trial balance rejects duplicate journal IDs. A balanced report does not prove all transactions were captured, classified correctly, posted in the right period or independently approved. The financial summary relies on the caller's chart of accounts and records. It is not a full statement of financial position, an IFRS statement or a statutory filing.

## Tax and payroll

Tax splitting accepts caller-supplied basis points: 1500 basis points is 15%. Results use half-up rounding on nonnegative amounts for the supplied amount. `tax.ts` adds dated rule metadata, VAT classifications, configurable progressive brackets and a VAT reconciliation, but the repository contains no verified SARS tax table. Every statutory rule must be sourced, dated, jurisdiction-scoped, versioned and independently checked before use. Payroll calculations sum fictional employee inputs and can produce a balanced journal; they do not determine who is liable, compute verified PAYE/UIF/SDL, publish payslips or transmit employee data.

## Depreciation and reconciliation

Straight-line allocation spreads cost less residual value across supplied whole periods and allocates remainder cents to earlier periods. A depreciation schedule does not establish a tax allowance, date of recognition or accounting policy. Reconciliation suggestions match signed amounts within the caller's date tolerance; every candidate requires human review before any action in the caller's system.

## Control accounts and release boundaries

`openItemsAsOf` reports receivable or payable open items. For receivables, the expected control-account net debit equals `netOpen`; for payables, it equals `-netOpen`. `reconcileControlAccount` returns a difference and a boolean and never silently adjusts either side. A locked period rejects new ledger journals. `reconcileOneToOne` is deliberately bounded and marks every suggestion for review; ambiguous records remain unmatched candidates.

## FAQ

- **Can I run this against client data?** The repo is for development and education. Use synthetic data in this repo and independently review any real-world use.
- **Do the ratios involve rounding?** The ratio helper returns exact numerator/denominator pairs; the caller decides display format and rounding. When the denominator is zero the result is `null`.
- **Where is the public API?** Build the project and read `dist/index.d.ts`; the [synthetic example](../examples/synthetic.mjs) shows several calls together. Package publication is disabled by the `private` package flag until a maintainer completes release review.

## Open invoice ageing (review draft)

Use `openItemsAsOf` for one counterparty and one side (receivable or payable). Feed positive bigint minor-unit amounts in a single currency and complete date-stamped history. A user supplies explicit allocations from payments or credit notes to invoices; balances and ageing are computed as of the selected date. Amounts due today are current. The overdue bands are 1–30, 31–60, 61–90 and 91+ days. Unapplied sources remain separate and only reduce the reported net balance; they are not automatically applied. All supplied allocations are validated, including those after the snapshot date.

For example, an invoice of 10,000 minor units and a posted payment of 4,000, explicitly allocated for 3,000, leave 7,000 open on the invoice, 1,000 unapplied, and 6,000 net. Validate subledger totals against the relevant control account externally. This API does not generate ledger postings, perform FX, account for refunds or settlement discounts, or provide statutory treatment.
