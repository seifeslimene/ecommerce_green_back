# Herbal e‑commerce backend

NestJS API with Prisma and PostgreSQL.

## Prerequisites

- **Node.js** 18.x (aligned with `@types/node` in this repo)
- **Yarn** (lockfile is present; npm works but Yarn is recommended)
- **PostgreSQL** 14+ reachable from your machine
- **Vercel KV** (Redis-compatible) — optional for local dev when using Redis below. Create a KV store in the [Vercel dashboard](https://vercel.com/docs/storage/vercel-kv) for serverless deployments.

**OR** for local development you can run ordinary **Redis** (`redis-server` or Docker) on the default port — no Vercel KV required.

## 1. Create the database

Create an empty database and a user that can connect to it, for example:

```bash
createdb ecommerce
```

Your connection string must match what you put in `.env` (host, port, user, password, database name).

## 2. Environment variables

Copy the example file and edit values:

```bash
cp .env.example .env
```

Minimum variables expected at startup (see `src/config/env.validation.ts`):

| Variable               | Purpose |
|------------------------|---------|
| `NODE_ENV`             | Use `development` for local work. |
| `PORT`                 | HTTP port (e.g. `5000`). |
| `DATABASE_URL`         | PostgreSQL URL for Prisma. |
| `ACCESS_TOKEN_SECRET`  | Strong random string for JWT access tokens. |
| `REFRESH_TOKEN_SECRET` | Strong random string for refresh tokens. |
| `CORS_ORIGIN`          | Frontend origin (e.g. `http://localhost:3000`), used when building email links. |
| `STRIPE_SECRET_KEY`    | Stripe secret key; use a [test key](https://stripe.com/docs/keys) in development. |
| `SANITY_PROJECT_ID`    | Sanity project id (used by the orders integration). |

For email confirmation / forgot-password flows the app stores short-lived tokens in Redis. You can use either:

| Option | Variables |
|--------|-----------|
| **Vercel KV** (recommended for Vercel deployments) | `KV_REST_API_URL`, `KV_REST_API_TOKEN` |
| **Local Redis** (default when KV is not set) | Run Redis on `localhost:6379` or set `REDIS_URL` |
| **Force local Redis** (still have `KV_*` in `.env` but offline) | `REDIS_FORCE_LOCAL=true` |

Vercel KV uses the Upstash HTTP client, which needs global `fetch`. On **Node &lt; 18** that is missing; the app installs **`node-fetch@2`** and applies `src/polyfill-fetch.ts` (imported first from `main.ts`) so KV works without upgrading Node immediately. Upgrading to **Node 18 LTS or newer** is still recommended.

If neither KV nor a reachable Redis is configured, registration fails when it tries to save the confirmation token.

Emails in development use [Ethereal](https://ethereal.email/) test SMTP (see `MailService`); check the server logs for preview links.

Optional: regenerate typed env definitions after editing `.env`:

```bash
yarn gen:env
```

## 3. Install dependencies

Have PostgreSQL running and a correct `DATABASE_URL` in `.env` **before** installing. The `postinstall` script runs `prisma generate` and `prisma migrate deploy`, which needs the database.

```bash
yarn install
```

If install failed because the database was unavailable, fix `DATABASE_URL` and run:

```bash
yarn gen
yarn mg
```

(`yarn mg` runs `prisma migrate dev`; use it when developing. `migrate deploy` is what runs automatically after install.)

## 4. Run the API

Development (watch mode):

```bash
yarn dev
```

The server listens on the port set in `PORT` (default in `.env.example` is `5000`).

Production-style build:

```bash
yarn build
yarn start:prod
```

## 5. Quick checks

- **API**: e.g. `GET http://localhost:5000/users` lists users (use your `PORT` if different).
- **Database UI**: `npx prisma studio`
- **Tests**: `yarn test`

## Screenshots — API (responsive)

Headless captures of `GET /users` (JSON in the browser), scrollbars hidden via Chrome `--hide-scrollbars`. Viewports match the storefront README for easy comparison.

### Desktop (1440×900)

![API users desktop](./assets/api-users-desktop.png)

### Tablet (834×1112)

![API users tablet](./assets/api-users-tablet.png)

### Mobile (390×844)

![API users mobile](./assets/api-users-mobile.png)

## Troubleshooting

- **`fetch is not defined`** using Vercel KV: restart after `yarn install` ( **`node-fetch` polyfill**), or upgrade to **Node 18+** for native `fetch`.

- **`ENOTFOUND`** (or timeouts) reaching `*.upstash.io`: PC is offline, DNS is broken (often **WSL2** vs Windows), firewall/VPN, or that KV instance was deleted. Fix network / create new KV credentials in Vercel, **or** set `REDIS_FORCE_LOCAL=true` in `.env` and run **local Redis**, **or** remove `KV_REST_*` entries so ioredis is used alone.

- **`postinstall` / Prisma errors**: confirm PostgreSQL is up, credentials in `DATABASE_URL` are correct, and the database exists.
- **`validate` errors on startup**: one of the required env vars in the table above is missing or invalid.
- **Redis/KV errors** on signup or password reset: set `KV_REST_API_URL` + `KV_REST_API_TOKEN`, **or** run Redis locally (`redis-server`, default `redis://localhost:6379`) and optionally set `REDIS_URL`.
