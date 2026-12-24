# AX Accounts: siguiente etapa

Inicio de sesión real observado en la beta. Registro nuevo pendiente de confirmar; el error genérico no permite identificar la causa.

- Usar sesión con expiración y renovación mediante cliente oficial Supabase; nunca almacenar contraseñas.
- Verificar usuario antes de mostrar perfil; cerrar sesión y limpiar datos locales de sesión.
- Probar dos cuentas aisladas para lectura, escritura y eliminación de proyectos; comprobar permisos de anon y authenticated.
- No migrar proyectos locales automáticamente: solicitar confirmación y evitar duplicados.
- Mostrar errores de registro sin revelar existencia de cuentas; comprobar límites de correo y configurar SMTP antes del lanzamiento general.
- Mantener IA y pagos desactivados hasta disponer de servidor, límites y configuración privada.
- Publicar únicamente después de pruebas de integración.
