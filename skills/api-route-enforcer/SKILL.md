---
name: api-route-enforcer
description: Enforces the use of API Route Handlers (route.ts), Services, and neverthrow with a standardized { data } | { error } response format using a config-based typed wrapper with type inference and NO 'any'.
---

# API Route & Service Enforcer

This project uses **Services** for logic and **API Routes** as thin, typed wrappers. **NEVER use the `any` keyword.**

## Rules

1. **🚫 No Server Actions**: Do not use `use server`.
2. **🚫 No `any`**: Use `unknown`, generics, or `infer`.
3. **✅ Services First**: Logic in `src/features/[feature]/services/`, returning `ResultAsync`.
4. **✅ Typed Routes**: Use `createTypedJsonRoute` with a `RouteConfig` type.
5. **✅ Envelope**: All responses are wrapped in `{ data: T }` or `{ error: string }`.

## Example

```tsx
import {
  createTypedJsonRoute,
  typedJsonResponse,
  RouteConfig,
} from "@/lib/api";
import { z } from "zod";

type GetOrderConfig = RouteConfig<
  z.infer<typeof responseSchema>,
  { params: Promise<{ id: string }> }
>;

export const GET = createTypedJsonRoute<GetOrderConfig>(
  async (req, context) => {
    const { id } = await context.params;
    const result = await getOrderService(id);

    if (result.isErr()) {
      return typedJsonResponse({ error: result.error }, 400);
    }

    return typedJsonResponse(result.value);
  },
);
```
