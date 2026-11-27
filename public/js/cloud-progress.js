import {getFirebaseApp} from './auth.js';
import {mergeProgress,sameProgress} from './sync-engine.js';
import {empty} from './progress.js';
export async function cloudTransaction(uid){
  const sdk=await import('https://www.gstatic.com/firebasejs/12.17.1/firebase-firestore.js');
  const db=sdk.getFirestore(getFirebaseApp());const ref=sdk.doc(db,'english_profiles',uid);
  return (device,job)=>sdk.runTransaction(db,async tx=>{
    const snap=await tx.get(ref);const old=snap.exists()?snap.data():{progress:empty(),receipts:{}};
    if(snap.exists()&&old.schemaVersion!==2)throw Error('Versión de progreso incompatible');
    const receipts=old.receipts||{};
    if((receipts[device]||0)>=job.seq)return old.progress;
    const progress=mergeProgress(old.progress,job.base,job.local);
    const next={...receipts,[device]:job.seq};
    if(Object.keys(next).length>100)throw Error('Límite de dispositivos alcanzado');
    if(new TextEncoder().encode(JSON.stringify(progress)).length>750000)throw Error('Perfil demasiado grande');
    if(snap.exists()&&sameProgress(job.base,job.local))return old.progress;
    tx.set(ref,{schemaVersion:2,progress,receipts:next,updatedAt:sdk.serverTimestamp()});return progress;
  });
}
