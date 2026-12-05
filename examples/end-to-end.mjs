import {
  ChartOfAccounts, calculatePayroll, openItemsAsOf, reconcileControlAccount,
  reconcileOneToOne, statementOfProfitOrLoss, validateJournalBatch,
} from '../dist/index.js';

// Fictional Umoya Stationery (Pty) Ltd example. Amounts are ZAR minor units.
const chart = new ChartOfAccounts([
  { id: 'bank', name: 'Bank', classification: 'asset' },
  { id: 'receivables', name: 'Receivables control', classification: 'asset', controlFor: 'receivable' },
  { id: 'sales', name: 'Sales', classification: 'income' },
  { id: 'payroll', name: 'Payroll expense', classification: 'expense' },
]);
const sale = { id: 'sale-1', date: '2026-01-05', reference: 'AR-001', postings: [
  { account: 'receivables', debit: 115000n, credit: 0n },
  { account: 'sales', debit: 0n, credit: 100000n },
  { account: 'bank', debit: 0n, credit: 15000n },
] };
validateJournalBatch([sale], chart);
const open = openItemsAsOf({ side: 'receivable', counterpartyId: 'CUST-001', asOf: '2026-01-31', documents: [
  { id: 'AR-001', kind: 'invoice', side: 'receivable', counterpartyId: 'CUST-001', postingDate: '2026-01-05', dueDate: '2026-02-04', amount: 115000n },
  { id: 'RCPT-001', kind: 'payment', side: 'receivable', counterpartyId: 'CUST-001', postingDate: '2026-01-20', amount: 50000n },
], allocations: [{ id: 'ALLOC-001', sourceId: 'RCPT-001', invoiceId: 'AR-001', allocationDate: '2026-01-20', amount: 50000n }] });
const control = reconcileControlAccount('receivable', open.netOpen, 65000n);
const payroll = calculatePayroll([{ id: 'EMP-001', name: 'Synthetic Employee A', basicSalary: 300000n, employeeDeductions: 30000n, employerContributions: 6000n }]);
const profitOrLoss = statementOfProfitOrLoss([sale], new Map([['bank', 'asset'], ['receivables', 'asset'], ['sales', 'income']]));
const bankMatch = reconcileOneToOne([{ id: 'BANK-001', date: '2026-01-20', amount: 50000n, reference: 'RCPT-001' }], [{ id: 'RCPT-001', date: '2026-01-20', amount: 50000n, reference: 'RCPT-001' }]);
console.log(JSON.stringify({ openBalance: open.netOpen.toString(), controlReconciled: control.reconciled, payrollNet: payroll.netPay.toString(), profit: profitOrLoss.profit.toString(), bankSuggestions: bankMatch.matches.length }));
