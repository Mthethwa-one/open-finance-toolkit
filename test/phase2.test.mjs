import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ChartOfAccounts, validateJournal, trialBalance, periodTrialBalance, closingJournal,
  openItemsAsOf, reconcileControlAccount, reconcileGrouped,
  calculateDetailedPayroll, payrollJournal, reconcilePayrollJournal, payrollPeriodReport,
  straightLineSchedule, statementOfFinancialPosition, statementOfProfitOrLoss, statementOfChangesInEquity, comparativeProfitOrLoss, retainedEarningsReconciliation, validateOpeningClosingBalances,
  calculateVat, individualIncomeTax, SOUTH_AFRICA_INDIVIDUAL_TAX_2026, SOUTH_AFRICA_INDIVIDUAL_TAX_2027,
  corporateIncomeTax, uifContributions, sdlContribution, provisionalTaxEstimate,
  irrSolutions, mirr, paybackPeriod, discountedPaybackPeriod, loanAmortizationSchedule, perpetuityPresentValue,
  workingCapital, cashConversionCycle, weightedAverageCostOfCapital, capm, portfolioReturn, portfolioVariance,
  portfolioStandardDeviation, sharpeRatio, treynorRatio, jensensAlpha,
} from '../dist/index.js';

const chart = new ChartOfAccounts([
  {id:'bank',name:'Bank',classification:'asset'}, {id:'receivables',name:'Receivables control',classification:'asset',controlFor:'receivable'},
  {id:'asset',name:'Equipment',classification:'asset'}, {id:'accumdep',name:'Accumulated depreciation',classification:'asset'},
  {id:'payables',name:'Payables control',classification:'liability',controlFor:'payable'}, {id:'vat',name:'VAT payable',classification:'liability'},
  {id:'payrollPayable',name:'Payroll payable',classification:'liability'}, {id:'taxPayable',name:'Employee deductions payable',classification:'liability'},
  {id:'uifPayable',name:'Employer contributions payable',classification:'liability'}, {id:'capital',name:'Capital',classification:'equity'}, {id:'retained',name:'Retained earnings',classification:'equity'},
  {id:'sales',name:'Sales',classification:'income'}, {id:'purchases',name:'Purchases',classification:'expense'}, {id:'payrollExpense',name:'Payroll expense',classification:'expense'}, {id:'depreciation',name:'Depreciation expense',classification:'expense'},
]);
const j = (id, date, postings, reference) => ({id, date, postings, ...(reference === undefined ? {} : {reference})});
const line = (account, debit, credit) => ({account, debit, credit});

test('fictional business lifecycle reconciles AR/AP, payroll, assets and financial statements', () => {
  const opening = j('opening','2026-01-01',[line('bank',1000000n,0n),line('capital',0n,1000000n)]);
  const sale = j('sale','2026-01-05',[line('receivables',115000n,0n),line('sales',0n,100000n),line('vat',0n,15000n)],'AR-001');
  const supplier = j('supplier','2026-01-06',[line('purchases',50000n,0n),line('vat',7500n,0n),line('payables',0n,57500n)],'AP-001');
  const receipt = j('receipt','2026-01-20',[line('bank',50000n,0n),line('receivables',0n,50000n)],'RCPT-001');
  const supplierPayment = j('supplier-payment','2026-01-22',[line('payables',25000n,0n),line('bank',0n,25000n)],'PAY-001');
  const payroll = payrollJournal({id:'payroll-1',date:'2026-01-31',employees:[{id:'EMP-001',name:'Synthetic Employee',basicSalary:300000n,employeeDeductions:30000n,employerContributions:6000n}],expenseAccount:'payrollExpense',netPayableAccount:'payrollPayable',employeeDeductionsAccount:'taxPayable',employerContributionsAccount:'uifPayable'});
  const asset = j('asset-acquisition','2026-01-03',[line('asset',120000n,0n),line('bank',0n,120000n)],'FA-001');
  const depreciation = straightLineSchedule(120000n,10000n,36)[0];
  const depreciationJournal = j('depreciation-1','2026-01-31',[line('depreciation',depreciation.depreciation,0n),line('accumdep',0n,depreciation.depreciation)],'ADJ-001');
  const journals = [opening,sale,supplier,receipt,supplierPayment,payroll,asset,depreciationJournal];
  journals.forEach(entry => { validateJournal(entry); });
  const tb = trialBalance(journals); assert.equal(tb.reduce((sum,row)=>sum+row.debit,0n),tb.reduce((sum,row)=>sum+row.credit,0n));
  const ar = openItemsAsOf({side:'receivable',counterpartyId:'CUST-001',asOf:'2026-01-31',documents:[{id:'AR-001',kind:'invoice',side:'receivable',counterpartyId:'CUST-001',postingDate:'2026-01-05',dueDate:'2026-02-04',amount:115000n},{id:'RCPT-001',kind:'payment',side:'receivable',counterpartyId:'CUST-001',postingDate:'2026-01-20',amount:50000n}],allocations:[{id:'alloc-1',sourceId:'RCPT-001',invoiceId:'AR-001',allocationDate:'2026-01-20',amount:50000n}]});
  const ap = openItemsAsOf({side:'payable',counterpartyId:'SUP-001',asOf:'2026-01-31',documents:[{id:'AP-001',kind:'invoice',side:'payable',counterpartyId:'SUP-001',postingDate:'2026-01-06',dueDate:'2026-02-05',amount:57500n},{id:'PAY-001',kind:'payment',side:'payable',counterpartyId:'SUP-001',postingDate:'2026-01-22',amount:25000n}],allocations:[{id:'alloc-2',sourceId:'PAY-001',invoiceId:'AP-001',allocationDate:'2026-01-22',amount:25000n}]});
  assert.equal(ar.netOpen,65000n); assert.equal(ap.netOpen,32500n);
  assert.equal(reconcileControlAccount('receivable',ar.netOpen,tb.find(row=>row.account==='receivables').netDebit).reconciled,true);
  assert.equal(reconcileControlAccount('payable',ap.netOpen,tb.find(row=>row.account==='payables').netDebit).reconciled,true);
  const classes = new Map([...chart.accounts].map(account => [account.id,account.classification]));
  assert.equal(statementOfProfitOrLoss(journals,classes).profit,100000n - 50000n - 306000n - depreciation.depreciation);
  assert.equal(statementOfFinancialPosition(journals,classes).equationDifference,0n);
  assert.equal(statementOfChangesInEquity({openingEquity:1000000n,profit:100000n-50000n-306000n-depreciation.depreciation}).closingEquity,1000000n+100000n-50000n-306000n-depreciation.depreciation);
  const close = closingJournal(journals,chart,'close-2026-01','2026-01-31','retained'); validateJournal(close,); assert.equal(close.postings.reduce((sum,p)=>sum+p.debit,0n),close.postings.reduce((sum,p)=>sum+p.credit,0n));
  assert.equal(periodTrialBalance(journals,'2026-01-01','2026-01-31').length,tb.length);
  assert.equal(calculateVat(115000n,1500n,true).vat,15000n);
  assert.equal(retainedEarningsReconciliation(1000000n,-259056n,0n,740944n).reconciled,true);
  validateOpeningClosingBalances(new Map([['bank',1000000n]]),new Map([['bank',25000n]]),new Map([['bank',1025000n]]));
  assert.throws(()=>validateOpeningClosingBalances(new Map([['bank',1000000n]]),new Map([['bank',25000n]]),new Map([['bank',1024000n]])),/do not reconcile/);
  const comparative = comparativeProfitOrLoss([sale],[opening],classes); assert.equal(comparative.comparison.some(row=>row.account==='sales'),true);
});

test('detailed payroll supports hourly, overtime, allowances, bonuses and voluntary deductions', () => {
  const result = calculateDetailedPayroll([{id:'EMP-1',name:'Synthetic One',basicSalary:100000n,hoursWorked:160n,hourlyRate:100n,overtimeHours:10n,overtimeMultiplierBps:15000n,allowances:{travel:5000n},bonuses:{performance:10000n},voluntaryDeductions:{pension:5000n},statutoryDeductions:{paye:20000n},employerContributions:{pension:8000n}}]);
  assert.deepEqual(result.payslips[0].earnings,{basicSalary:100000n,ordinaryHours:16000n,overtime:1500n,allowances:5000n,bonuses:10000n});
  assert.deepEqual([result.gross,result.deductions,result.netPay,result.employerContributions],[132500n,25000n,107500n,8000n]);
  assert.equal(payrollPeriodReport(result.payslips,'2026-01').totalEmployerCost,140500n);
  const entry={postings:[line('expense',140500n,0n),line('payable',0n,107500n),line('tax',0n,25000n),line('uif',0n,8000n)]};
  assert.equal(reconcilePayrollJournal(result,entry).reconciled,true);
});

test('authoritative 2026 and 2027 South African tables are separated and sourced', () => {
  assert.equal(individualIncomeTax(300000n*100n,40,SOUTH_AFRICA_INDIVIDUAL_TAX_2026),4179700n);
  assert.equal(individualIncomeTax(300000n*100n,40,SOUTH_AFRICA_INDIVIDUAL_TAX_2027),4057200n);
  assert.equal(corporateIncomeTax(1000000n*100n),27000000n);
  assert.deepEqual(uifContributions(30000n*100n),{contributoryRemuneration:17712n*100n,employee:17712n,employer:17712n,total:35424n,ruleId:'ZA-UIF-2021-CURRENT'});
  assert.equal(sdlContribution(600000n*100n,7200000n*100n).amount,600000n);
  assert.equal(provisionalTaxEstimate(300000n*100n,1000000n).balance,3057200n);
});

test('advanced reconciliation handles grouped matches, ambiguity and bounded inputs', () => {
  const oneToMany = reconcileGrouped([{id:'b',date:'2026-02-01',amount:300n}],[{id:'l1',date:'2026-02-01',amount:100n},{id:'l2',date:'2026-02-01',amount:200n}]);
  assert.deepEqual(oneToMany.matches[0].bankIds,['b']); assert.deepEqual(oneToMany.matches[0].ledgerIds,['l1','l2']); assert.equal(oneToMany.matches[0].reviewRequired,true);
  const manyToOne = reconcileGrouped([{id:'b1',date:'2026-02-01',amount:100n},{id:'b2',date:'2026-02-01',amount:200n}],[{id:'l',date:'2026-02-01',amount:300n}]);
  assert.deepEqual(manyToOne.matches[0].bankIds,['b1','b2']); assert.deepEqual(manyToOne.matches[0].ledgerIds,['l']);
  const ambiguous = reconcileGrouped([{id:'b',date:'2026-02-01',amount:300n}],[{id:'a',date:'2026-02-01',amount:100n},{id:'c',date:'2026-02-01',amount:200n},{id:'d',date:'2026-02-01',amount:100n},{id:'e',date:'2026-02-01',amount:200n}]);
  assert.deepEqual(ambiguous.ambiguousBankIds,['b']); assert.equal(ambiguous.matches.length,0);
  assert.throws(()=>reconcileGrouped(Array.from({length:3},(_,i)=>({id:String(i),date:'2026-01-01',amount:1n})),[],{maxInput:2}),/safety bound/);
});

test('finance functions cover MIRR, payback, annuity, portfolio and capital metrics', () => {
  assert.deepEqual(irrSolutions([-100,230,-132]),[0.1,0.2]);
  assert.ok(Math.abs(mirr([-100,40,80],0.1,0.1)-0.11355287)<1e-6);
  assert.equal(paybackPeriod([-100,40,80]),1.75); assert.ok(discountedPaybackPeriod(0.1,[-100,40,80]) > 1.9);
  assert.equal(perpetuityPresentValue(10,0.05),200); assert.equal(loanAmortizationSchedule(1000,0,12,10).at(-1).closingBalance,0);
  assert.equal(workingCapital(1000,600),400); assert.equal(cashConversionCycle(30,40,25),45); assert.equal(weightedAverageCostOfCapital({marketValueDebt:40,marketValueEquity:60,costOfDebt:0.1,costOfEquity:0.2,taxRate:0.25}),0.15);
  assert.equal(capm(0.05,1.2,0.1),0.11); assert.equal(portfolioReturn([0.6,0.4],[0.1,0.2]),0.14); assert.ok(Math.abs(portfolioVariance([0.6,0.4],[[0.04,0.01],[0.01,0.09]])-0.0336)<1e-12); assert.ok(Math.abs(portfolioStandardDeviation([0.6,0.4],[[0.04,0.01],[0.01,0.09]])-Math.sqrt(0.0336))<1e-12);
  assert.equal(sharpeRatio(0.14,0.04,0.1),1); assert.ok(Math.abs(treynorRatio(0.14,0.04,1.2)-0.08333333333333333)<1e-15); assert.ok(Math.abs(jensensAlpha(0.14,0.04,1.2,0.1)-0.028)<1e-15);
  assert.equal(sharpeRatio(0.1,0.1,0),null); assert.throws(()=>portfolioReturn([0.5],[0.1,0.2]),/equal/);
});
