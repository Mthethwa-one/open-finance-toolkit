/** Straight-line allocation across whole caller-specified periods. No statutory tax depreciation. */
export function straightLineSchedule(cost:bigint,residual:bigint,periods:number) {
  if(typeof cost!=='bigint'||typeof residual!=='bigint'||cost<0n||residual<0n||residual>cost) throw new RangeError('Invalid asset values');
  if(!Number.isSafeInteger(periods)||periods<1||periods>12000) throw new RangeError('Invalid useful life');
  const amount=cost-residual, count=BigInt(periods);
  let carrying=cost;
  return Array.from({length:periods},(_,i)=>{
    const depreciation=amount/count+(BigInt(i)<amount%count?1n:0n);
    const opening=carrying;carrying-=depreciation;
    return {period:i+1,opening,depreciation,closing:carrying,accumulated:cost-carrying};
  });
}
