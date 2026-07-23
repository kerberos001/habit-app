# Habit App

Property management platform for residential communities (HOAs / condominiums). Habit centralizes authentication, configuration, resident and unit management, unit-to-resident assignments, and asynchronous audit logging — with a roadmap for billing, payments, assemblies, and file attachments.

## Overview

Habit follows a **microservices architecture** with a single React frontend and an API Gateway as the public REST entry point. Internal services communicate via **Redis pub/sub** (request/response) and **RabbitMQ** (async events).

```
┌──────────────────────────────────────────────────────────────────┐
│  Web (React + Vite + Zustand + Tailwind CSS)                     │
└───────────────────────────────┬──────────────────────────────────┘
                                │ HTTPS / REST
                                ▼
┌──────────────────────────────────────────────────────────────────┐
│  API Gateway (NestJS)  ◄──►  Redis (token blocklist / transport) │
└───┬──────────────┬──────────────────┬────────────────────────────┘
    │ Redis        │ Redis            │ Redis
    ▼              ▼                  ▼
 Auth Service   Core Service    Residents Service
 (JWT + RBAC)   (i18n + config)  (units + residents + assignments)
    │              │                  │
    │              │                  │ RabbitMQ (async events)
    │              │                  ▼
    │              │           Audit Service
    │              │           (change logs)
    └──────────────┴──────────────────┘
                   │
                   ▼
            PostgreSQL (habit_db)
    schemas: auth | core | residents | audit
```

### Current status

| Module | Status | Description |
|--------|--------|-------------|
| Auth Service | Implemented | JWT login, roles, permissions (RBAC), users & roles modules |
| Core Service | Implemented | Parametric configs and i18n dictionary |
| Residents Service | Implemented | Houses/units CRUD, residents CRUD, unit-resident assignments |
| Audit Service | Implemented | Consumes RabbitMQ events and persists change logs |
| API Gateway | Implemented | Auth proxy, residents proxy, JWT guard, Redis integration |
| Web Frontend | Implemented | Login, dashboard, properties module (3 tabs) |
| Finance Service | Planned | Charges, payments, amenity reservations |
| Files Service | Planned | S3 attachments for payments and justifications |

### Recent features

- **Unit assignments** — Link owners/tenants to houses with full CRUD (`unit_residents`), exposed at `/residents/assignments`.
- **Properties module (UI)** — Tabbed interface: Residents, Residential Units, Unit Assignments (drag-and-drop linking).
- **Resident filters** — Search by name/document/phone; filter by type (`OWNER` / `TENANT`) and status (active/inactive based on assignments).
- **Audit trail (async)** — Residents Service emits `record_audit_log` events via RabbitMQ on update/delete; Audit Service persists them to `audit.change_logs`.
- **House-based model** — Residential units use `block` + `house_number` (instead of tower/apartment) with area coefficients.

## Tech stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React 19, Vite, TypeScript, Zustand, Tailwind CSS, React Hook Form, Zod, Axios |
| API Gateway | NestJS 11, JWT, Redis, class-validator |
| Microservices | NestJS 11, Prisma 6, Redis transport, RabbitMQ (amqplib) |
| Infrastructure | PostgreSQL 16, Redis 7, RabbitMQ 3 |
| Containers | Docker Compose |

## Project structure

```
habit-app/
├── channels/
│   └── web/                              # React frontend
│       └── src/
│           ├── components/properties/    # Residents, units, assignments UI
│           ├── services/                 # API clients
│           └── store/                    # Zustand stores (auth, i18n, config)
├── microservices/
│   ├── habit-api-gateway/                # Public REST entry point
│   ├── habit-auth-service/               # Authentication & RBAC
│   ├── habit-core-service/               # Config & internationalization
│   ├── habit-residents-service/          # Units, residents, assignments, audit events
│   └── habit-audit-service/              # Async change log consumer
├── docker-compose.yml                    # PostgreSQL, Redis, RabbitMQ
└── init.sql                              # Database schema bootstrap
```

## Prerequisites

- Node.js 20+
- npm
- Docker & Docker Compose

## Getting started

### 1. Start infrastructure

```bash
docker compose up -d
```

| Service | Port | Purpose |
|---------|------|---------|
| PostgreSQL | 5432 | Shared database (`habit_db`) |
| Redis | 6379 | Microservice transport & token blocklist |
| RabbitMQ | 5672 / 15672 | Async audit events (management UI on 15672) |

The `init.sql` script creates the `auth`, `core`, `residents`, and `audit` schemas on first boot.

### 2. Configure environment variables

```bash
cp microservices/habit-api-gateway/.env.example microservices/habit-api-gateway/.env
cp microservices/habit-auth-service/.env.example microservices/habit-auth-service/.env
cp microservices/habit-core-service/.env.example microservices/habit-core-service/.env
cp microservices/habit-residents-service/.env.example microservices/habit-residents-service/.env
cp microservices/habit-audit-service/.env.example microservices/habit-audit-service/.env
```

### 3. Install dependencies and generate Prisma clients

```bash
cd microservices/habit-auth-service && npm install && npm run prisma:generate
cd ../habit-core-service && npm install && npm run prisma:generate
cd ../habit-residents-service && npm install && npm run prisma:generate
cd ../habit-audit-service && npm install && npm run prisma:generate
cd ../habit-api-gateway && npm install
```

### 4. Start backend services

Open separate terminals (order matters: infrastructure first, then audit, then the rest):

```bash
# Audit microservice (must be running to consume RabbitMQ events)
cd microservices/habit-audit-service && npm run start:dev

# API Gateway (port 3000)
cd microservices/habit-api-gateway && npm run start:dev

# Auth microservice
cd microservices/habit-auth-service && npm run start:dev

# Core microservice
cd microservices/habit-core-service && npm run start:dev

# Residents microservice
cd microservices/habit-residents-service && npm run start:dev
```

### 5. Start the frontend

```bash
cd channels/web
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Database schemas

PostgreSQL uses logical schemas within a single database:

| Schema | Tables | Owner service |
|--------|--------|---------------|
| **auth** | users, roles, permissions, role_permissions | habit-auth-service |
| **core** | parametric_configs, i18n_dictionary | habit-core-service |
| **residents** | residential_units, residents, unit_residents | habit-residents-service |
| **audit** | change_logs | habit-audit-service |

Each microservice connects via Prisma with a schema-specific `DATABASE_URL`.

### Domain model highlights

- **Residential units** — Identified by `block` + `house_number`, with an `area_coefficient` for future billing.
- **Residents** — `OWNER` or `TENANT`; optionally linked to an auth user via `user_id`.
- **Unit residents** — Many-to-many link with `start_date`, `end_date`, and `is_active` flag.
- **Change logs** — JSON snapshots of `old_values` / `new_values` per entity action.

## API overview (Gateway)

All endpoints require a valid JWT unless noted. Base URL: `http://localhost:3000`.

| Area | Methods | Path |
|------|---------|------|
| Auth | POST | `/auth/login` |
| Residents | GET, POST, PATCH, DELETE | `/residents` |
| Units | GET, POST, PATCH, DELETE | `/residents/units` |
| Assignments | GET, POST, PATCH, DELETE | `/residents/assignments` |
| Config | GET | `/core/configs` |
| i18n | GET | `/core/i18n` |

## Event-driven audit flow

1. A mutating action runs in **Residents Service** (e.g. update or delete resident).
2. The service emits a `record_audit_log` event to the **`audit_queue`** RabbitMQ queue (fire-and-forget).
3. **Audit Service** consumes the event and inserts a row into `audit.change_logs`.
4. Audit failures do not block the primary operation — logging is asynchronous by design.

```
Residents Service ──(RabbitMQ: audit_queue)──► Audit Service ──► audit.change_logs
```

## Security model

1. The frontend sends credentials to the API Gateway.
2. The Auth Service validates credentials and returns a signed JWT with role/permission claims.
3. The Gateway validates tokens against a Redis blocklist and enforces RBAC before proxying to internal services.
4. Synchronous inter-service calls use Redis pub/sub; audit events use RabbitMQ.

## Roadmap

1. **Platform core** — Auth, i18n, RBAC, API Gateway *(done)*
2. **Properties & residents** — Units, owners, tenants, assignments *(done)*
3. **Audit logging** — Async change logs via RabbitMQ *(done — residents update/delete)*
4. **Billing engine** — Recurring charges, amenity reservations
5. **Payments** — Payment approval, receipts, file attachments
6. **Assemblies** — Meeting attendance, fines, justifications

## Development notes

- This is a **monorepo** — all services live in a single repository.
- Remove nested `.git` folders under `microservices/` if migrating from standalone repos.
- Never commit `.env` files. Use `.env.example` as a template.
- Default Docker credentials in `docker-compose.yml` and `.env.example` are for **local development only**.
- RabbitMQ management UI: [http://localhost:15672](http://localhost:15672) (guest / guest).

## License

Private / UNLICENSED — see individual `package.json` files.
