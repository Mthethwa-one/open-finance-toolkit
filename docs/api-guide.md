# Public API guide

For exact signatures, inspect the linked TypeScript source and generated declarations in dist after building. This map covers the supported feature families; it is not a claim of a complete statutory accounting product.

| Module | Main exports | Use and constraints |
|---|---|---|
| [Journal and trial balance](../src/index.ts) | validateJournal, trialBalance, periodTrialBalance, splitTax, reconciliationCandidates | Balanced entries, dated movements, caller-supplied rates, candidate matching |
| [Ledger](../src/ledger.ts) | ChartOfAccounts, validateJournalBatch, ledgerMovements, reversingJournal, closingJournal, reconcileControlAccount | Caller provides complete history and chart; validates period configuration |
| [Open items](../src/open-items.ts) | openItemsAsOf | One counterparty and side, dated invoices, payments, credit notes and explicit allocations; no refunds or FX |
| [Financial summary](../src/reporting.ts) | financialSummary, financialRatios | Classified balances and rational ratios; missing denominator undefined |
| [Statements](../src/statements.ts) | statementOfFinancialPosition, statementOfProfitOrLoss, statementOfChangesInEquity, directCashFlow, indirectCashFlow, validateCashFlow, budgetVsActual | Calculation primitives, not statutory financial statements; compound flows may require explicit allocations |
| [Period reports](../src/period-reporting.ts) | periodFinancialReport, compareFinancialPeriods | Pre-close periods, complete opening history, nonoverlapping comparisons |
| [Payroll](../src/payroll.ts) | payrollSummary, calculatePayroll, payrollJournal, calculateDetailedPayroll, detailedPayrollJournal, payrollPeriodReport, reconcilePayrollJournal, reconcileDetailedPayrollJournal | Caller-supplied deduction amounts; no verified statutory withholding |
| [Fixed assets](../src/assets.ts) | straightLineSchedule, reducingBalanceSchedule, unitsOfProductionSchedule, disposeAsset, impairment | Calculation schedules and disposal/impairment estimates; no tax allowances |
| [Tax arithmetic](../src/tax.ts) | validateTaxRule, activeTaxRule, calculateVat, vatReconciliation, progressiveTax, payrollStatutoryStructure | Configurable arithmetic; source and policy verification required |
| [ZA reference estimates](../src/za-tax.ts) | zaTaxReference, zaVatEstimate, zaUifEstimate, zaSdlEstimate, zaIndividualTaxEstimate, zaCorporateTaxEstimate, zaProvisionalEstimate, zaAnnualizedPayeEstimate | Bounded published-rate references; see [tax boundary](tax.md) |
| [Reconciliation](../src/reconciliation.ts) | reconcileOneToOne, reconcileGrouped, bankReconciliationDifference | Review candidates only; hard bounds and ambiguity detection |
| [Financial mathematics](../src/finance.ts) | presentValue, futureValue, simpleInterest, compoundAmount, annuityPresentValue, annuityFutureValue, netPresentValue, irr, modifiedInternalRateOfReturn, paybackPeriod, profitabilityIndex, loanPayment, loanAmortizationSchedule, contributionMargin, breakEvenSales, workingCapital, marginOfSafety, perpetuityPresentValue, capm, riskAdjustedReturns, weightedAverageCostOfCapital, decimalFinancialRatios, cashConversionCycle | Floating-point estimates; conventional IRR only; correct cost and credit inputs for turnover; finite-result checks reject overflow |
| [Portfolio](../src/portfolio.ts) | portfolioReturn, portfolioVariance, portfolioStandardDeviation | Matching-period returns and covariance; numerical positive-semidefinite checks |

## Usage patterns

`splitTax(10000n,1500n)` returns net 10000, tax 1500 and gross 11500 cents. The rate is caller supplied; this is not a statutory decision.

`irr([-100,120])` estimates 0.2. A nonconventional stream such as [-100,230,-132] is rejected because it may have multiple roots.

`straightLineSchedule(60000n,0n,12)` allocates R600 over 12 whole periods: R50 per period.

`reconcileGrouped([],[])` produces no candidates. Supply signed amounts, unique IDs and valid calendar dates. Never post automatically from a suggestion.

## Error contract

Inputs outside supported ranges generally throw TypeError or RangeError. Undefined ratios return null. Do not convert exceptions into a zero or a successful match. Professional review, authorization and durable storage belong to the calling application.
