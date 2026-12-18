# NestJS Backend

This is the NestJs backend. It contains modules for course files, some custom onboarding and the handling of digital subscription assets.

Most of the code for SaaS backend functionality is in the `nest-backend-libs` repository. You should go to that project to see the code for users, organisations, payments, etc.

Keeping the SaaS features in a library means the web application is very focused on the business logic of the specific application. It also means we can reuse the SaaS features in other projects.

Stripe is provided by `@darraghor/nest-backend-libs` v8 through its
`StripePaymentsModule`. The app supplies only the server-side product catalog and
credentials; the shared module owns checkout idempotency, webhook verification and
replay, and payment-state ordering.

## Upgrading an existing v7 deployment

Use Node.js 24.11 or later in the 24.x line. Rehearse the following on a staging
copy before deploying. New databases only need the normal TypeORM migration chain.

1. Back up PostgreSQL, pause producers, drain the Stripe and activation queues,
   and stop all v7 writers and workers.
2. Run `pnpm --dir apps/backend run db:run` from the workspace root to apply the
   TypeORM migrations, including the Stripe payment intent and replay fields.
3. Before starting v8, run the library's pinned
   [v8 upgrade script](https://github.com/darraghoriordan/nest-backend-libs/blob/5c2f06abdf896a1463a183dba99f077348a995cb/migrations/v8.sql)
   in a transaction with the application schema on the search path. Its schema
   statements skip existing columns and indexes. Its data update converts existing
   API keys to SHA-256 digests. TypeORM schema generation cannot perform this step.
4. Start v8 producers and workers together. Verify an existing key and rotate
   legacy keys. Save new keys when issued, as subsequent reads return metadata only.
   Rolling back to v7 requires the backup or reissuing keys.

Clients must explicitly accept invitations with the invited account using
`POST /invitations/accept?invitationId=<uuid>`. Stripe event replay requires
`modify:all` and a failed or processed event.

## Authentication

Better Auth is hosted inside NestJS, including the Admin plugin under
`/api/auth/admin/*`. The application maps Better Auth's `admin` role into the existing
global Nest authorization permissions, so privileged APIs remain protected at the backend
boundary. `SUPER_USER_EMAILS` is an idempotent owner bootstrap: matching identities are
promoted at creation and again during startup. Use the Admin API for later role, suspension,
session, and identity operations instead of editing the database.

Google is the only sign-in provider. On first login, the shared authorization module links a
verified Google identity to the single existing application user with the same email, so the
user's memberships and product data are preserved.

`pnpm run db:run` builds the backend before applying compiled TypeORM migrations.
`pnpm run mill:dev` starts the local containers and runs this command before either app.
