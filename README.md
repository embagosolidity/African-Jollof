# African-Jollof Logistics

Staff portal and operations platform for African Jollof Logistics.

## Authentication foundation

This branch adds a Next.js + TypeScript staff portal with PostgreSQL/Prisma persistence, Argon2id password hashing, opaque database-backed sessions, secure HTTP-only cookies, four staff roles and audit events.

See [docs/AUTHENTICATION.md](docs/AUTHENTICATION.md) for architecture, request flow, setup instructions and the production security checklist.

## Planned operations modules

The protected dashboard is prepared for fleet, drivers/staff, trips/deliveries, maintenance, finance and administration modules. Each module must enforce role permissions on the server.
