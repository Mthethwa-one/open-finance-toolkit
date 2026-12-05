import assert from 'node:assert/strict';
import {ChartOfAccounts,validateJournalBatch,periodTrialBalance,openItemsAsOf,reconcileControlAccount,payrollJournal,straightLineSchedule,statementOfProfitOrLoss,financialSummary,directCashFlow,indirectCashFlow,validateCashFlow,closingJournal,reconcileGrouped,vatReconciliation} from '../dist/index.js';

// Fictional Umoya Stationery. ZAR cents. Independently derived expectations below.
// December opening capital; January sale, receipt, credit note, purchase, payment,
// asset acquisition, depreciation, payroll, net pay, bank charge and month close.
const classes=new Map([['bank','asset'],['ar','asset'],['ap','liability'],['vat','liability'],['capital','equity'],['retained','equity'],['sales','income'],['purchases','expense'],['ppe','asset'],['accumDep','asset'],['depreciation','expense'],['payroll','expense'],['netPay','liability'],['deductions','liability'],['employer','liability'],['bankFees','expense']]);
const chart=new ChartOfAccounts([...classes].map(([id,classification])=>({id,name:id,classification,...(id==='ar'?{controlFor:'receivable'}:id==='ap'?{controlFor:'payable'}:{})})));
const dr=(account,debit)=>({account,debit,credit:0n}),cr=(account,credit)=>({account,debit:0n,credit});
const j=(id,date,...postings)=>({id,date,reference:id,postings});
const opening=j('opening','2025-12-31',dr('bank',200000n),cr('capital',200000n));
const payroll=payrollJournal({id:'payroll-jan',date:'2026-01-25',employees:[{id:'E1',name:'Fictional employee',basicSalary:30000n,employeeDeductions:3000n,employerContributions:600n}],expenseAccount:'payroll',netPayableAccount:'netPay',employeeDeductionsAccount:'deductions',employerContributionsAccount:'employer'});
const dep=straightLineSchedule(60000n,0n,12)[0].depreciation;
assert.equal(dep,5000n);
const january=[
 j('sale','2026-01-05',dr('ar',115000n),cr('sales',100000n),cr('vat',15000n)),
 j('receipt','2026-01-10',dr('bank',50000n),cr('ar',50000n)),
 j('credit','2026-01-11',dr('sales',10000n),dr('vat',1500n),cr('ar',11500n)),
 j('purchase','2026-01-12',dr('purchases',40000n),dr('vat',6000n),cr('ap',46000n)),
 j('supplier-pay','2026-01-15',dr('ap',20000n),cr('bank',20000n)),
 j('asset','2026-01-16',dr('ppe',60000n),cr('bank',60000n)), // synthetic acquisition with no VAT component
 payroll,
 j('salary-payment','2026-01-26',dr('netPay',27000n),cr('bank',27000n)),
 j('bank-charge','2026-01-29',dr('bankFees',1000n),cr('bank',1000n)),
 j('depreciation','2026-01-31',dr('depreciation',dep),cr('accumDep',dep)),
];
const history=[opening,...january];validateJournalBatch(history,chart);
const rows=periodTrialBalance(history,'2026-01-01','2026-01-31');
const balance=id=>rows.find(r=>r.account===id)?.closingNetDebit??0n;
const open=(side,counterpartyId,invoice,invoiceDate,payment,paymentDate,credit=0n)=>{
 const doc=(id,kind,postingDate,amount)=>({id,kind,side,counterpartyId,postingDate,amount,...(kind==='invoice'?{dueDate:'2026-02-05'}:{})});
 return openItemsAsOf({side,counterpartyId,asOf:'2026-01-31',documents:[doc('invoice','invoice',invoiceDate,invoice),doc('payment','payment',paymentDate,payment),...(credit?[doc('credit','creditNote','2026-01-11',credit)]:[])],allocations:[{id:'a1',sourceId:'payment',invoiceId:'invoice',allocationDate:paymentDate,amount:payment},...(credit?[{id:'a2',sourceId:'credit',invoiceId:'invoice',allocationDate:'2026-01-11',amount:credit}]:[])]});
};
const ar=open('receivable','C1',115000n,'2026-01-05',50000n,'2026-01-10',11500n);
const ap=open('payable','S1',46000n,'2026-01-12',20000n,'2026-01-15');
assert.equal(ar.netOpen,53500n);assert.equal(ap.netOpen,26000n);
assert.equal(reconcileControlAccount('receivable',ar.netOpen,balance('ar')).reconciled,true);
assert.equal(reconcileControlAccount('payable',ap.netOpen,balance('ap')).reconciled,true);
assert.equal(balance('bank'),142000n);
assert.equal(balance('vat'),-7500n);
assert.equal(vatReconciliation([{inputVat:6000n,outputVat:15000n,adjustment:-1500n}]).netVat,-balance('vat'));
assert.equal(balance('netPay'),0n);assert.equal(balance('deductions')+balance('employer'),-3600n);
assert.equal(payroll.payroll.totalEmployerCost,30600n);
const profit=statementOfProfitOrLoss(january,classes).profit;assert.equal(profit,13400n);
const sfp=financialSummary(history,classes);
assert.deepEqual([sfp.asset,sfp.liability,sfp.equityIncludingProfit,sfp.equationDifference],[250500n,37100n,213400n,0n]);
const cash=directCashFlow(january,'bank',new Map([['ar','operating'],['ap','operating'],['ppe','investing'],['netPay','operating'],['bankFees','operating']]));
assert.deepEqual(cash,{operating:2000n,investing:-60000n,financing:0n,netChange:-58000n});
const indirect=indirectCashFlow({profit,nonCashAdjustments:5000n,workingCapitalChanges:-53500n+26000n+7500n+3600n,investing:-60000n});
assert.deepEqual(indirect,cash);validateCashFlow(cash,balance('bank')-200000n);
const tx=(id,amount)=>({id,date:'2026-01-10',amount});
const matches=reconcileGrouped([tx('bank-receipt',50000n)],[tx('receipt-part-1',30000n),tx('receipt-part-2',20000n)]);
assert.equal(matches.matches.length,1);assert.equal(matches.matches[0].reviewRequired,true);
const close=closingJournal(january,chart,'close-jan','2026-01-31','retained');
validateJournalBatch([...history,close],chart);
const feb=periodTrialBalance([...history,close],'2026-02-01','2026-02-28');
const febOpen=id=>feb.find(r=>r.account===id)?.openingNetDebit??0n;
assert.equal(febOpen('retained'),-13400n);assert.equal(febOpen('sales'),0n);assert.equal(febOpen('payroll'),0n);assert.equal(febOpen('bank'),142000n);
console.log(JSON.stringify({fictional:true,ar:ar.netOpen.toString(),ap:ap.netOpen.toString(),vat:'7500',profit:profit.toString(),cash:balance('bank').toString(),assets:sfp.asset.toString(),liabilities:sfp.liability.toString(),equity:sfp.equityIncludingProfit.toString(),cashMovement:cash.netChange.toString(),controlsReconciled:true,closingVerified:true}));
