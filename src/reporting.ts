import { trialBalance, type Journal } from './index.js';
export type Classification = 'asset'|'liability'|'equity'|'income'|'expense';
/** Signed presentation values; income and liability credit balances are positive. */
export function financialSummary(journals: readonly Journal[], chart: ReadonlyMap<string, Classification>) {
  const totals = {asset:0n, liability:0n, equity:0n, income:0n, expense:0n};
  for(const row of trialBalance(journals)){
    const kind=chart.get(row.account);
    if(!kind || !Object.hasOwn(totals,kind)) throw new RangeError('Unclassified account: '+row.account);
    totals[kind] += kind==='asset'||kind==='expense' ? row.netDebit : -row.netDebit;
  }
  const profit=totals.income-totals.expense;
  return {...totals,profit,equityIncludingProfit:totals.equity+profit, equationDifference:totals.asset-totals.liability-totals.equity-profit};
}
/** Exact rational ratios; null means an undefined denominator. */
export type Ratio = Readonly<{ numerator: bigint; denominator: bigint }>;
export function ratio(numerator:bigint, denominator:bigint):Ratio|null {
  if(typeof numerator!=='bigint'||typeof denominator!=='bigint') throw new TypeError('Expected bigint values');
  return denominator===0n?null:denominator<0n?{numerator:-numerator,denominator:-denominator}:{numerator,denominator};
}
export function financialRatios(input:{currentAssets:bigint;currentLiabilities:bigint;inventory:bigint;revenue:bigint;profit:bigint}){
  for(const v of Object.values(input)) if(typeof v!=='bigint') throw new TypeError('Expected bigint values');
  return {current:ratio(input.currentAssets,input.currentLiabilities),quick:ratio(input.currentAssets-input.inventory,input.currentLiabilities),profitMargin:ratio(input.profit,input.revenue)};
}
