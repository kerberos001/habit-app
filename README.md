# Habit App

Property management platform for residential communities (HOAs / condominiums). Habit centralizes authentication, configuration, resident and unit management, and is designed to grow into billing, payments, assemblies, and audit workflows.

## Overview

Habit follows a **microservices architecture** with a single React frontend and an API Gateway that routes requests to backend services over Redis pub/sub.

```
┌─────────────────────────────────────────────────────────────┐
│  Web (React + Vite + Zustand + Tailwind CSS)                │
└──────────────────────────────┬──────────────────────────────┘
                               │ HTTPS / REST
                               ▼
┌─────────────────────────────────────────────────────────────┐
│  API Gateway (NestJS)  ◄──►  Redis (sessions / token blocklist)│
└───┬──────────────┬──────────────────┬───────────────────────┘
    │ Redis        │ Redis            │ Redis
    ▼              ▼                  ▼
 Auth Service   Core Service    Residents Service
 (JWT + RBAC)   (i18n + config)  (units + residents)
    │              │                  │
    └──────────────┴──────────────────┘
                   │
                   ▼
            PostgreSQL (habit_db)
         schemas: auth | core | residents
```

### Current status

| Module | Status | Description |
|--------|--------|-------------|
| Auth Service | Implemented | JWT login, roles, and permissions (RBAC) |
| Core Service | Implemented | Parametric configs and i18n dictionary |
| Residents Service | Implemented | Residential units and resident CRUD |
| API Gateway | Implemented | Auth proxy, JWT guard, Redis integration |
| Web Frontend | Implemented | Login, dashboard, properties & residents UI |
| Finance Service | Planned | Charges, payments, reservations |
| Audit & Files Service | Planned | Attachments, change logs |

## Tech stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React 19, Vite, TypeScript, Zustand, Tailwind CSS, React Hook Form, Zod |
| API Gateway | NestJS 11, JWT, Redis, class-validator |
| Microservices | NestJS 11, Prisma 6, Redis transport |
| Infrastructure | PostgreSQL 16, Redis 7, RabbitMQ 3 (prepared for async events) |
| Containers | Docker Compose |

## Project structure

```
habit-app/
├── channels/
│   └── web/                          # React frontend
├── microservices/
│   ├── habit-api-gateway/            # Public REST entry point
│   ├── habit-auth-service/           # Authentication & RBAC
│   ├── habit-core-service/           # Config & internationalization
│   └── habit-residents-service/      # Units & residents
├── docker-compose.yml                # PostgreSQL, Redis, RabbitMQ
└── init.sql                          # Database schema bootstrap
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

This starts:

| Service | Port | Purpose |
|---------|------|---------|
| PostgreSQL | 5432 | Shared database (`habit_db`) |
| Redis | 6379 | Microservice transport & token blocklist |
| RabbitMQ | 5672 / 15672 | Message broker (future async workflows) |

The `init.sql` script creates the `auth`, `core`, and `residents` schemas on first boot.

### 2. Configure environment variables

Copy the example env files and adjust if needed:

```bash
cp microservices/habit-api-gateway/.env.example microservices/habit-api-gateway/.env
cp microservices/habit-auth-service/.env.example microservices/habit-auth-service/.env
cp microservices/habit-core-service/.env.example microservices/habit-core-service/.env
cp microservices/habit-residents-service/.env.example microservices/habit-residents-service/.env
```

### 3. Install dependencies and generate Prisma clients

Run in each microservice that uses Prisma:

```bash
cd microservices/habit-auth-service && npm install && npm run prisma:generate
cd ../habit-core-service && npm install && npm run prisma:generate
cd ../habit-residents-service && npm install && npm run prisma:generate
cd ../habit-api-gateway && npm install
```

### 4. Start backend services

Open separate terminals:

```bash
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

- **auth** — users, roles, permissions, role_permissions
- **core** — parametric_configs, i18n_dictionary
- **residents** — residential_units, residents, unit_residents

Each microservice owns its schema and connects via Prisma with a schema-specific `DATABASE_URL`.

## Security model

1. The frontend sends credentials to the API Gateway.
2. The Auth Service validates credentials and returns a signed JWT with role/permission claims.
3. The Gateway validates tokens against a Redis blocklist and enforces RBAC before proxying to internal services.
4. Internal microservices communicate asynchronously via Redis pub/sub.

## Roadmap

1. **Platform core** — Auth, i18n, RBAC, API Gateway *(done)*
2. **Properties & residents** — Units, owners, tenants *(done)*
3. **Billing engine** — Recurring charges, amenity reservations
4. **Payments** — Payment approval, receipts, file attachments
5. **Assemblies & audit** — Meeting attendance, fines, global change logs

## Development notes

- Each microservice previously had its own git repository. Before pushing to a single remote, remove nested `.git` folders under `microservices/` if present.
- Never commit `.env` files. Use `.env.example` as a template.
- Default Docker credentials in `docker-compose.yml` and `.env.example` are for local development only.

## License

Private / UNLICENSED — see individual `package.json` files.
