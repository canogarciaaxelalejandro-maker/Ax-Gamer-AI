# AX GAMER IA 3.0 — Arquitectura propuesta

La versión 2.0 permanece en main. Esta rama prepara la integración sin activar gastos.

## Arquitectura
- GitHub Pages: interfaz y herramientas locales gratuitas.
- Backend HTTPS separado: autenticación, autorización, cuotas y llamadas al proveedor de IA.
- Base de datos: usuarios, proyectos privados, consumo y derechos de acceso.
- Las claves del proveedor se guardan exclusivamente como secretos del backend, nunca en HTML, JavaScript público o GitHub.

## Contrato de IA
POST /api/ai con sesión autenticada y JSON: { "task": "idea|code|debug", "prompt": "..." }.
El servidor valida tarea y tamaño (máximo inicial propuesto: 4000 caracteres), comprueba permisos y reserva cuota de manera atómica antes de llamar al proveedor. Devuelve JSON con texto o un error sin datos internos. Limita tokens de salida, concurrencia y presupuesto global. No ejecuta código generado. No confía en el plan indicado por el navegador.
Estados: 400 entrada inválida, 401 sin sesión, 403 sin acceso, 429 cuota agotada, 503 servicio no disponible.

## Planes
Precios propuestos MXN: semana 15, mes 55, trimestre 139, año 399. Pago único 799 únicamente para funciones locales permanentes, no IA ilimitada.
Cuotas por determinar tras medir costos reales, impuestos y comisiones. No activar ventas antes de comprobar margen, condiciones de renovación y cancelación. Los derechos de acceso se verifican en el servidor mediante eventos de pago autenticados e idempotentes. No almacenar tarjetas.
Si el responsable del negocio es menor de edad, gestionar contratos y cuentas de cobro con su representante legal conforme a las reglas del proveedor.

## Pruebas de aceptación antes de publicar
- Las seis herramientas gratuitas funcionan sin backend.
- No aparecen claves en archivos públicos ni respuestas.
- Una sesión no puede leer proyectos de otra.
- Una solicitud sin permiso no llama al proveedor.
- Solicitudes simultáneas no superan la cuota.
- Un pago duplicado no duplica derechos.
- Se puede cancelar la renovación.
- Probar Safari iPhone, teclado y escritorio.
- Probar fallos de red y límites de gasto.

## Pendientes
Elegir proveedor de IA, alojamiento y autenticación; configurar secretos y presupuesto; implementar y probar backend; revisar requisitos comerciales. No hay servicios externos ni cobros activos.
