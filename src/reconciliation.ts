export type BankRecord = Readonly<{ id: string; date: string; amount: bigint; reference?: string }>;
export type ReconciliationMatch = Readonly<{ bankIds: readonly string[]; ledgerIds: readonly string[]; score: number; reasons: readonly string[]; reviewRequired: true }>;
export type ReconciliationResult = Readonly<{ matches: readonly ReconciliationMatch[]; unmatchedBankIds: readonly string[]; unmatchedLedgerIds: readonly string[]; ambiguousBankIds: readonly string[] }>;
function day(value: string): number { if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new RangeError('Date must use YYYY-MM-DD'); const ms = Date.parse(`${value}T00:00:00Z`); if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0, 10) !== value) throw new RangeError(`Invalid date: ${value}`); return ms / 86400000; }
function id(value: string): void { if (typeof value !== 'string' || value.trim() === '') throw new TypeError('Transaction id must be nonempty'); }
/** Only mutually unique one-to-one candidates are returned. A shared candidate is ambiguous regardless of input ordering. */
export function reconcileOneToOne(bank: readonly BankRecord[], ledger: readonly BankRecord[], options: Readonly<{ dateToleranceDays?: number; maxInput?: number }> = {}): ReconciliationResult {
 const tolerance=options.dateToleranceDays??3,maxInput=options.maxInput??5000;
 if(!Number.isSafeInteger(tolerance)||tolerance<0||tolerance>365||!Number.isSafeInteger(maxInput)||maxInput<1||maxInput>5000)throw new RangeError('Invalid reconciliation bounds');
 if(bank.length>maxInput||ledger.length>maxInput)throw new RangeError('Reconciliation input exceeds safety bound');
 const prep=(rows:readonly BankRecord[])=>{
  const ids=new Set<string>();
  return rows.map(r=>{id(r.id);if(ids.has(r.id))throw new RangeError('Duplicate transaction ID: '+r.id);ids.add(r.id);
   if(typeof r.amount!=='bigint')throw new TypeError('Amounts must be bigint');
   if(r.reference!==undefined&&typeof r.reference!=='string')throw new TypeError('Invalid reference');
   return {...r,dayNumber:day(r.date)};
  });
 };
 const bs=prep(bank),ls=prep(ledger);
 // Store at most one candidate per bank and count shared ledger candidates; no quadratic-size edge list.
 const byAmount=new Map<bigint,typeof ls>();
 for(const l of ls){const bucket=byAmount.get(l.amount)??[];bucket.push(l);byAmount.set(l.amount,bucket);}
 const counts=new Map<string,number>();
 const candidates=bs.map(b=>{
  let count=0,first:typeof ls[number]|undefined;
  for(const l of byAmount.get(b.amount)??[]){
   if(Math.abs(l.dayNumber-b.dayNumber)>tolerance||(b.reference!==undefined&&l.reference!==undefined&&b.reference!==l.reference))continue;
   count++;if(count===1)first=l;counts.set(l.id,(counts.get(l.id)??0)+1);
  }
  return {b,count,first};
 });
 const matches:ReconciliationMatch[]=[],matchedBank=new Set<string>(),matchedLedger=new Set<string>(),ambiguousBankIds:string[]=[];
 for(const {b,count,first} of candidates){
  if(count===0)continue;
  if(count!==1||first===undefined||counts.get(first.id)!==1){ambiguousBankIds.push(b.id);continue;}
  const reasons=['amount'];if(b.date===first.date)reasons.push('date');if(b.reference!==undefined&&b.reference===first.reference)reasons.push('reference');
  matches.push({bankIds:[b.id],ledgerIds:[first.id],score:reasons.length,reasons,reviewRequired:true});
  matchedBank.add(b.id);matchedLedger.add(first.id);
 }
 return {matches,unmatchedBankIds:bs.filter(r=>!matchedBank.has(r.id)).map(r=>r.id),unmatchedLedgerIds:ls.filter(r=>!matchedLedger.has(r.id)).map(r=>r.id),ambiguousBankIds};
}

export type GroupedOptions=Readonly<{dateToleranceDays?:number;amountTolerance?:bigint;maxGroupSize?:number;maxInput?:number;maxSearchSteps?:number;maxMatches?:number}>;
export type GroupedMatch=Readonly<{bankIds:readonly string[];ledgerIds:readonly string[];difference:bigint;ambiguous:boolean;reviewRequired:true}>;
/** Enumerates suggestions, never consumes a record or approves a posting. Same-sign groups only. Hard bounds throw rather than return incomplete evidence. */
export function reconcileGrouped(bank:readonly BankRecord[],ledger:readonly BankRecord[],options:GroupedOptions={}){
 const days=options.dateToleranceDays??3, tolerance=options.amountTolerance??0n, size=options.maxGroupSize??3, maxInput=options.maxInput??200, maxSteps=options.maxSearchSteps??100000, maxMatches=options.maxMatches??10000;
 const bounded=(n:number,min:number,max:number)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
 if(!bounded(days,0,365)||!bounded(size,2,5)||!bounded(maxInput,1,1000)||!bounded(maxSteps,1,1000000)||!bounded(maxMatches,1,10000)||typeof tolerance!=='bigint'||tolerance<0n)throw new RangeError('Invalid grouped matching bounds');
 if(bank.length>maxInput||ledger.length>maxInput)throw new RangeError('Grouped input exceeds safety bound');
 const prep=(records:readonly BankRecord[])=>{
  const seen=new Set<string>();
  return records.map(r=>{id(r.id);if(seen.has(r.id))throw new RangeError('Duplicate transaction ID');seen.add(r.id);
   if(typeof r.amount!=='bigint'||r.amount===0n)throw new RangeError('Nonzero bigint amount required');
   if(r.reference!==undefined&&typeof r.reference!=='string')throw new TypeError('Invalid reference');
   return {...r,dayNumber:day(r.date)};
  }).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
 };
 const bs=prep(bank), ls=prep(ledger);
 type Prepared=typeof bs[number];
 type Raw=Omit<GroupedMatch,'ambiguous'>;
 const raw:Raw[]=[];let steps=0;
 const tick=()=>{if(++steps>maxSteps)throw new RangeError('Grouped search exceeds safety bound');};
 const abs=(n:bigint)=>n<0n?-n:n;
 const add=(b:Prepared[],l:Prepared[])=>{
  if(raw.length>=maxMatches)throw new RangeError('Grouped match output exceeds safety bound');
  const difference=b.reduce((a,r)=>a+r.amount,0n)-l.reduce((a,r)=>a+r.amount,0n);
  raw.push({bankIds:b.map(r=>r.id),ledgerIds:l.map(r=>r.id),difference,reviewRequired:true});
 };
 function search(singles:Prepared[],pool:Prepared[],reverse:boolean){
  for(const single of singles){
   const candidates=pool.filter(r=>{tick();return (r.amount>0n)===(single.amount>0n)&&Math.abs(r.dayNumber-single.dayNumber)<=days&&(single.reference===undefined||r.reference===undefined||single.reference===r.reference);});
   function visit(start:number,group:Prepared[],sum:bigint){
    if(group.length>=(reverse?2:1)&&abs(sum-single.amount)<=tolerance){
     if(reverse)add(group,[single]);else add([single],group);
    }
    if(group.length===size||abs(sum)>abs(single.amount)+tolerance)return;
    for(let i=start;i<candidates.length;i++){tick();const next=candidates[i]!;visit(i+1,[...group,next],sum+next.amount);}
   }
   visit(0,[],0n);
  }
 }
 search(bs,ls,false);search(ls,bs,true);
 const bankCounts=new Map<string,number>(),ledgerCounts=new Map<string,number>();
 for(const m of raw){for(const id of m.bankIds)bankCounts.set(id,(bankCounts.get(id)??0)+1);for(const id of m.ledgerIds)ledgerCounts.set(id,(ledgerCounts.get(id)??0)+1);}
 const matches:GroupedMatch[]=raw.map(m=>({...m,ambiguous:m.bankIds.some(id=>(bankCounts.get(id)??0)>1)||m.ledgerIds.some(id=>(ledgerCounts.get(id)??0)>1)}));
 return {matches,unmatchedBankIds:bs.filter(r=>!bankCounts.has(r.id)).map(r=>r.id),unmatchedLedgerIds:ls.filter(r=>!ledgerCounts.has(r.id)).map(r=>r.id),ambiguousBankIds:[...new Set(matches.filter(m=>m.ambiguous).flatMap(m=>m.bankIds))].sort(),searchSteps:steps};
}
/** Reconciliation bridge; caller supplies signed, independently reviewed adjustments. */
export function bankReconciliationDifference(input:{statementBalance:bigint;ledgerBalance:bigint;depositsInTransit:bigint;outstandingPayments:bigint;unpostedBankAdjustments:bigint}){
 for(const n of Object.values(input))if(typeof n!=='bigint')throw new TypeError('Expected bigint amounts');
 if(input.depositsInTransit<0n||input.outstandingPayments<0n)throw new RangeError('Outstanding amounts must be nonnegative');
 const adjustedBank=input.statementBalance+input.depositsInTransit-input.outstandingPayments;
 const adjustedLedger=input.ledgerBalance+input.unpostedBankAdjustments;
 return {adjustedBank,adjustedLedger,difference:adjustedBank-adjustedLedger};
}
