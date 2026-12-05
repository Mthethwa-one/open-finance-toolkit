import {periodTrialBalance,type DatedJournal} from './index.js';
import type {Classification} from './reporting.js';
export type PeriodReportInput=Readonly<{journals:readonly DatedJournal[];chart:ReadonlyMap<string,Classification>;startDate:string;endDate:string}>;
/** Pre-close period report. Closing entries must be excluded; opening nominal balances must be zero. */
export function periodFinancialReport(input:PeriodReportInput){
 for(const j of input.journals){if(j.date>=input.startDate&&j.date<=input.endDate&&(('source' in j&&j.source==='period-close')||('reference' in j&&typeof j.reference==='string'&&j.reference.startsWith('CLOSE-'))))throw new RangeError('Pre-close report must exclude current closing journals');}
 const rows=periodTrialBalance(input.journals,input.startDate,input.endDate);
 let openingAssets=0n,openingLiabilities=0n,openingEquity=0n,assets=0n,liabilities=0n,equityBeforeProfit=0n,income=0n,expenses=0n;
 const accounts=rows.map(row=>{
  const kind=input.chart.get(row.account);if(!kind||!['asset','liability','equity','income','expense'].includes(kind))throw new RangeError('Missing or invalid classification: '+row.account);
  const movement=row.movementDebit-row.movementCredit;
  if(kind==='asset'){openingAssets+=row.openingNetDebit;assets+=row.closingNetDebit;}
  else if(kind==='liability'){openingLiabilities-=row.openingNetDebit;liabilities-=row.closingNetDebit;}
  else if(kind==='equity'){openingEquity-=row.openingNetDebit;equityBeforeProfit-=row.closingNetDebit;}
  else {if(row.openingNetDebit!==0n)throw new RangeError('Opening nominal balances must be closed: '+row.account);if(kind==='income')income-=movement;else expenses+=movement;}
  const sign=kind==='asset'||kind==='expense'?1n:-1n;
  return {account:row.account,classification:kind,opening:row.openingNetDebit*sign,movement:movement*sign,closing:row.closingNetDebit*sign};
 });
 const profit=income-expenses,closingEquity=equityBeforeProfit+profit,openingDifference=openingAssets-openingLiabilities-openingEquity,closingDifference=assets-liabilities-closingEquity;
 if(openingDifference!==0n||closingDifference!==0n)throw new RangeError('Period accounting equation does not reconcile');
 return {startDate:input.startDate,endDate:input.endDate,accounts,opening:{assets:openingAssets,liabilities:openingLiabilities,equity:openingEquity},closing:{assets,liabilities,equity:closingEquity},profitOrLoss:{income,expenses,profit},equityMovement:{opening:openingEquity,directEquityMovement:equityBeforeProfit-openingEquity,profit,closing:closingEquity},openingDifference,closingDifference};
}
export function compareFinancialPeriods(current:PeriodReportInput,prior:PeriodReportInput){
 if(prior.endDate>=current.startDate)throw new RangeError('Comparative periods must not overlap');
 const c=periodFinancialReport(current),p=periodFinancialReport(prior);
 return {current:c,prior:p,change:{income:c.profitOrLoss.income-p.profitOrLoss.income,expenses:c.profitOrLoss.expenses-p.profitOrLoss.expenses,profit:c.profitOrLoss.profit-p.profitOrLoss.profit,assets:c.closing.assets-p.closing.assets,liabilities:c.closing.liabilities-p.closing.liabilities,equity:c.closing.equity-p.closing.equity}};
}
