# Backend de microservicios

Backend Node.js 20+ compuesto por autenticación, gestión de personal y generación de reportes PDF. Cada servicio vive en su propia rama y utiliza PostgreSQL en Supabase.

## Despliegue

| Servicio | Rama | Root Directory | URL |
|---|---|---|---|
| Autenticación | `srv-autenticacion` | `srv-autenticacion` | https://backend-autenticacion-xynt.onrender.com |
| Gestión | `srv-gestion` | `srv-gestion` | https://backend-gestion-wk9g.onrender.com |
| Reportes | `srv-reportes` | `srv-reportes` | https://backend-reportes-q4u5.onrender.com |

En Render, cada servicio debe usar su `Root Directory`, ejecutar `npm install` durante el build y `npm start` durante el deploy. Las variables se configuran desde `.env.example`; nunca se publica `.env`.

## Endpoints

Todos los endpoints de `/api` de gestión y reportes requieren `Authorization: Bearer <JWT>`. Los errores mantienen el formato `{ "error": "...", "detalles": [] }`.

| Servicio | Método | Endpoint | Resultado |
|---|---|---|---|
| Auth | POST | `/api/auth/registro` | Crea cuenta y envía código de 6 dígitos |
| Auth | POST | `/api/auth/verificar` | Verifica el código |
| Auth | POST | `/api/auth/verificar/reenviar` | Genera y envía un código nuevo |
| Auth | POST | `/api/auth/login` | Devuelve JWT |
| Auth | GET | `/api/auth/perfil` | Devuelve datos públicos de la cuenta |
| Auth | GET | `/api/auth/google` | Inicia OAuth Google |
| Auth | GET | `/api/auth/facebook` | Inicia OAuth Facebook |
| Auth | POST | `/api/auth/oauth/token` | Intercambia código OAuth de un solo uso |
| Gestión | CRUD | `/api/usuarios` | Personas activas; DELETE es borrado lógico |
| Gestión | CRUD | `/api/telefonos` | Teléfonos y consulta por usuario |
| Gestión | CRUD | `/api/redes-sociales` | Catálogo de redes |
| Gestión | CRUD | `/api/perfiles-sociales` | Perfiles asociados a usuario/red |
| Gestión | GET | `/api/usuarios/detalle` | Datos agregados para reportes |
| Reportes | GET | `/api/reportes/personas` | Descarga `application/pdf` |

## Arquitectura

Cada servicio usa `routes -> controllers -> services -> repositories -> database` cuando aplica. El middleware JWT se aplica globalmente a las rutas `/api` de gestión y reportes. Las consultas usan parámetros SQL y los nombres de tablas/campos dinámicos están limitados a listas internas.

## Patrones implementados

- **Repository:** `authRepository.js` y `gestionRepository.js` encapsulan SQL y acceso a datos.
- **Chain of Responsibility:** `validators/chain.js` permite enlazar validadores y detener la cadena ante el primer error.
- **Facade:** `GeneradorReporte.js` coordina la composición completa del PDF.
- **Adapter:** `gestionClient.js` adapta la API HTTP de gestión al formato que consume reportes, incluyendo timeout, reintento y traducción a 502.
- **Singleton:** `config/db.js` centraliza la creación/reutilización del cliente de PostgreSQL por servicio.

## Base de datos

Ejecutar `parametrization/authentication.sql` y `parametrization/personal_management.sql` en Supabase. Se usan los esquemas `authentication` y `personal_management`; no se utiliza Supabase Auth.

## Pruebas y evidencias

La colección está en [`postman/collection.json`](postman/collection.json). Las evidencias visuales se guardan en [`docs/evidencias/`](docs/evidencias/). Se recomienda capturar registro/verificación, login, CRUD, OAuth, comunicación reportes-gestión, PDF y respuestas 401/403/409/502.

## Ejecución local

En cada rama: copiar `.env.example` a `.env`, completar las variables, ejecutar `npm install` y después `npm start`.
