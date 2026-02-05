---
name: feature-scaffolder
description: Scaffolds a new feature directory structure following project conventions. Use when requested to "create a new feature", "scaffold a module", or "start a new part of the application".
---

# Feature Scaffolder

Organize code into feature groups and scaffold specific modules using flags. This project uses API routes instead of Server Actions.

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
node skills/feature-scaffolder/scripts/scaffold.cjs [feature-group] [module-name] --api --component --schema
```
*Note: If no flags are provided, it defaults to creating all three.*

## Structure Created

- `src/app/api/[feature-group]/[module-name]/route.ts`
- `src/features/[feature-group]/components/[module-name].tsx`
- `src/features/[feature-group]/schemas/[module-name].schema.ts`
- `src/features/[feature-group]/utils/`
- `src/features/[feature-group]/constants/`

## Conventions
- **API First**: Use API Route Handlers in `src/app/api/`.
- **Money**: Always use `Int` (cents).
- **UI**: Use Mantine v8 dotless components.
- **Validation**: Use Zod schemas.
- **Props**: Keep component props minimal and flat.
