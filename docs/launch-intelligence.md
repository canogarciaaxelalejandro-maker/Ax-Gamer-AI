# AX Intelligence — instalación

1. Crear proyecto Supabase y configurar Auth con confirmación de correo y URL de retorno autorizada.
2. Revisar y ejecutar migraciones schema.sql, accounts.sql, credits.sql en ese orden en una base de pruebas. No ejecutar payments.sql hasta integrar pagos.
3. Crear asignaciones de prueba y configurar ventana y límite global; sin asignaciones la API rechaza solicitudes.
4. Crear proyecto API de IA con presupuesto y límites de uso; no usar claves en el navegador.
5. Desplegar backend usando backend/Dockerfile con contexto backend, o Node 22 ejecutando node backend/server.mjs. Configurar variables de backend/.env.example en el gestor de secretos del alojamiento. AX_WEB_ORIGIN debe ser el origen HTTPS de GitHub Pages, sin ruta.
6. Verificar GET /health y rechazo de POST /api/ai sin token. Probar sesión real, cuota y respuesta IA en entorno de pruebas.
7. Conectar interfaz solo después de verificar los pasos anteriores. Mantener pagos desactivados.

No compartir claves por chat ni subirlas al repositorio. La suscripción ChatGPT no incluye saldo API. Si el titular es menor de edad, gestionar cuentas comerciales y facturación con su representante adulto según requisitos del proveedor.
