import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openItemsAsOf } from '../dist/index.js';
const invoice = (id, dueDate = '2024-02-29', extra = {}) => ({id,kind:'invoice',side:'receivable',counterpartyId:'customer',postingDate:'2024-01-01',dueDate,amount:100n,...extra});
const source = (id, kind = 'payment', extra = {}) => ({id,kind,side:'receivable',counterpartyId:'customer',postingDate:'2024-02-29',amount:100n,...extra});
const allocation = (id, sourceId, invoiceId, amount, allocationDate = '2024-02-29') => ({id,sourceId,invoiceId,amount,allocationDate});
const snapshot = (documents, allocations = [], extra = {}) => openItemsAsOf({side:'receivable',counterpartyId:'customer',asOf:'2024-03-01',documents,allocations,...extra});

test('due today and overdue bucket endpoints are exact and UTC based', () => {
  const cut='2024-05-01', due=days=>new Date(Date.parse(cut+'T00:00:00Z')-days*86400000).toISOString().slice(0,10);
  const buckets=['current','current','overdue1To30','overdue1To30','overdue31To60','overdue31To60','overdue61To90','overdue61To90','overdue91Plus'];
  const days=[-1,0,1,30,31,60,61,90,91];
  const result=snapshot(days.map(d=>invoice(String(d),due(d))),[],{asOf:cut});
  for (const [i,d] of days.entries()) {
    const row=result.invoices.find(x=>x.id===String(d));
    assert.equal(row.daysOverdue,Math.max(0,d)); assert.equal(row.bucket,buckets[i]);
  }
  assert.deepEqual(Object.values(result.ageing),[200n,200n,200n,200n,100n]);
  assert.equal(result.grossOpenInvoices,900n);
});
test('one payment can settle several invoices and credits can be applied separately', () => {
  const documents=[invoice('i1'),invoice('i2'),source('payment'),source('credit','creditNote',{amount:25n})];
  const allocations=[allocation('a1','payment','i1',80n),allocation('a2','payment','i2',20n),allocation('a3','credit','i1',20n)];
  const result=snapshot(documents,allocations);
  assert.deepEqual(result.invoices.map(x=>[x.id,x.balance]),[['i2',80n]]);
  assert.deepEqual(result.unappliedSources.map(x=>[x.id,x.balance]),[['credit',5n]]);
  assert.equal(result.unappliedPayments,0n); assert.equal(result.unappliedCreditNotes,5n);
  assert.equal(result.netOpen,75n); assert.equal(result.ageing.overdue1To30,80n);
});
test('overpayment remains unapplied without creating negative invoice balances', () => {
  const result=snapshot([invoice('i'),source('p','payment',{amount:150n})],[allocation('a','p','i',100n)]);
  assert.deepEqual(result.invoices,[]); assert.equal(result.unappliedPayments,50n);
  assert.equal(result.grossOpenInvoices,0n); assert.equal(result.netOpen,-50n);
});
test('dated snapshots do not prematurely recognize future invoices, credits or allocations', () => {
  const documents=[invoice('i'),invoice('future','2024-04-01',{postingDate:'2024-03-05'}),source('p'),source('c','creditNote',{postingDate:'2024-03-02',amount:10n})];
  const allocations=[allocation('a','p','i',50n,'2024-03-02'),allocation('b','c','i',10n,'2024-03-02')];
  const before=snapshot(documents,allocations);
  assert.deepEqual(before.invoices.map(x=>[x.id,x.balance]),[['i',100n]]);
  assert.deepEqual(before.unappliedSources.map(x=>[x.id,x.balance]),[['p',100n]]);
  const on=snapshot(documents,allocations,{asOf:'2024-03-02'});
  assert.deepEqual(on.invoices.map(x=>[x.id,x.balance]),[['i',40n]]);
  assert.equal(on.unappliedPayments,50n); assert.equal(on.unappliedCreditNotes,0n);
});
test('ageing is scoped by side and counterparty and order independent', () => {
  const documents=[invoice('supplier','2024-03-01',{side:'payable'}),invoice('a'),invoice('z'),invoice('other','2024-02-29',{counterpartyId:'other'}),source('p'),source('c','creditNote')];
  const allocations=[allocation('a','p','z',10n),allocation('b','c','a',20n)];
  const receivable=snapshot(documents,allocations);
  assert.deepEqual(receivable.invoices.map(x=>x.id),['a','z']);
  assert.deepEqual(receivable,snapshot([...documents].reverse(),[...allocations].reverse()));
  assert.deepEqual(snapshot(documents,allocations,{side:'payable'}).invoices.map(x=>x.id),['supplier']);
});
test('cross-side and cross-counterparty allocations fail', () => {
  const i=invoice('i');
  for (const scope of [{side:'payable'},{counterpartyId:'another'}]) {
    assert.throws(()=>snapshot([i,source('p','payment',scope)],[allocation('a','p','i',1n)]),/cannot cross/);
  }
});
test('missing or wrong-kind allocation endpoints fail', () => {
  const d=[invoice('i'),source('p')];
  assert.throws(()=>snapshot(d,[allocation('a','missing','i',1n)]),/source/);
  assert.throws(()=>snapshot(d,[allocation('a','p','missing',1n)]),/target/);
  assert.throws(()=>snapshot(d,[allocation('a','i','p',1n)]),/source/);
  assert.throws(()=>snapshot(d,[allocation('a','p','p',1n)]),/target/);
});
test('duplicate documents and allocations are rejected before they can double count', () => {
  const i=invoice('i'), p=source('p'), a=allocation('a','p','i',1n);
  assert.throws(()=>snapshot([i,i,p]),/Duplicate open-item document/);
  assert.throws(()=>snapshot([i,p],[a,a]),/Duplicate allocation/);
});
test('allocations cannot predate documents or over-allocate either side', () => {
  assert.throws(()=>snapshot([invoice('i'),source('p')],[allocation('a','p','i',1n,'2024-02-28')]),/precedes document/);
  assert.throws(()=>snapshot([invoice('i'),source('p')],[allocation('a','p','i',90n),allocation('b','p','i',20n)]),/source amount/);
  assert.throws(()=>snapshot([invoice('i'),source('p','payment',{amount:200n})],[allocation('a','p','i',90n),allocation('b','p','i',20n,'2024-06-01')]),/invoice amount/);
});
test('invalid dates, negative amounts, non-bigint amounts, and refund kinds fail', () => {
  assert.throws(()=>snapshot([invoice('i','2024-02-30')]),/Invalid calendar date/);
  assert.throws(()=>snapshot([invoice('i','2023-12-31')]),/due date precedes/);
  assert.throws(()=>snapshot([invoice('i','2024-02-29',{amount:0n})]),/positive bigint/);
  assert.throws(()=>snapshot([source('p','payment',{amount:2})]),/positive bigint/);
  assert.throws(()=>snapshot([source('p','refund')]),/Invalid open-item document kind/);
  assert.throws(()=>snapshot([invoice('i'),source('p')],[allocation('a','p','i',-1n)]),/positive bigint/);
});
test('amounts remain exact above Number.MAX_SAFE_INTEGER', () => {
  const magnitude=BigInt(Number.MAX_SAFE_INTEGER)+200n;
  const result=snapshot([invoice('i','2024-02-29',{amount:magnitude}),source('p','payment',{amount:magnitude-1n})],[allocation('a','p','i',magnitude-2n)]);
  assert.equal(result.grossOpenInvoices,2n);
  assert.equal(result.unappliedPayments,1n);
  assert.equal(result.netOpen,1n);
});
test('snapshots do not copy unrecognised caller metadata into results', () => {
  const result=snapshot([invoice('i','2024-02-29',{privateNote:'fictional note'}),source('p','payment',{privateNote:'another fictional note'})]);
  assert.equal('privateNote' in result.invoices[0],false);
  assert.equal('privateNote' in result.unappliedSources[0],false);
});
