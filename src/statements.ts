import { financialSummary, type Classification } from './reporting.js';
import { trialBalance, validateJournal, type Journal } from './index.js';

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
  const seen=new Set<string>();
  for (const journal of journals) {
    validateJournal(journal);
    if(seen.has(journal.id)) throw new RangeError('Duplicate journal ID'); seen.add(journal.id);
    const cash=journal.postings.filter(p=>p.account===cashAccount).reduce((sum,p)=>sum+p.debit-p.credit,0n);
    if(cash===0n) continue;
    const parts={operating:0n,investing:0n,financing:0n};
    for(const p of journal.postings) {
      if(p.account===cashAccount) continue;
      const kind=classifications.get(p.account);
      if(kind!=='operating'&&kind!=='investing'&&kind!=='financing') throw new RangeError('Unclassified cash-flow account: '+p.account);
      // Compound journals with both noncash debits and credits require explicit cash allocation.
      const delta=p.credit-p.debit;
      if((cash>0n&&delta<0n)||(cash<0n&&delta>0n)) throw new RangeError('Mixed-sign cash journal requires explicit allocation');
      parts[kind]+=delta;
    }
    if(parts.operating+parts.investing+parts.financing!==cash) throw new RangeError('Cash allocation does not reconcile');
    operating+=parts.operating; investing+=parts.investing; financing+=parts.financing;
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
