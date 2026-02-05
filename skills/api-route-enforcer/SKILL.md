---
name: api-route-enforcer
description: Enforces the use of API Route Handlers (route.ts), Services, and neverthrow with a standardized { data } | { error } response format. Requires Zod-validated client-side bridges to avoid type casting with 'as'.
---

# API Route & Service Enforcer

This project uses **Services** for logic, **API Routes** as thin wrappers, and **Client Bridges** for safe communication. **NEVER use the `any` keyword or `as` type casting for API responses.**

## Rules

1. **🚫 No Server Actions**: Do not use `use server`.
2. **🚫 No `any` / No `as`**: Use Zod schemas to validate all inputs and outputs.
3. **✅ Dual Schema**: Every API must have:
    - `InputSchema`: Validates the request body.
    - `ResponseSchema`: Validates the full envelope using `z.union` or `z.or` (e.g., `z.object({ data: T }).or(z.object({ error: z.string() }))`).
4. **✅ Client Bridge**: A mandatory function in `src/features/[feature]/api/` that:
    - Validates parameters with `InputSchema`.
    - Performs the `fetch`.
    - Validates the response with `ResponseSchema`.
    - Returns a `ResultAsync`.
5. **✅ Typed Routes**: Use `createTypedJsonRoute` with a `RouteConfig` type in the `route.ts`.

## Example Structure

- `src/features/feature/schemas/module.schema.ts` (Input & Response schemas)
- `src/features/feature/api/module.api.ts` (The Client Bridge)
- `src/app/api/feature/module/route.ts` (The Route Handler)
- `src/features/feature/services/module.service.ts` (The Business Logic)