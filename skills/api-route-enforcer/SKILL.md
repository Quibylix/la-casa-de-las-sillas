---
name: api-route-enforcer
description: Enforces the use of API Route Handlers (route.ts) instead of Server Actions for all data operations. Use when implementing mutations, queries, or any data-fetching logic.
---

# API Route Enforcer

This project prefers standard API Route Handlers (`route.ts`) over Server Actions (`use server`).

## Rules

1. **🚫 No Server Actions**: Do not use `use server` functions for data mutations or queries.
2. **✅ Standard HTTP Methods**: Use the appropriate method for the operation:
   - `GET`: Fetching data.
   - `POST`: Creating resources.
   - `PUT` / `PATCH`: Updating resources.
   - `DELETE`: Removing resources.
3. **✅ Location**: API routes must be placed in `src/app/api/[feature]/...`.
4. **✅ Zod Validation**: Always validate the request body or query parameters using Zod.
5. **✅ Minimal JSON Response**: Follow the "Minimal Props" rule by returning only the data required by the UI.
6. **✅ Security**: Always verify the session using `getServerSession` inside the handler.

## Why?
- **Predictability**: Follows standard REST patterns.
- **Interoperability**: API endpoints can be used by other clients if needed in the future.
- **Explicit Contracts**: Forces a clear definition of what goes in and what comes out via JSON.