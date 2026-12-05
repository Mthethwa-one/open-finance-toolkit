import { calculateVat, type VatClassification } from './tax.js';
const checked='2026-12-05';
const sources={
 vat:'https://www.sars.gov.za/types-of-tax/value-added-tax/',
 vatHistory:'https://www.sars.gov.za/media-release/27-march-2018-sars-ready-to-implement-vat-rate-increase/',
 uif:'https://www.sars.gov.za/types-of-tax/unemployment-insurance-fund/',
 sdl:'https://www.sars.gov.za/types-of-tax/skills-development-levy/',
 individual:'https://www.sars.gov.za/tax-rates/income-tax/rates-of-tax-for-individuals/',
 corporate:'https://www.sars.gov.za/tax-rates/income-tax/companies-trusts-and-small-business-corporations-sbc/',
 provisional:'https://www.sars.gov.za/types-of-tax/provisional-tax/',
 paye:'https://www.sars.gov.za/guide-for-employers-in-respect-of-employees-tax-2027/'
} as const;
function rule(id:string,from:string,to:string,source:string){return Object.freeze({id,version:id+'-20261205',jurisdiction:'ZA',effectiveFrom:from,effectiveTo:to,source,sourceReviewedOn:checked,professionalReview:'pending' as const,rounding:'half-up minor-unit estimate' as const});}
const vatOld=rule('VAT-14','2017-04-01','2018-03-31',sources.vatHistory);
const vatNew=rule('VAT-15','2018-04-01',checked,sources.vat);
const uifRule=rule('UIF-2021','2021-06-01',checked,sources.uif);
const sdlRule=rule('SDL-2026','2026-03-01',checked,sources.sdl);
const individual26=rule('PIT-2026','2025-03-01','2026-02-28',sources.individual);
const individual27=rule('PIT-2027','2026-03-01','2027-02-28',sources.individual);
const corporate28=rule('CIT-28','2022-04-01','2023-03-30',sources.corporate);
const corporate27=rule('CIT-27','2023-03-31','2027-03-31',sources.corporate);
export const zaTaxReference=Object.freeze({vatOld,vatNew,uifRule,sdlRule,individual26,individual27,corporate28,corporate27,sources,checked,payeStatus:'annualized estimate only; statutory withholding not implemented' as const});
function money(x:bigint){if(typeof x!=='bigint'||x<0n)throw new RangeError('Expected nonnegative bigint cents');}
function date(x:string){if(typeof x!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x)||new Date(x+'T00:00:00Z').toISOString().slice(0,10)!==x)throw new RangeError('Invalid date');}
type Rule=ReturnType<typeof rule>;
function within(d:string,r:Rule){date(d);return d>=r.effectiveFrom&&d<=r.effectiveTo;}
function select(d:string,rs:readonly Rule[]){date(d);const r=rs.find(x=>within(d,x));if(!r)throw new RangeError('Date outside sourced coverage');return r;}
function fraction(n:bigint,d:bigint){return (2n*n+d)/(2n*d);}
function max0(n:bigint){return n<0n?0n:n;}
/** Reference estimate only. Caller supplies transaction classification and time of supply. */
export function zaVatEstimate(amount:bigint,transactionDate:string,inclusive:boolean,classification:VatClassification='standard'){
 const rule=select(transactionDate,[vatOld,vatNew]);return {...calculateVat(amount,rule===vatOld?1400n:1500n,inclusive,classification),rule};
}
/** Caller must establish UIF liability and eligible monthly remuneration. */
export function zaUifEstimate(eligibleMonthlyRemuneration:bigint,monthDate:string,liable:boolean){
 money(eligibleMonthlyRemuneration);if(typeof liable!=='boolean')throw new TypeError('Explicit liability required');
 const rule=select(monthDate,[uifRule]);const base=eligibleMonthlyRemuneration>1771200n?1771200n:eligibleMonthlyRemuneration;const each=liable?fraction(base,100n):0n;
 return {employee:each,employer:each,total:each*2n,rule};
}
/** Caller supplies statutory leviable amount, reasonable 12-month forecast and other exemption status. */
export function zaSdlEstimate(monthlyLeviableAmount:bigint,forecast12Months:bigint,monthDate:string,otherwiseExempt:boolean){
 money(monthlyLeviableAmount);money(forecast12Months);if(typeof otherwiseExempt!=='boolean')throw new TypeError('Explicit exemption required');
 const rule=select(monthDate,[sdlRule]);return {levy:otherwiseExempt||forecast12Months<=50000000n?0n:fraction(monthlyLeviableAmount,100n),rule};
}
type Band=readonly [lowerRand:bigint,baseRand:bigint,rateBps:bigint];
const bands26:readonly Band[]=[[0n,0n,1800n],[237100n,42678n,2600n],[370500n,77362n,3100n],[512800n,121475n,3600n],[673000n,179147n,3900n],[857900n,251258n,4100n],[1817000n,644489n,4500n]];
const bands27:readonly Band[]=[[0n,0n,1800n],[245100n,44118n,2600n],[383100n,79998n,3100n],[530200n,125599n,3600n],[695800n,185215n,3900n],[887000n,259783n,4100n],[1878600n,666339n,4500n]];
/** Full-year ordinary taxable income only; age at year-end. Excludes medical credits, special cases, withholding and filing rounding. */
export function zaIndividualTaxEstimate(taxableIncome:bigint,assessmentEnd:string,ageAtYearEnd:number){
 money(taxableIncome);if(!Number.isSafeInteger(ageAtYearEnd)||ageAtYearEnd<0||ageAtYearEnd>130)throw new RangeError('Invalid age');
 const rule=select(assessmentEnd,[individual26,individual27]);
 if(assessmentEnd!==rule.effectiveTo)throw new RangeError('Only full ordinary tax years supported');
 const current=rule===individual27;const bands=current?bands27:bands26;
 const band=[...bands].reverse().find(b=>taxableIncome>b[0]*100n)??bands[0]!;
 const beforeRebates=band[1]*100n+fraction((taxableIncome-band[0]*100n)*band[2],10000n);
 const rebate=(current?17820n:17235n)+(ageAtYearEnd>=65?(current?9765n:9444n):0n)+(ageAtYearEnd>=75?(current?3249n:3145n):0n);
 const thresholdRand=ageAtYearEnd>=75?(current?171300n:165689n):ageAtYearEnd>=65?(current?153250n:148217n):(current?99000n:95750n);
 return {beforeRebates,rebate:rebate*100n,threshold:thresholdRand*100n,tax:max0(beforeRebates-rebate*100n),rule};
}
/** Ordinary company only, not SBCs, turnover tax or special regimes. Date is assessment year-end. */
export function zaCorporateTaxEstimate(taxableIncome:bigint,assessmentEnd:string){
 money(taxableIncome);const rule=select(assessmentEnd,[corporate28,corporate27]);return {tax:fraction(taxableIncome*(rule===corporate28?28n:27n),100n),rule};
}
/** Arithmetic only; annual estimate is AFTER applicable rebates/credits except separately supplied period withholding and foreign credits. No penalty or basic amount validation. */
export function zaProvisionalEstimate(input:{annualEstimatedNetTax:bigint;period:1|2|3;employeeTaxPaid:bigint;foreignCredits:bigint;priorProvisionalPayments:bigint}){
 for(const n of [input.annualEstimatedNetTax,input.employeeTaxPaid,input.foreignCredits,input.priorProvisionalPayments])money(n);
 if(![1,2,3].includes(input.period)||input.period===1&&input.priorProvisionalPayments!==0n)throw new RangeError('Invalid provisional period');
 const target=input.period===1?fraction(input.annualEstimatedNetTax,2n):input.annualEstimatedNetTax;
 return {estimatedPayment:max0(target-input.employeeTaxPaid-input.foreignCredits-input.priorProvisionalPayments),source:sources.provisional,sourceReviewedOn:checked};
}

/** Constant monthly taxable pay for a complete tax year only. Not SARS PAYE withholding tables. */
export function zaAnnualizedPayeEstimate(monthlyTaxableRemuneration:bigint,payDate:string,ageAtYearEnd:number){
 money(monthlyTaxableRemuneration);const r=select(payDate,[individual26,individual27]);
 const estimate=zaIndividualTaxEstimate(monthlyTaxableRemuneration*12n,r.effectiveTo,ageAtYearEnd);
 return {annualTax:estimate.tax,estimatedMonthlyPaye:fraction(estimate.tax,12n),method:'annualized-estimate-only' as const,statutoryWithholdingVerified:false as const,rule:estimate.rule};
}
