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
