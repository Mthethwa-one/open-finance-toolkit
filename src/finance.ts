function finite(value: number, label: string): void { if (!Number.isFinite(value)) throw new RangeError(`${label} must be finite`); }
function rate(value: number, label = 'rate'): void { finite(value, label); if (value <= -1) throw new RangeError(`${label} must be greater than -1`); }
export function presentValue(futureValue: number, annualRate: number, periods: number): number { finite(futureValue, 'futureValue'); rate(annualRate); if (!Number.isSafeInteger(periods) || periods < 0) throw new RangeError('periods must be a nonnegative integer'); return result(futureValue / (1 + annualRate) ** periods); }
export function futureValue(present: number, annualRate: number, periods: number): number { finite(present, 'present'); rate(annualRate); if (!Number.isSafeInteger(periods) || periods < 0) throw new RangeError('periods must be a nonnegative integer'); return result(present * (1 + annualRate) ** periods); }
export function simpleInterest(principal: number, annualRate: number, years: number): number { finite(principal, 'principal'); rate(annualRate); finite(years, 'years'); if (years < 0) throw new RangeError('years must be nonnegative'); return result(principal * annualRate * years); }
export function compoundAmount(principal: number, annualRate: number, periodsPerYear: number, years: number): number { finite(principal, 'principal'); rate(annualRate); if (!Number.isFinite(periodsPerYear) || periodsPerYear <= 0 || !Number.isFinite(years) || years < 0) throw new RangeError('Invalid compounding inputs'); return result(principal * (1 + annualRate / periodsPerYear) ** (periodsPerYear * years)); }
export function annuityPresentValue(payment: number, ratePerPeriod: number, periods: number, due = false): number { finite(payment, 'payment'); finite(ratePerPeriod, 'ratePerPeriod'); if (!Number.isSafeInteger(periods) || periods < 1 || ratePerPeriod <= -1) throw new RangeError('Invalid annuity inputs'); const factor = ratePerPeriod === 0 ? periods : (1 - (1 + ratePerPeriod) ** -periods) / ratePerPeriod; return result(payment * factor * (due ? 1 + ratePerPeriod : 1)); }
export function netPresentValue(ratePerPeriod: number, cashFlows: readonly number[]): number { finite(ratePerPeriod, 'ratePerPeriod'); if (ratePerPeriod <= -1 || cashFlows.length === 0) throw new RangeError('Invalid NPV inputs'); if(cashFlows.length>10000)throw new RangeError('Invalid cash-flow count'); return result(cashFlows.reduce((sum, cashFlow, period) => { finite(cashFlow, 'cash flow'); return sum + cashFlow / (1 + ratePerPeriod) ** period; }, 0)); }
/** Unique conventional IRR. Solve in log-discount space; normalized residual avoids scale-dependent early convergence. */
export function irr(cashFlows: readonly number[], guess = 0.1): number {
  validFlows(cashFlows); finite(guess,'guess'); if(guess<=-1)throw new RangeError('Invalid IRR guess');
  const flows=cashFlows.flatMap((amount,period)=>amount===0?[]:[{amount,period,log:Math.log(Math.abs(amount))}]);
  if(!flows.some(x=>x.amount>0)||!flows.some(x=>x.amount<0))throw new RangeError('IRR requires positive and negative cash flows');
  let changes=0;for(let i=1;i<flows.length;i++)if(Math.sign(flows[i]!.amount)!==Math.sign(flows[i-1]!.amount))changes++;
  if(changes!==1)throw new RangeError('Nonconventional cash flows may have multiple IRRs; use NPV or MIRR');
  const logSum=(positive:boolean,y:number)=>{
    let max=-Infinity;for(const f of flows)if((f.amount>0)===positive)max=Math.max(max,f.log-f.period*y);
    let sum=0;for(const f of flows)if((f.amount>0)===positive)sum+=Math.exp(f.log-f.period*y-max);
    return max+Math.log(sum);
  };
  const difference=(y:number)=>logSum(true,y)-logSum(false,y);
  let low=Math.log(Number.EPSILON/2),high=Math.log(Number.MAX_VALUE);
  let fl=difference(low),fh=difference(high);
  if(Math.sign(fl)===Math.sign(fh))throw new RangeError('IRR outside representable range');
  const proposed=Math.log1p(guess);
  if(proposed>low&&proposed<high){const f=difference(proposed);if(Math.abs(f)<=1e-13)return guess;if(Math.sign(f)===Math.sign(fl)){low=proposed;fl=f;}else{high=proposed;fh=f;}}
  for(let i=0;i<160;i++){
    const mid=low+(high-low)/2, f=difference(mid);
    if(Math.abs(f)<=1e-13||mid===low||mid===high){
      const r=Math.expm1(mid);
      if(!Number.isFinite(r)||r<=-1||Math.abs(difference(Math.log1p(r)))>1e-7)throw new RangeError('IRR failed to converge at representable precision');
      return r;
    }
    if(Math.sign(f)===Math.sign(fl)){low=mid;fl=f;}else{high=mid;fh=f;}
  }
  throw new RangeError('IRR failed to converge');
}
export function profitabilityIndex(ratePerPeriod: number, cashFlows: readonly number[]): number { if (cashFlows.length < 2 || cashFlows[0] === undefined || cashFlows[0] >= 0) throw new RangeError('Initial cash flow must be negative'); const future = netPresentValue(ratePerPeriod, [0, ...cashFlows.slice(1)]); return result(future / -cashFlows[0]); }
export function loanPayment(principal: number, annualRate: number, paymentsPerYear: number, payments: number): number { if (principal < 0 || !Number.isFinite(principal) || !Number.isFinite(annualRate) || annualRate <= -1 || !Number.isSafeInteger(paymentsPerYear) || paymentsPerYear < 1 || !Number.isSafeInteger(payments) || payments < 1) throw new RangeError('Invalid loan inputs'); const r = annualRate / paymentsPerYear; return result(r === 0 ? principal / payments : principal * r / (1 - (1 + r) ** -payments)); }
export function contributionMargin(revenue: number, variableCosts: number): number { finite(revenue, 'revenue'); finite(variableCosts, 'variableCosts'); return result(revenue - variableCosts); }
export function breakEvenSales(fixedCosts: number, contributionMarginRatio: number): number { finite(fixedCosts, 'fixedCosts'); finite(contributionMarginRatio, 'contributionMarginRatio'); if (contributionMarginRatio <= 0) throw new RangeError('Contribution margin ratio must be positive'); return result(fixedCosts / contributionMarginRatio); }
/** Turnover denominators must be supplied from the appropriate period; never substitute revenue for purchases or cost of sales. */
export function decimalFinancialRatios(input: Readonly<{ currentAssets: number; currentLiabilities: number; inventory: number; totalDebt: number; equity: number; operatingProfit: number; interest: number; grossProfit: number; netProfit: number; assets: number; revenue: number; averageInventory: number; averageReceivables: number; averagePayables: number; costOfSales?:number; creditSales?:number; creditPurchases?:number }>) {
  const r=(n:number|undefined,d:number)=>n===undefined||d===0?null:result(n/d);
  for(const value of Object.values(input))finite(value,'ratio input');
  return {currentRatio:r(input.currentAssets,input.currentLiabilities),quickRatio:r(input.currentAssets-input.inventory,input.currentLiabilities),debtToEquity:r(input.totalDebt,input.equity),interestCoverage:r(input.operatingProfit,input.interest),grossMargin:r(input.grossProfit,input.revenue),netMargin:r(input.netProfit,input.revenue),returnOnAssets:r(input.netProfit,input.assets),returnOnEquity:r(input.netProfit,input.equity),inventoryTurnover:r(input.costOfSales,input.averageInventory),receivablesTurnover:r(input.creditSales,input.averageReceivables),payablesTurnover:r(input.creditPurchases,input.averagePayables)};
}

function validFlows(flows:readonly number[]){if(flows.length<2||flows.length>10000)throw new RangeError('Invalid cash-flow count');for(const x of flows)finite(x,'cash flow');}
function result(x:number){finite(x,'calculation result');return x;}
export function modifiedInternalRateOfReturn(flows:readonly number[],financeRate:number,reinvestmentRate:number){
 validFlows(flows);rate(financeRate);rate(reinvestmentRate);
 let pv=0,fv=0;const n=flows.length-1;
 for(let t=0;t<=n;t++){const x=flows[t]!;if(x<0)pv+=-x/(1+financeRate)**t;else fv+=x*(1+reinvestmentRate)**(n-t);}
 if(pv<=0||fv<=0)throw new RangeError('MIRR requires negative and positive cash flows');
 return result((fv/pv)**(1/n)-1);
}
/** First recovery of conventional initial investment; linear interpolation assumes even flow during a period. */
export function paybackPeriod(flows:readonly number[],discountRate=0):number|null{
 validFlows(flows);rate(discountRate);if(flows[0]!>=0||flows.slice(1).some(x=>x<0))throw new RangeError('Payback requires conventional cash flows');
 let balance=-flows[0]!;
 for(let t=1;t<flows.length;t++){const flow=result(flows[t]!/(1+discountRate)**t);if(flow>=balance&&flow>0)return t-1+balance/flow;balance-=flow;}
 return null;
}
export function perpetuityPresentValue(payment:number,discountRate:number,growthRate=0){finite(payment,'payment');rate(discountRate);rate(growthRate);if(discountRate<=growthRate)throw new RangeError('Discount rate must exceed growth');return result(payment/(discountRate-growthRate));}
export function capm(riskFree:number,beta:number,marketReturn:number){for(const x of [riskFree,beta,marketReturn])finite(x,'CAPM input');return result(riskFree+beta*(marketReturn-riskFree));}
export function riskAdjustedReturns(input:{portfolioReturn:number;riskFree:number;marketReturn:number;beta:number;volatility:number}){
 for(const x of Object.values(input))finite(x,'risk input');if(input.volatility<0)throw new RangeError('Negative volatility');const excess=input.portfolioReturn-input.riskFree;
 return {sharpe:input.volatility===0?null:result(excess/input.volatility),treynor:input.beta===0?null:result(excess/input.beta),jensenAlpha:result(input.portfolioReturn-capm(input.riskFree,input.beta,input.marketReturn))};
}
export function weightedAverageCostOfCapital(equityWeight:number,debtWeight:number,costEquity:number,costDebt:number,taxRate:number){
 for(const x of [equityWeight,debtWeight,costEquity,costDebt,taxRate])finite(x,'WACC input');
 if(equityWeight<0||debtWeight<0||Math.abs(equityWeight+debtWeight-1)>1e-10||taxRate<0||taxRate>1)throw new RangeError('Invalid capital weights or tax rate');
 return result(equityWeight*costEquity+debtWeight*costDebt*(1-taxRate));
}
export function cashConversionCycle(input:{averageInventory:number;averageReceivables:number;averagePayables:number;costOfSales:number;creditSales:number;creditPurchases:number;days:number}){
 for(const x of Object.values(input)){finite(x,'cycle input');if(x<0)throw new RangeError('Negative cycle input');}
 if(input.days<=0||input.costOfSales===0||input.creditSales===0||input.creditPurchases===0)return null;
 const inventoryDays=result(input.averageInventory/input.costOfSales*input.days),receivableDays=result(input.averageReceivables/input.creditSales*input.days),payableDays=result(input.averagePayables/input.creditPurchases*input.days);
 return {inventoryDays,receivableDays,payableDays,cycle:result(inventoryDays+receivableDays-payableDays)};
}

/** Fixed-rate, level-payment, number-valued estimate. Does not round to currency cents or generate postings. */
export function loanAmortizationSchedule(principal:number,annualRate:number,paymentsPerYear:number,payments:number){
 if(!Number.isSafeInteger(payments)||payments<1||payments>12000||annualRate<0)throw new RangeError('Loan schedule outside supported bounds');
 const payment=result(loanPayment(principal,annualRate,paymentsPerYear,payments)),r=annualRate/paymentsPerYear;
 let balance=principal;
 return Array.from({length:payments},(_,index)=>{
  const openingBalance=balance,interest=result(balance*r),principalPaid=index===payments-1?balance:Math.min(balance,Math.max(0,payment-interest));
  balance=result(balance-principalPaid);
  return {period:index+1,openingBalance,payment:result(principalPaid+interest),interest,principal:principalPaid,closingBalance:balance};
 });
}
export function annuityFutureValue(payment:number,ratePerPeriod:number,periods:number,due=false){
 finite(payment,'payment');rate(ratePerPeriod);if(!Number.isSafeInteger(periods)||periods<1||periods>12000||typeof due!=='boolean')throw new RangeError('Invalid annuity inputs');
 const factor=ratePerPeriod===0?periods:Math.expm1(periods*Math.log1p(ratePerPeriod))/ratePerPeriod;
 return result(payment*factor*(due?1+ratePerPeriod:1));
}
export function workingCapital(currentAssets:number,currentLiabilities:number){finite(currentAssets,'currentAssets');finite(currentLiabilities,'currentLiabilities');return result(currentAssets-currentLiabilities);}
export function marginOfSafety(actualSales:number,breakEven:number){finite(actualSales,'actualSales');finite(breakEven,'breakEven');return result(actualSales-breakEven);}
