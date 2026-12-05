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

export type Asset = Readonly<{ id: string; description: string; acquisitionDate: string; cost: bigint; residualValue: bigint; usefulLifePeriods: number; method: 'straight-line' | 'reducing-balance' | 'units-of-production'; rateBps?: bigint; estimatedUnits?: bigint }>;
export type AssetPeriod = Readonly<{ period: number; opening: bigint; depreciation: bigint; closing: bigint; accumulated: bigint }>;
function positive(value: unknown, label: string): asserts value is bigint { if (typeof value !== 'bigint' || value < 0n) throw new RangeError(`${label} must be a nonnegative bigint`); }
export function reducingBalanceSchedule(cost: bigint, residual: bigint, rateBps: bigint, periods: number): AssetPeriod[] {
  positive(cost, 'cost'); positive(residual, 'residual'); positive(rateBps, 'rateBps'); if (residual > cost || rateBps > 10000n || !Number.isSafeInteger(periods) || periods < 1 || periods > 12000) throw new RangeError('Invalid reducing-balance inputs');
  let carrying = cost; const result: AssetPeriod[] = [];
  for (let i = 1; i <= periods; i++) { const opening = carrying; let depreciation = (opening * rateBps + 5000n) / 10000n; if (carrying - depreciation < residual) depreciation = carrying - residual; carrying -= depreciation; result.push({ period: i, opening, depreciation, closing: carrying, accumulated: cost - carrying }); }
  return result;
}
export function unitsOfProductionSchedule(cost: bigint, residual: bigint, units: readonly bigint[], totalExpectedUnits: bigint): AssetPeriod[] {
  positive(cost, 'cost'); positive(residual, 'residual'); positive(totalExpectedUnits, 'totalExpectedUnits'); if (residual > cost || totalExpectedUnits === 0n || units.length === 0 || units.length > 12000) throw new RangeError('Invalid units-of-production inputs');
  let carrying = cost, consumed = 0n; const depreciable = cost - residual; const result: AssetPeriod[] = [];
  for (let i = 0; i < units.length; i++) { positive(units[i], 'units'); consumed += units[i]!; if (consumed > totalExpectedUnits) throw new RangeError('Units exceed total expected units'); const opening = carrying; const target = (depreciable * consumed) / totalExpectedUnits; const depreciation = target - (cost - carrying); carrying -= depreciation; result.push({ period: i + 1, opening, depreciation, closing: carrying, accumulated: cost - carrying }); }
  return result;
}
export function disposeAsset(input: Readonly<{ cost: bigint; accumulatedDepreciation: bigint; proceeds: bigint }>) {
  positive(input.cost, 'cost'); positive(input.accumulatedDepreciation, 'accumulatedDepreciation'); positive(input.proceeds, 'proceeds'); if (input.accumulatedDepreciation > input.cost) throw new RangeError('Accumulated depreciation exceeds cost');
  const carryingAmount = input.cost - input.accumulatedDepreciation, gainOrLoss = input.proceeds - carryingAmount;
  return { carryingAmount, proceeds: input.proceeds, gainOrLoss, gain: gainOrLoss > 0n ? gainOrLoss : 0n, loss: gainOrLoss < 0n ? -gainOrLoss : 0n };
}
export function impairment(carryingAmount: bigint, recoverableAmount: bigint) { positive(carryingAmount, 'carryingAmount'); positive(recoverableAmount, 'recoverableAmount'); return { carryingAmount, recoverableAmount, impairmentLoss: carryingAmount > recoverableAmount ? carryingAmount - recoverableAmount : 0n, carryingAfterImpairment: carryingAmount > recoverableAmount ? recoverableAmount : carryingAmount }; }
