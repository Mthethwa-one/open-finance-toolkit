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

export type DetailedPayrollEmployee = Readonly<{
  id: string;
  name: string;
  basicSalary?: bigint;
  hoursWorked?: bigint;
  hourlyRate?: bigint;
  overtimeHours?: bigint;
  overtimeMultiplierBps?: bigint;
  allowances?: Readonly<Record<string, bigint>>;
  bonuses?: Readonly<Record<string, bigint>>;
  voluntaryDeductions?: Readonly<Record<string, bigint>>;
  statutoryDeductions?: Readonly<Record<string, bigint>>;
  employerContributions?: Readonly<Record<string, bigint>>;
}>;
export type SyntheticPayslip = Readonly<{
  employeeId: string;
  employeeName: string;
  earnings: Readonly<{ basicSalary: bigint; ordinaryHours: bigint; overtime: bigint; allowances: bigint; bonuses: bigint }>;
  deductions: Readonly<{ voluntary: bigint; statutory: bigint; total: bigint }>;
  employerContributions: bigint;
  gross: bigint;
  netPay: bigint;
  totalEmployerCost: bigint;
}>;
function sumRecord(values: Readonly<Record<string, bigint>> | undefined, label: string): bigint { if(values!==undefined&&(values===null||typeof values!=='object'||Array.isArray(values)))throw new TypeError('Expected deduction or earnings record'); let total = 0n; for (const [key, value] of Object.entries(values ?? {})) { valid(value, `${label}.${key}`); total += value; } return total; }
export function calculateDetailedPayroll(employees: readonly DetailedPayrollEmployee[]): Readonly<{ payslips: readonly SyntheticPayslip[]; gross: bigint; deductions: bigint; netPay: bigint; employerContributions: bigint; totalEmployerCost: bigint }> {
  const payslips: SyntheticPayslip[] = [], seen = new Set<string>();
  for (const employee of employees) {
    nonempty(employee.id, 'employee id'); nonempty(employee.name, 'employee name'); if (seen.has(employee.id)) throw new RangeError(`Duplicate employee: ${employee.id}`); seen.add(employee.id);
    const basicSalary = employee.basicSalary ?? 0n, hoursWorked = employee.hoursWorked ?? 0n, hourlyRate = employee.hourlyRate ?? 0n, overtimeHours = employee.overtimeHours ?? 0n, overtimeMultiplierBps = employee.overtimeMultiplierBps ?? 15000n;
    for (const [label, value] of Object.entries({ basicSalary, hoursWorked, hourlyRate, overtimeHours, overtimeMultiplierBps })) valid(value, label);
    if (overtimeMultiplierBps < 10000n) throw new RangeError('Overtime multiplier must be at least 10000 basis points');
    if((hoursWorked>0n||overtimeHours>0n)&&hourlyRate===0n)throw new RangeError('Positive hours require a positive hourly rate');
    const ordinaryHours = hoursWorked * hourlyRate, overtime = (overtimeHours * hourlyRate * overtimeMultiplierBps + 5000n) / 10000n;
    const allowances = sumRecord(employee.allowances, 'allowance'), bonuses = sumRecord(employee.bonuses, 'bonus'), voluntary = sumRecord(employee.voluntaryDeductions, 'voluntary deduction'), statutory = sumRecord(employee.statutoryDeductions, 'statutory deduction'), employerContributions = sumRecord(employee.employerContributions, 'employer contribution');
    const gross = basicSalary + ordinaryHours + overtime + allowances + bonuses, deductions = voluntary + statutory;
    if (deductions > gross) throw new RangeError(`Deductions exceed gross for ${employee.id}`);
    payslips.push({ employeeId: employee.id, employeeName: employee.name, earnings: { basicSalary, ordinaryHours, overtime, allowances, bonuses }, deductions: { voluntary, statutory, total: deductions }, employerContributions, gross, netPay: gross - deductions, totalEmployerCost: gross + employerContributions });
  }
  const total = (field: 'gross' | 'netPay' | 'deductions' | 'employerContributions' | 'totalEmployerCost') => payslips.reduce((sum, slip) => sum + (field === 'deductions' ? slip.deductions.total : slip[field]), 0n);
  return { payslips, gross: total('gross'), deductions: total('deductions'), netPay: total('netPay'), employerContributions: total('employerContributions'), totalEmployerCost: total('totalEmployerCost') };
}
export function payrollPeriodReport(payslips: readonly SyntheticPayslip[], period: string) {
  nonempty(period, 'period'); const totals = payslips.reduce((result, payslip) => ({ gross: result.gross + payslip.gross, deductions: result.deductions + payslip.deductions.total, netPay: result.netPay + payslip.netPay, employerContributions: result.employerContributions + payslip.employerContributions, totalEmployerCost: result.totalEmployerCost + payslip.totalEmployerCost }), { gross: 0n, deductions: 0n, netPay: 0n, employerContributions: 0n, totalEmployerCost: 0n });
  return { period, employeeCount: payslips.length, ...totals };
}
export function reconcilePayrollJournal(payroll: Readonly<{ totalEmployerCost: bigint; netPay: bigint; deductions: bigint; employerContributions: bigint }>, journal: Readonly<{ postings: readonly Readonly<{ debit: bigint; credit: bigint }>[] }>) {
  valid(payroll.totalEmployerCost, 'totalEmployerCost'); valid(payroll.netPay, 'netPay'); valid(payroll.deductions, 'deductions'); valid(payroll.employerContributions, 'employerContributions');
  const debits = journal.postings.reduce((sum, posting) => sum + posting.debit, 0n), credits = journal.postings.reduce((sum, posting) => sum + posting.credit, 0n);
  return { expectedDebits: payroll.totalEmployerCost, actualDebits: debits, expectedCredits: payroll.netPay + payroll.deductions + payroll.employerContributions, actualCredits: credits, debitDifference: debits - payroll.totalEmployerCost, creditDifference: credits - (payroll.netPay + payroll.deductions + payroll.employerContributions), reconciled: debits === payroll.totalEmployerCost && credits === payroll.totalEmployerCost && credits === payroll.netPay + payroll.deductions + payroll.employerContributions };
}

export type DetailedPayrollAccounts=Readonly<{expense:string;netPayable:string;voluntaryPayable:string;statutoryPayable:string;employerPayable:string}>;
/** Separate payroll liability accounts are required so equal total credits cannot conceal misclassification. */
export function detailedPayrollJournal(input:{id:string;date:string;employees:readonly DetailedPayrollEmployee[];accounts:DetailedPayrollAccounts}){
 nonempty(input.id,'journal id');
 if(typeof input.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(input.date)||new Date(input.date+'T00:00:00Z').toISOString().slice(0,10)!==input.date)throw new RangeError('Invalid payroll date');
 const a=input.accounts;
 const accountIds=[a.expense,a.netPayable,a.voluntaryPayable,a.statutoryPayable,a.employerPayable];
 for(const id of accountIds)nonempty(id,'payroll account');
 if(new Set(accountIds).size!==accountIds.length)throw new RangeError('Detailed payroll accounts must be distinct');
 const payroll=calculateDetailedPayroll(input.employees);
 const voluntary=payroll.payslips.reduce((sum,p)=>sum+p.deductions.voluntary,0n),statutory=payroll.payslips.reduce((sum,p)=>sum+p.deductions.statutory,0n);
 const postings=[{account:a.expense,debit:payroll.totalEmployerCost,credit:0n},{account:a.netPayable,debit:0n,credit:payroll.netPay},{account:a.voluntaryPayable,debit:0n,credit:voluntary},{account:a.statutoryPayable,debit:0n,credit:statutory},{account:a.employerPayable,debit:0n,credit:payroll.employerContributions}].filter(p=>p.debit!==0n||p.credit!==0n);
 validateJournal({id:input.id,postings});
 return {id:input.id,date:input.date,postings,payroll,reference:'PAYROLL-'+input.id};
}

/** Compares gross posting amounts per account and side, not just balanced totals. No automatic corrections. */
export function reconcileDetailedPayrollJournal(input:Parameters<typeof detailedPayrollJournal>[0],actual:Parameters<typeof validateJournal>[0]){
 const expected=detailedPayrollJournal(input);validateJournal(actual);
 const totals=(postings:typeof actual.postings)=>{
  const result=new Map<string,{debit:bigint;credit:bigint}>();
  for(const p of postings){const r=result.get(p.account)??{debit:0n,credit:0n};r.debit+=p.debit;r.credit+=p.credit;result.set(p.account,r);}
  return result;
 };
 const e=totals(expected.postings),a=totals(actual.postings);
 const accounts=[...new Set([...e.keys(),...a.keys()])].sort();
 const differences=accounts.map(account=>({account,debitDifference:(a.get(account)?.debit??0n)-(e.get(account)?.debit??0n),creditDifference:(a.get(account)?.credit??0n)-(e.get(account)?.credit??0n)})).filter(r=>r.debitDifference!==0n||r.creditDifference!==0n);
 return {reconciled:differences.length===0,differences};
}
