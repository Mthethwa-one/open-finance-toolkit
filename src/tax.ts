export type TaxRule = Readonly<{
  id: string;
  jurisdiction: string;
  version: string;
  effectiveFrom: string;
  effectiveTo?: string;
  rateBps: bigint;
  source: string;
  rounding: 'half-up' | 'down' | 'up';
  verified: boolean;
}>;
export type VatClassification = 'standard' | 'zero-rated' | 'exempt' | 'out-of-scope';
export type VatResult = Readonly<{ net: bigint; vat: bigint; gross: bigint; classification: VatClassification; ruleId?: string }>;
function money(value: unknown, label = 'amount'): asserts value is bigint { if (typeof value !== 'bigint' || value < 0n) throw new RangeError(`${label} must be a nonnegative bigint`); }
function date(value: unknown): void { if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) !== value) throw new RangeError('Invalid tax date'); }
function round(n: bigint, d: bigint, method: TaxRule['rounding']): bigint { if (method === 'down') return n / d; if (method === 'up') return (n + d - 1n) / d; return (2n * n + d) / (2n * d); }
export function validateTaxRule(rule: TaxRule): void {
  for (const label of ['id', 'jurisdiction', 'version', 'effectiveFrom', 'source'] as const) if (typeof rule[label] !== 'string' || rule[label].trim() === '') throw new TypeError(`Tax rule ${label} must be nonempty`);
  date(rule.effectiveFrom); if (rule.effectiveTo !== undefined) { date(rule.effectiveTo); if (rule.effectiveTo < rule.effectiveFrom) throw new RangeError('Tax rule effective dates are reversed'); }
  money(rule.rateBps, 'rateBps'); if (!['half-up', 'down', 'up'].includes(rule.rounding)) throw new RangeError('Invalid tax rounding'); if (typeof rule.verified !== 'boolean') throw new TypeError('Tax rule verified must be boolean');
}
export function activeTaxRule(rules: readonly TaxRule[], dateValue: string, jurisdiction: string, id?: string): TaxRule | undefined {
  date(dateValue); const active = rules.filter(rule => { validateTaxRule(rule); return rule.jurisdiction === jurisdiction && (id === undefined || rule.id === id) && dateValue >= rule.effectiveFrom && (rule.effectiveTo === undefined || dateValue <= rule.effectiveTo); });
  if (active.length > 1) throw new RangeError(`Overlapping tax rules for ${jurisdiction} on ${dateValue}`);
  return active[0];
}
export function calculateVat(amount: bigint, rateBps: bigint, inclusive: boolean, classification: VatClassification = 'standard', rule?: TaxRule): VatResult {
  money(amount); money(rateBps); if (typeof inclusive !== 'boolean') throw new TypeError('inclusive must be boolean');
  if (!['standard','zero-rated','exempt','out-of-scope'].includes(classification)) throw new RangeError('Invalid VAT classification'); if (rule !== undefined) { validateTaxRule(rule); if (rule.rateBps !== rateBps) throw new RangeError('VAT rate does not match rule'); }
  if (classification !== 'standard' || rateBps === 0n) return { net: amount, vat: 0n, gross: amount, classification, ...(rule === undefined ? {} : { ruleId: rule.id }) };
  const vat = inclusive ? round(amount * rateBps, 10000n + rateBps, rule?.rounding ?? 'half-up') : round(amount * rateBps, 10000n, rule?.rounding ?? 'half-up');
  return inclusive ? { net: amount - vat, vat, gross: amount, classification, ...(rule === undefined ? {} : { ruleId: rule.id }) } : { net: amount, vat, gross: amount + vat, classification, ...(rule === undefined ? {} : { ruleId: rule.id }) };
}
export function vatReconciliation(transactions: readonly Readonly<{ inputVat: bigint; outputVat: bigint; adjustment?: bigint }>[]): Readonly<{ inputVat: bigint; outputVat: bigint; adjustments: bigint; netVat: bigint }> {
  let inputVat = 0n, outputVat = 0n, adjustments = 0n;
  for (const transaction of transactions) { money(transaction.inputVat, 'inputVat'); money(transaction.outputVat, 'outputVat'); if (transaction.adjustment !== undefined && typeof transaction.adjustment !== 'bigint') throw new TypeError('adjustment must be bigint'); inputVat += transaction.inputVat; outputVat += transaction.outputVat; adjustments += transaction.adjustment ?? 0n; }
  return { inputVat, outputVat, adjustments, netVat: outputVat - inputVat + adjustments };
}
export type TaxBracket = Readonly<{ upTo: bigint | null; rateBps: bigint }>;
export function progressiveTax(taxableIncome: bigint, brackets: readonly TaxBracket[], rebate = 0n): bigint {
  money(taxableIncome, 'taxableIncome'); money(rebate, 'rebate');
  if (brackets.length === 0) throw new RangeError('Tax brackets required');
  let previous=0n;
  for (const [i,b] of brackets.entries()) {
    money(b.rateBps,'rateBps');
    if (b.rateBps > 10000n) throw new RangeError('Rate exceeds 100%');
    if (b.upTo === null) { if (i !== brackets.length-1) throw new RangeError('Open bracket must be last'); }
    else { money(b.upTo,'upTo'); if (b.upTo<=previous) throw new RangeError('Tax brackets must be strictly ascending'); previous=b.upTo; }
  }
  if (brackets.at(-1)?.upTo !== null && taxableIncome>previous) throw new RangeError('Tax brackets do not cover taxable income');
  previous=0n; let numerator=0n;
  for (const b of brackets) {
    const upper=b.upTo===null||b.upTo>taxableIncome?taxableIncome:b.upTo;
    if (upper>previous) numerator+=(upper-previous)*b.rateBps;
    if (upper===taxableIncome) break;
    previous=upper;
  }
  const tax=round(numerator,10000n,'half-up');
  return tax>rebate?tax-rebate:0n;
}
export function payrollStatutoryStructure(input: Readonly<{ gross: bigint; paye: bigint; uifEmployee: bigint; uifEmployer: bigint; sdl: bigint }>) {
  for (const value of Object.values(input)) money(value);
  if (input.paye + input.uifEmployee > input.gross) throw new RangeError('Deductions exceed gross');
  return { ...input, employeeDeductions: input.paye + input.uifEmployee, employerContributions: input.uifEmployer + input.sdl, netPay: input.gross - input.paye - input.uifEmployee };
}
