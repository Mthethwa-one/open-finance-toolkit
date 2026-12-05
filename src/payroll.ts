import { validateJournal } from './index.js';
/** Arithmetic only; tax and deduction amounts must be calculated and reviewed externally. */
export function payrollSummary(input:{earnings:readonly bigint[];employeeDeductions:readonly bigint[];employerContributions:readonly bigint[]}){
  const total=(values:readonly bigint[])=>{
    if(!Array.isArray(values))throw new TypeError('Expected an array of nonnegative bigint minor units');
    let sum=0n;
    for(const v of values){
      if(typeof v!=='bigint'||v<0n)throw new RangeError('Expected nonnegative bigint minor units');
      sum+=v;
    }
    return sum;
  };
  const gross=total(input.earnings), deductions=total(input.employeeDeductions), employerContributions=total(input.employerContributions);
  if(deductions>gross)throw new RangeError('Deductions exceed earnings; manual review required');
  return {gross,deductions,netPay:gross-deductions,employerContributions,totalEmployerCost:gross+employerContributions};
}

export type PayrollEmployee = Readonly<{
  id: string;
  name: string;
  basicSalary: bigint;
  hourlyWages?: bigint;
  overtime?: bigint;
  bonuses?: bigint;
  allowances?: bigint;
  employeeDeductions?: bigint;
  employerContributions?: bigint;
}>;
export type PayrollResult = Readonly<{
  employeeId: string;
  gross: bigint;
  deductions: bigint;
  netPay: bigint;
  employerContributions: bigint;
  totalEmployerCost: bigint;
}>;
function valid(value: unknown, label: string): asserts value is bigint { if (typeof value !== 'bigint' || value < 0n) throw new RangeError(`${label} must be a nonnegative bigint`); }
function nonempty(value: unknown, label: string): asserts value is string { if (typeof value !== 'string' || value.trim() === '') throw new TypeError(`${label} must be nonempty`); }
export function calculatePayroll(employees: readonly PayrollEmployee[]): Readonly<{ lines: readonly PayrollResult[]; gross: bigint; deductions: bigint; netPay: bigint; employerContributions: bigint; totalEmployerCost: bigint }> {
  const ids = new Set<string>(); const lines: PayrollResult[] = [];
  for (const employee of employees) {
    nonempty(employee.id, 'employee id'); nonempty(employee.name, 'employee name'); if (ids.has(employee.id)) throw new RangeError(`Duplicate employee: ${employee.id}`); ids.add(employee.id);
    for (const [label, value] of Object.entries(employee)) if (label !== 'id' && label !== 'name') valid(value, label);
    const gross = employee.basicSalary + (employee.hourlyWages ?? 0n) + (employee.overtime ?? 0n) + (employee.bonuses ?? 0n) + (employee.allowances ?? 0n);
    const deductions = employee.employeeDeductions ?? 0n, employerContributions = employee.employerContributions ?? 0n;
    if (deductions > gross) throw new RangeError(`Deductions exceed gross for ${employee.id}`);
    lines.push({ employeeId: employee.id, gross, deductions, netPay: gross - deductions, employerContributions, totalEmployerCost: gross + employerContributions });
  }
  const total = (field: keyof PayrollResult) => lines.reduce((sum, line) => sum + (line[field] as bigint), 0n);
  return { lines, gross: total('gross'), deductions: total('deductions'), netPay: total('netPay'), employerContributions: total('employerContributions'), totalEmployerCost: total('totalEmployerCost') };
}
export function payrollJournal(input: Readonly<{ id: string; date: string; employees: readonly PayrollEmployee[]; expenseAccount: string; netPayableAccount: string; employeeDeductionsAccount: string; employerContributionsAccount: string }>) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date) || new Date(`${input.date}T00:00:00Z`).toISOString().slice(0, 10) !== input.date) throw new RangeError('Invalid payroll date');
  nonempty(input.id,'journal id'); for (const account of [input.expenseAccount,input.netPayableAccount,input.employeeDeductionsAccount,input.employerContributionsAccount]) nonempty(account,'account');
  const result = calculatePayroll(input.employees); const postings = [{ account: input.expenseAccount, debit: result.totalEmployerCost, credit: 0n }, { account: input.netPayableAccount, debit: 0n, credit: result.netPay }, { account: input.employeeDeductionsAccount, debit: 0n, credit: result.deductions }, { account: input.employerContributionsAccount, debit: 0n, credit: result.employerContributions }].filter(p=>p.debit!==0n||p.credit!==0n);
  validateJournal({id:input.id,postings});
  return { id: input.id, date: input.date, postings, reference: `PAYROLL-${input.date}`, payroll: result };
}
