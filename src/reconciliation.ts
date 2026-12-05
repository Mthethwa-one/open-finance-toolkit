export type BankRecord = Readonly<{ id: string; date: string; amount: bigint; reference?: string; kind?: 'transaction' | 'bank-charge' }>;
export type ReconciliationMatch = Readonly<{ bankIds: readonly string[]; ledgerIds: readonly string[]; score: number; reasons: readonly string[]; reviewRequired: true }>;
export type ReconciliationResult = Readonly<{ matches: readonly ReconciliationMatch[]; unmatchedBankIds: readonly string[]; unmatchedLedgerIds: readonly string[]; ambiguousBankIds: readonly string[] }>;
function day(value: string): number { if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new RangeError('Date must use YYYY-MM-DD'); const ms = Date.parse(`${value}T00:00:00Z`); if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0, 10) !== value) throw new RangeError(`Invalid date: ${value}`); return ms / 86400000; }
function id(value: string): void { if (typeof value !== 'string' || value.trim() === '') throw new TypeError('Transaction id must be nonempty'); }
/** Bounded one-to-one suggestions. Ambiguous candidates are reported, never auto-approved. */
export function reconcileOneToOne(bank: readonly BankRecord[], ledger: readonly BankRecord[], options: Readonly<{ dateToleranceDays?: number; maxInput?: number }> = {}): ReconciliationResult {
  const tolerance = options.dateToleranceDays ?? 3, maxInput = options.maxInput ?? 5000;
  if (!Number.isSafeInteger(tolerance) || tolerance < 0 || !Number.isSafeInteger(maxInput) || maxInput < 1) throw new RangeError('Invalid reconciliation bounds');
  if (bank.length > maxInput || ledger.length > maxInput) throw new RangeError('Reconciliation input exceeds safety bound');
  const seenBank = new Set<string>(), seenLedger = new Set<string>();
  for (const record of bank) { id(record.id); day(record.date); if (typeof record.amount !== 'bigint') throw new TypeError('Amounts must be bigint'); if (seenBank.has(record.id)) throw new RangeError(`Duplicate bank id: ${record.id}`); seenBank.add(record.id); }
  for (const record of ledger) { id(record.id); day(record.date); if (typeof record.amount !== 'bigint') throw new TypeError('Amounts must be bigint'); if (seenLedger.has(record.id)) throw new RangeError(`Duplicate ledger id: ${record.id}`); seenLedger.add(record.id); }
  const matches: ReconciliationMatch[] = [], usedLedger = new Set<string>(), ambiguous = new Set<string>();
  for (const b of bank) {
    const candidates = ledger.filter(l => !usedLedger.has(l.id) && l.amount === b.amount && Math.abs(day(l.date) - day(b.date)) <= tolerance && (b.reference === undefined || l.reference === undefined || b.reference === l.reference));
    if (candidates.length === 1) { const l = candidates[0]!; const reasons = ['amount']; if (b.date === l.date) reasons.push('date'); if (b.reference !== undefined && b.reference === l.reference) reasons.push('reference'); matches.push({ bankIds: [b.id], ledgerIds: [l.id], score: reasons.length, reasons, reviewRequired: true }); usedLedger.add(l.id); }
    else if (candidates.length > 1) ambiguous.add(b.id);
  }
  return { matches, unmatchedBankIds: bank.filter(x => !matches.some(m => m.bankIds.includes(x.id))).map(x => x.id), unmatchedLedgerIds: ledger.filter(x => !usedLedger.has(x.id)).map(x => x.id), ambiguousBankIds: [...ambiguous] };
}

export type GroupedMatch = Readonly<{ bankIds: readonly string[]; ledgerIds: readonly string[]; bankTotal: bigint; ledgerTotal: bigint; difference: bigint; score: number; reasons: readonly string[]; reviewRequired: true }>;
export type GroupedReconciliationResult = Readonly<ReconciliationResult & {
  matches: readonly GroupedMatch[];
  unmatchedBank: readonly BankRecord[];
  unmatchedLedger: readonly BankRecord[];
  outstandingDeposits: readonly string[];
  outstandingPayments: readonly string[];
  bankCharges: readonly string[];
  difference: bigint;
}>;
type GroupOptions = Readonly<{ dateToleranceDays?: number; amountTolerance?: bigint; maxInput?: number; maxGroupSize?: number; maxCandidates?: number }>;
function validateRecords(records: readonly BankRecord[], label: string, maxInput: number): void {
  if (records.length > maxInput) throw new RangeError('Reconciliation input exceeds safety bound');
  const seen = new Set<string>();
  for (const record of records) { id(record.id); day(record.date); if (typeof record.amount !== 'bigint') throw new TypeError('Amounts must be bigint'); if (seen.has(record.id)) throw new RangeError(`Duplicate ${label} id: ${record.id}`); seen.add(record.id); }
}
function combinations(records: readonly BankRecord[], target: bigint, tolerance: bigint, maxSize: number, maxCandidates: number, compatible: (records: readonly BankRecord[]) => boolean): BankRecord[][] {
  const result: BankRecord[][] = []; let visited = 0;
  const visit = (start: number, selected: BankRecord[], total: bigint): void => {
    if (++visited > maxCandidates) throw new RangeError('Reconciliation candidate limit exceeded');
    if (selected.length > 0 && total - target >= -tolerance && total - target <= tolerance && compatible(selected)) result.push([...selected]);
    if (selected.length >= maxSize) return;
    for (let i = start; i < records.length; i++) visit(i + 1, [...selected, records[i]!], total + records[i]!.amount);
  };
  visit(0, [], 0n); return result;
}
/**
 * Bounded grouped reconciliation. It suggests one-to-many and many-to-one matches,
 * but never approves, posts or settles them automatically.
 */
export function reconcileGrouped(bank: readonly BankRecord[], ledger: readonly BankRecord[], options: GroupOptions = {}): GroupedReconciliationResult {
  const dateToleranceDays = options.dateToleranceDays ?? 3, amountTolerance = options.amountTolerance ?? 0n, maxInput = options.maxInput ?? 2000, maxGroupSize = options.maxGroupSize ?? 4, maxCandidates = options.maxCandidates ?? 100000;
  if (!Number.isSafeInteger(dateToleranceDays) || dateToleranceDays < 0 || typeof amountTolerance !== 'bigint' || amountTolerance < 0n || !Number.isSafeInteger(maxInput) || maxInput < 1 || !Number.isSafeInteger(maxGroupSize) || maxGroupSize < 2 || maxGroupSize > 8 || !Number.isSafeInteger(maxCandidates) || maxCandidates < 1) throw new RangeError('Invalid grouped reconciliation bounds');
  validateRecords(bank, 'bank', maxInput); validateRecords(ledger, 'ledger', maxInput);
  const usedBank = new Set<string>(), usedLedger = new Set<string>(), matches: GroupedMatch[] = [], ambiguous = new Set<string>();
  const withinDates = (selected: readonly BankRecord[], anchor: BankRecord) => selected.every(record => Math.abs(day(record.date) - day(anchor.date)) <= dateToleranceDays);
  const referenceScore = (left: readonly BankRecord[], right: readonly BankRecord[]): number => left.flatMap(x => x.reference === undefined ? [] : [x.reference]).some(reference => right.some(y => y.reference === reference)) ? 2 : 0;
  const pushMatch = (banks: readonly BankRecord[], ledgers: readonly BankRecord[], reasons: string[]): void => {
    const bankTotal = banks.reduce((sum, record) => sum + record.amount, 0n), ledgerTotal = ledgers.reduce((sum, record) => sum + record.amount, 0n);
    matches.push({ bankIds: banks.map(x => x.id), ledgerIds: ledgers.map(x => x.id), bankTotal, ledgerTotal, difference: bankTotal - ledgerTotal, score: reasons.length, reasons, reviewRequired: true });
    banks.forEach(x => usedBank.add(x.id)); ledgers.forEach(x => usedLedger.add(x.id));
  };
  // Exact one-to-one matching is resolved first, while preserving ambiguity for review.
  for (const record of bank) {
    if (usedBank.has(record.id)) continue;
    const candidates = ledger.filter(item => !usedLedger.has(item.id) && item.amount === record.amount && Math.abs(day(item.date) - day(record.date)) <= dateToleranceDays && (record.reference === undefined || item.reference === undefined || record.reference === item.reference));
    if (candidates.length === 1) pushMatch([record], [candidates[0]!], ['amount', ...(record.date === candidates[0]!.date ? ['date'] : []), ...(referenceScore([record], candidates) ? ['reference'] : [])]);
    else if (candidates.length > 1) ambiguous.add(record.id);
  }
  const unmatchedBank = () => bank.filter(x => !usedBank.has(x.id));
  const unmatchedLedger = () => ledger.filter(x => !usedLedger.has(x.id));
  // One bank line against a bounded ledger subset.
  for (const record of unmatchedBank()) {
    const candidates = unmatchedLedger().filter(item => withinDates([item], record));
    const groups = combinations(candidates, record.amount, amountTolerance, maxGroupSize, maxCandidates, selected => withinDates(selected, record));
    if (groups.length === 1) pushMatch([record], groups[0]!, ['grouped amount', ...(referenceScore([record], groups[0]!) ? ['reference'] : [])]);
    else if (groups.length > 1) ambiguous.add(record.id);
  }
  // Multiple bank lines against one ledger line.
  for (const record of unmatchedLedger()) {
    const candidates = unmatchedBank().filter(item => withinDates([item], record));
    const groups = combinations(candidates, record.amount, amountTolerance, maxGroupSize, maxCandidates, selected => withinDates(selected, record));
    if (groups.length === 1) pushMatch(groups[0]!, [record], ['grouped amount', ...(referenceScore(groups[0]!, [record]) ? ['reference'] : [])]);
    else if (groups.length > 1) groups.forEach(group => group.forEach(item => ambiguous.add(item.id)));
  }
  const remainingBank = bank.filter(x => !usedBank.has(x.id)), remainingLedger = ledger.filter(x => !usedLedger.has(x.id));
  const difference = remainingBank.reduce((sum, record) => sum + record.amount, 0n) - remainingLedger.reduce((sum, record) => sum + record.amount, 0n);
  return {
    matches,
    unmatchedBankIds: remainingBank.map(x => x.id),
    unmatchedLedgerIds: remainingLedger.map(x => x.id),
    ambiguousBankIds: [...ambiguous].filter(id => !usedBank.has(id)),
    unmatchedBank: remainingBank,
    unmatchedLedger: remainingLedger,
    outstandingDeposits: remainingLedger.filter(x => x.amount > 0n).map(x => x.id),
    outstandingPayments: remainingLedger.filter(x => x.amount < 0n).map(x => x.id),
    bankCharges: remainingBank.filter(x => x.kind === 'bank-charge').map(x => x.id),
    difference,
  };
}
