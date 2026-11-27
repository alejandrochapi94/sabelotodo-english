import {empty} from './progress.js';
const clone=x=>JSON.parse(JSON.stringify(x));
const count=x=>Number.isSafeInteger(x)&&x>=0?x:0;
const delta=(a,b)=>Math.max(0,count(a)-count(b));
// Compare JSON objects independent of key ordering (Firestore may reorder maps).
const canonical=v=>Array.isArray(v)?v.map(canonical):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v;
export const sameProgress=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b));
// Monotonic counters are merged as deltas, never by adding entire snapshots.
export function mergeProgress(remote,base,local){
  const r={...empty(),...clone(remote||{})};
  r.xp=count(r.xp)+delta(local.xp,base.xp);r.sessions=count(r.sessions)+delta(local.sessions,base.sessions);
  r.days=[...new Set([...r.days,...local.days])].sort();
  for(const [d,v] of Object.entries(local.dailyXP||{}))r.dailyXP[d]=count(r.dailyXP[d])+delta(v,base.dailyXP?.[d]);
  for(const [id,l] of Object.entries(local.lessons)){
    const b=base.lessons[id]||{}, old=r.lessons[id]||{};
    r.lessons[id]={attempts:count(old.attempts)+delta(l.attempts,b.attempts),passed:!!(old.passed||l.passed),best:Math.max(old.best||0,l.best||0)};
  }
  for(const [id,l] of Object.entries(local.items)){
    const b=base.items[id]||{},old=r.items[id]||{};
    const changed=delta(l.correct,b.correct)+delta(l.incorrect,b.incorrect)>0;
    const latest=changed&&(!old.lastAt|| (l.lastAt||0)>=old.lastAt)?l:old;
    r.items[id]={correct:count(old.correct)+delta(l.correct,b.correct),incorrect:count(old.incorrect)+delta(l.incorrect,b.incorrect),stage:latest.stage||0,due:latest.due||0,lastAt:latest.lastAt||0};
  }
  for(const k of ['name','sound','dailyGoal'])if(local[k]!==base[k])r[k]=local[k];
  return r;
}
// Atomic local envelope: the snapshot and pending receipt live in one localStorage value.
export function createSync({readRecord,writeRecord,transact,deviceId=()=>crypto.randomUUID()}){
  let running=null;
  const state=r=>r.sync||{device:deviceId(),seq:0,base:empty(),pending:null};
  function dirty(){const r=readRecord();return !r.sync||!!r.sync?.pending||!sameProgress(r.progress,r.sync?.base||empty());}
  async function run(force){
    let r=readRecord(),s=state(r);
    if(!force&&!dirty())return false;
    if(!s.pending){s={...s,pending:{seq:s.seq+1,base:clone(s.base),local:clone(r.progress)}};writeRecord({...r,sync:s});}
    const job=s.pending;
    const remote=await transact(s.device,job);
    const current=readRecord();
    // A response that arrives late cannot silently overwrite another completed sync.
    if(current.sync?.device!==s.device||current.sync?.pending?.seq!==job.seq)throw Error('Sincronización local cambió');
    const combined=mergeProgress(remote,job.local,current.progress);
    // One write commits the acknowledged baseline and the current progress together.
    writeRecord({progress:combined,sync:{device:s.device,seq:job.seq,base:clone(remote),pending:null}});
    return true;
  }
  return {dirty,sync(force=false){if(!running)running=run(force).finally(()=>running=null);return running;}};
}
