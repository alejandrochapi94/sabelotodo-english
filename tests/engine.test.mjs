import assert from 'node:assert/strict';
import fs from 'node:fs';
import {evaluate} from '../js/exercise-engine.js';
const data=JSON.parse(fs.readFileSync(new URL('../data/english/units/unit-01.json',import.meta.url)));
const exercises=data.lessons[0].exercises;
let total=0;
for(const e of exercises){const answer=e.answer??e.acceptedAnswers?.[0]??e.correctAnswer;const good=evaluate(e,answer);assert.equal(good.correct,true);assert.equal(good.xpEarned,e.xp);assert.equal(good.exerciseId,e.id);total+=good.xpEarned;const bad=evaluate(e,'wrong answer');assert.equal(bad.correct,false);assert.equal(bad.xpEarned,0);}
assert.equal(total,100);assert.equal(evaluate(exercises[5],'  MORNING  ').correct,true);assert.equal(evaluate(exercises[6],['My','is','name','Alex']).correct,false);assert.equal(evaluate(exercises[6],['My','name']).correct,false);assert.throws(()=>evaluate({type:'unknown'},''));console.log('OK: 9 ejercicios, aciertos y errores, normalización, orden, XP y tipo desconocido');
