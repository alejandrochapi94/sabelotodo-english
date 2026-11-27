import {validateUnit} from './course-validator.js';
async function readJSON(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`No se pudo cargar ${url}: ${response.status}`);
  return response.json();
}
export async function loadLesson(coursePath, unitId, lessonId) {
  const url = new URL(coursePath, document.baseURI);
  const course = await readJSON(url);
  const ref = course.units.find(u => u.id === unitId);
  if (!ref) throw new Error('Unidad no encontrada');
  const unit = await readJSON(new URL(ref.file, url));
  const lesson = unit.lessons.find(l => l.id === lessonId);
  if (!lesson || !lesson.exercises?.length) throw new Error('Lección vacía o inexistente');
  return {course, unit, lesson};
}
export async function loadCourse(coursePath){const url=new URL(coursePath,document.baseURI);const course=await readJSON(url);const units=await Promise.all(course.units.map(ref=>readJSON(new URL(ref.file,url))));const ids=new Set();for(const u of units){const errors=validateUnit(u);if(errors.length)throw Error(errors.join("; "));for(const id of [u.id,...u.lessons.flatMap(l=>[l.id,...l.exercises.map(e=>e.id)])]){if(ids.has(id))throw Error("ID repetido: "+id);ids.add(id)}}return {course,units,lessons:units.flatMap(u=>u.lessons)};}
