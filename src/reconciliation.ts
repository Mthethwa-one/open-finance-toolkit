export type BankRecord = Readonly<{ id: string; date: string; amount: bigint; reference?: string }>;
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
