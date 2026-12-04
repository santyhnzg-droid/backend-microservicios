# Backend de microservicios

Proyecto Node.js 20+ con tres servicios independientes desplegados en Render y PostgreSQL en Supabase. Reportes consulta gestión por HTTPS y genera PDF con pdfkit.

## Servicios desplegados

| Servicio | Rama | URL |
|---|---|---|
| Autenticación | srv-autenticacion | https://backend-autenticacion-xynt.onrender.com |
| Gestión | srv-gestion | https://backend-gestion-wk9g.onrender.com |
| Reportes | srv-reportes | https://backend-reportes-q4u5.onrender.com |

## Ejecución local

En cada rama copia .env.example a .env, completa las variables y ejecuta npm install y npm start. Nunca publiques .env.

## Endpoints

- Autenticación: POST /api/auth/registro, POST /api/auth/verificar, POST /api/auth/login, GET /api/auth/google, GET /api/auth/facebook y POST /api/auth/oauth/token.
- Gestión: CRUD protegido de /api/usuarios, /api/telefonos, /api/redes-sociales y /api/perfiles-sociales; GET /api/usuarios/detalle.
- Reportes: GET /api/reportes/personas, protegido y responde application/pdf.

Todas las rutas /api usan Authorization: Bearer JWT y errores { error, detalles }.

## Base de datos

Ejecutar parametrization/personal_management.sql y parametrization/authentication.sql en Supabase. No se utiliza el esquema public ni Supabase Auth.

## Patrones

Strategy y Adapter en autenticación; Observer para el flujo de registro; Repository y Chain of Responsibility en gestión; Facade y Decorator en reportes; Singleton para conexiones.

## EmailJS y OAuth

EmailJS usa EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, EMAILJS_PUBLIC_KEY y EMAILJS_PRIVATE_KEY en Render. Las URL de retorno son:

- Google: https://backend-autenticacion-xynt.onrender.com/api/auth/google/callback
- Facebook: https://backend-autenticacion-xynt.onrender.com/api/auth/facebook/callback

## Entregables

- SQL: parametrization/
- Postman: postman/collection.json
- PDF generado desde Render: docs/reporte_ejemplo.pdf
- Evidencias: docs/evidencias/
