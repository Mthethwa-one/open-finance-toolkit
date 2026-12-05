import { progressiveTax, type TaxBracket } from './tax.js';

export type StatutoryRule = Readonly<{
  id: string;
  category: 'vat' | 'individual-income-tax' | 'corporate-income-tax' | 'paye' | 'uif' | 'sdl' | 'provisional-tax';
  jurisdiction: 'ZA';
  version: string;
  effectiveFrom: string;
  effectiveTo?: string;
  source: string;
  sourceTitle: string;
  verifiedOn: string;
  sourceVerified: boolean;
  professionalReview: 'not-performed';
  notes: string;
}>;
export type SouthAfricaTaxTable = Readonly<{
  taxYear: 2026 | 2027;
  effectiveFrom: string;
  effectiveTo: string;
  brackets: readonly TaxBracket[];
  primaryRebate: bigint;
  secondaryRebate: bigint;
  tertiaryRebate: bigint;
  thresholds: Readonly<{ under65: bigint; age65To74: bigint; age75Plus: bigint }>;
  ruleId: string;
}>;
const rand = (value: number): bigint => BigInt(value) * 100n;
const sourceDate = '2026-12-05';
export const SOUTH_AFRICA_STATUTORY_RULE_REGISTER: readonly StatutoryRule[] = Object.freeze([
  { id: 'ZA-VAT-15-2025', category: 'vat', jurisdiction: 'ZA', version: '2025-05-01-current', effectiveFrom: '2025-05-01', source: 'https://www.sars.gov.za/faq/what-is-vat-and-who-needs-to-register/', sourceTitle: 'SARS: What is VAT and who needs to register?', verifiedOn: sourceDate, sourceVerified: true, professionalReview: 'not-performed', notes: 'SARS page states the current rate is 15%; treatment of specific supplies remains outside this entry.' },
  { id: 'ZA-IND-2026', category: 'individual-income-tax', jurisdiction: 'ZA', version: '2025-03-12', effectiveFrom: '2025-03-01', effectiveTo: '2026-02-28', source: 'https://www.sars.gov.za/wp-content/uploads/Ops/Guides/PAYE-GEN-01-G20-Guide-for-Employers-iro-Employees-Tax-for-2026-External-Guide.pdf', sourceTitle: 'SARS PAYE-GEN-01-G20 Employees Tax 2026', verifiedOn: sourceDate, sourceVerified: true, professionalReview: 'not-performed', notes: 'Annual individual table, rebates and thresholds; PAYE period tables are more detailed than this annual calculation.' },
  { id: 'ZA-IND-2027', category: 'individual-income-tax', jurisdiction: 'ZA', version: '2026-02-25', effectiveFrom: '2026-03-01', effectiveTo: '2027-02-28', source: 'https://www.sars.gov.za/tax-rates/income-tax/rates-of-tax-for-individuals/', sourceTitle: 'SARS Rates of Tax for Individuals', verifiedOn: sourceDate, sourceVerified: true, professionalReview: 'not-performed', notes: 'Annual individual table, rebates and thresholds; not a claim of complete PAYE table compliance.' },
  { id: 'ZA-CIT-2027', category: 'corporate-income-tax', jurisdiction: 'ZA', version: '2026-02-25', effectiveFrom: '2026-04-01', effectiveTo: '2027-03-31', source: 'https://www.sars.gov.za/tax-rates/income-tax/companies-trusts-and-small-business-corporations-sbc/', sourceTitle: 'SARS Companies, Trusts and SBC rates', verifiedOn: sourceDate, sourceVerified: true, professionalReview: 'not-performed', notes: 'Standard company rate only; deductions, assessed losses, rebates and special regimes are not modelled.' },
  { id: 'ZA-UIF-2021-CURRENT', category: 'uif', jurisdiction: 'ZA', version: '2021-06-01-current', effectiveFrom: '2021-06-01', source: 'https://www.sars.gov.za/types-of-tax/unemployment-insurance-fund/', sourceTitle: 'SARS Unemployment Insurance Fund', verifiedOn: sourceDate, sourceVerified: true, professionalReview: 'not-performed', notes: '1% employee and 1% employer, subject to the published monthly ceiling; exclusions are not fully modelled.' },
  { id: 'ZA-SDL-2026-CURRENT', category: 'sdl', jurisdiction: 'ZA', version: '2026-current', effectiveFrom: '2026-03-01', source: 'https://www.sars.gov.za/types-of-tax/skills-development-levy/', sourceTitle: 'SARS Skills Development Levy', verifiedOn: sourceDate, sourceVerified: true, professionalReview: 'not-performed', notes: '1% levy arithmetic; exemptions and registration rules require separate assessment.' },
  { id: 'ZA-PROVISIONAL-2027', category: 'provisional-tax', jurisdiction: 'ZA', version: '2026-10-16', effectiveFrom: '2026-03-01', effectiveTo: '2027-02-28', source: 'https://www.sars.gov.za/guide-to-provisional-tax/', sourceTitle: 'SARS Guide to Provisional Tax', verifiedOn: sourceDate, sourceVerified: true, professionalReview: 'not-performed', notes: 'Provides estimate arithmetic only; safe-harbour, penalties, IRP6 filing and payment dates are outside scope.' },
]);

export const SOUTH_AFRICA_INDIVIDUAL_TAX_2026: SouthAfricaTaxTable = Object.freeze({
  taxYear: 2026, effectiveFrom: '2025-03-01', effectiveTo: '2026-02-28', ruleId: 'ZA-IND-2026',
  brackets: Object.freeze([{ upTo: rand(237100), rateBps: 1800n }, { upTo: rand(370500), rateBps: 2600n }, { upTo: rand(512800), rateBps: 3100n }, { upTo: rand(673000), rateBps: 3600n }, { upTo: rand(857900), rateBps: 3900n }, { upTo: rand(1817000), rateBps: 4100n }, { upTo: null, rateBps: 4500n }]),
  primaryRebate: rand(17235), secondaryRebate: rand(9444), tertiaryRebate: rand(3145), thresholds: { under65: rand(95750), age65To74: rand(148217), age75Plus: rand(165689) },
});
export const SOUTH_AFRICA_INDIVIDUAL_TAX_2027: SouthAfricaTaxTable = Object.freeze({
  taxYear: 2027, effectiveFrom: '2026-03-01', effectiveTo: '2027-02-28', ruleId: 'ZA-IND-2027',
  brackets: Object.freeze([{ upTo: rand(245100), rateBps: 1800n }, { upTo: rand(383100), rateBps: 2600n }, { upTo: rand(530200), rateBps: 3100n }, { upTo: rand(695800), rateBps: 3600n }, { upTo: rand(887000), rateBps: 3900n }, { upTo: rand(1878600), rateBps: 4100n }, { upTo: null, rateBps: 4500n }]),
  primaryRebate: rand(17820), secondaryRebate: rand(9765), tertiaryRebate: rand(3249), thresholds: { under65: rand(99000), age65To74: rand(153250), age75Plus: rand(171300) },
});
export const SOUTH_AFRICA_CORPORATE_RATE_2027 = Object.freeze({ ruleId: 'ZA-CIT-2027', rateBps: 2700n, effectiveFrom: '2026-04-01', effectiveTo: '2027-03-31' });
export const SOUTH_AFRICA_UIF_2027 = Object.freeze({ ruleId: 'ZA-UIF-2021-CURRENT', employeeRateBps: 100n, employerRateBps: 100n, monthlyCeiling: rand(17712) });
export const SOUTH_AFRICA_SDL_2027 = Object.freeze({ ruleId: 'ZA-SDL-2026-CURRENT', rateBps: 100n, annualPayrollThreshold: rand(500000) });

function amount(value: unknown, label: string): asserts value is bigint { if (typeof value !== 'bigint' || value < 0n) throw new RangeError(`${label} must be a nonnegative bigint minor-unit amount`); }
function roundHalfUp(value: bigint, divisor: bigint): bigint { return (2n * value + divisor) / (2n * divisor); }
export function individualIncomeTax(taxableIncome: bigint, age: number, table: SouthAfricaTaxTable): bigint {
  amount(taxableIncome, 'taxableIncome'); if (!Number.isSafeInteger(age) || age < 0) throw new RangeError('age must be a nonnegative integer');
  const rebate = table.primaryRebate + (age >= 65 ? table.secondaryRebate : 0n) + (age >= 75 ? table.tertiaryRebate : 0n);
  return progressiveTax(taxableIncome, table.brackets, rebate);
}
export function annualizedPaye(monthlyTaxableRemuneration: bigint, age: number, table: SouthAfricaTaxTable): Readonly<{ annualTax: bigint; monthlyPaye: bigint; method: 'annualized-table-estimate'; ruleId: string }> {
  amount(monthlyTaxableRemuneration, 'monthlyTaxableRemuneration'); const annualTax = individualIncomeTax(monthlyTaxableRemuneration * 12n, age, table);
  return { annualTax, monthlyPaye: roundHalfUp(annualTax, 12n), method: 'annualized-table-estimate', ruleId: table.ruleId };
}
export function corporateIncomeTax(taxableIncome: bigint): bigint { amount(taxableIncome, 'taxableIncome'); return roundHalfUp(taxableIncome * SOUTH_AFRICA_CORPORATE_RATE_2027.rateBps, 10000n); }
export function uifContributions(monthlyRemuneration: bigint): Readonly<{ contributoryRemuneration: bigint; employee: bigint; employer: bigint; total: bigint; ruleId: string }> {
  amount(monthlyRemuneration, 'monthlyRemuneration'); const contributoryRemuneration = monthlyRemuneration > SOUTH_AFRICA_UIF_2027.monthlyCeiling ? SOUTH_AFRICA_UIF_2027.monthlyCeiling : monthlyRemuneration;
  const employee = roundHalfUp(contributoryRemuneration * SOUTH_AFRICA_UIF_2027.employeeRateBps, 10000n), employer = roundHalfUp(contributoryRemuneration * SOUTH_AFRICA_UIF_2027.employerRateBps, 10000n);
  return { contributoryRemuneration, employee, employer, total: employee + employer, ruleId: SOUTH_AFRICA_UIF_2027.ruleId };
}
export function sdlContribution(monthlyPayroll: bigint, annualPayroll: bigint): Readonly<{ amount: bigint; applicable: boolean; ruleId: string }> {
  amount(monthlyPayroll, 'monthlyPayroll'); amount(annualPayroll, 'annualPayroll'); const applicable = annualPayroll > SOUTH_AFRICA_SDL_2027.annualPayrollThreshold;
  return { amount: applicable ? roundHalfUp(monthlyPayroll * SOUTH_AFRICA_SDL_2027.rateBps, 10000n) : 0n, applicable, ruleId: SOUTH_AFRICA_SDL_2027.ruleId };
}
export function provisionalTaxEstimate(estimatedTaxableIncome: bigint, paymentsAlreadyMade: bigint, individual = true, age = 0): Readonly<{ estimatedNormalTax: bigint; paymentsAlreadyMade: bigint; balance: bigint; ruleId: string }> {
  amount(estimatedTaxableIncome, 'estimatedTaxableIncome'); amount(paymentsAlreadyMade, 'paymentsAlreadyMade'); const estimatedNormalTax = individual ? individualIncomeTax(estimatedTaxableIncome, age, SOUTH_AFRICA_INDIVIDUAL_TAX_2027) : corporateIncomeTax(estimatedTaxableIncome);
  return { estimatedNormalTax, paymentsAlreadyMade, balance: estimatedNormalTax > paymentsAlreadyMade ? estimatedNormalTax - paymentsAlreadyMade : 0n, ruleId: 'ZA-PROVISIONAL-2027' };
}
