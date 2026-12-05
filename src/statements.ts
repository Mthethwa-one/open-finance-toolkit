import { financialSummary, type Classification } from './reporting.js';
import { trialBalance, type Journal } from './index.js';

export type StatementOfFinancialPosition = Readonly<{ assets: bigint; liabilities: bigint; equity: bigint; retainedEarnings: bigint; equationDifference: bigint }>;
export type ProfitOrLoss = Readonly<{ income: bigint; expenses: bigint; profit: bigint }>;
export type EquityMovement = Readonly<{ openingEquity: bigint; profit: bigint; contributions: bigint; distributions: bigint; closingEquity: bigint }>;
export type CashFlowClassification = 'operating' | 'investing' | 'financing';
export type CashFlow = Readonly<{ operating: bigint; investing: bigint; financing: bigint; netChange: bigint }>;
function bigint(value: unknown, label: string): asserts value is bigint { if (typeof value !== 'bigint') throw new TypeError(`${label} must be bigint`); }
export function statementOfFinancialPosition(journals: readonly Journal[], chart: ReadonlyMap<string, Classification>): StatementOfFinancialPosition {
  const summary = financialSummary(journals, chart);
  return { assets: summary.asset, liabilities: summary.liability, equity: summary.equity, retainedEarnings: summary.equityIncludingProfit, equationDifference: summary.equationDifference };
}
export function statementOfProfitOrLoss(journals: readonly Journal[], chart: ReadonlyMap<string, Classification>): ProfitOrLoss {
  const summary = financialSummary(journals, chart);
  return { income: summary.income, expenses: summary.expense, profit: summary.profit };
}
export function statementOfChangesInEquity(input: Readonly<{ openingEquity: bigint; profit: bigint; contributions?: bigint; distributions?: bigint }>): EquityMovement {
  bigint(input.openingEquity, 'openingEquity'); bigint(input.profit, 'profit'); const contributions = input.contributions ?? 0n, distributions = input.distributions ?? 0n; bigint(contributions, 'contributions'); bigint(distributions, 'distributions');
  return { openingEquity: input.openingEquity, profit: input.profit, contributions, distributions, closingEquity: input.openingEquity + input.profit + contributions - distributions };
}
/** Direct cash-flow classification from cash postings and the mapped non-cash account. */
export function directCashFlow(journals: readonly Journal[], cashAccount: string, classifications: ReadonlyMap<string, CashFlowClassification>): CashFlow {
  let operating = 0n, investing = 0n, financing = 0n;
  for (const journal of journals) for (const line of journal.postings) if (line.account === cashAccount) {
    const cashDelta = line.debit - line.credit;
    for (const other of journal.postings) if (other.account !== cashAccount) {
      const kind = classifications.get(other.account); if (!kind) throw new RangeError(`Unclassified cash-flow account: ${other.account}`);
      if (kind === 'operating') operating += cashDelta; else if (kind === 'investing') investing += cashDelta; else financing += cashDelta;
      break;
    }
  }
  return { operating, investing, financing, netChange: operating + investing + financing };
}
export function indirectCashFlow(input: Readonly<{ profit: bigint; nonCashAdjustments?: bigint; workingCapitalChanges?: bigint; investing?: bigint; financing?: bigint }>): CashFlow {
  bigint(input.profit, 'profit'); const nonCashAdjustments = input.nonCashAdjustments ?? 0n, workingCapitalChanges = input.workingCapitalChanges ?? 0n, investing = input.investing ?? 0n, financing = input.financing ?? 0n;
  for (const [label, value] of Object.entries({ nonCashAdjustments, workingCapitalChanges, investing, financing })) bigint(value, label);
  const operating = input.profit + nonCashAdjustments + workingCapitalChanges;
  return { operating, investing, financing, netChange: operating + investing + financing };
}
export function validateCashFlow(cashFlow: CashFlow, suppliedCashMovement: bigint): void { bigint(suppliedCashMovement, 'suppliedCashMovement'); bigint(cashFlow.netChange, 'cashFlow.netChange'); if (cashFlow.netChange !== suppliedCashMovement) throw new RangeError(`Cash flow does not reconcile: difference ${cashFlow.netChange - suppliedCashMovement}`); }
export type BudgetVariance = Readonly<{ account: string; budget: bigint; actual: bigint; variance: bigint }>;
export function budgetVsActual(journals: readonly Journal[], budgets: ReadonlyMap<string, bigint>): BudgetVariance[] {
  const actual = new Map(trialBalance(journals).map(row => [row.account, row.netDebit] as const));
  const accounts = new Set([...budgets.keys(), ...actual.keys()]);
  return [...accounts].sort().map(account => { const budget = budgets.get(account) ?? 0n, current = actual.get(account) ?? 0n; bigint(budget, `budget for ${account}`); return { account, budget, actual: current, variance: current - budget }; });
}
export type ComparativeValue = Readonly<{ account: string; current: bigint; prior: bigint; change: bigint }>;
export function comparativeProfitOrLoss(current: readonly Journal[], prior: readonly Journal[], chart: ReadonlyMap<string, Classification>): Readonly<{ current: ProfitOrLoss; prior: ProfitOrLoss; comparison: readonly ComparativeValue[] }> {
  const currentStatement = statementOfProfitOrLoss(current, chart), priorStatement = statementOfProfitOrLoss(prior, chart);
  const currentRows = new Map(trialBalance(current).map(row => [row.account, row.netDebit] as const)), priorRows = new Map(trialBalance(prior).map(row => [row.account, row.netDebit] as const));
  const accounts = [...new Set([...currentRows.keys(), ...priorRows.keys()])].sort();
  return { current: currentStatement, prior: priorStatement, comparison: accounts.map(account => { const currentValue = currentRows.get(account) ?? 0n, priorValue = priorRows.get(account) ?? 0n; return { account, current: currentValue, prior: priorValue, change: currentValue - priorValue }; }) };
}
export function retainedEarningsReconciliation(opening: bigint, profit: bigint, distributions: bigint, closing: bigint): Readonly<{ expectedClosing: bigint; suppliedClosing: bigint; difference: bigint; reconciled: boolean }> {
  bigint(opening, 'opening'); bigint(profit, 'profit'); bigint(distributions, 'distributions'); bigint(closing, 'closing'); const expectedClosing = opening + profit - distributions; return { expectedClosing, suppliedClosing: closing, difference: closing - expectedClosing, reconciled: closing === expectedClosing };
}
export function validateOpeningClosingBalances(opening: ReadonlyMap<string, bigint>, movements: ReadonlyMap<string, bigint>, closing: ReadonlyMap<string, bigint>): void {
  const accounts = new Set([...opening.keys(), ...movements.keys(), ...closing.keys()]); for (const account of accounts) { const open = opening.get(account) ?? 0n, movement = movements.get(account) ?? 0n, close = closing.get(account) ?? 0n; bigint(open, `opening ${account}`); bigint(movement, `movement ${account}`); bigint(close, `closing ${account}`); if (open + movement !== close) throw new RangeError(`Opening and closing balances do not reconcile for ${account}`); }
}
