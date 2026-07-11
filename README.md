# Gestor de Tareas — Sistema A

Aplicación web de gestión de tareas, parte del proyecto de curso **Desarrollo de Software Seguro (UDLA)**. Cuando una tarea se marca como completada, el backend cifra un evento con **HashiCorp Vault (Transit)** y lo envía a **Sistema B (Panel de Productividad)**, que lo desencripta y actualiza un dashboard de estadísticas.

Este sistema no implementa autenticación ni cifrado propios: delega SSO/2FA/roles a **Keycloak** y usa **Vault Transit** como KMS centralizado. Ambos servicios corren en infraestructura compartida con Sistema B y deben estar levantados antes de correr esta app.

## Arquitectura

```
frontend/   React + Vite (puerto 3002)
backend/    Node.js + Express (puerto 3001)
```

El backend sigue capas delgadas:

```
routes/ → controllers/ → services/ → repositories/
```

- `repositories/` — acceso a persistencia (lowdb, `backend/data/db.json`).
- `services/` — lógica de negocio, incluyendo `encryptionService.js` (cifrado vía Vault Transit) y el envío del evento a Sistema B.
- `controllers/` — HTTP puro.
- `middleware/auth.js` — valida el JWT de Keycloak contra JWKS en cada request.

## Interfaz (frontend)

La UI usa **Tailwind CSS cargado vía CDN** (`cdn.tailwindcss.com`, configurado inline en `frontend/index.html`) más las fuentes de Google Fonts **Inter** (texto) y **Poppins** (encabezados), sobre una paleta `navy`/`accent` definida en ese mismo archivo.

- Listas de tareas (`TaskList`, `AdminTaskList`) rediseñadas como tarjetas con badge de estado (`Pendiente` / `Completada`) y estado vacío ilustrado.
- Encabezado (`App.jsx`) responsivo, con badge "Admin" visible solo en la vista de administrador.
- `AdminTaskList` sigue mostrando `user_id` (sub de Keycloak) sin filtrar, como evidencia de RBAC (ver sección API).

> Nota de alcance: usar el CDN de Tailwind en `index.html` es válido para esta entrega académica, pero implica una dependencia de red externa en tiempo de carga (no apta para producción real ni para entornos sin acceso a internet).

## Requisitos previos

Infraestructura central (repo aparte, ya debe estar corriendo):

- **Keycloak** — SSO/2FA/roles (realm `plataforma-integrada`)
- **Vault** — Transit engine habilitado con la clave `plataforma-key`
- **OpenLDAP** — federación de usuarios

Además:

- Node.js 18+
- Sistema B corriendo (para recibir los eventos de tareas completadas)

## Instalación y ejecución

### Backend

```bash
cd backend
npm install
cp .env.example .env   # completar con los valores reales de tu entorno
npm run dev             # http://localhost:3001
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env   # completar con los valores reales de tu entorno
npm run dev              # http://localhost:3002
```

## Variables de entorno

### `backend/.env`

| Variable | Descripción |
|---|---|
| `KEYCLOAK_URL` | URL del servidor Keycloak |
| `KEYCLOAK_REALM` | Realm compartido con Sistema B |
| `KEYCLOAK_CLIENT_ID` | Client ID de este sistema en Keycloak |
| `VAULT_ADDR` | URL del servidor Vault |
| `VAULT_TOKEN` | Token de Vault |
| `VAULT_TRANSIT_KEY` | Nombre de la clave Transit usada para cifrar |
| `SISTEMA_B_URL` | URL base de Sistema B |
| `FRONTEND_ORIGIN` | Origen permitido para CORS |
| `PORT` | Puerto del backend (3001) |

### `frontend/.env`

| Variable | Descripción |
|---|---|
| `VITE_KEYCLOAK_URL` | URL del servidor Keycloak |
| `VITE_KEYCLOAK_REALM` | Realm compartido con Sistema B |
| `VITE_KEYCLOAK_CLIENT_ID` | Client ID de este sistema en Keycloak |
| `VITE_API_URL` | URL base del backend |

Ninguno de estos archivos `.env` se versiona (ver `.gitignore`). Usar siempre `.env.example` como plantilla.

## API

Todas las rutas (excepto `/api/health`) requieren JWT de Keycloak, validado vía JWKS. La ruta `/api/tasks/all` además requiere el rol de realm `admin` (RBAC).

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/health` | Estado del servicio |
| GET | `/api/tasks` | Lista tareas del usuario [role: `user`] |
| GET | `/api/tasks/all` | Lista tareas de todos los usuarios [role: `admin`] |
| POST | `/api/tasks` | Crea una tarea [role: `user`] |
| PATCH | `/api/tasks/:id/complete` | Marca tarea completada → cifra y envía evento a Sistema B [role: `user`] |
| DELETE | `/api/tasks/:id` | Elimina una tarea [role: `user`] |

`GET /api/tasks/all` es de solo lectura y demuestra RBAC en la app: protegido por `middleware/requireAdmin.js`, que valida el rol `admin` en `req.auth.realm_access.roles`. Sin ese rol responde `403`. En el frontend, el botón correspondiente solo aparece si el token decodificado (`keycloak.tokenParsed`) incluye el rol `admin`.

## Integración con Sistema B

Al completar una tarea, el backend cifra el siguiente payload con Vault Transit y lo envía a Sistema B:

```json
{
  "event_type": "task_completed",
  "task_id": "uuid",
  "user_id": "keycloak-sub-uuid",
  "username": "string",
  "title": "string",
  "completed_at": "ISO-8601 UTC"
}
```

El texto plano nunca se transmite; solo el `ciphertext` resultante. Una respuesta no-2xx de Sistema B se loggea como fallo de entrega, sin reintentos automáticos ni bloqueo de la UI (la tarea ya quedó marcada como completada localmente).

> Detalle completo del contrato, manejo de códigos de respuesta y reglas de coordinación con Sistema B: ver `CLAUDE.local.md` (no versionado). Cualquier cambio a este contrato debe coordinarse con el equipo de Sistema B antes de implementarse.

## Notas de alcance

- Persistencia local con lowdb (`backend/data/db.json`) — sin base de datos externa.
- Sin colas ni reintentos automáticos robustos: se prioriza simplicidad sobre resiliencia (alcance académico).
- Auth y cifrado delegados por completo a Keycloak y Vault — este sistema no reimplementa ninguno de los dos.
