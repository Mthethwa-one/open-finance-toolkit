/** All monetary values are bigint minor units, e.g. cents. Never use floating-point currency. */
export type Posting = Readonly<{ account: string; debit: bigint; credit: bigint }>;
export type Journal = Readonly<{ id: string; postings: readonly Posting[] }>;
export type AccountBalance = Readonly<{ account: string; debit: bigint; credit: bigint; netDebit: bigint }>;
function validAmount(value: bigint): void {
  if (typeof value !== 'bigint' || value < 0n) throw new RangeError('Expected nonnegative bigint minor units');
}
function identifier(value: string): void {
  if (typeof value !== 'string' || value.trim().length === 0) throw new TypeError('Missing identifier');
}
export function validateJournal(journal: Journal): { debit: bigint; credit: bigint } {
  identifier(journal.id);
  if (journal.postings.length < 2) throw new RangeError('At least two postings required');
  let debit = 0n, credit = 0n;
  for (const line of journal.postings) {
    identifier(line.account); validAmount(line.debit); validAmount(line.credit);
    if ((line.debit === 0n) === (line.credit === 0n)) throw new RangeError('Exactly one posting side must be positive');
    debit += line.debit; credit += line.credit;
  }
  if (debit !== credit) throw new RangeError('Journal is unbalanced');
  return { debit, credit };
}
export function trialBalance(journals: readonly Journal[]): AccountBalance[] {
  const seen = new Set<string>();
  const ledger = new Map<string, bigint>();
  for (const journal of journals) {
    validateJournal(journal);
    if (seen.has(journal.id)) throw new RangeError('Duplicate journal ID');
    seen.add(journal.id);
    for (const line of journal.postings) ledger.set(line.account, (ledger.get(line.account) ?? 0n) + line.debit - line.credit);
  }
  return [...ledger].sort(([a],[b]) => a < b ? -1 : a > b ? 1 : 0).map(([account, netDebit]) => ({ account, netDebit, debit: netDebit > 0n ? netDebit : 0n, credit: netDebit < 0n ? -netDebit : 0n }));
}
function roundRatio(n: bigint, d: bigint): bigint { return (2n * n + d) / (2n * d); }
/** Rate is supplied by the caller in basis points; 1500 = 15%. Half-up rounding for nonnegative amounts. */
export function splitTax(amount: bigint, rateBps: bigint, inclusive = false): { net: bigint; tax: bigint; gross: bigint } {
  validAmount(amount); validAmount(rateBps);
  if (typeof inclusive !== 'boolean') throw new TypeError('Expected a boolean inclusive flag');
  if (inclusive) { const tax = roundRatio(amount * rateBps, 10000n + rateBps); return { net: amount - tax, tax, gross: amount }; }
  const tax = roundRatio(amount * rateBps, 10000n); return { net: amount, tax, gross: amount + tax };
}
export type Transaction = Readonly<{ id: string; amount: bigint; date: string }>;
function day(date: string): number {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new RangeError('Use YYYY-MM-DD');
  const ms = Date.parse(date + 'T00:00:00Z');
  if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0,10) !== date) throw new RangeError('Invalid date');
  return ms / 86400000;
}
/** Candidate matches only: no automatic posting or settlement. Signed amounts must agree. */
export function reconciliationCandidates(bank: Transaction, ledger: readonly Transaction[], maxDays = 3): string[] {
  if (!Number.isSafeInteger(maxDays) || maxDays < 0) throw new RangeError('Invalid date tolerance');
  identifier(bank.id); const bankDay = day(bank.date);
  if (typeof bank.amount !== 'bigint') throw new TypeError('Expected bigint amount');
  const seen = new Set<string>(); const matches: string[] = [];
  for (const item of ledger) {
    identifier(item.id); if (seen.has(item.id)) throw new RangeError('Duplicate candidate ID'); seen.add(item.id);
    const itemDay = day(item.date); if (typeof item.amount !== 'bigint') throw new TypeError('Expected bigint amount');
    if (item.amount === bank.amount && Math.abs(itemDay - bankDay) <= maxDays) matches.push(item.id);
  }
  return matches.sort();
}

export * from './reporting.js';
export * from './assets.js';
export * from './payroll.js';

export type DatedJournal = Journal & Readonly<{ date: string }>;
export type PeriodTrialBalanceRow = Readonly<{
  account: string;
  openingNetDebit: bigint;
  movementDebit: bigint;
  movementCredit: bigint;
  closingNetDebit: bigint;
}>;
/** Both endpoints are inclusive UTC calendar dates (YYYY-MM-DD). Supply all opening history. */
export function periodTrialBalance(
  journals: readonly DatedJournal[],
  startDate: string,
  endDate: string,
): PeriodTrialBalanceRow[] {
  const start = day(startDate), end = day(endDate);
  if (start > end) throw new RangeError('Period start must not be after period end');
  const seen = new Set<string>();
  const ledger = new Map<string, { openingNetDebit: bigint; movementDebit: bigint; movementCredit: bigint }>();
  for (const journal of journals) {
    validateJournal(journal);
    if (seen.has(journal.id)) throw new RangeError('Duplicate journal ID');
    seen.add(journal.id);
    const posted = day(journal.date);
    if (posted > end) continue;
    for (const line of journal.postings) {
      const row = ledger.get(line.account) ?? { openingNetDebit: 0n, movementDebit: 0n, movementCredit: 0n };
      if (posted < start) {
        row.openingNetDebit += line.debit - line.credit;
      } else {
        row.movementDebit += line.debit;
        row.movementCredit += line.credit;
      }
      ledger.set(line.account, row);
    }
  }
  return [...ledger]
    .sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)
    .map(([account, row]) => ({
      account,
      ...row,
      closingNetDebit: row.openingNetDebit + row.movementDebit - row.movementCredit,
    }));
}

export * from './open-items.js';
export * from './ledger.js';
export * from './tax.js';
export * from './reconciliation.js';
export * from './finance.js';
export * from './statements.js';

export * from './za-tax.js';

export * from './period-reporting.js';

export * from './portfolio.js';
