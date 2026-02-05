---
name: minimal-props-enforcer
description: Enforces that Client Components receive only the strictly required props. Use when creating or refactoring UI components to ensure lean data transfer, security, and decoupling from database schemas.
---

# Minimal Props Enforcer

This skill ensures that Client Components are not "over-propped" with unnecessary data, especially large database objects from Prisma.

## Rules

1. **🚫 No Prisma Objects**: Never pass an entire Prisma model (e.g., `Order & { customer: Customer }`) as a prop.
2. **✅ Lean Interfaces**: Create specific interfaces for components that only include what is rendered.
3. **✅ Flat Props**: Prefer flat data structures. If you only need a name, pass `name: string`, not `user: { name, email, password, etc }`.
4. **✅ Server Action Mapping**: Map database models to these minimal interfaces inside the Server Action, not in the component.

## Why?

- **🔒 Security**: Prevents leaking sensitive database information to the client. Prisma objects often contain fields that should never reach the browser (e.g., internal IDs, deleted_at, private data).
- **🚀 Performance**: Reduces the amount of data serialized and sent over the network (RSC payload).
- **🧩 Decoupling**: The UI doesn't break if the database schema changes, as long as the mapping in the Server Action is updated.
- **🛠 Maintainability**: Makes it clear exactly what data a component depends on.
