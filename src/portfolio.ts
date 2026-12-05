/** Number-valued financial estimates, not monetary ledger entries. Covariances must use the same period and units as returns. */
function finite(x:number,label:string){if(typeof x!=='number'||!Number.isFinite(x))throw new RangeError(label+' must be finite');return x;}
function weights(w:readonly number[]){if(w.length<1||w.length>200)throw new RangeError('Portfolio size outside safety bounds');let total=0;for(const v of w)total+=finite(v,'weight');if(!Number.isFinite(total)||Math.abs(total-1)>1e-9)throw new RangeError('Weights must sum to 1');}
/** Short positions permitted; weights represent net capital allocation. */
export function portfolioReturn(w:readonly number[],returns:readonly number[]){
 weights(w);if(returns.length!==w.length)throw new RangeError('Returns dimensions differ');
 return finite(w.reduce((sum,v,i)=>sum+v*finite(returns[i]!,'return'),0),'portfolio return');
}
/** Symmetry and positive-semidefiniteness checked with a scale-relative LDL decomposition. */
export function portfolioVariance(w:readonly number[],covariance:readonly (readonly number[])[]){
 weights(w);const n=w.length;if(covariance.length!==n||covariance.some(row=>row.length!==n))throw new RangeError('Covariance dimensions differ');
 let scale=0;for(const row of covariance)for(const v of row)scale=Math.max(scale,Math.abs(finite(v,'covariance')));
 const epsilon=scale*1e-10;
 for(let i=0;i<n;i++){if(covariance[i]![i]!<0)throw new RangeError('Negative variance');for(let j=0;j<i;j++)if(Math.abs(covariance[i]![j]!-covariance[j]![i]!)>epsilon)throw new RangeError('Asymmetric covariance');}
 const l=Array.from({length:n},()=>Array<number>(n).fill(0)),d=Array<number>(n).fill(0);
 for(let i=0;i<n;i++){
  l[i]![i]=1;
  let pivot=covariance[i]![i]!;for(let k=0;k<i;k++)pivot-=l[i]![k]!**2*d[k]!;
  if(!Number.isFinite(pivot)||pivot < -epsilon)throw new RangeError('Covariance is not positive semidefinite');
  d[i]=Math.abs(pivot)<=epsilon?0:pivot;
  for(let j=i+1;j<n;j++){
   let v=covariance[j]![i]!;for(let k=0;k<i;k++)v-=l[j]![k]!*l[i]![k]!*d[k]!;
   if(d[i]===0){if(Math.abs(v)>epsilon)throw new RangeError('Covariance is not positive semidefinite');}
   else l[j]![i]=finite(v/d[i]!,'covariance factor');
  }
 }
 let variance=0;for(let i=0;i<n;i++)for(let j=0;j<n;j++)variance+=w[i]!*w[j]!*covariance[i]![j]!;
 finite(variance,'portfolio variance');if(variance<0){const gross=w.reduce((a,b)=>a+Math.abs(b),0);if(!Number.isFinite(gross)||variance < -epsilon*gross*gross)throw new RangeError('Negative portfolio variance');}
 return Math.max(0,variance);
}
export function portfolioStandardDeviation(w:readonly number[],covariance:readonly (readonly number[])[]){return Math.sqrt(portfolioVariance(w,covariance));}
