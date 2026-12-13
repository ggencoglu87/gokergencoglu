# Goker Gencoglu — Information Technology portfolio

Next.js App Router portfolio and private bilingual content management system. Public pages display only content reviewed and published through the CMS.

## Stack

- Next.js 16, React 19, TypeScript
- PostgreSQL with Prisma migrations
- Argon2id password verification and signed, HTTP-only admin sessions
- Zod validation, database-backed rate limiting and Cloudflare Turnstile
- Resend REST API for optional email notices
- Docker Compose staging, Nginx reverse proxy template
- TipTap bilingual case study and article editing, sanitized on the server
- Private media library with normalized image uploads and PDF résumé records
- Optional TOTP multi-factor authentication and administrator audit history

## Local development

1. Copy `.env.example` to `.env` and set a PostgreSQL URL, `AUTH_SECRET`, `ADMIN_EMAIL`, and an Argon2id `ADMIN_PASSWORD_HASH`.
2. Start PostgreSQL, then run `npm ci`, `npm run db:migrate`, `npm run dev`.
3. Open `/en` or `/tr`. Admin access is at `/en/admin`; there is no public sign-up.

Create a password hash with `node scripts/hash-password.mjs`. The script masks input on a terminal. Put only the resulting hash in the server environment. Do not commit `.env` files.

## Verified portfolio content

Apply the additive content architecture migration with `npm run db:migrate`. To review the prepared bilingual project, education and skills records without writing them, run `npm run content:import -- --dry-run`. Run `npm run content:import` to insert missing records as drafts. The importer uses exact stable keys, takes a PostgreSQL advisory lock, skips existing records and never updates or publishes existing content. Review the drafts in the CMS before publishing; missing project details are explicitly left unverified.

## Staging

Use a separate staging hostname, database, Turnstile widget, email sender and secrets. Do not point staging at the production database or site hostname.

1. Copy `.env.staging.example` to `.env.staging`; use unique random database and auth secrets (for example, `openssl rand -hex 32`), set the staging Turnstile keys and the staging hostname.
2. Prepare a Cloudflare Tunnel (or trusted TLS reverse proxy) for the staging hostname. Keep the app bound to `127.0.0.1:3201`; Nginx listens only on `127.0.0.1:8080` in `ops/nginx-staging.conf`.
3. Configure Docker Compose interpolation from the staging env file and tag each build with its Git commit SHA: `IMAGE_TAG=<commit-sha> docker compose --env-file .env.staging -f compose.staging.yaml up -d --build`.
4. Check `https://staging.example.net/api/health`, both locale home pages, form submission, Turnstile verification, notification delivery, admin sign-in, bilingual content publishing, media access and résumé downloads. Replace the example hostname in the Nginx and environment files.

Staging media is stored in the `portfolio_media` Docker volume mounted at `/app/media`; it is separate from the PostgreSQL backup and must be backed up with the same care. Draft media is private. Public access is granted only when a published project, article, résumé or social metadata record references the file.

The container applies forward Prisma migrations before starting. Back up staging before schema changes with `docker compose --env-file .env.staging -f compose.staging.yaml exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB"' > staging-backup.sql`. Keep deployment images tagged by immutable Git commit SHA and retain the prior image.

## Rollback

1. Keep production deployment separate; this repository configuration is staging only.
2. To roll back an application release, redeploy the previous immutable local image tag with `IMAGE_TAG=<previous-commit-sha> docker compose --env-file .env.staging -f compose.staging.yaml up -d --no-build app`. Keep that image until the new release has been accepted. Do not roll the database back automatically.
3. Migrations are designed to be additive. For a schema rollback, restore a verified database backup to a separate database first, validate it, then switch the staging `DATABASE_URL` to that restored database and redeploy the matching image.
4. Verify `/api/health`, inquiry writes and admin login before returning the staging hostname to reviewers.

## Security and privacy

- Public submissions are validated and stored server-side. Turnstile is optional in local development and required in production when configured; set both public and secret keys in production.
- Admin access is disabled until server-only credentials are configured. Use a unique 16+ character password, Argon2id hash and random `AUTH_SECRET`; rotate both after any suspected exposure.
- Inquiry and client records may contain personal information. Restrict database access and backups, establish a retention period, and configure mail delivery before accepting live submissions.
- No private infrastructure addresses, credentials, salary expectations, client names, outcomes or testimonials are seeded into the public pages.
- Set `NEXT_PUBLIC_SITE_URL` at build time to the environment hostname so canonical and social metadata resolve correctly. Set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` at build time too.

## Checks

`npm run test`, `npm run typecheck`, `npm run lint`, `npm run build`, and `npm run test:integration`. Integration tests require a migrated PostgreSQL database and run in CI against an isolated PostgreSQL service. Content updates are read from PostgreSQL at request time, so publishing does not require a new app build.
