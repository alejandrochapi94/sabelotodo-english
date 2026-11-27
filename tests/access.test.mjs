import assert from 'node:assert/strict';
import {empty,KEY} from '../js/progress.js';
import {lessonAccess,accessibleExercises} from '../js/access-control.js';
import {readProgress,writeProgress,importGuest} from '../js/storage.js';
const lessons=Array.from({length:6},(_,i)=>({id:String(i),exercises:[{id:'e'+i}]}));const p=empty();
assert.equal(lessonAccess(p,lessons,0),'available');assert.equal(lessonAccess(p,lessons,1),'locked');for(let i=0;i<4;i++)p.lessons[String(i)]={passed:true};
assert.equal(lessonAccess(p,lessons,3),'available');assert.equal(lessonAccess(p,lessons,4),'registration');assert.equal(lessonAccess(p,lessons,4,'user'),'available');assert.equal(lessonAccess(p,lessons,5,'user'),'locked');assert.equal(lessonAccess(p,lessons,99),'missing');assert.equal(accessibleExercises(lessons).length,4);assert.equal(accessibleExercises(lessons,'user').length,6);
const m=new Map();const storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};p.xp=120;p.sessions=4;assert.ok(writeProgress(null,p,storage));assert.ok(importGuest('alice',storage));assert.equal(readProgress('alice',storage).xp,120);assert.equal(readProgress(null,storage).xp,0);assert.equal(readProgress('bob',storage).xp,0);assert.equal(importGuest('alice',storage),false);assert.equal(m.has(KEY),false);console.log('OK: acceso de invitado, bloqueo, repaso y separación/migración local');
