# Numerical release review

The development library is not approved for statutory reporting, payroll withholding, or production financial decisions.

## Changes

- Conventional IRR uses bounded log-discount bisection and log-sum-exp evaluation. Unlike an absolute NPV tolerance, the residual compares the logarithms of positive and negative discounted cash flows and does not depend on cash-flow magnitude. Only single-sign-change streams are supported; rates outside representable precision fail explicitly. The optional guess is a search hint, not a requirement for convergence.
- Inventory turnover requires cost of sales divided by average inventory; receivables turnover requires credit sales divided by average receivables; payables turnover requires credit purchases divided by average payables. Missing numerators or zero denominators return null. This deliberately corrects the earlier revenue substitution. Callers should provide matching-period data and select the appropriate average balance.
- Return on equity is net profit divided by the equity input; use an appropriate average equity balance when interpreting a period return.
- Selected present/future-value and NPV calculations reject nonfinite output. The finance functions use JavaScript floating-point numbers, not exact currency postings.
- Units-of-production schedules reject zero estimated capacity and cap the period count at 12,000.

## Independently derived regression examples

- Cash flows -100 and +120 imply IRR = 20%, independent of currency scale; -100 and +80 imply -20%.
- Cash flows -100, 0, +121 imply IRR = 10%.
- Cost of sales 600 / average inventory 200 = 3; credit sales 800 / receivables 100 = 8; credit purchases 450 / payables 150 = 3.
- Asset cost 100 and residual 10 across 3 total units closes at 10 after all three units.

## Release contract

The project is an educational and development library for caller-supplied data, not a hosted accounting product. It does not provide full statutory PAYE, tax filing, IFRS-compliant statements, certified audit controls or professional validation. npm publication remains disabled. The exact candidate requires hosted CI, independent review and integrated-main verification before promotion. No test count is asserted until the hosted result is inspected.
