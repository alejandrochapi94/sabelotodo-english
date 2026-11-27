// Evaluación independiente de la interfaz.
export const normalize = text => String(text).normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ');
export function evaluate(exercise, response) {
  let correct, answer;
  switch (exercise.type) {
    case 'listening':
    case 'reading':
    case 'multiple-choice':
      answer = exercise.answer; correct = response === answer; break;
    case 'speaking':
      answer = exercise.acceptedAnswers[0];
      correct = typeof response === 'string' && exercise.acceptedAnswers.some(a => normalize(a).replace(/[.!?,]/g,'') === normalize(response).replace(/[.!?,]/g,'')); break;
    case 'fill-blank':
      answer = exercise.acceptedAnswers[0];
      correct = typeof response === 'string' && exercise.acceptedAnswers.some(a => normalize(a) === normalize(response)); break;
    case 'word-order':
      answer = exercise.correctAnswer.join(' ');
      correct = Array.isArray(response) && response.length === exercise.correctAnswer.length && response.every((w,i) => w === exercise.correctAnswer[i]); break;
    default: throw new Error(`Tipo no implementado: ${exercise.type}`);
  }
  return {correct, xpEarned: correct ? exercise.xp : 0,
    feedback: correct ? exercise.tip : `Respuesta correcta: ${answer}. ${exercise.tip}`,
    exerciseId: exercise.id, conceptId: exercise.conceptId};
}
