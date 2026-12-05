import { test } from 'node:test';
import assert from 'node:assert/strict';
import { payrollSummary, periodTrialBalance, reconciliationCandidates, splitTax, trialBalance } from '../dist/index.js';

const journal = (id, date, debitAccount, creditAccount, amount) => ({
  id, date, postings: [
    { account: debitAccount, debit: amount, credit: 0n },
    { account: creditAccount, debit: 0n, credit: amount },
  ],
});
const opening = journal('opening', '2024-02-28', 'cash', 'capital', 12000n);
const sale = journal('sale', '2024-02-29', 'cash', 'sales', 5000n);
const expense = journal('expense', '2024-03-01', 'expense', 'cash', 2000n);
const future = journal('future', '2024-03-02', 'futureAsset', 'cash', 3000n);

test('period trial balance includes both endpoints and excludes future amounts', () => {
  const result = periodTrialBalance([future, sale, opening, expense], '2024-02-29', '2024-03-01');
  assert.deepEqual(result, [
    { account:'capital', openingNetDebit:-12000n, movementDebit:0n, movementCredit:0n, closingNetDebit:-12000n },
    { account:'cash', openingNetDebit:12000n, movementDebit:5000n, movementCredit:2000n, closingNetDebit:15000n },
    { account:'expense', openingNetDebit:0n, movementDebit:2000n, movementCredit:0n, closingNetDebit:2000n },
    { account:'sales', openingNetDebit:0n, movementDebit:0n, movementCredit:5000n, closingNetDebit:-5000n },
  ]);
  assert.deepEqual(result.map(({account,closingNetDebit})=>[account,closingNetDebit]),
    trialBalance([opening,sale,expense]).map(({account,netDebit})=>[account,netDebit]));
});
test('period trial balance reports only opening balances in a quiet period', () => {
  assert.deepEqual(periodTrialBalance([future], '2024-02-29', '2024-02-29'), []);
  assert.deepEqual(periodTrialBalance([opening], '2024-02-29', '2024-02-29').map(r=>r.closingNetDebit), [-12000n,12000n]);
});
test('period trial balance rejects reversed, invalid and non-leap date ranges', () => {
  assert.throws(()=>periodTrialBalance([], '2024-03-01', '2024-02-29'), /Period start/);
  assert.throws(()=>periodTrialBalance([], '2025-02-29', '2025-03-01'), /Invalid date/);
  assert.throws(()=>periodTrialBalance([{...sale,date:'2024-02-30'}], '2024-03-01', '2024-03-01'), /Invalid date/);
});
test('period trial balance rejects duplicates even outside selected period', () => {
  assert.throws(()=>periodTrialBalance([sale,{...future,id:sale.id}], '2024-02-29', '2024-03-01'), /Duplicate journal ID/);
});
test('period movement remains exact beyond Number.MAX_SAFE_INTEGER', () => {
  const amount = BigInt(Number.MAX_SAFE_INTEGER) + 45n;
  const result=periodTrialBalance([journal('large','2024-02-29','cash','capital',amount)],'2024-02-29','2024-02-29');
  assert.equal(result.find(r=>r.account==='cash')?.movementDebit, amount);
  assert.equal(result.reduce((s,r)=>s+r.closingNetDebit,0n), 0n);
});
test('invalid payroll arrays must not silently drop monetary amounts', () => {
  const pay={ earnings:[100n], employeeDeductions:[10n], employerContributions:[5n] };
  for (const field of Object.keys(pay)) {
    assert.throws(()=>payrollSummary({...pay,[field]:Array(1)}), /nonnegative bigint/);
    assert.throws(()=>payrollSummary({...pay,[field]:new Set([10n])}), /Expected an array/);
  }
});
test('untyped inputs must not silently choose an inclusive tax mode', () => {
  assert.throws(()=>splitTax(11500n,1500n,'false'), /boolean inclusive/);
  assert.deepEqual(splitTax(10000n,1500n,false), {net:10000n,tax:1500n,gross:11500n});
});
test('reconciliation rejects a non-string date without coercing it', () => {
  let coerced = false;
  const date = { toString() { coerced = true; return '2024-02-29'; } };
  assert.throws(()=>reconciliationCandidates({id:'bank',amount:5000n,date},[]), /Use YYYY-MM-DD/);
  assert.equal(coerced, false);
});
