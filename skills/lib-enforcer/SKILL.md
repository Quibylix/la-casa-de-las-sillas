---
name: lib-enforcer
description: Enforces the proper use of the src/lib directory for shared core infrastructure. Use when adding global utilities, database clients, or cross-cutting types.
---

# Lib Enforcer

This skill ensures that `src/lib` remains a place for **Shared Core Infrastructure** and is never cluttered with feature-specific logic.

## Rules

1. **🚫 No Feature Logic**: Never put logic that belongs to a specific feature (e.g., `calculate-order-total`) in `src/lib`.
2. **✅ Infrastructure Only**: Only global, feature-agnostic tools belong here:
   - Database clients (`db/index.ts`)
   - Global Types/Enums (`db/types.ts`)
   - Third-party API wrappers (e.g., S3, Resend)
   - Cross-cutting utility functions (e.g., `format-currency`)
3. **✅ Decoupled**: Code in `src/lib` should not import anything from `src/features`.

## Why?

- **Predictability**: Developers know exactly where to find core infrastructure.
- **Circular Dependencies**: Prevents complex dependency trees by keeping the "foundation" (lib) at the bottom.
