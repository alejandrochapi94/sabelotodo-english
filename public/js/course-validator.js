const id=x=>typeof x==='string'&&/^[a-z0-9][a-z0-9-]{0,79}$/.test(x);
const text=x=>typeof x==='string'&&x.trim().length>0;
const arr=x=>Array.isArray(x)&&x.length>0&&x.every(text);
export function validateUnit(unit){
 const errors=[], ids=new Set();
 const unique=(x,where)=>{if(!id(x)||ids.has(x))errors.push(`${where}: ID inválido o repetido`);ids.add(x)};
 unique(unit?.id,'Unidad');if(!text(unit?.title))errors.push('Título de unidad obligatorio');
 if(!Array.isArray(unit?.lessons)||!unit.lessons.length)return [...errors,'Agrega una lección'];
 for(const l of unit.lessons){unique(l.id,'Lección');if(!text(l.title))errors.push('Título de lección obligatorio');if(!Array.isArray(l.exercises)||!l.exercises.length){errors.push(`${l.id}: agrega ejercicios`);continue}
 for(const e of l.exercises){unique(e.id,'Ejercicio');const prefix=e.id+': ';if(!text(e.prompt)||!text(e.tip)||!Number.isInteger(e.xp)||e.xp<1||e.xp>50)errors.push(prefix+'pregunta, explicación o XP inválidos');if(e.conceptId&&!id(e.conceptId))errors.push(prefix+'conceptId inválido');
 if(['multiple-choice','listening','reading'].includes(e.type)){if(!arr(e.options)||e.options.length<2||new Set(e.options).size!==e.options.length||!e.options.includes(e.answer))errors.push(prefix+'opciones o respuesta inválidas');if(e.type==='listening'&&!text(e.speech))errors.push(prefix+'audio requerido');if(e.type==='reading'&&!text(e.passage))errors.push(prefix+'lectura requerida');}
 else if(['fill-blank','speaking'].includes(e.type)){if(!arr(e.acceptedAnswers))errors.push(prefix+'respuestas requeridas');if(e.type==='speaking'&&!text(e.speech))errors.push(prefix+'frase de voz requerida');}
 else if(e.type==='word-order'){if(!arr(e.words)||!arr(e.correctAnswer)||e.words.slice().sort().join('\u0000')!==e.correctAnswer.slice().sort().join('\u0000'))errors.push(prefix+'fichas no coinciden con respuesta');}
 else errors.push(prefix+'modalidad inválida');
 }}return errors;
}
