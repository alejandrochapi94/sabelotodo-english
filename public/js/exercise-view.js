// Renderizadores: cada uno devuelve una función para bloquear la respuesta evaluada.
function element(tag, className, text) {
  const node = document.createElement(tag); node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function button(className, text) { const b = element('button', className, text); b.type = 'button'; return b; }
export function renderExercise(container, exercise, onChange, onSubmit) {
  container.replaceChildren();
  if (['multiple-choice','listening','reading'].includes(exercise.type)) {
    if(exercise.passage)container.append(element('div','reading-passage',exercise.passage));
    const buttons = exercise.options.map((option,index) => {
      const b = button('answer-option');
      b.append(element('span','answer-letter',String.fromCharCode(65+index)),element('span','',option));
      b.setAttribute('aria-pressed','false');
      b.onclick = () => { buttons.forEach(x => { x.classList.toggle('selected',x===b); x.setAttribute('aria-pressed',String(x===b)); }); onChange(option,true); };
      container.append(b); return b;
    });
    return (result,response) => buttons.forEach((b,i) => { b.disabled=true; b.classList.toggle('correct',exercise.options[i]===exercise.answer); b.classList.toggle('wrong',!result.correct && exercise.options[i]===response); });
  }
  if (exercise.type === 'fill-blank') {
    const label = element('label','exercise-label','Escribe la palabra en inglés'); label.htmlFor='writtenAnswer';
    const input = element('input','written-answer'); input.id='writtenAnswer'; input.type='text'; input.autocomplete='off'; input.autocapitalize='off'; input.spellcheck=false; input.placeholder='Tu respuesta…'; input.lang='en';
    input.oninput=()=>onChange(input.value,!!input.value.trim());
    input.onkeydown=e=>{if(e.key==='Enter' && !e.isComposing && input.value.trim()){e.preventDefault();onSubmit();}};
    container.append(label,input);
    if(exercise.hint){const hint=element('details','exercise-hint');hint.append(element('summary','','Ver pista'),element('p','',exercise.hint));container.append(hint);}
    return result=>{input.disabled=true;input.classList.add(result.correct?'correct':'wrong');};
  }
  if (exercise.type === 'word-order') {
    const chosen=[];
    const target=element('div','word-zone'); target.setAttribute('aria-label','Tu oración');
    const bank=element('div','word-bank'); bank.setAttribute('aria-label','Palabras disponibles');
    const clear=button('clear-words','↻ Limpiar');
    let locked=false;
    // Identidad por índice: admite palabras repetidas.
    function draw(){
      target.replaceChildren(); bank.replaceChildren();
      if(!chosen.length)target.append(element('span','word-placeholder','Toca las palabras para formar la oración'));
      chosen.forEach((id,pos)=>{const b=button('word-tile chosen',exercise.words[id]);b.disabled=locked;b.setAttribute('aria-label',`Quitar ${exercise.words[id]}`);b.onclick=()=>{chosen.splice(pos,1);draw();};target.append(b);});
      exercise.words.forEach((word,id)=>{const b=button('word-tile',word);b.disabled=locked||chosen.includes(id);b.onclick=()=>{chosen.push(id);draw();};bank.append(b);});
      clear.disabled=locked||!chosen.length;
      if(!locked)onChange(chosen.map(id=>exercise.words[id]),chosen.length===exercise.correctAnswer.length);
    }
    clear.onclick=()=>{chosen.length=0;draw();};
    container.append(element('div','exercise-label','Tu oración'),target,element('div','exercise-label','Banco de palabras'),bank,clear);draw();
    return result=>{locked=true;draw();target.classList.add(result.correct?'correct':'wrong');};
  }
  throw new Error(`Tipo no implementado: ${exercise.type}`);
}
