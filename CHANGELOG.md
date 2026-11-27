# Registro de cambios — 2.0.0-beta.1

- 1.1: modo invitado, límite de cuatro lecciones, bloqueo también en el motor y repaso. Registro voluntario antes de completar las cuatro.
- 1.2: pantalla de cuenta, correo/contraseña, iniciar/cerrar sesión, recuperar contraseña, envío manual de verificación. Conexión desactivada por defecto; producción del portal bloqueada hasta autorización explícita.
- 1.3: perfiles locales independientes por Firebase projectId y UID; migración de invitado confirmada por usuario sin sobrescribir cuenta local existente.
- 1.4: sincronización periódica, lectura en inicio de sesión y reintento de pendientes, transacciones, recibos por dispositivo, estado de sincronización, persistencia de baseline y pending en el mismo registro local. No escrituras por pregunta.
- 1.5: reglas independientes de desarrollo y candidato combinado para el portal. Validaciones de dueño, tipos y tamaños generales. Pendiente validación con emulador/proyecto real. No se modificó el portal original.
- 1.6: editor visual local de unidades, importación/exportación JSON y validación por tipo. No es editor de administración remoto ni publica automáticamente.
- 1.7: cuatro lecciones nuevas (20 ejercicios), conservación de las 28 preguntas previas, seguimiento por conceptos y repaso de ejercicios accesibles. Total 4 unidades, 9 lecciones y 48 ejercicios.
- 1.8: manifest, iconos y service worker para instalar y cachear los recursos públicos. Pendiente validar instalación/offline en navegadores reales.
- 1.9: meta diaria de XP, precisión por tipo de ejercicio, logros existentes, y estado de sincronización. No se introduce ranking social ni XP verificados.
- 2.0-beta.1: integración, pruebas de Node.js, manual de configuración y lista de verificación. Release candidato a pruebas, no versión de producción certificada.

Pendientes: prueba visual real, autenticación y reglas Firebase en entorno independiente, sincronización real multidispositivo, micrófono y pronunciación avanzada, accesibilidad completa, política de privacidad y borrado remoto, editor con autorización y ranking seguro con servidor. Currículo A1 todavía parcial. El progreso de una sesión no finalizada no se contabiliza todavía. No se desplegaron cambios.
