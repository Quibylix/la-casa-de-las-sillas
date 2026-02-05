---
name: feature-scaffolder
description: Scaffolds a new feature directory structure in src/features/ following project conventions. Use when requested to "create a new feature", "scaffold a module", or "start a new part of the application".
---

# Feature Scaffolder

Organize code into feature groups and scaffold specific modules using flags to avoid useless files.

## Workflow

1.  **Identify the Group**: The main category (e.g., `orders`).
2.  **Identify the Module**: The specific functionality (e.g., `list-reservations`).
3.  **Use Flags**: Only generate what you actually need.

## Usage

### Create a new Feature Group (directories only)
```bash
node skills/feature-scaffolder/scripts/scaffold.cjs [feature-group]
```

### Add a Module with specific files
```bash
node skills/feature-scaffolder/scripts/scaffold.cjs [feature-group] [module-name] --action --component --schema
```
*Note: If no flags are provided, it defaults to creating all three files.*

### Cleanup
Always remove the `.schema.ts` or other files if they end up being empty/unused after implementation.

## Conventions
- **Money**: Always use `Int` (cents).
- **UI**: Use Mantine v8 dotless components.
- **Validation**: Use Zod schemas only when handling external/form input.