# Configuración manual de Firebase

## A. Probar primero en un proyecto independiente

1. Accede a https://console.firebase.google.com/ y selecciona Agregar proyecto. Crea uno de desarrollo con un ID único (por ejemplo, sabelotodo-english-dev-xxxxx). No uses todavía `alejandro-chapi-portal`. No es necesario activar Analytics para esta prueba.
2. En la configuración general del proyecto, sección Tus apps, registra una aplicación web (icono </>). Elige un nombre y no habilites Hosting si vas a usar Live Server/Python. Copia el objeto de configuración WEB del SDK.
3. Ve a Authentication > Comenzar > Sign-in method (Métodos de acceso). Habilita Correo electrónico/contraseña. El acceso por enlace de correo no es necesario.
4. En Authentication > Settings > Authorized domains (Dominios autorizados), verifica el dominio donde ejecutarás la app. Añade `localhost` para la prueba local si no está presente; no introduzcas protocolo, puerto o rutas. Para despliegue añade el dominio real de la app. No necesitas Google Sign-In.
5. Ve a Firestore Database > Crear base de datos. Selecciona la configuración de seguridad de producción (denegar accesos por defecto), elige la ubicación de desarrollo adecuada y confirma. No elijas las reglas temporales abiertas.
6. En la pestaña Reglas, copia exactamente el archivo `firestore.rules` de este ZIP (solo proyecto independiente). Publica allí. No lo publiques en el proyecto del portal, porque no concede permisos para users/students. Confirma que no queda ningún allow read/write abierto.
7. Abre `js/account-config.js`. Reemplaza solamente `export const firebaseConfig = null;` por el objeto de configuración web que Firebase te entregó, por ejemplo:

```js
export const firebaseConfig = {
  apiKey: 'TU_API_KEY_WEB',
  authDomain: 'TU_PROYECTO.firebaseapp.com',
  projectId: 'TU_PROYECTO',
  storageBucket: 'TU_BUCKET_SI_EXISTE',
  messagingSenderId: 'TU_SENDER_ID',
  appId: 'TU_APP_ID'
};
export const allowProduction = false;
export const syncMinutes = 15;
```

No copies una cuenta de servicio, contraseña, clave privada o token. No cambies el nombre de las exportaciones. Usa los valores reales del nuevo proyecto. No es necesario contratar Cloud Storage ni Cloud Functions para esta versión. La configuración web no es una credencial administrativa; la seguridad depende de Authentication y las reglas.

8. Guarda y ejecuta desde el directorio de index.html con `python -m http.server 8000`. Usa conexión de internet para Firebase. Abre http://localhost:8000/ y prueba el registro con una cuenta de prueba que controles. No utilices contraseñas reales reutilizadas.
9. Si tienes progreso de invitado y la cuenta no tiene un perfil local, la app te preguntará si quieres asociarlo. Acepta para migrarlo. El perfil local de invitado se elimina al guardar la copia de cuenta; el progreso se combina con la nube cuando la sincronización se completa. Una cuenta local ya existente no se sobrescribe automáticamente con progreso de invitado. Conserva una exportación previa si quieres respaldo.
10. En Perfil > Gestionar cuenta, verifica el mensaje de sincronización. Pulsa Sincronizar ahora para probar. En Firebase Console > Authentication > Usuarios comprueba que se haya creado la cuenta. En Firestore > Datos verifica `english_profiles/{uid}`, con `schemaVersion: 2`, `progress`, `receipts` y `updatedAt`. No se crea `users/{uid}` ni se concede acceso al portal.
11. Completa cuatro lecciones y comprueba que se desbloquea la quinta después de registrarte. Realiza las pruebas de PRUEBAS.md.

## B. Sincronización y límites

Al iniciar sesión o restaurar la sesión al abrir la app se intenta leer el progreso de Firestore. Cada 15 minutos (configurable), al volver a estar visible si ha transcurrido el intervalo, al recuperar conexión, o al cerrar sesión, se intentan subir los cambios pendientes. También hay un botón manual. No se escribe por pregunta ni por lección. Una sincronización limpia periódica se omite, y la manual/arranque puede leer sin escribir. Si la red cae, se conserva el registro local con una transacción pendiente; el identificador de dispositivo y secuencia permiten reconocer una operación ya aplicada. El cierre de pestaña no garantiza enviar datos; por ello el cierre no es un requisito para sincronizar. Los cambios pendientes se reintentan al volver. Antes de cerrar sesión se intenta sincronizar durante hasta 2,5 segundos; si sigue pendiente, queda localmente asociada a su UID.

El documento del perfil usa una instantánea compacta, contadores y recibos por dispositivo. Se aplican incrementos respecto al último estado confirmado, no sumas de instantáneas completas. Los mejores resultados se combinan conservando el máximo, las fechas de actividad por unión, las preferencias modificadas localmente se aplican al sincronizar, y la revisión más reciente se decide por la fecha del dispositivo (puede haber diferencias si sus relojes son incorrectos). El cliente rechaza nuevos perfiles mayores de 750 KB aproximados y más de 100 dispositivos con recibos. Son límites de diseño inicial; las reglas limitan tipos y tamaños de campos principales, no todos los elementos anidados. Las transacciones pueden consumir lecturas adicionales por reintentos. Firestore tiene sus propios límites y cuotas. Los XP son personales y manipulables en el cliente; no activar ranking competitivo con esos valores.

Si el estado permanece pendiente, comprueba la conexión, la configuración SDK, los dominios autorizados, el proyecto y las reglas. No borres el almacenamiento local mientras existan cambios pendientes. Utiliza una sola pestaña de la aplicación por dispositivo: cuando el navegador admite Web Locks, la app bloquea una segunda pestaña en el mismo origen/ruta. En navegadores sin Web Locks se debe evitar manualmente jugar simultáneamente en dos pestañas.

## C. Proyecto de producción existente (solo después de validar A)

`alejandro-chapi-portal` ya contiene datos y usuarios. Las reglas temporales que compartiste eran abiertas; no es seguro habilitar registro público mientras permanezcan así. Mantén el proyecto independiente si no puedes confirmar que el portal está protegido; puedes usarlo como producción separada, con su propia facturación/cuotas. Si decides compartir el proyecto:

1. Revisa y respalda las reglas vigentes y verifica que las cuentas de `users` conservan sus roles y asociaciones legítimas. Prueba en un emulador/entorno aislado el archivo `firestore.portal-candidate.rules`, que combina permisos de lectura del portal analizado con las reglas de inglés. No se ha verificado contra producción. El archivo `firestore.rules` de desarrollo NO es el candidato del portal.
2. Revisa el candidato con todas las operaciones que necesita el portal: padre activo puede leer su propio perfil y sus estudiantes asociados; no puede modificar roles ni ver otros estudiantes. Usuarios de inglés solo pueden acceder a su propio progreso; las operaciones de Cloud Functions usan Admin SDK y su autorización no depende de reglas cliente. Revisa las funciones del portal y sus permisos antes de habilitar registro público. Comprueba el portal real después de publicar reglas correctas; no vuelvas a reglas abiertas si un acceso falla.
3. Mantén `firestore.rules` de tu repositorio original actualizado con las reglas que realmente publiques en ese proyecto. No despliegues desde este ZIP reglas de desarrollo al proyecto existente.
4. Registra una nueva app web en el proyecto existente, utiliza su configuración WEB y activa `allowProduction = true` exclusivamente cuando hayas confirmado que las reglas de producción son adecuadas. Mantén el repositorio de inglés separado y utiliza un origen diferente al del portal para evitar interferencias de sesión.
5. No copies datos de pruebas de un proyecto a otro sin una migración deliberada. El almacenamiento de cuentas se separa por projectId y UID.
6. Configura alertas de presupuesto (no son un límite automático de gasto), revisa cuotas, medidas antiabuso, verificación del correo y, más adelante, App Check con un despliegue gradual. Antes de publicar a usuarios reales, establece aviso de privacidad, contacto y proceso de eliminación de cuentas/datos. Esta beta no implementa el borrado remoto automático.

## D. GitHub Pages / PWA

Crea un repositorio independiente. Sube los archivos de la aplicación (index.html, css, js, assets, data, editor, manifest.webmanifest y sw.js). En GitHub > Settings > Pages elige la rama y carpeta de publicación; habilita HTTPS. No subas claves de servicio ni respaldos. El código y los JSON son públicos, por lo que bloquear la quinta lección en JavaScript es una restricción de experiencia de usuario y no protección de contenido pago. Registra el dominio que corresponda en Firebase Authentication. El mismo origen web conserva el localStorage; cambiar de URL/origen no traslada datos de invitado automáticamente.

Para instalar en Android, abre la app en Chrome con HTTPS y busca Instalar aplicación o Añadir a pantalla de inicio; en iOS usa Safari > Compartir > Añadir a pantalla de inicio si está disponible. La disponibilidad depende del navegador. Visita en línea antes de probar offline. El registro, recuperación de contraseña, primera autenticación y sincronización requieren conexión. Si el SDK no puede restaurar una sesión sin red, la app ofrece modo invitado, conservando aparte los datos de las cuentas locales.

Documentación oficial:
- https://firebase.google.com/docs/web/setup
- https://firebase.google.com/docs/auth/web/password-auth
- https://firebase.google.com/docs/firestore/security/get-started
- https://firebase.google.com/docs/firestore/security/test-rules-emulator
- https://firebase.google.com/docs/firestore/manage-data/transactions
