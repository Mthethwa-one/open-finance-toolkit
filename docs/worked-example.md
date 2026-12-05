# Worked case: Umoya Stationery

This is a fictional teaching case, not an actual client. The complete executable case is [examples/end-to-end.mjs](../examples/end-to-end.mjs). It is verified by the existing lifecycle regression test. Amounts in this explanation are ZAR; code uses cents.

## January 2026 transactions

| Transaction | Debit | Credit |
|---|---|---|
| Opening bank/capital | Bank R2,000 | Capital R2,000 |
| Customer invoice | Receivables R1,150 | Revenue R1,000; VAT R150 |
| Customer receipt | Bank R500 | Receivables R500 |
| Credit note | Revenue R100; VAT R15 | Receivables R115 |
| Supplier invoice | Purchases R400; VAT R60 | Payables R460 |
| Supplier payment | Payables R200 | Bank R200 |
| Asset acquisition (no VAT component in this fictional fixture) | PPE R600 | Bank R600 |
| Payroll accrual | Payroll R306 | Net pay R270; deductions R30; employer contributions R6 |
| Net salary payment | Net pay R270 | Bank R270 |
| Bank fee | Expense R10 | Bank R10 |
| Depreciation | Expense R50 | Accumulated depreciation R50 |

## Independently derive closing balances

| Measure | Calculation | Expected |
|---|---|---:|
| Receivables | 1,150 - 500 - 115 | R535 |
| Payables | 460 - 200 | R260 |
| VAT liability | 150 - 15 - 60 | R75 |
| Payroll liabilities | 30 + 6 | R36 |
| Cash | 2,000 + 500 - 200 - 600 - 270 - 10 | R1,420 |
| PPE carrying amount | 600 - 50 | R550 |
| Profit | 900 - 400 - 306 - 10 - 50 | R134 |
| Total assets | 1,420 + 535 + 550 | R2,505 |
| Total liabilities | 260 + 75 + 36 | R371 |
| Equity | 2,000 + 134 | R2,134 |
| Accounting equation difference | 2,505 - 371 - 2,134 | R0 |

Cash flow: operating R20, investing -R600, financing R0, net movement -R580. The indirect calculation adjusts profit for depreciation and working-capital changes to arrive at the same operating amount. The closing journal transfers R134 to retained earnings and clears the income/expense balances. February opening cash is R1,420.

## Exercise

Before running the case, reproduce each amount in a spreadsheet or on paper. Then run:

```sh
npm run build
node examples/end-to-end.mjs
```

Change one fictional amount on a local branch, calculate the expected changed balances independently, and update only the corresponding assertions. Try intentionally omitting a customer payment allocation: the subledger should disagree with the control account, rather than silently correcting it.

Questions for students: Why does net profit differ from operating cash flow? Why is a credit note not the same as a receipt? What happens if a closing journal is included in a pre-close report? Why must statutory payroll and VAT classification be independently assessed?

These are teaching fixtures; the transactions do not establish legal tax treatment or IFRS compliance.
