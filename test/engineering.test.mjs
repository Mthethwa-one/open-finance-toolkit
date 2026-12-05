import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ChartOfAccounts, validateJournalBatch, ledgerMovements, reversingJournal, closingJournal, reconcileControlAccount,
  calculateVat, activeTaxRule, validateTaxRule, progressiveTax, vatReconciliation, payrollStatutoryStructure,
  calculatePayroll, payrollJournal, reducingBalanceSchedule, unitsOfProductionSchedule, disposeAsset, impairment,
  reconcileOneToOne, statementOfFinancialPosition, statementOfProfitOrLoss, statementOfChangesInEquity,
  directCashFlow, indirectCashFlow, validateCashFlow, budgetVsActual,
  presentValue, futureValue, annuityPresentValue, netPresentValue, irr, loanPayment, contributionMargin, breakEvenSales,
} from '../dist/index.js';

const chart = new ChartOfAccounts([
  {id:'cash',name:'Cash',classification:'asset'}, {id:'ar',name:'Receivables',classification:'asset',controlFor:'receivable'},
  {id:'ap',name:'Payables',classification:'liability',controlFor:'payable'}, {id:'capital',name:'Capital',classification:'equity'},
  {id:'sales',name:'Sales',classification:'income'}, {id:'expense',name:'Expense',classification:'expense'},
  {id:'retained',name:'Retained earnings',classification:'equity'},
]);
const journal = (id, date, debit, credit, amount, extra={}) => ({id,date,postings:[{account:debit,debit:amount,credit:0n},{account:credit,debit:0n,credit:amount}],...extra});

test('chart, ledger controls, references and locked periods are enforced', () => {
  const sale = journal('s1','2026-01-10','cash','sales',100n,{reference:'INV-1'});
  validateJournalBatch([sale], chart, [{id:'2026-01',startDate:'2026-01-01',endDate:'2026-01-31'}]);
  assert.equal(ledgerMovements([sale],chart).length,2);
  assert.throws(()=>validateJournalBatch([sale,{...sale,id:'s2',reference:'INV-1'}],chart),/Duplicate transaction reference/);
  assert.throws(()=>validateJournalBatch([sale],chart,[{id:'2026-01',startDate:'2026-01-01',endDate:'2026-01-31',locked:true}]),/locked/);
  assert.deepEqual(reconcileControlAccount('receivable',100n,100n).reconciled,true);
  assert.equal(reconcileControlAccount('payable',100n,-90n).difference,10n);
});
test('reversals and closing entries remain balanced', () => {
  const sale=journal('s1','2026-01-10','cash','sales',100n);
  assert.deepEqual(reversingJournal(sale,'rev','2026-01-31').postings,[{account:'cash',debit:0n,credit:100n},{account:'sales',debit:100n,credit:0n}]);
  const close=closingJournal([sale],chart,'close','2026-01-31','retained');
  assert.equal(close.postings.reduce((n,p)=>n+p.debit,0n),close.postings.reduce((n,p)=>n+p.credit,0n));
});
test('VAT and tax rules retain classification and dated source metadata', () => {
  const rule={id:'ZA-VAT-example',jurisdiction:'ZA',version:'synthetic-1',effectiveFrom:'2026-01-01',rateBps:1500n,source:'https://www.sars.gov.za/',rounding:'half-up',verified:false};
  assert.equal(activeTaxRule([rule],'2026-02-01','ZA').id,rule.id);
  validateTaxRule(rule);
  assert.deepEqual(calculateVat(11500n,1500n,true,'standard',rule),{net:10000n,vat:1500n,gross:11500n,classification:'standard',ruleId:rule.id});
  assert.equal(calculateVat(1000n,1500n,false,'exempt').vat,0n);
  assert.equal(progressiveTax(20000n,[{upTo:10000n,rateBps:1000n},{upTo:null,rateBps:2000n}]),3000n);
  assert.throws(()=>progressiveTax(20000n,[{upTo:10000n,rateBps:1000n}]),/do not cover/);
  assert.deepEqual(vatReconciliation([{inputVat:100n,outputVat:250n},{inputVat:50n,outputVat:0n,adjustment:5n}]),{inputVat:150n,outputVat:250n,adjustments:5n,netVat:105n});
  assert.deepEqual(payrollStatutoryStructure({gross:1000n,paye:100n,uifEmployee:10n,uifEmployer:10n,sdl:5n}).netPay,890n);
});
test('payroll calculations and journals reconcile exactly', () => {
  const employees=[{id:'e1',name:'Synthetic A',basicSalary:1000n,overtime:100n,employeeDeductions:110n,employerContributions:20n},{id:'e2',name:'Synthetic B',basicSalary:500n,bonuses:50n}];
  const result=calculatePayroll(employees); assert.deepEqual([result.gross,result.deductions,result.netPay,result.totalEmployerCost],[1650n,110n,1540n,1670n]);
  const entry=payrollJournal({id:'pay-1',date:'2026-01-31',employees,expenseAccount:'expense',netPayableAccount:'cash',employeeDeductionsAccount:'ap',employerContributionsAccount:'ap'});
  assert.equal(entry.postings.reduce((s,p)=>s+p.debit,0n),entry.postings.reduce((s,p)=>s+p.credit,0n));
  assert.throws(()=>calculatePayroll([{...employees[0],id:'e1'} , {...employees[0],id:'e1'}]),/Duplicate employee/);
});
test('asset schedules, disposal and impairment reconcile', () => {
  const reducing=reducingBalanceSchedule(1000n,100n,2000n,3); assert.equal(reducing.at(-1).closing,512n);
  const units=unitsOfProductionSchedule(1000n,0n,[25n,25n,50n],100n); assert.equal(units.at(-1).closing,0n);
  assert.deepEqual(disposeAsset({cost:1000n,accumulatedDepreciation:700n,proceeds:350n}).gainOrLoss,50n);
  assert.deepEqual(impairment(500n,420n).impairmentLoss,80n);
});
test('reconciliation suggests only unique candidates and retains review status', () => {
  const bank=[{id:'b2',date:'2026-01-10',amount:-200n},{id:'b1',date:'2026-01-10',amount:-100n,reference:'P1'}];
  const ledger=[{id:'l1',date:'2026-01-10',amount:-100n,reference:'P1'},{id:'l2',date:'2026-01-09',amount:-200n},{id:'l3',date:'2026-01-10',amount:-200n}];
  const result=reconcileOneToOne(bank,ledger); assert.equal(result.matches.length,1); assert.equal(result.matches[0].reviewRequired,true); assert.deepEqual(result.ambiguousBankIds,['b2']);
});
test('financial statements and cash-flow reconciliation expose differences', () => {
  const journals=[journal('sale','2026-01-01','cash','sales',100n),journal('cost','2026-01-02','expense','cash',40n)];
  const classes=new Map([['cash','asset'],['sales','income'],['expense','expense']]);
  assert.deepEqual(statementOfProfitOrLoss(journals,classes),{income:100n,expenses:40n,profit:60n});
  assert.equal(statementOfFinancialPosition(journals,classes).equationDifference,0n);
  assert.equal(statementOfChangesInEquity({openingEquity:10n,profit:60n,distributions:5n}).closingEquity,65n);
  const cash=directCashFlow(journals,'cash',new Map([['sales','operating'],['expense','operating']])); assert.equal(cash.netChange,60n);
  const indirect=indirectCashFlow({profit:60n,nonCashAdjustments:5n,workingCapitalChanges:-10n}); validateCashFlow(indirect,55n);
  assert.deepEqual(budgetVsActual(journals,new Map([['expense',50n]])).find(x=>x.account==='expense'),{account:'expense',budget:50n,actual:40n,variance:-10n});
});
test('finance mathematics handles standard values and explicit zero-denominator errors', () => {
  assert.ok(Math.abs(presentValue(110,0.1,1)-100)<1e-10); assert.ok(Math.abs(futureValue(100,0.1,1)-110)<1e-10); assert.equal(annuityPresentValue(10,0,3),30); assert.ok(Math.abs(netPresentValue(0.1,[-100,110]))<1e-10);
  assert.ok(Math.abs(irr([-100,110])-0.1)<1e-8); assert.equal(loanPayment(1000,0,12,10),100); assert.equal(contributionMargin(100,40),60); assert.equal(breakEvenSales(100,0.5),200);
  assert.throws(()=>irr([100,90]),/positive and negative/);
});
