import {unlocked} from './progress.js';
export const FREE_LESSONS=4;
export function lessonAccess(progress,lessons,index,uid=null){
  if(!Number.isInteger(index)||index<0||index>=lessons.length)return 'missing';
  if(!uid&&index>=FREE_LESSONS)return 'registration';
  return unlocked(progress,lessons,index)?'available':'locked';
}
export function accessibleExercises(lessons,uid=null){
  return (uid?lessons:lessons.slice(0,FREE_LESSONS)).flatMap(l=>l.exercises);
}
