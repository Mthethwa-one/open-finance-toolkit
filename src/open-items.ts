/** Exact subledger arithmetic in one caller-provided currency. No posting or tax rules. */
export type OpenItemSide = 'receivable' | 'payable';
type OpenItemBase = Readonly<{
  id: string;
  side: OpenItemSide;
  counterpartyId: string;
  postingDate: string;
  amount: bigint;
}>;
export type OpenItemInvoice = OpenItemBase & Readonly<{ kind: 'invoice'; dueDate: string }>;
export type OpenItemSource = OpenItemBase & Readonly<{ kind: 'payment' | 'creditNote' }>;
export type OpenItemDocument = OpenItemInvoice | OpenItemSource;
export type OpenItemAllocation = Readonly<{
  id: string;
  sourceId: string;
  invoiceId: string;
  allocationDate: string;
  amount: bigint;
}>;
export type AgeingBucket = 'current' | 'overdue1To30' | 'overdue31To60' | 'overdue61To90' | 'overdue91Plus';
export type OpenInvoiceBalance = OpenItemInvoice & Readonly<{
  allocated: bigint;
  balance: bigint;
  daysOverdue: number;
  bucket: AgeingBucket;
}>;
export type UnappliedSourceBalance = OpenItemSource & Readonly<{ allocated: bigint; balance: bigint }>;
export type OpenItemSnapshot = Readonly<{
  asOf: string;
  invoices: readonly OpenInvoiceBalance[];
  unappliedSources: readonly UnappliedSourceBalance[];
  ageing: Readonly<Record<AgeingBucket, bigint>>;
  grossOpenInvoices: bigint;
  unappliedPayments: bigint;
  unappliedCreditNotes: bigint;
  netOpen: bigint;
}>;

function identifier(value: string): void {
  if (typeof value !== 'string' || !value.trim()) throw new TypeError('Expected a nonempty open-item identifier');
}
function amount(value: bigint): void {
  if (typeof value !== 'bigint' || value <= 0n) throw new RangeError('Expected positive bigint minor units');
}
function side(value: OpenItemSide): void {
  if (value !== 'receivable' && value !== 'payable') throw new RangeError('Invalid open-item side');
}
function utcDay(date: string): number {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new RangeError('Use YYYY-MM-DD');
  const ms = Date.parse(date + 'T00:00:00Z');
  if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0, 10) !== date) throw new RangeError('Invalid calendar date');
  return ms / 86400000;
}
function compare(a: string, b: string): number { return a < b ? -1 : a > b ? 1 : 0; }
function classify(days: number): AgeingBucket {
  if (days === 0) return 'current';
  if (days <= 30) return 'overdue1To30';
  if (days <= 60) return 'overdue31To60';
  if (days <= 90) return 'overdue61To90';
  return 'overdue91Plus';
}
type DocumentState = {
  doc: OpenItemDocument;
  postingDay: number;
  totalAllocated: bigint;
  asOfAllocated: bigint;
};

/**
 * Snapshot for one counterparty and one side, inclusive of the UTC as-of date.
 * Due today is current. Only posted documents and effective allocations affect balances.
 * All supplied records, including future records, must be valid and cannot over-allocate.
 * Cash and credit notes not explicitly allocated are separate unapplied balances.
 * netOpen = gross invoices less unapplied sources; it is not a settlement instruction.
 * Provide a complete single-currency history. Refunds, FX and reversals are not modelled.
 */
export function openItemsAsOf(input: Readonly<{
  side: OpenItemSide;
  counterpartyId: string;
  asOf: string;
  documents: readonly OpenItemDocument[];
  allocations: readonly OpenItemAllocation[];
}>): OpenItemSnapshot {
  side(input.side);
  identifier(input.counterpartyId);
  const cut = utcDay(input.asOf);
  const lookup = new Map<string, DocumentState>();
  for (const doc of input.documents) {
    identifier(doc.id);
    identifier(doc.counterpartyId);
    side(doc.side);
    amount(doc.amount);
    const postingDay = utcDay(doc.postingDate);
    if (lookup.has(doc.id)) throw new RangeError('Duplicate open-item document ID');
    if (doc.kind === 'invoice') {
      if (utcDay(doc.dueDate) < postingDay) throw new RangeError('Invoice due date precedes posting date');
    } else if (doc.kind !== 'payment' && doc.kind !== 'creditNote') {
      throw new RangeError('Invalid open-item document kind');
    }
    lookup.set(doc.id, { doc, postingDay, totalAllocated: 0n, asOfAllocated: 0n });
  }

  const allocationIds = new Set<string>();
  for (const alloc of input.allocations) {
    identifier(alloc.id);
    if (allocationIds.has(alloc.id)) throw new RangeError('Duplicate allocation ID');
    allocationIds.add(alloc.id);
    amount(alloc.amount);
    const allocatedOn = utcDay(alloc.allocationDate);
    const source = lookup.get(alloc.sourceId), invoice = lookup.get(alloc.invoiceId);
    if (!source || source.doc.kind === 'invoice') throw new RangeError('Allocation needs a payment or credit note source');
    if (!invoice || invoice.doc.kind !== 'invoice') throw new RangeError('Allocation needs an invoice target');
    if (source.doc.side !== invoice.doc.side || source.doc.counterpartyId !== invoice.doc.counterpartyId) {
      throw new RangeError('Allocation cannot cross side or counterparty');
    }
    if (allocatedOn < source.postingDay || allocatedOn < invoice.postingDay) {
      throw new RangeError('Allocation precedes document posting');
    }
    if (source.totalAllocated + alloc.amount > source.doc.amount) throw new RangeError('Allocation exceeds source amount');
    if (invoice.totalAllocated + alloc.amount > invoice.doc.amount) throw new RangeError('Allocation exceeds invoice amount');
    source.totalAllocated += alloc.amount;
    invoice.totalAllocated += alloc.amount;
    if (allocatedOn <= cut) {
      source.asOfAllocated += alloc.amount;
      invoice.asOfAllocated += alloc.amount;
    }
  }

  let grossOpenInvoices = 0n, unappliedPayments = 0n, unappliedCreditNotes = 0n;
  const invoices: OpenInvoiceBalance[] = [];
  const unappliedSources: UnappliedSourceBalance[] = [];
  const ageing: Record<AgeingBucket, bigint> = {
    current: 0n, overdue1To30: 0n, overdue31To60: 0n, overdue61To90: 0n, overdue91Plus: 0n,
  };
  for (const { doc, postingDay, asOfAllocated: allocated } of lookup.values()) {
    if (doc.side !== input.side || doc.counterpartyId !== input.counterpartyId || postingDay > cut) continue;
    const balance = doc.amount - allocated;
    if (balance === 0n) continue;
    const { id, side, counterpartyId, postingDate, amount, kind } = doc;
    const core = { id, side, counterpartyId, postingDate, amount, allocated, balance };
    if (kind === 'invoice') {
      const daysOverdue = Math.max(0, cut - utcDay(doc.dueDate));
      const bucket = classify(daysOverdue);
      grossOpenInvoices += balance;
      ageing[bucket] += balance;
      invoices.push({ ...core, kind, dueDate: doc.dueDate, daysOverdue, bucket });
    } else {
      if (kind === 'payment') unappliedPayments += balance;
      else unappliedCreditNotes += balance;
      unappliedSources.push({ ...core, kind });
    }
  }
  invoices.sort((a, b) => compare(a.dueDate, b.dueDate) || compare(a.postingDate, b.postingDate) || compare(a.id, b.id));
  unappliedSources.sort((a, b) => compare(a.postingDate, b.postingDate) || compare(a.id, b.id));
  return {
    asOf: input.asOf, invoices, unappliedSources, ageing, grossOpenInvoices, unappliedPayments, unappliedCreditNotes,
    netOpen: grossOpenInvoices - unappliedPayments - unappliedCreditNotes,
  };
}
