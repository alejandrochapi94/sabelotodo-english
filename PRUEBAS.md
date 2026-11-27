# Validación de la beta

## Pruebas ejecutadas durante la construcción

- `npm test`: PASS. Cinco archivos: engine, progress, access, sync y content.
- `node --check` en módulos JS, editor y service worker: PASS.
- Motor de ejercicios: 48 ejercicios correctos/incorrectos, identificadores únicos, validación de contenido, cálculo de XP, orden y normalización.
- Persistencia simulada, desbloqueo secuencial, racha y umbrales: PASS.
- Acceso invitado y aislamiento/migración local: PASS.
- Motor de sincronización con transacción simulada: mezcla 300+50+100=450 XP, no sumar instantáneas; fallo de red simulado posterior a commit; reintento sin duplicar, progreso local durante sincronización y ausencia de escrituras innecesarias: PASS.
- Chromium visual: intento bloqueado por `ERR_BLOCKED_BY_ADMINISTRATOR` al acceder al servidor HTTP local. No validado. No se probó el micrófono ni audio real.
- Firebase real, reglas compiladas/emuladas, emails y escrituras reales: no ejecutados. Se debe configurar un proyecto de desarrollo antes de lanzar al público.

## Checklist manual — modo invitado

- [ ] Abrir localhost con servidor HTTP. Aparecen nueve nodos distribuidos en cuatro unidades.
- [ ] Jugar la primera lección. Las respuestas correctas/incorrectas, fichas y escritura mantienen los sonidos y animaciones. Primera lección totalmente correcta = 100 XP.
- [ ] Volver al mapa, recargar, verificar XP y que se desbloquea la siguiente lección.
- [ ] Completar cuatro lecciones. Pulsar quinta: pide registro.
- [ ] Ir a Repasar y comprobar que no aparecen ejercicios de las lecciones restringidas.
- [ ] Probar reading/listening. Omitir speaking cuando el navegador no lo soporte; no concede XP por ejercicio omitido.
- [ ] Abrir Perfil y cambiar nombre, meta y sonido. Exportar progreso JSON.
- [ ] Ir a editor/, importar unit-03.json, modificar una pregunta y exportar. No copiarla al curso hasta validar la salida.
- [ ] En Chrome comprobar manifest y service worker en DevTools > Application. Tras cargar en línea, recargar sin red y verificar contenido local. Después volver a activar la red.

## Checklist manual — Firebase de desarrollo

- [ ] Crear proyecto de desarrollo y activar correo/contraseña y Firestore.
- [ ] Publicar `firestore.rules` únicamente en desarrollo. Probar reglas primero en Rules Playground/Emulator.
- [ ] Configurar `account-config.js` y verificar que `allowProduction` sigue false.
- [ ] Iniciar como invitado y terminar una lección. En Authentication/Firestore no debe crearse cuenta ni perfil.
- [ ] Registrarse con una cuenta de pruebas, aceptar migración y comprobar XP. En Firestore debe existir `english_profiles/{uid}` con schemaVersion 2.
- [ ] Comprobar que no se crea un documento de roles en `users`.
- [ ] Enviar verificación y recuperación de contraseña a una dirección propia. Probar cerrar sesión y volver a entrar.
- [ ] Jugar y terminar una lección; antes de la sincronización periódica, la nube no debe recibir una escritura por respuesta. Pulsa Sincronizar ahora y comprueba progreso actualizado.
- [ ] Abrir un segundo navegador o perfil independiente, entrar con la misma cuenta y verificar el progreso recuperado. No uses una segunda pestaña del mismo perfil.
- [ ] Desconecta el primer dispositivo, termina una lección si la sesión se conserva, vuelve a conectar y sincroniza; verificar que el avance no se pierde. Prueba también dos dispositivos con nuevos avances y comprueba que no se cuentan dos veces los XP iniciales.
- [ ] Registra una segunda cuenta y verifica que su progreso es independiente. Cierra sesión: vuelve al perfil invitado, no al de la cuenta anterior.

## Pruebas de autorización esperadas

Con las reglas de desarrollo (no publicadas en producción):

| Acción | Resultado |
|---|---|
| get english_profiles/UID_A autenticado como UID_A | permitido |
| get english_profiles/UID_B autenticado como UID_A | denegado |
| get english_profiles/UID_A sin autenticación | denegado |
| list english_profiles | denegado |
| delete english_profiles/UID_A | denegado |
| create/update perfil propio con estructura válida y serverTimestamp | permitido |
| create/update perfil ajeno o con campo adicional role | denegado |
| create/update con schemaVersion incorrecto o progress inválido | denegado |
| escritura directa users/students/settings desde cliente | denegado |

Usa `serverTimestamp()` en una prueba de escritura real: las fechas de texto no satisfacen `request.time`. En el candidato combinado para portal, prueba además padre activo asociado, padre inactivo, estudiante no asociado y usuario público que no pertenece al portal. Nunca uses credenciales de estudiantes reales en pruebas de escritura. Para las pruebas de reglas automatizadas se puede instalar Firebase Emulator Suite y @firebase/rules-unit-testing en un proyecto de pruebas aparte. Referencia https://firebase.google.com/docs/firestore/security/test-rules-emulator . No se incluyen dependencias de emulación ni se han ejecutado estas pruebas.
