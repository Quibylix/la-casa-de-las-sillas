# La Casa de las Sillas - Project Context

This document serves as the context guide for the development of "La Casa de las Sillas" management system.

## 🛠 Tech Stack

- **Framework:** Next.js 15+ (App Router)
- **UI:** Mantine v8 + Tabler Icons
- **Database:** SQLite (via `better-sqlite3`)
- **ORM:** Prisma with a custom adapter for SQLite.
- **Validation:** Zod
- **Styles:** PostCSS + Mantine CSS Modules.

## 📁 File Structure (Feature-Based)

The project follows a feature-based architecture within `src/features/`:

- `src/app/api/[feature]/`: Standard API Route Handlers (`route.ts`) for data mutations and queries.
- `components/`: UI components specific to the feature.
- `schemas/`: Zod validation schemas.
- `constants/`: Constant values and configurations.
- `utils/`: Pure business logic and helpers.

### 🏛 Shared Infrastructure (`src/lib/`)

- Reserved strictly for **feature-agnostic core infrastructure** (DB clients, global types, external API wrappers).
- Must NOT contain feature-specific business logic.
- Must NOT import from `src/features/`.

## 🧠 General Principles

- **Clean Code over Comments:** Avoid comments 99% of the time. Code should be self-documenting through clear naming and small functions. Only use comments for extremely complex business logic or non-obvious "whys".
- **Strict Typing:** Always use TypeScript's strict mode. **DON'T USE any NEVER... NEVER.** Avoid it at all costs.
- **Minimal & Secure Props:** Client Components MUST NOT receive more props than strictly required for rendering. Never pass Prisma/Database objects directly. Map data to lean, flat interfaces on the server to ensure performance and prevent security leaks.

## 💰 Critical Business Rules

### 1. Money Handling (Cents Rule)

**FORBIDDEN: Never use decimal numbers (Float/Double) for prices.**

- All monetary values (`price`, `totalPrice`, `totalPaid`, `lateFee`, `damageFee`) are stored and manipulated as **Integers (Cents)**.
- Conversion to human-readable format (e.g., `$1.50`) should only occur in the presentation layer.

### 2. Order Lifecycle

State flow: `RESERVED` -> `PICKED_UP` -> `RETURNED` | `RETURNED_WITH_ISSUES` | `CANCELLED`.

### 3. Database

- The Prisma client is generated in `src/generated/prisma`.
- The driver is `better-sqlite3`. Any new native dependencies must be included in `onlyBuiltDependencies` in `pnpm-workspace.yaml`.

## 🎨 UI Style Guide

- Always use components from `@mantine/core`.
- For forms, use `@mantine/form` integrated with `zod` schemas.
- Success/Error notifications should use `@mantine/notifications`.

## 🛠 Available Skills

The project uses specialized skills to enforce patterns and automate tasks:

- **api-route-enforcer**: Enforces the use of API Route Handlers, Services, and `neverthrow` with standardized responses. Requires Zod-validated client-side bridges to avoid `as` type casting.
- **feature-scaffolder**: Scaffolds new feature structures (components, schemas, services, api) following project conventions.
- **mantine-next-fixer**: Enforces using dotless Mantine components (e.g., `TableTr`) to avoid RSC/hydration issues and ensures valid HTML.
- **minimal-props-enforcer**: Ensures Client Components receive only strictly required props, decoupled from database schemas.
- **lib-enforcer**: Controls the use of `src/lib` for shared core infrastructure only.
- **git-commit-helper**: Assists in generating conventional commits based on project style.

## 🚀 Common Commands

- `pnpm prisma generate`: Generate the client.
- `pnpm prisma db migrate`: Synchronize schema.
- `pnpm prisma db seed`: Seed the database with base products.
