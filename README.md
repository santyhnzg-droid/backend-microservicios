# Evaluación Backend REST

Implementación de tres microservicios Node.js 20+, independientes y listos para desplegar en Render. La base de datos usa PostgreSQL/Supabase en los esquemas `authentication` y `personal_management`; reportes consulta gestión por HTTPS y no usa base de datos.

```mermaid
flowchart LR
 C[React Native/Postman] --> A[Autenticación :3001]
 C --> G[Gestión :3000]
 C --> R[Reportes :3002]
 A --> DB[(Supabase authentication)]
 G --> DB2[(Supabase personal_management)]
 R -->|Bearer HTTPS| G
```

## Ejecución local

En cada carpeta de servicio: `npm install`, copia `.env.example` a `.env`, completa sus variables y ejecuta `npm start`. Los scripts SQL están en `parametrization/`. No se usa Supabase Auth.

## Servicios y endpoints

| Servicio | Rama prevista | URL local | Endpoints |
|---|---|---:|---|
| Autenticación | `srv-autenticacion` | 3001 | `POST /api/auth/registro`, `POST /api/auth/verificar`, `POST /api/auth/login`, `POST /api/auth/reenviar`, `GET /api/auth/perfil`, Google/Facebook |
| Gestión | `srv-gestion` | 3000 | CRUD `/api/usuarios`, `/api/telefonos`, `/api/redes-sociales`, `/api/perfiles-sociales` |
| Reportes | `srv-reportes` | 3002 | `GET /api/reportes/personas` |

Todas las rutas `/api` usan `Authorization: Bearer <JWT>`. Los errores tienen `{ error, detalles }`. Las URLs públicas deben configurarse en Render y en `postman/collection.json`; no se inventan aquí.

## Patrones

Strategy y Adapter están preparados para OAuth en autenticación; Observer notifica el registro; Repository y Chain of Responsibility están en gestión; Facade y Decorator están en reportes. `pdfkit` genera el PDF directamente en memoria.

## Variables y despliegue

Revisar el `.env.example` de cada servicio. En Render usar `npm install` y `npm start`, configurar `PORT`, SSL de PostgreSQL y los secretos en el panel. Registrar `/api/auth/google/callback` y `/api/auth/facebook/callback` en los proveedores.
