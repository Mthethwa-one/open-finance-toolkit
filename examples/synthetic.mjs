import { financialSummary, straightLineSchedule, payrollSummary, periodTrialBalance } from '../dist/index.js';
const journals=[{id:'fictional-sale',date:'2024-02-29',postings:[{account:'bank',debit:11500n,credit:0n},{account:'revenue',debit:0n,credit:10000n},{account:'tax',debit:0n,credit:1500n}]}];
const chart=new Map([['bank','asset'],['revenue','income'],['tax','liability']]);
console.log(financialSummary(journals,chart));
console.log(periodTrialBalance(journals,'2024-02-01','2024-02-29'));
console.log(straightLineSchedule(120000n,0n,12));
console.log(payrollSummary({earnings:[100000n],employeeDeductions:[10000n],employerContributions:[2000n]}));
