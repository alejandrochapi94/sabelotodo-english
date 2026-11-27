import {KEY,empty,load,save} from './progress.js';
import {firebaseConfig} from './account-config.js';
// Different Firebase projects never share local accounts, even when a UID coincides.
export const accountKey=uid=>`${KEY}.account.${firebaseConfig?.projectId||'preview'}.${uid}`;
export function accountRecord(uid,storage=localStorage){
  const value=storage.getItem(accountKey(uid));
  if(value===null)return {progress:empty(),sync:null};
  const raw=JSON.parse(value);
  if(raw.recordVersion===2)return {progress:{...empty(),...raw.progress},sync:raw.sync||null};
  if(raw.version===1)return {progress:{...empty(),...raw},sync:null};
  throw Error('Registro local incompatible');
}
export function storeRecord(uid,record,storage=localStorage){
  storage.setItem(accountKey(uid),JSON.stringify({recordVersion:2,...record}));
}
export function scopedStorage(uid,storage=localStorage){
  if(!uid)return storage;
  return {getItem:()=>JSON.stringify(accountRecord(uid,storage).progress),setItem:(_,v)=>storeRecord(uid,{...accountRecord(uid,storage),progress:JSON.parse(v)},storage)};
}
export const readProgress=(uid,storage=localStorage)=>load(scopedStorage(uid,storage));
export const writeProgress=(uid,p,storage=localStorage)=>save(p,scopedStorage(uid,storage));
// The migration confirmation is explicit. An existing local account is never overwritten.
export function importGuest(uid,storage=localStorage){
  if(!uid||storage.getItem(accountKey(uid))!==null)return false;
  const guest=readProgress(null,storage);
  if(!writeProgress(uid,guest,storage))return false;
  try{storage.removeItem(KEY)}catch{}
  return true;
}
