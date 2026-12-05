import { validateJournal, type DatedJournal, type Journal, type Posting } from './index.js';

export type AccountClassification = 'asset' | 'liability' | 'equity' | 'income' | 'expense';
export type Account = Readonly<{
  id: string;
  name: string;
  classification: AccountClassification;
  controlFor?: 'receivable' | 'payable';
}>;

function text(value: unknown, label: string): asserts value is string {
  if (typeof value !== 'string' || value.trim() === '') throw new TypeError(`${label} must be a nonempty string`);
}
function date(value: unknown): void {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new RangeError('Date must use YYYY-MM-DD');
  const ms = Date.parse(`${value}T00:00:00Z`);
  if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0, 10) !== value) throw new RangeError(`Invalid date: ${value}`);
}

export class ChartOfAccounts {
  readonly accounts: readonly Account[];
  private readonly byId: ReadonlyMap<string, Account>;
  constructor(accounts: readonly Account[]) {
    const map = new Map<string, Account>();
    for (const account of accounts) {
      text(account.id, 'Account id'); text(account.name, 'Account name');
      if (!['asset', 'liability', 'equity', 'income', 'expense'].includes(account.classification)) throw new RangeError(`Invalid classification for ${account.id}`);
      if (map.has(account.id)) throw new RangeError(`Duplicate account: ${account.id}`);
      map.set(account.id, Object.freeze({ ...account }));
    }
    this.byId = map;
    this.accounts = [...map.values()].sort((a, b) => a.id.localeCompare(b.id));
  }
  get(id: string): Account | undefined { return this.byId.get(id); }
  require(id: string): Account { const account = this.get(id); if (!account) throw new RangeError(`Unknown account: ${id}`); return account; }
}

export type LedgerJournal = DatedJournal & Readonly<{
  reference?: string;
  source?: string;
  reversalOf?: string;
  adjusting?: boolean;
}>;

export type AccountingPeriod = Readonly<{ id: string; startDate: string; endDate: string; locked?: boolean }>;

export function validateLedgerJournal(journal: LedgerJournal, chart: ChartOfAccounts): { debit: bigint; credit: bigint } {
  const totals = validateJournal(journal);
  date(journal.date);
  if ('reference' in journal && journal.reference !== undefined) text(journal.reference, 'Journal reference');
  if ('source' in journal && journal.source !== undefined) text(journal.source, 'Journal source');
  for (const line of journal.postings) chart.require(line.account);
  if (journal.reversalOf !== undefined) text(journal.reversalOf, 'Reversal journal id');
  return totals;
}

function inPeriod(day: string, period: AccountingPeriod): boolean {
  date(period.startDate); date(period.endDate); date(day);
  if (period.startDate > period.endDate) throw new RangeError(`Period ${period.id} has reversed dates`);
  return day >= period.startDate && day <= period.endDate;
}

/** Validates a deterministic journal batch, including account existence, duplicate IDs/references and locked periods. */
export function validateJournalBatch(journals: readonly LedgerJournal[], chart: ChartOfAccounts, periods: readonly AccountingPeriod[] = []): void {
  const ids = new Set<string>(); const references = new Set<string>();
  for (const journal of journals) {
    validateLedgerJournal(journal, chart);
    if (ids.has(journal.id)) throw new RangeError(`Duplicate journal ID: ${journal.id}`);
    ids.add(journal.id);
    if (journal.reference !== undefined) {
      if (references.has(journal.reference)) throw new RangeError(`Duplicate transaction reference: ${journal.reference}`);
      references.add(journal.reference);
    }
    const period = periods.find(candidate => inPeriod(journal.date, candidate));
    if (period?.locked) throw new RangeError(`Accounting period is locked: ${period.id}`);
    if (periods.length > 0 && !period) throw new RangeError(`No accounting period contains ${journal.date}`);
  }
}

export type LedgerMovement = Readonly<{ journalId: string; date: string; account: string; debit: bigint; credit: bigint; reference?: string }>;
export function ledgerMovements(journals: readonly LedgerJournal[], chart: ChartOfAccounts, periods: readonly AccountingPeriod[] = []): LedgerMovement[] {
  validateJournalBatch(journals, chart, periods);
  return journals.flatMap(journal => journal.postings.map(line => {
    const movement: LedgerMovement = { journalId: journal.id, date: journal.date, account: line.account, debit: line.debit, credit: line.credit, ...(journal.reference === undefined ? {} : { reference: journal.reference }) };
    return movement;
  }));
}

export function reversingJournal(journal: LedgerJournal, id: string, dateOverride = journal.date): LedgerJournal {
  text(id, 'Reversal journal id'); date(dateOverride); validateJournal(journal);
  const postings: Posting[] = journal.postings.map(line => ({ account: line.account, debit: line.credit, credit: line.debit }));
  return { id, date: dateOverride, postings, reversalOf: journal.id, reference: journal.reference === undefined ? `REV-${journal.id}` : `REV-${journal.reference}` };
}

export function closingJournal(journals: readonly Journal[], chart: ChartOfAccounts, id: string, dateValue: string, retainedEarningsAccount: string): LedgerJournal {
  text(id, 'Closing journal id'); date(dateValue); chart.require(retainedEarningsAccount);
  const rows = new Map<string, bigint>();
  for (const journal of journals) for (const line of journal.postings) {
    chart.require(line.account);
    const account = chart.require(line.account);
    if (account.classification === 'income' || account.classification === 'expense') rows.set(line.account, (rows.get(line.account) ?? 0n) + line.debit - line.credit);
  }
  const postings: Posting[] = [];
  let net = 0n;
  for (const [account, balance] of [...rows].sort()) {
    if (balance > 0n) { postings.push({ account, debit: 0n, credit: balance }); net += balance; }
    else if (balance < 0n) { postings.push({ account, debit: -balance, credit: 0n }); net += balance; }
  }
  if (net > 0n) postings.push({ account: retainedEarningsAccount, debit: net, credit: 0n });
  if (net < 0n) postings.push({ account: retainedEarningsAccount, debit: 0n, credit: -net });
  if (postings.length === 0) throw new RangeError('No income or expense balances to close');
  const result = { id, date: dateValue, postings, reference: `CLOSE-${dateValue}`, adjusting: true } as LedgerJournal;
  validateLedgerJournal(result, chart);
  return result;
}

export type ControlReconciliation = Readonly<{ side: 'receivable' | 'payable'; subledgerNet: bigint; controlNetDebit: bigint; difference: bigint; reconciled: boolean }>;
/** Compares a dated open-item balance to the GL control account; it never changes either balance. */
export function reconcileControlAccount(side: 'receivable' | 'payable', subledgerNet: bigint, controlNetDebit: bigint): ControlReconciliation {
  if (typeof subledgerNet !== 'bigint' || typeof controlNetDebit !== 'bigint') throw new TypeError('Control balances must be bigint');
  const expectedControl = side === 'receivable' ? subledgerNet : -subledgerNet;
  return { side, subledgerNet, controlNetDebit, difference: controlNetDebit - expectedControl, reconciled: controlNetDebit === expectedControl };
}
