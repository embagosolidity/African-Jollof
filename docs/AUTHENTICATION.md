# AJL authentication foundation

## Current scope

This branch introduces the first authentication layer for African Jollof Logistics. It is a Next.js App Router application using TypeScript, PostgreSQL and Prisma. The first dashboard is a protected placeholder for future fleet modules.

## Components

- `src/app/login/page.tsx`: staff sign-in interface.
- `src/app/api/auth/login/route.ts`: validates input, verifies Argon2id password hashes and creates a session.
- `src/app/api/auth/logout/route.ts`: revokes the current session and clears its cookie.
- `src/app/api/auth/me/route.ts`: returns the current safe user profile.
- `src/lib/auth.ts`: session creation, lookup, deletion and server-side access helpers.
- `prisma/schema.prisma`: users, roles, sessions and audit events.
- `prisma/seed-admin.ts`: creates the first Director account from environment variables.

## Request flow

1. A staff member submits email and password to `POST /api/auth/login`.
2. The server validates the request with Zod and finds the user by normalized email.
3. Argon2id verifies the supplied password against the stored password hash.
4. The server generates a cryptographically random 256-bit session token.
5. Only the SHA-256 hash of that token is stored in PostgreSQL. The raw token is sent in an HTTP-only cookie.
6. Protected server pages call `getCurrentUser()`, which hashes the cookie token and looks up the matching unexpired session.
7. Logout deletes the database session and expires the cookie.

## Credentials and tokens

- Passwords are never stored in plaintext; Argon2id hashes are stored in `User.passwordHash`.
- The browser does not receive password hashes or database session-token hashes.
- Session tokens are random, opaque, and stored hashed in the database.
- The cookie is HTTP-only, SameSite=Lax, path-wide and Secure in production (or when `COOKIE_SECURE=true`).
- Sessions expire after seven days. Inactive users cannot use an existing session.
- No JWT or OAuth provider is used in this first implementation.

## Roles

The initial roles are `DIRECTOR`, `GENERAL_MANAGER`, `ACCOUNTANT` and `SUPERVISOR`. Enforce permissions on the server for every future API route and server action. Hiding a button in the UI is not an access-control boundary.

Suggested initial policy:
- Director: all business areas and user administration.
- General Manager: operations, fleet, drivers, trips and operational reporting.
- Accountant: finance, expenses, fuel costs and financial reporting.
- Supervisor: assigned vehicles, drivers and trip operations.

The role helper `requireRole([...])` is available for protected server pages. For API routes, call `getCurrentUser()` and return 401 when absent and 403 when the role is not permitted.

## Local setup

1. Install Node.js 20.9+ and PostgreSQL.
2. Copy `.env.example` to `.env` and set `DATABASE_URL`, `ADMIN_EMAIL`, and a unique `ADMIN_PASSWORD` of at least 14 characters.
3. Install dependencies with `npm install`.
4. Generate Prisma client: `npm run db:generate`.
5. Create and apply the initial migration: `npm run db:migrate`.
6. Create the first Director account: `npm run db:seed-admin`.
7. Start the site: `npm run dev`.

## Production checklist before public launch

- Set `COOKIE_SECURE=true` and serve the entire site over HTTPS.
- Use a managed PostgreSQL database with automated backups and restricted network access.
- Add distributed login rate limiting (for example Redis-backed) and alerting before exposing the login endpoint publicly.
- Add password reset and account invitation workflows with short-lived, single-use tokens.
- Add origin/CSRF protection for state-changing cookie-authenticated endpoints and configure trusted proxy handling.
- Add session revocation on password changes and an administrator action to revoke all sessions.
- Configure security headers, monitoring, log retention and dependency scanning.
- Test all role boundaries, inactive-user handling, session expiry and logout.
- Never commit `.env`, production credentials, database URLs or signing secrets.

This is a foundation, not a production security certification. Complete the checklist and run automated tests/security review before deploying with real employee data.


## Fleet module connection

The Prisma schema also defines the first operational entities: vehicles, drivers, trips, maintenance records and expenses. The protected `/api/fleet/vehicles` endpoint lists vehicles for authenticated staff and permits vehicle creation only for Directors and General Managers. Vehicle creation is validated and recorded in the audit log. Apply a Prisma migration after configuring PostgreSQL to create these tables.
