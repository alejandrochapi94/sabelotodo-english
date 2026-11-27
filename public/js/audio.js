const correctSound = new Audio(new URL('../assets/sounds/correct.mp3', import.meta.url));
const incorrectSound = new Audio(new URL('../assets/sounds/incorrect.mp3', import.meta.url));
let enabled=true;
export function setSound(value){enabled=value;if(!value){correctSound.pause();incorrectSound.pause();}}
export function playAnswerSound(correct) {
  if(!enabled)return;
  correctSound.pause(); incorrectSound.pause();
  const sound = correct ? correctSound : incorrectSound;
  sound.volume = 0.5; sound.currentTime = 0;
  sound.play().catch(console.warn);
}
export function speak(phrase) {
  if (!('speechSynthesis' in window)) return false;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(phrase);
  utterance.lang = 'en-US'; utterance.rate = 0.85;
  speechSynthesis.speak(utterance); return true;
}
