---
name: feature-scaffolder
description: Scaffolds a new feature directory structure following project conventions. Use when requested to "create a new feature", "scaffold a module", or "start a new part of the application".
---

# Feature Scaffolder

Organize code into feature groups and scaffold specific modules using flags. Supports API Routes and Services.

## Workflow

1.  **Identify the Group**: The main category (e.g., `orders`).
2.  **Identify the Module**: The specific functionality (e.g., `create-order`).
3.  **Use Flags**: Generate the required files.

## Usage

### Create a new Feature Group (directories only)

```bash
node skills/feature-scaffolder/scripts/scaffold.cjs [feature-group]
```

### Add a Module with specific files

```bash
node skills/feature-scaffolder/scripts/scaffold.cjs [feature-group] [module-name] --api --component --schema --service
```

_Note: If no flags are provided, it defaults to creating all._

## Structure Created

- `src/app/api/[feature-group]/[module-name]/route.ts`
- `src/features/[feature-group]/api/[module-name].api.ts`
- `src/features/[feature-group]/services/[module-name].service.ts`
- `src/features/[feature-group]/components/[module-name].tsx`
- `src/features/[feature-group]/schemas/[module-name].schema.ts`

## Conventions

- **API First**: Use API Route Handlers in `src/app/api/`.
- **Client Bridges**: Use `src/features/[feature]/api/` for Zod-validated fetch functions. Avoid `as` casting.
- **Services**: Business logic belongs in `services/` using `neverthrow`.
- **Dual Schema**: Use `InputSchema` for bodies and `ResponseSchema` for the full `{data} | {error}` envelope.
- **RSC First**: Components are scaffolded as Server Components. Add `"use client"` only when interactivity is needed.
- **NO any**: Strict typing only.
- **Money**: Always use `Int` (cents).
- **Props**: Keep component props minimal and flat.
