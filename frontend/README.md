# Expert-Showcase

Development notes:

- To run the client dev server:
  - npm run dev:client

- To run the server in development (Windows PowerShell):
  - Copy `.env.example` to `.env` and update values (or export vars directly).
  - In PowerShell: `$env:PORT=5001; npm run dev` (or run `npm run dev` after setting `.env`).
  - Or set `PORT` and run `npm run dev` in your shell.

- Tests:
  - `npm test` (uses Vitest + Supertest)
  - `npm run test:e2e` (uses Playwright for end-to-end tests)

Database & Migrations:
- Drizzle is configured in `drizzle.config.ts` and uses `shared/schema.ts` for schema definitions.
- A starter migration is available at `migrations/000_init/migration.sql` (creates `users`, `experts`, and `projects`).
- To push migrations to your Postgres database, set `DATABASE_URL` and run:
  - PowerShell: `$env:DATABASE_URL = "postgres://user:pass@localhost:5432/db"; npm run db:push`
  - *or* POSIX: `DATABASE_URL="postgres://user:pass@localhost:5432/db" npm run db:push`

- To run tests against a real Postgres database (recommended to validate migrations and Drizzle queries):
  1. Create a test Postgres database and set `DATABASE_URL` to point to it.
  2. Run `npm run test:db` — this will push migrations and then run the test suite against the configured DB.
  3. Optionally, you can run `npm run db:push` separately to apply migrations before running `npm test`.

Notes:
- The server uses an in-memory store for demo data and cookie sessions (`connect.sid`) using `express-session` + `memorystore` by default for development.
- Demo accounts: `elena@example.com` and `marcus@example.com`. Passwords shown in earlier commits have been redacted; use the register flow to create local accounts or inspect `server/routes.ts` seed data for development tests.

## Company Portfolio API

- Public endpoints:
  - `GET /api/companies/:id/works` — list public works for a company (supports query params `tag`, `featured`, `page`, `limit`)
  - `GET /api/works/:id` — get a single work by id

- Company (authenticated) endpoints:
  - `POST /api/companies/me/works` — create a work (multipart `image` accepted). Returns created work including `company_id`.
  - `PUT /api/companies/me/works/:id` — update a work (company owner only)
  - `DELETE /api/companies/me/works/:id` — delete a work (company owner only)

- Image handling:
  - Images uploaded to company works are validated (JPEG/PNG/WEBP) and resized server-side (preview generated at 800x450). Returned work object includes `image_url` and `preview_url`.

- Tests:
  - Unit & integration: `npm test` (Vitest + Supertest)
  - End-to-end: `npm run test:e2e` (Playwright) — tests include a flow for upload → public listing verification


