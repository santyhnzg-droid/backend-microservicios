# Plan de trabajo con Codex: Evaluación de backend con microservicios, OAuth 2.0 y reportes PDF

**Fichas:** 3406204 y 3406211 · **Instructor:** Mauricio Rivero · **Modalidad:** individual
**Fecha límite:** viernes **4 de diciembre de 2026, 11:59 p. m.** (hora de Colombia)
**Escala:** 1 a 100 · **Se aprueba con:** 70 puntos o más
**Fuente de requisitos:** `http://mauriciorivero.github.io/Clases/evaluacion/enunciado_y_rubrica.html`

> **Versión revisada el jueves 3 de diciembre.** Hoy es jueves 3: queda **un día y medio**, no dos. El plan está ordenado por prioridad para que lo desplegado y lo que más puntos da quede primero. Se califica lo que esté en las ramas del repositorio a la hora límite.

---

## 0. Cómo usar este plan

1. Sigue las fases en orden. Cada fase termina en algo **desplegado y probado**, no solo escrito.
2. Un prompt a Codex = una tarea pequeña = un commit.
3. **Tú pruebas.** Codex escribe; tú ejecutas contra la nube y verificas.
4. Los patrones, validaciones, encapsulamiento y errores se piden **desde el primer prompt** de cada servicio. No los dejes para el final: no habrá tiempo.
5. Marca la matriz de cumplimiento (sección 13) al terminar cada fase.
6. El enunciado no menciona el uso de IA. Si tienes dudas sobre si debes declararlo, confírmalo con el instructor y guarda tus prompts por si te los piden.
7. El trabajo es **individual** y la copia se trata según el Reglamento del Aprendiz SENA. Puedes partir de tu código de las clases 10 y 11 adaptándolo a todo lo que pide el enunciado.

### Reglas de seguridad al trabajar con Codex

- Nunca pegues claves, secretos ni contraseñas en un prompt.
- No dejes que Codex lea tu `.env`. Que trabaje solo con `.env.example`.
- Los secretos solo existen en `.env` local y en el panel de Render o Vercel.
- Si una clave se filtra a un commit, revócala y crea otra.
- Usa solo **datos ficticios** de personas.
- El instructor evalúa con **tus propias credenciales** en el despliegue: no se las entregues ni las escribas en el repositorio.

---

## 1. Calendario y prioridades (queda 1,5 días)

| Bloque | Qué se hace | Resultado al cerrar el bloque |
|---|---|---|
| **Jueves 3, bloque 1** | Cuentas externas (Fase 0), repositorio y ramas (Fase 1), tres esqueletos **desplegados** (Fase 2), SQL (Fase 3) | 3 URLs públicas con `GET /` activo y base de datos creada |
| **Jueves 3, bloque 2** | Gestión de personal (Fase 4) y autenticación por correo con JWT (Fase 5.1 y 5.2) | CRUD protegido; registro, verificación y login funcionando en la nube |
| **Viernes 4, mañana** | Reportes (Fase 6), Google (5.3) y Facebook (5.3) | PDF descargable desde la nube; OAuth funcionando |
| **Viernes 4, tarde** | Revisión transversal (Fase 7), README, Postman, evidencias, PDF de ejemplo (Fase 8) | Repositorio completo |
| **Viernes 4, antes de las 8 p. m.** | Entrega y verificación final (sección 12) | Enviar con margen; no esperes a las 11:59 p. m. |

**Orden de prioridad si el tiempo se acaba** (puntos que protegen):

1. Los tres servicios **desplegados y funcionando** (A1 a A5: 22 pts). Un servicio que no funciona en la nube limita a *Parcial* los criterios que dependen de él.
2. Gestión de personal con JWT (C1 a C4: 12 pts) y reportes (D1 a D4: 12 pts).
3. Registro, verificación y login por correo (B1 y B2: 11 pts).
4. Google y Facebook (B3 y B4: 14 pts). **Empieza por Google**; Facebook suele dar más problemas de configuración.
5. Tres patrones, validaciones, encapsulamiento y errores (E y F: 24 pts), ya incluidos en los prompts de cada servicio.
6. README, Postman, evidencias y PDF de ejemplo (G1 y G2: 5 pts, además de que el instructor los necesita para revisar).

---

## 2. Fase 0: Cuentas y configuración externa (hazla primero, tiene esperas)

Hazla tú, sin Codex.

- [ ] **Supabase:** crear proyecto con dos esquemas, `authentication` y `personal_management` (también puedes usar dos proyectos). **No crear tablas en `public`**, porque Supabase puede exponerlas por su Data API. Conectarse por el *pooler* (la conexión directa del plan gratuito solo usa IPv6): copiar host y usuario `postgres.[ref-del-proyecto]` desde la ventana *Connect*, con SSL. Plan gratuito: 2 proyectos activos, 500 MB, y se pausa tras una semana sin actividad.
- [ ] **Render y/o Vercel:** crear cuenta y conectar el repositorio de GitHub.
- [ ] **EmailJS:** conectar un servicio de correo (por ejemplo Gmail) y crear una plantilla con `{{to_email}}` en *To Email* y una variable para el código o enlace. En *Account → Security*, **activar las peticiones de aplicaciones que no son un navegador** (vienen desactivadas). Anotar service id, template id, clave pública y clave privada. Plan gratuito: 200 envíos al mes, 2 plantillas, 1 petición por segundo; al agotarse la cuota los envíos se descartan, así que no hagas pruebas innecesarias.
- [ ] **Google Cloud Console:** credenciales OAuth tipo aplicación web; agregar tu correo como **usuario de prueba**. La dirección de retorno se registra cuando exista la URL pública.
- [ ] **Meta for Developers:** crear la aplicación de Facebook. En modo desarrollo solo entran las cuentas con un **rol en la aplicación**: agrégate a ti y a las cuentas de prueba.
- [ ] Generar un `JWT_SECRET` largo y aleatorio (**el mismo** para los tres servicios).

**Plataforma:** Render para los tres es lo más simple (*Web Service* por rama; `npm install` y `npm start`; puerto **5432 en modo session**). Vercel exige adaptar Express y usar el puerto **6543 en modo transaction** con `{ prepare: false }`; si las consultas se cuelgan en Vercel, usa `pg`. En Vercel, en *Settings → Environments → Production → Branch Tracking* elige la rama del servicio y entrega el **dominio de producción**, porque las direcciones de vista previa pueden pedir inicio de sesión. El enunciado permite combinar ambas plataformas, pero cada una extra es un riesgo más.

---

## 3. Fase 1: Repositorio, ramas y estructura

### 3.1 Ramas (sección 9.1 del enunciado)

| Rama | Contenido | ¿Se despliega? |
|---|---|---|
| `main` | `README.md` general, scripts SQL (`parametrization/`), colección de Postman (`postman/`), evidencias y PDF de ejemplo (`docs/`) | No |
| `srv-autenticacion` | Solo el microservicio de autenticación | Sí |
| `srv-gestion` | Solo el microservicio de gestión de personal | Sí |
| `srv-reportes` | Solo el microservicio de reportes | Sí |

Reglas: usar exactamente esos nombres; en cada rama de servicio `package.json` va **en la raíz**, junto a `.env.example`, `.gitignore` y `src/`; **las ramas de servicio no se fusionan entre sí ni en `main`**.

### 3.2 Comandos para tener cada rama aislada

Cada rama de servicio se crea vacía (sin historial ni archivos de `main`), y se trabaja con una carpeta por rama (`git worktree`), de modo que puedas abrir Codex dentro de cada servicio sin mezclar contenido:

```bash
mkdir evaluacion && cd evaluacion
git init -b main
# crear README.md inicial, .gitignore, parametrization/, postman/, docs/evidencias/
git add . && git commit -m "main: estructura inicial"

# Ramas de servicio independientes y vacías
for r in srv-autenticacion srv-gestion srv-reportes; do
  git switch --orphan $r
  git commit --allow-empty -m "$r: rama inicial"
  git switch main
done

# Una carpeta de trabajo por rama
git worktree add ../srv-autenticacion srv-autenticacion
git worktree add ../srv-gestion srv-gestion
git worktree add ../srv-reportes srv-reportes

# Repositorio remoto (GitHub)
git remote add origin <URL-del-repositorio>
git push -u origin --all
```

Verifica con `git ls-tree -r --name-only <rama>` que cada rama de servicio contiene **solo** su microservicio.

> Mantén `AGENTS.md` fuera de las ramas entregadas para que contengan solo el microservicio: `echo AGENTS.md >> .git/info/exclude`.

### 3.3 Estructura interna de cada servicio

```
srv-xxx/
├── package.json        # name, version, description, main, scripts.start = "node src/index.js"
├── .env.example        # sin valores secretos
├── .gitignore          # al menos .env y node_modules
└── src/
    ├── index.js        # arranque; escucha process.env.PORT
    ├── app.js          # Express, CORS, rutas, 404 en JSON, manejador de errores
    ├── routes/
    ├── middleware/     # verificarToken, validaciones, errorHandler
    ├── controllers/    # sin SQL
    ├── services/       # lógica de negocio
    ├── models/         # clases con campos privados (#); sin req ni res
    ├── repositories/   # todo el SQL, con parámetros
    └── config/         # db.js, variables de entorno
```

Capas del enunciado: **rutas → middleware → controladores → services → modelos** (el SQL queda en `repositories/` o en los modelos, nunca en los controladores).

### 3.4 Puertos locales y variables de entorno

| Servicio | Rama | Puerto local | Datos |
|---|---|---|---|
| Autenticación | `srv-autenticacion` | **3001** | Esquema `authentication` |
| Gestión de personal | `srv-gestion` | **3000** | Esquema `personal_management` |
| Reportes | `srv-reportes` | **3002** | Sin base propia |

| Variable | auth | gestión | reportes |
|---|:-:|:-:|:-:|
| `PORT` | ✔ | ✔ | ✔ |
| `DATABASE_URL` (pooler, con SSL) | ✔ | ✔ | — |
| `JWT_SECRET` (el mismo en los tres) | ✔ | ✔ | ✔ |
| `JWT_EXPIRES_IN` | ✔ | — | — |
| `CORS_ORIGIN` | ✔ | ✔ | ✔ |
| `APP_REDIRECT_URL` | ✔ | — | — |
| `PUBLIC_BASE_URL` (para armar las direcciones de retorno) | ✔ | — | — |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | ✔ | — | — |
| `FACEBOOK_APP_ID`, `FACEBOOK_APP_SECRET` | ✔ | — | — |
| `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY` | ✔ | — | — |
| `GESTION_URL` (URL pública de gestión) | — | — | ✔ |

El `.env.example` de cada servicio lista estos nombres **sin valores secretos**.

### 3.5 `AGENTS.md` (copia en la raíz de cada carpeta de servicio)

```markdown
# Reglas del servicio

Backend Node.js 20.12+ con Express. Microservicio de la evaluación SENA.

## Tecnología
- Express (preferible la versión 5, que atrapa promesas rechazadas en handlers async;
  si usas la 4, envuelve cada handler async con un asyncHandler propio).
- CommonJS en TODO el servicio (no mezclar con ES Modules).
- PostgreSQL (Supabase) con el paquete `postgres` (o `pg` si hay problemas en Vercel).
- Todas las consultas SQL con parámetros. Nunca concatenar valores.
- Supabase se usa SOLO como base de datos. Prohibido Supabase Auth.
- Nombres de tablas calificados con su esquema (authentication.xxx o personal_management.xxx).
  Nunca usar el esquema public.

## Capas
rutas -> middleware -> controladores -> services -> modelos (+ repositories para SQL).
Los controladores no tienen SQL. Los modelos no conocen req ni res.
Modelos con campos privados (#) y getters/setters que validan.

## Errores
- try/catch en todo lo que pueda fallar (BD, correo, OAuth, llamadas entre servicios, PDF).
- Manejador de errores centralizado, y una ruta 404 en JSON.
- Formato único de error en los tres servicios: { "error": "mensaje", "detalles": [] }.
- El cliente nunca recibe trazas, SQL ni datos internos; el detalle se registra en el servidor.
- Un error en una petición nunca detiene el servicio (agregar también
  process.on('unhandledRejection') y process.on('uncaughtException') que solo registren).
- Códigos: 200/201 ok, 400 datos inválidos o referencia inexistente, 401 sin sesión o
  credenciales incorrectas, 403 cuenta sin verificar, 404 no existe, 409 duplicado o
  relacionado, 500 interno, 502/503 dependencia caída.
- PostgreSQL: 23505 -> 409; 23503 al insertar o actualizar -> 400; 23503 al borrar -> 409.
- Un JSON mal formado en el cuerpo responde 400 con el mismo formato.

## Seguridad
- Secretos solo en variables de entorno. Nunca en el código ni en el repositorio.
- Las respuestas nunca incluyen contraseñas, hashes, códigos de verificación ni secretos.
- JWT HS256: firmar con { algorithm: 'HS256', expiresIn } y verificar con
  { algorithms: ['HS256'] }. Payload: id de la cuenta (sub) y correo; el vencimiento (exp)
  lo agrega expiresIn.
- Usar process.env.PORT. GET / responde un mensaje de servicio activo.
- CORS y URLs configurables por variables de entorno.
- No leer ni mostrar el contenido de .env. Solo .env.example.

## Patrones de diseño
Los patrones se implementan a mano, no con una librería (app.use de Express o las
estrategias de Passport NO cuentan). Deben usarse en el flujo real.

## Forma de trabajar
- Hacer solo la tarea del prompt actual.
- Decir en 2 líneas qué va a hacer antes de modificar archivos.
- No ejecutar pruebas contra servicios externos (EmailJS, Google, Facebook) sin avisarme.
- Código claro con comentarios en español.
```

### 3.6 Primer commit por rama

- `main`: `main: estructura inicial y README base`
- Cada servicio: `srv-xxx: esqueleto Express con GET / y variable PORT`

---

## 4. Fase 2: Esqueletos desplegados (antes de programar funciones)

El enunciado lo recomienda: dejar en línea una versión mínima de cada rama **desde el primer día** y probar la base de datos y el correo.

**Prompt 2.1 (repetir en cada servicio con su nombre y puerto: auth 3001, gestión 3000, reportes 3002):**

```text
Lee AGENTS.md. Crea el esqueleto del servicio <<nombre>> con Express y CommonJS:
package.json (name, version, description, main "src/index.js", engines node >=20.12,
scripts.start "node src/index.js"), dependencias: express, cors y (si el servicio usa BD)
postgres. .env.example con las variables de la tabla de entorno de este servicio, SIN valores
secretos. .gitignore con .env y node_modules. src/index.js escucha en process.env.PORT con
<<puerto local>> por defecto. src/app.js con CORS configurable por CORS_ORIGIN, GET / que
responde JSON { mensaje: "Servicio <<nombre>> activo" }, una ruta 404 en JSON y un manejador
de errores central con el formato { "error": "...", "detalles": [] }.
No agregues funcionalidad todavía.
```

**Tú:**
- Subir cada rama a GitHub.
- Crear un servicio por rama en Render (o Vercel), cargar las variables en el panel y desplegar.
- Probar `GET /` de los tres desde el navegador.
- Probar la conexión a Supabase con una consulta mínima desde auth y gestión.
- Anotar las tres URLs públicas.

**Cierra el bloque cuando:** los tres responden en HTTPS (criterios A3, A4).

---

## 5. Fase 3: Scripts SQL (carpeta `parametrization/` en `main`)

**Prompt 3.1: esquema `personal_management`**

```text
Escribe un script SQL de PostgreSQL para el esquema personal_management con las tablas
USUARIO (personas), TELEFONO, RED_SOCIAL y PERFIL_SOCIAL, conservando las relaciones del
modelo de las clases 10 y 11 adaptado a PostgreSQL:
- GENERATED BY DEFAULT AS IDENTITY en lugar de AUTO_INCREMENT; TIMESTAMP o DATE en lugar de DATETIME.
- Nombres en minúsculas, sin comillas dobles.
- USUARIO: estado (1 activo / 0 inactivo), nombres, apellidos, fecha_nacimiento, ciudad.
  No guardes la edad: se calcula en el servidor.
- TELEFONO: tipo (Celular, Fijo, Trabajo, Otro), número, activo; relacionado con la persona.
- PERFIL_SOCIAL: clave única (red_social_id, usuario_id) para impedir dos perfiles de una
  persona en la misma red.
- Amplía el tamaño de las columnas de texto (url_perfil no puede ser VARCHAR(45)).
- Incluye datos de ejemplo FICTICIOS: al menos 5 personas, con y sin teléfonos o perfiles.
No crees nada en el esquema public.
```

**Prompt 3.2: esquema `authentication`**

```text
Escribe el script SQL de PostgreSQL para el esquema authentication con al menos:
- cuentas: id, correo (único, minúsculas), nombre, password_hash y salt (pueden ser nulos para
  cuentas solo OAuth), verificada (boolean), creada_en.
- identidades_oauth: cuenta_id, proveedor (google o facebook), id_externo; único por
  (proveedor, id_externo).
- codigos_verificacion: cuenta_id, codigo_hash (nunca el código en claro), tipo (codigo o enlace),
  vence_en, usado (boolean), intentos (entero). Debe permitir anular el anterior al reenviar.
- oauth_states: state, creado_en, vence_en, usado, cuenta_id, proveedor_code_hash y repeticiones (el state se guarda en la base de datos y permite detectar reintentos controlados).
- oauth_codigos: codigo_hash, cuenta_id, vence_en (máximo 5 minutos), usado.
Nada en el esquema public. Sin datos reales.
```

Las **cuentas** que inician sesión son tablas distintas de las **personas** registradas. Ejecuta los scripts en el editor SQL de Supabase y guárdalos en `main/parametrization/`.

**Commit (main):** `main: scripts SQL de los esquemas authentication y personal_management`

---

## 6. Fase 4: Gestión de personal (rama `srv-gestion`)

### 6.1 Endpoints (todos exigen token)

| Recurso | Endpoints |
|---|---|
| Personas | `GET /api/usuarios` · `GET /api/usuarios/:id` (con teléfonos y perfiles) · `POST /api/usuarios` · `PUT /api/usuarios/:id` · `DELETE /api/usuarios/:id` |
| Teléfonos | `GET /api/telefonos` · `GET /api/telefonos/usuario/:usuarioId` · `POST /api/telefonos` · `PUT /api/telefonos/:id` · `DELETE /api/telefonos/:id` |
| Redes sociales | `GET /api/redes-sociales` · `POST /api/redes-sociales` · `PUT /api/redes-sociales/:id` · `DELETE /api/redes-sociales/:id` |
| Perfiles sociales | `GET /api/perfiles-sociales` · `GET /api/perfiles-sociales/usuario/:usuarioId` · `POST /api/perfiles-sociales` · `PUT` y `DELETE /api/perfiles-sociales/:redSocialId/:usuarioId` |
| **Extra para reportes** | `GET /api/usuarios/detalle`: todas las personas **activas** con teléfonos y perfiles combinados |

> La ruta `/api/usuarios/detalle` debe declararse **antes** de `/api/usuarios/:id`; si no, Express interpreta `detalle` como un id y responde error.

### 6.2 Reglas de negocio

- Borrado de personas **lógico** (`estado = 0`); los listados muestran solo las activas.
- **Edad calculada** en el servidor desde la fecha de nacimiento; la fecha no puede ser futura.
- Tipos de teléfono: Celular, Fijo, Trabajo u Otro.
- Una persona no puede tener dos perfiles en la misma red social: `409`.
- No se puede eliminar una red social con perfiles asociados: `409`.
- La edad, el estado y la verificación **no se toman de lo que envía el cliente**.

**Prompt 4.1: base, token y modelos**

```text
Lee AGENTS.md. En srv-gestion implementa:
1. config/db.js con el paquete postgres: conexión por DATABASE_URL con SSL; un único pool
   compartido (patrón Singleton implementado por mí, no solo un require); todas las consultas
   califican la tabla con el esquema personal_management.
2. middleware/verificarToken.js: lee Authorization: Bearer <token>, verifica un JWT HS256 con
   JWT_SECRET (paquete jsonwebtoken, algorithms: ['HS256']) y responde 401 con el formato
   { error, detalles } si falta, es falso o expiró. Aplícalo a todas las rutas /api.
3. Modelos con campos privados (#) y getters/setters que validan: Usuario, Telefono, RedSocial,
   PerfilSocial. Los modelos no conocen req ni res.
No hagas todavía los controladores.
```

**Prompt 4.2: personas**

```text
Implementa el recurso Personas (rutas, controlador, service, repository) con las reglas de
AGENTS.md. SQL parametrizado. Borrado lógico, edad calculada en el servidor, fecha de
nacimiento no futura, y la edad y el estado no se aceptan del cuerpo de la petición.
GET /api/usuarios/:id devuelve la persona con sus teléfonos y perfiles sociales (404 si no
existe o está inactiva). Crea GET /api/usuarios/detalle (declarada antes de /:id) que
devuelva todas las personas ACTIVAS con sus teléfonos y perfiles ya combinados.
```

**Prompt 4.3: teléfonos, redes y perfiles**

```text
Implementa teléfonos, redes sociales y perfiles sociales con los endpoints de la tabla.
Mapea 23505 a 409; 23503 al insertar o actualizar a 400; 23503 al borrar a 409. Una persona
no puede tener dos perfiles en la misma red (409). No se borra una red con perfiles
asociados (409). Tipos de teléfono limitados a Celular, Fijo, Trabajo u Otro.
```

**Prompt 4.4: validaciones con cadena de responsabilidad propia**

```text
Crea una cadena de validaciones propia (patrón Chain of Responsibility: clase Validador con
siguiente(), no middleware de Express) que se ejecute antes de cada operación de escritura y
responda 400 indicando el campo que falla en "detalles": textos obligatorios y sin superar el
tamaño de la columna; fecha real y no futura; teléfono de 7 a 15 dígitos (admite + inicial) y
tipo dentro de la lista; direcciones web que empiecen por http:// o https://; identificadores
enteros positivos. Úsala en los controladores o services reales.
```

**Pruebas tú (Postman sobre el despliegue):** sin token → `401`; con token → CRUD de cada recurso; casos `400`, `404` y `409`. Mientras autenticación no exista, genera un token de prueba con el mismo `JWT_SECRET`.

**Commits sugeridos:** `srv-gestion: conexión, JWT y modelos` · `srv-gestion: CRUD de personas` · `srv-gestion: teléfonos, redes y perfiles` · `srv-gestion: cadena de validaciones`.

---

## 7. Fase 5: Autenticación (rama `srv-autenticacion`)

### 7.1 Endpoints mínimos

| Método y ruta | Entrada | Resultado esperado |
|---|---|---|
| `POST /api/auth/registro` | `correo`, `password`, `nombre` | `201` y envío de verificación; `409` si el correo existe |
| `POST /api/auth/verificar` (código) o `GET /api/auth/verificar` (enlace) | `correo` y `codigo`, o `token` | `200`; `400` si es inválido, usado o vencido |
| `POST /api/auth/reenviar-verificacion` | `correo` | `200` (anula la anterior) |
| `POST /api/auth/login` | `correo`, `password` | `200` con token; `401` (mismo mensaje para correo inexistente o clave errada); `403` si la clave es correcta pero la cuenta no está verificada |
| `GET /api/auth/google` y `/google/callback` | — | Redirección a Google y regreso con código de un solo uso |
| `GET /api/auth/facebook` y `/facebook/callback` | — | Redirección a Facebook y regreso con código de un solo uso |
| `POST /api/auth/oauth/token` | `codigo` | `200` con el token; `401` si es inválido, usado o vencido |
| `GET /api/auth/oauth/resultado` | `codigo` | `200` mostrando el código recibido, para probar sin la app |
| `GET /api/auth/perfil` | Token | `200` con datos de la cuenta, sin información sensible |

### 7.2 Registro, verificación y login por correo (B1: 7 pts, B2: 4 pts)

Requisitos:
- Código o enlace **aleatorio, de un solo uso, guardado como hash, con vencimiento** (máximo **15 minutos** para un código y **24 horas** para un enlace). Un código admite máximo **5 intentos**.
- **Reenviar** anula la verificación anterior. Solo una cuenta verificada puede iniciar sesión.
- Contraseña nunca en texto plano: mínimo SHA-256 con sal; recomendado `crypto.scrypt`, `bcrypt` o `Argon2`.
- Si falla el envío, el servicio **informa el error sin detenerse** y se puede pedir el reenvío.
- Envío con **EmailJS** (`@emailjs/nodejs`) **desde el backend**, nunca desde la app. Identificadores y claves en variables de entorno.
- El correo debe llegar a la **bandeja real de cualquier destinatario**.
- Los tres métodos de ingreso entregan el **mismo tipo de JWT** (identificador, correo y vencimiento), HS256, con duración configurable en `JWT_EXPIRES_IN`.

**Prompt 5.1: modelos, hash y JWT**

```text
Lee AGENTS.md. En srv-autenticacion implementa:
- config/db.js (Singleton propio) con tablas calificadas con el esquema authentication.
- Modelo Cuenta con campos privados (#) y validaciones: correo con formato válido, sin espacios
  y guardado en minúsculas; contraseña de mínimo 8 caracteres con mayúscula, minúscula y número;
  nombre obligatorio sin superar el tamaño de la columna. El campo "verificada" no se toma de
  lo que envíe el cliente.
- Servicio de contraseñas con crypto.scrypt (sal aleatoria por cuenta) y comparación con
  crypto.timingSafeEqual.
- Servicio de JWT HS256 que firma con JWT_SECRET, payload { sub: id de la cuenta, correo },
  duración desde JWT_EXPIRES_IN; el mismo token para los 3 métodos de ingreso.
```

**Prompt 5.2: verificación, reenvío, login y perfil**

```text
Implementa registro, verificación (por código con POST), reenvío y login con las respuestas de
la tabla del enunciado.
- Código aleatorio (crypto.randomInt), guardado con hash SHA-256, vence a los 15 minutos, un solo
  uso, máximo 5 intentos. Reenviar anula el código anterior.
- Envío con @emailjs/nodejs desde un módulo aislado. Si el envío falla, la cuenta queda creada,
  el endpoint informa el error y el servicio no se cae.
- Login: 401 con el MISMO mensaje para correo inexistente o clave errada; 403 solo si la clave
  es correcta pero la cuenta no está verificada; 200 con token si todo va bien.
- GET /api/auth/perfil con token, sin hashes ni códigos.
- Observer propio: al registrar una cuenta se emite el evento "cuentaRegistrada" y un
  suscriptor envía el correo (clase EventEmitter propia, no el módulo events de Node).
- Strategy propio para los métodos de ingreso: interfaz común con estrategia de correo ahora
  y espacio para google y facebook; una clase que elige la estrategia según el proveedor.
```

**Pruebas tú:** registrar con un correo **distinto del tuyo** y comprobar que el correo llega a la bandeja real (revisa spam); probar código vencido, código usado, 5 intentos fallidos, reenvío y login sin verificar (`403`). Crea además tu **cuenta de prueba ya verificada** en la base desplegada, usando el flujo real.

### 7.3 OAuth 2.0 con Google y Facebook (B3 y B4: 7 pts cada una)

Requisitos:
- Flujo *Authorization Code* manejado por el backend. Secretos solo en variables de entorno.
- Parámetro **`state` aleatorio**, guardado en la base de datos y comprobado en el *callback*.
- Alcances mínimos: Google `openid email profile`; Facebook `email public_profile`.
- Si la persona cancela, o el proveedor no entrega correo, responder con **error claro** (en Facebook, controlar la cuenta sin correo).
- **Una sola cuenta por correo:** si el correo existe, la identidad del proveedor se **vincula** a esa cuenta; si esa cuenta no estaba verificada, se **anula su contraseña**.
- El *callback* redirige a `APP_REDIRECT_URL` con un **código de un solo uso** (vence en máximo 5 minutos). El cliente lo cambia por el JWT en `POST /api/auth/oauth/token`. **El JWT nunca viaja en la URL.**
- En la entrega, `APP_REDIRECT_URL` apunta a `/api/auth/oauth/resultado`. Para la revisión en clase se cambia al enlace profundo de la app.
- Direcciones de retorno a registrar: `https://<tu-auth>/api/auth/google/callback` y `https://<tu-auth>/api/auth/facebook/callback`.

**Prompt 5.3: Google y Facebook con Strategy y Adapter**

```text
Implementa el ingreso con Google y Facebook con fetch (sin Passport):
- Agrega las estrategias google y facebook al Strategy existente.
- Adapter propio: convierte el perfil de cada proveedor a { idExterno, correo, nombre }.
- /google y /facebook generan un state aleatorio, lo guardan en authentication.oauth_states con
  vencimiento y redirigen al proveedor con los alcances mínimos. Las direcciones de retorno se
  arman con PUBLIC_BASE_URL.
- Los callback validan el state (existente, no usado, no vencido) y lo marcan usado; controlan
  el error o la cancelación del usuario; intercambian el código por el token del proveedor;
  obtienen el perfil; si no hay correo, responden con un error claro.
- Una sola cuenta por correo: si existe, vincula la identidad; si esa cuenta no estaba verificada,
  anula su password; si no existe, la crea ya verificada.
- Generan un código de un solo uso (hash en BD, vence en 5 minutos) y redirigen a
  APP_REDIRECT_URL?codigo=... El JWT nunca va en la URL.
- POST /api/auth/oauth/token cambia el código por el JWT (401 si es inválido, usado o vencido).
- GET /api/auth/oauth/resultado muestra el código recibido.
Los secretos vienen de variables de entorno.
```

**Tú:** registrar las direcciones de retorno HTTPS; probar el flujo completo desde el navegador; probar cancelación, `state` inválido, correo ya existente (vinculación) y cuenta de Facebook sin correo. Si un proveedor no acepta `http://localhost`, prueba contra el despliegue o usa un túnel HTTPS.

**Commits sugeridos:** `srv-autenticacion: modelos, hash y JWT` · `srv-autenticacion: registro, verificación y login` · `srv-autenticacion: OAuth con Google` · `srv-autenticacion: OAuth con Facebook`.

---

## 8. Fase 6: Reportes (rama `srv-reportes`)

### 8.1 Requisitos

- `GET /api/reportes/personas`, **protegido con token**, responde un PDF.
- Obtiene los datos **por HTTPS** desde gestión, **reenviando el token del usuario**. **No** se conecta a la base de datos. La URL pública de gestión va en `GESTION_URL`.
- PDF con un **paquete de npm** instalado con `npm install` y declarado en `dependencies` (por ejemplo `pdfkit`, `pdfmake` o `puppeteer`). No se acepta construir el PDF a mano ni copiar código de una librería. El README indica el paquete y el comando de instalación. (`puppeteer` puede exigir configuración adicional al desplegar; `pdfkit` es más sencillo.)
- Contenido: título, fecha y hora de generación, **correo de la cuenta que lo pidió** (se toma del token) y total de personas.
- **Todas las personas activas**: nombre completo, fecha de nacimiento, edad y ciudad.
- Teléfonos (número, tipo, activo) y perfiles sociales (nombre de la red y dirección). Quien no tenga aparece con **“Sin registros”**.
- Paginación **“Página X de Y”**, tildes y eñes correctas, ningún texto cortado ni superpuesto.
- Encabezados `Content-Type: application/pdf` y `Content-Disposition: attachment; filename="reporte_personas_AAAA-MM-DD.pdf"`.
- Sin token válido → `401`. Si gestión no responde → `502` o `503` en JSON, **nunca un PDF incompleto**. Sin personas → un PDF que lo indique.
- No guardar archivos en el servidor: se genera el PDF y se envía directo.

**Prompt 6.1: reportes con Facade y Decorator**

```text
Lee AGENTS.md. En srv-reportes implementa GET /api/reportes/personas protegida con el mismo
middleware verificarToken (JWT HS256 con JWT_SECRET, algorithms: ['HS256']).
- Cliente de gestión: obtiene los datos por HTTPS desde GESTION_URL (variable de entorno),
  usando GET /api/usuarios/detalle y reenviando el header Authorization del usuario.
  Decorator propio con tiempo de espera de al menos 60 segundos (Render gratuito tarda cerca de
  un minuto en despertar) y un reintento. Si gestión no responde, responde 502 o 503 con
  { error, detalles } y nunca un PDF.
- Facade: clase GeneradorReporte con generarReporte(personas, correoUsuario) que organiza los
  datos y dibuja el PDF. El correoUsuario sale del payload del token.
- PDF con pdfkit (npm install pdfkit, en dependencies): título, fecha y hora de generación,
  correo de quien lo pidió, total de personas; por cada persona activa nombre completo, fecha de
  nacimiento, edad y ciudad; sus teléfonos (número, tipo, activo) y perfiles (red y URL);
  "Sin registros" si no tiene; paginación "Página X de Y" con bufferPages; sin textos cortados
  ni superpuestos; cuida saltos de página, tildes y eñes.
- Si no hay personas, genera un PDF que lo indique.
- Cabeceras Content-Type: application/pdf y
  Content-Disposition: attachment; filename="reporte_personas_AAAA-MM-DD.pdf".
  Envía el PDF directo, sin guardarlo en disco. Reportes no tiene conexión a base de datos.
```

**Tú:** descargar el PDF **desde la nube** y revisarlo: tildes, eñes, paginación, personas sin teléfonos o perfiles, textos cortados. Guardar un PDF de ejemplo para `docs/reporte_ejemplo.pdf`, generado por el sistema **desplegado**.

**Commits sugeridos:** `srv-reportes: cliente de gestión con reintentos` · `srv-reportes: PDF con pdfkit` · `srv-reportes: errores y paginación`.

---

## 9. Fase 7: Calidad transversal

### 9.1 Patrones de diseño (E1, E2, E3: 12 pts, mínimo 3 distintos)

Cada patrón debe estar **implementado por ti**, **usado en el flujo real** y justificado en el README. **No cuentan** lo que trae una librería (`app.use` de Express, estrategias de Passport) ni el código de las clases 10 y 11 copiado sin cambios.

| Patrón | Servicio | Archivo (completar al terminar) | Problema que resuelve |
|---|---|---|---|
| Strategy | srv-autenticacion | `src/services/estrategias/...` | Un método de ingreso por estrategia |
| Adapter | srv-autenticacion | `src/adapters/...` | Unificar el perfil de Google y Facebook |
| Observer | srv-autenticacion | `src/events/...` | Enviar el correo al registrar una cuenta |
| Singleton | los 3 servicios | `src/config/db.js` | Un solo pool de conexiones |
| Chain of Responsibility | srv-gestion | `src/validators/...` | Cadena de validaciones antes de escribir |
| Facade | srv-reportes | `src/services/GeneradorReporte.js` | Consulta, organiza y dibuja el PDF |
| Decorator | srv-reportes | `src/services/...` | Reintentos y espera en llamadas entre servicios |
| Repository | srv-gestion | `src/repositories/...` | Aislar el SQL |

Estos patrones ya están pedidos en los prompts. Deja margen: con 5 o más implementados, si alguno se considera forzado igual quedan tres válidos y **distintos**. El **Singleton** (pool de conexiones) es el más fácil de considerar débil: no lo cuentes como uno de tus tres.

### 9.2 Validación de datos (F1: 4 pts)

Todo dato se valida en el servidor, con `400` y el campo que falla. Mínimo:

| Dato | Regla |
|---|---|
| Correo | Formato válido; se guarda sin espacios y en minúsculas |
| Contraseña | Mínimo 8 caracteres, con mayúscula, minúscula y número |
| Textos (nombres, ciudad, red) | Obligatorios cuando corresponda y sin superar el tamaño de la columna |
| Fecha de nacimiento | Fecha real y no futura |
| Teléfono y tipo | 7 a 15 dígitos (admite `+` inicial); tipo dentro de la lista |
| Direcciones web | Empiezan por `http://` o `https://` |
| Identificadores | Enteros positivos |
| Campos calculados o de control | Edad, estado de la persona y verificación de la cuenta **no** vienen del cliente |

### 9.3 Encapsulamiento (F2: 4 pts)

Clases del dominio con campos privados `#` y getters/setters que validan; respuestas sin contraseñas, hashes, códigos ni secretos; controladores sin SQL; modelos sin `req` ni `res`; SQL siempre con parámetros; ningún secreto en el repositorio.

### 9.4 Gestión de errores (F3: 4 pts)

`try/catch` en base de datos, correo, proveedores OAuth, llamadas entre servicios y generación del PDF; manejador central con el formato `{ "error", "detalles": [] }` en los **tres** servicios; ninguna traza ni SQL al cliente (el detalle se registra en el servidor); un error en una petición no detiene el servicio.

**Prompt 7.1: revisión transversal (por servicio)**

```text
Revisa el servicio completo contra AGENTS.md y esta lista, y corrige lo que falte sin cambiar
la funcionalidad: (1) ningún controlador tiene SQL; (2) ningún modelo usa req/res; (3) toda
consulta usa parámetros; (4) ninguna respuesta incluye hash, código, contraseña o secreto;
(5) todo error pasa por el manejador central y respeta { error, detalles }; (6) ningún error
expone traza ni SQL; (7) validaciones con 400 y nombre del campo; (8) no hay secretos en el
código; (9) handlers async protegidos (Express 5 o asyncHandler); (10) 404 y JSON mal formado
responden con el mismo formato. Dame la lista de cambios hechos.
```

---

## 10. Fase 8: Integración, documentación y entrega

### 10.1 Listo para React Native (G1: 3 pts)

- Respuestas JSON (excepto el PDF y las redirecciones OAuth).
- Sesión por `Authorization: Bearer <token>`, sin cookies.
- Mismo formato de error en los tres servicios.
- Direcciones, CORS y `APP_REDIRECT_URL` por variables de entorno.
- Tabla de endpoints en el README y **colección de Postman** con variables para las direcciones y el token.

**Prompt 10.1: colección de Postman**

```text
Genera una colección de Postman (v2.1, JSON) con variables {{auth_url}}, {{gestion_url}},
{{reportes_url}} y {{token}}, cuyos valores por defecto apunten a las direcciones DESPLEGADAS
(te las doy abajo). Incluye casos correctos de los tres servicios y casos de error: sin token,
token falso, datos inválidos, correo duplicado, 409 por relaciones, login sin verificar.
Que el login guarde el token en {{token}} con un script de test.
URLs: <<auth>>, <<gestion>>, <<reportes>>.
```

### 10.2 README en `main` (G2)

Debe incluir (todo lo que pide la sección 10 del enunciado):
- [ ] Descripción y **diagrama** de la arquitectura.
- [ ] **Rama, plataforma y dirección pública** de cada servicio.
- [ ] **Instalación local** y **pasos de despliegue**.
- [ ] **Variables de entorno** de cada servicio.
- [ ] Configuración de **Google y Facebook** (direcciones de retorno) y de **EmailJS** (plantilla y variables).
- [ ] **Tabla de endpoints** de los tres servicios.
- [ ] **Tabla de patrones**: patrón, servicio y archivo, problema que resuelve, justificación.
- [ ] **Paquete usado para el PDF** y comando de instalación.

**Prompt 10.2:**

```text
Escribe el README.md de la rama main con todas las secciones de esta lista. Usa estos datos
reales: <<URLs públicas, plataforma, patrones y archivos, variables de entorno>>. No inventes
URLs ni valores. Incluye el diagrama de arquitectura en Mermaid.
```

### 10.3 Evidencias en `docs/evidencias/` (sin secretos visibles)

- [ ] Despliegue de **cada servicio con su rama** (3 capturas).
- [ ] **Registro** y **correo de verificación recibido**.
- [ ] **Ingreso con Google**.
- [ ] **Ingreso con Facebook**.
- [ ] Una operación de **cada recurso** (personas, teléfonos, redes sociales, perfiles sociales).
- [ ] **Errores controlados**.
- [ ] **Reporte descargado**.
- [ ] Revisa que no se vean claves, tokens, `.env` ni direcciones con códigos.

### 10.4 Estructura final de `main`

```
main
├── README.md
├── parametrization/   (scripts SQL de los dos esquemas, con datos ficticios)
├── postman/           (colección exportada, apuntando al despliegue)
└── docs/
    ├── evidencias/
    └── reporte_ejemplo.pdf   (generado por el sistema desplegado)
```

Cada rama de servicio: `package.json`, `.env.example`, `.gitignore` y `src/` en la raíz.

---

## 11. Prompts de rescate

**Funciona en local pero falla en la nube:**
```text
Funciona en local pero falla en <<Render/Vercel>> con este error: <<mensaje sin secretos>>.
No cambies nada aún: dime las causas probables (puerto, variables de entorno, SSL, pooler,
prepare: false, estado en memoria entre instancias) y cómo comprobar cada una.
```

**Codex rompe una regla:**
```text
Eso rompe la regla <<cuál>> de AGENTS.md (por ejemplo: Supabase Auth, estado en memoria,
SQL concatenado, JWT en la URL). Reescríbelo respetándola.
```

**Una consulta de MySQL falla en PostgreSQL:**
```text
Esta consulta venía de MySQL y falla en PostgreSQL: <<consulta y error>>. Recuerda: sin
comillas dobles los nombres pasan a minúsculas, usa RETURNING en lugar de insertId, y revisa
los alias de las columnas al leer cada fila.
```

---

## 12. Lista final antes de enviar

**Entrega (sección 10 del enunciado):**
- [ ] Enlace del repositorio **accesible para el instructor**, con las **cuatro ramas**.
- [ ] Las **tres direcciones públicas** desplegadas.
- [ ] **Cuenta de prueba ya verificada** (correo y contraseña) enviada **por un medio privado**, nunca en el repositorio.
- [ ] Historial de **commits progresivo** con mensajes descriptivos (no un solo commit final).

**Verificaciones:**
- [ ] Los 3 servicios responden `GET /` en su dirección pública, desplegados desde su propia rama.
- [ ] `git ls-tree -r --name-only` de cada rama de servicio muestra **solo** su microservicio.
- [ ] Ningún `.env` ni secreto en el repositorio (`git log -p` sin claves; revisa también el `.env.example`).
- [ ] Registro → correo real recibido → verificación → login funciona con un correo ajeno.
- [ ] Google y Facebook funcionan en la nube y entregan el mismo tipo de JWT.
- [ ] El token de autenticación abre gestión y reportes; sin token responden `401`.
- [ ] El PDF descargado desde la nube cumple la sección 8.1.
- [ ] Postman exportado apunta a las direcciones desplegadas.
- [ ] README completo (sección 10.2) y evidencias sin secretos.
- [ ] `docs/reporte_ejemplo.pdf` generado por el sistema desplegado.
- [ ] Entrega hecha **antes del viernes 4 de diciembre, 11:59 p. m.**

**Antes de la revisión en clase con el otro instructor (React Native):**
- [ ] El proyecto de Supabase **no está pausado**.
- [ ] Los tres servicios siguen activos hasta que termine la revisión.
- [ ] Abrir la dirección de cada servicio para **despertarlo** (Render suspende tras 15 minutos sin tráfico y tarda cerca de un minuto en volver).
- [ ] Cambiar `APP_REDIRECT_URL` al enlace profundo de la app (por ejemplo `miapp://auth`).
- [ ] Tener a mano las cuentas de Google, Facebook y correo.

---

## 13. Matriz de cumplimiento: los 25 criterios de la rúbrica

Marca cada criterio cuando lo hayas **comprobado en el despliegue**.

| Criterio | Pts | Fase | Cómo se comprueba | ✔ |
|---|---:|---|---|:-:|
| **A1** Tres servicios independientes por capas | 4 | 1, 2 | Cada uno con su `package.json`, variables, `npm start` y capas respetadas | ☐ |
| **A2** Separación de datos | 3 | 5, 6, 8 | Cada esquema lo usa un solo servicio; reportes sin conexión a BD; cada servicio verifica el token | ☐ |
| **A3** Una rama por microservicio | 4 | 1 | `main` + 3 ramas; cada rama solo con su servicio; se despliega la rama propia; sin fusiones | ☐ |
| **A4** Despliegue funcional | 7 | 2 | Los 3 responden en HTTPS, con base en Supabase; funcionan registro, ingreso, CRUD y reporte | ☐ |
| **A5** Comunicación entre servicios | 4 | 4, 6 | Token de auth aceptado por gestión y reportes; reportes → gestión por HTTPS; URLs en variables; demora o caída controlada | ☐ |
| **B1** Registro y verificación de correo | 7 | 7.2 | EmailJS desde backend; hash, vencimiento, un uso, 5 intentos, reenvío, bloqueo sin verificar; llega a cualquier bandeja | ☐ |
| **B2** Login por correo y JWT | 4 | 7.2 | Hash con sal; JWT con vencimiento; `401` y `403`; perfil sin datos sensibles | ☐ |
| **B3** OAuth con Google | 7 | 7.3 | `state`, crea o vincula, código de un solo uso, JWT fuera de la URL, cancelación controlada | ☐ |
| **B4** OAuth con Facebook | 7 | 7.3 | Igual que B3 + cuenta sin correo controlada | ☐ |
| **C1** Personas | 4 | 4 | CRUD, borrado lógico, edad calculada, detalle con teléfonos y perfiles | ☐ |
| **C2** Teléfonos | 2 | 4 | CRUD, consulta por persona, tipos controlados | ☐ |
| **C3** Redes y perfiles | 4 | 4 | CRUD de ambos, relaciones correctas, `409` | ☐ |
| **C4** Protección con JWT | 2 | 4 | Todas las rutas `/api` exigen token de correo, Google o Facebook | ☐ |
| **D1** Obtención de datos | 3 | 6 | Datos de gestión por HTTPS; personas, teléfonos y perfiles bien unidos | ☐ |
| **D2** Contenido del PDF | 5 | 6 | Todo lo de la sección 8.1; paginación; tildes y eñes | ☐ |
| **D3** Descarga y errores | 2 | 6 | Encabezados correctos; `401`; `502/503` en JSON; PDF vacío si no hay personas | ☐ |
| **D4** Paquete de npm | 2 | 6 | Paquete en `dependencies`, documentado y funcionando en la nube | ☐ |
| **E1** Primer patrón | 4 | 9.1 | Implementado por ti, en el flujo real, justificado en el README | ☐ |
| **E2** Segundo patrón (distinto) | 4 | 9.1 | Igual que E1 | ☐ |
| **E3** Tercer patrón (distinto) | 4 | 9.1 | Igual que E1 | ☐ |
| **F1** Validación de datos | 4 | 9.2 | Reglas de la tabla 9.2 en los 3 servicios, con `400` y el campo | ☐ |
| **F2** Encapsulamiento y datos protegidos | 4 | 9.3 | `#`, capas separadas, respuestas sin datos sensibles, SQL parametrizado, sin secretos en el repositorio | ☐ |
| **F3** Gestión de errores | 4 | 9.4 | `try/catch`, manejador central, códigos correctos, sin detalle interno | ☐ |
| **G1** Listo para React Native | 3 | 10.1 | Formato uniforme, endpoints documentados, retorno configurable, Postman contra el despliegue | ☐ |
| **G2** Repositorio y entregables | 2 | 10.2–10.4 | README reproducible, SQL, `.env.example`, evidencias, PDF de ejemplo, commits progresivos | ☐ |
| **Total** | **100** | | A 22 · B 25 · C 12 · D 12 · E 12 · F 12 · G 5 | |

Resultado: 90–100 Aprobado sobresaliente · 70–89 Aprobado · 1–69 No aprobado.

### Condiciones del enunciado y qué consecuencia tienen

| Si ocurre | Consecuencia según el enunciado |
|---|---|
| Un servicio no funciona desplegado | Los criterios que dependen de él: máximo nivel *Parcial* |
| Autenticación resuelta con Supabase Auth | B1 a B4 **no suman puntos** |
| Contraseña guardada en texto plano | B2 en *Deficiente* |
| Secretos en el repositorio, o SQL con valores concatenados | F2 en *Deficiente* |
| Reportes lee la base de datos directamente | D1 en *Deficiente* (y puede afectar A2) |
| Reportes construye el PDF a mano o no usa paquete de npm | D4 en 0 |
| Correo con un servicio distinto de EmailJS, o que no llega a cualquier bandeja | B1 en *Parcial* |
| JWT en la URL, falta `state`, cuentas duplicadas o cancelación sin controlar | B3 y B4 en *Parcial* |
| Base de datos que no está en Supabase | A4 en *Parcial* |
| Todo el código en una sola rama, o ramas mezcladas | A3 en *Deficiente* o *Parcial* |
| `state`, códigos o intentos solo en memoria | No lo penaliza por nombre, pero falla con varias instancias o reinicios (guárdalos en la BD) |
| Copia entre aprendices | Se trata según el Reglamento del Aprendiz SENA |
