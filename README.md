# La Casa de las Sillas

La Casa de las Sillas is a local business dedicated to renting furniture for events. It offers chairs, tables, and tablecloths in various colors for weddings, parties, and corporate events.

## Architecture

```mermaid
flowchart TB
    subgraph Browser["Browser"]
        Landing["Public Landing (/) with Quoter"]
        Login["Login (/auth/login)"]
        Dashboard["Dashboard (/dashboard)"]
        Orders["Orders (/orders, /orders/new, /orders/[id])"]
        Inventory["Inventory (/inventory)"]
    end

    subgraph NextApp["Next.js App Router"]
        Middleware["Auth Middleware (src/proxy.ts)"]
        Pages["Pages / Server Components"]
        RouteHandlers["API Route Handlers (/api/*)"]
        Auth["NextAuth Credentials (/api/auth/[...nextauth])"]
    end

    subgraph Features["Feature Modules (src/features)"]
        OrdersFeature["orders: components, hooks, api, schemas, services, utils"]
        ProductsFeature["products: components, hooks, api, schemas, services, utils"]
        CustomersFeature["customers: api, schemas, services"]
    end

    subgraph Shared["Shared Infrastructure (src/lib)"]
        ApiHelper["createStandardRoute (src/lib/api.ts)"]
        PrismaClient["Prisma Client (src/lib/db)"]
    end

    DB[("PostgreSQL")]
    Zod["Zod Validation"]
    Neverthrow["neverthrow ResultAsync"]
    Fetch["fetch()"]

    Landing --> Pages
    Login --> Auth
    Dashboard --> Middleware
    Orders --> Middleware
    Inventory --> Middleware
    Middleware --> Pages

    Pages --> OrdersFeature
    Pages --> ProductsFeature

    OrdersFeature --> Fetch
    ProductsFeature --> Fetch
    CustomersFeature --> Fetch
    Fetch --> RouteHandlers
    RouteHandlers --> ApiHelper
    RouteHandlers --> Zod
    RouteHandlers --> OrdersFeature
    RouteHandlers --> ProductsFeature
    RouteHandlers --> CustomersFeature

    OrdersFeature --> Neverthrow
    ProductsFeature --> Neverthrow
    CustomersFeature --> Neverthrow

    OrdersFeature --> PrismaClient
    ProductsFeature --> PrismaClient
    CustomersFeature --> PrismaClient
    PrismaClient --> DB
```

The public landing page and login are accessible without a session, while the dashboard, orders, and inventory routes are protected by NextAuth middleware. Client components call feature API bridges that validate input with Zod, fetch `/api/*` route handlers, and parse responses with Zod. Route handlers verify the session, validate the request, and delegate to feature services built on `neverthrow`. Services enforce business rules (including integer-cent pricing and order lifecycle transitions) and persist data through the shared Prisma client backed by PostgreSQL.
