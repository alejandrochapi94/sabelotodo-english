# Sabelotodo English — 2.0.0-beta.1

Primera beta integrada de la segunda generación, basada en la versión 1.0.0 y la vista previa 1.3.0. Aplicación web móvil, JavaScript ES6 sin dependencias de ejecución locales. No se ha publicado ni conectado a Firebase real durante la construcción.

## 1. Prueba inmediata: modo invitado

1. Descomprime el ZIP en una carpeta nueva. Conserva tu versión anterior como respaldo.
2. Abre en VS Code la carpeta que contiene `index.html`, no la carpeta que contiene el ZIP.
3. Abre la terminal integrada en esa carpeta y ejecuta `python -m http.server 8000` (en Windows, si no funciona `python`, usa `py -m http.server 8000`). Alternativamente, usa Live Server.
4. Abre http://localhost:8000/ en Chrome o Edge. No abras index.html directamente por file://.
5. Juega las primeras cuatro lecciones. Desde la quinta se pide una cuenta. Cada lección requiere aprobar la anterior (70% de aciertos entre respuestas evaluadas y responder al menos 80% del total).
6. Recarga en el mismo origen para verificar que se conserve el progreso. El progreso local se guarda al finalizar la sesión, no cada respuesta individual; salir a mitad de una lección todavía descarta esa sesión. No se hacen escrituras Firestore como invitado.
7. El registro está intencionalmente deshabilitado hasta configurar Firebase. La pantalla de acceso lo indica. No hay cuentas falsas ni bypass de pruebas.

La clave de invitado `sabelotodo.progress.v1` se mantiene para conservar el progreso anterior si se usa exactamente el mismo origen web y perfil de navegador. Origen = protocolo + dominio + puerto. Usa el mismo host (localhost o 127.0.0.1), no ambos indistintamente. Los subdominios y otros puertos tienen almacenamiento separado. No ejecutes ambas versiones de la app a la vez sobre el mismo origen. Exporta tu progreso desde Perfil antes de reemplazar una versión.

## 2. Contenido

| Unidad | Lecciones | Ejercicios |
|---|---:|---:|
| Greetings | 3 | 18 |
| Personal information | 2 | 10 |
| Everyday objects | 2 | 10 |
| Daily life | 2 | 10 |
| Total | 9 | 48 |

Seis modalidades: selección, completar, ordenar, listening, reading y speaking. Es una introducción A1, no un currículo A1 completo. Se conservaron todos los ID anteriores. El repaso por concepto agrega una revisión relacionada a partir de los ejercicios accesibles; las métricas de modalidad se calculan sobre ejercicios individuales. La voz depende del navegador, no es evaluación fonética. Las vidas siguen siendo un indicador sin expulsión automática.

## 3. Estructura

- `index.html`, `css/`: interfaz móvil original y mejoras.
- `js/course-engine.js`, `course-validator.js`, `exercise-engine.js`, `exercise-view.js`: carga, validación y ejecución de ejercicios.
- `js/progress.js`, `rewards.js`: resultados, metas y repasos.
- `js/access-control.js`, `account-config.js`, `auth.js`: modo invitado y cuentas.
- `js/storage.js`, `sync-engine.js`, `cloud-progress.js`: almacenamiento por proyecto y UID, combinación y transacción Firestore.
- `data/english/`: curso JSON y unidades.
- `editor/`: editor local de unidades (no es un panel administrativo autenticado; no publica ni escribe en la nube).
- `manifest.webmanifest`, `sw.js`: PWA y caché de recursos públicos.
- `firestore.rules`: reglas exclusivamente para un proyecto independiente de desarrollo.
- `firestore.portal-candidate.rules`: borrador para proyecto compartido, NO desplegar sin validar el portal existente.
- `CONFIGURACION-FIREBASE.md`: pasos manuales de conexión segura.
- `PRUEBAS.md`, `CHANGELOG.md`, `tests/`: validación y registro de cambios.

## 4. Editor local

Abre http://localhost:8000/editor/ . Importa un JSON de `data/english/units/` o crea una unidad con lecciones y ejercicios. Selecciona la lección y el ejercicio para editar sus campos. El botón de exportación valida los datos básicos y descarga el archivo JSON. Para publicar contenido copia el archivo al directorio de unidades y agrega su referencia a `data/english/course.json` si es nuevo. Evita duplicar ID entre unidades; no cambies ID de ejercicios existentes porque vinculan el progreso. Ejecuta `npm test` para revisar la integridad global. No se cargan archivos automáticamente al servidor.

Si cambias los recursos precargados o añades unidades, actualiza la lista CORE y la versión CACHE de `sw.js` para que la siguiente instalación tenga todos los recursos disponibles offline. Los archivos nuevos también se almacenan al ser visitados en línea. El PNG incluido es el personaje provisional anterior: reemplaza `assets/sabelotodo.png` con tu imagen original si lo deseas.

## 5. Pruebas

Con Node.js instalado (no requiere npm install): `npm test`. Se comprobaron los cinco archivos de pruebas y la sintaxis de los módulos. Las pruebas de nube usan un backend simulado, no Firebase. Chromium se pudo iniciar, pero la navegación al servidor local fue bloqueada por una política del entorno; no se validó el flujo visual real ni el micrófono. Consulta PRUEBAS.md para la verificación manual.

## 6. Publicación

Primero prueba una instancia independiente de Firebase. No actives producción antes de revisar las reglas reales, completar la validación de roles del portal, comprobar registro público y probar la sincronización multidispositivo. El proyecto antiguo no se modifica. Si alojas en GitHub Pages, utiliza HTTPS y un repositorio separado. La PWA no guarda tokens ni respuestas privadas en Cache Storage; el SDK administra su propia persistencia de Auth. La disponibilidad offline de sesiones autenticadas depende de que la sesión local y los recursos del SDK estén disponibles. El modo invitado puede usar la caché tras una visita en línea exitosa.

Los puntos son datos de progreso personal: no se consideran verificados para una clasificación competitiva. No se ha implementado ranking real, validación fonética, borrado remoto de cuenta ni editor administrativo en servidor. Antes del lanzamiento público, define una política de privacidad, un mecanismo de solicitud de eliminación de cuenta/progreso y límites de presupuesto/abuso. Las contraseñas se gestionan por Firebase Authentication, no se guardan en el perfil.
