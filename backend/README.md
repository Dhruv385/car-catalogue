# Mini Car Catalogue — Backend

A small NestJS API providing real authentication and profile management for the [Mini Car Catalogue](../frontend) frontend. It's a trimmed port of a larger reference auth backend — kept JWT access/refresh auth, bcrypt password hashing, and forgot/reset-password; dropped roles, note permissions, admin bootstrap, and S3 profile-image upload, since none of that applies to a car catalogue.

## Setup

1. Make sure MongoDB is running locally (or have a `MONGODB_URI` for a remote instance).
2. Install dependencies:
   ```bash
   cd backend
   npm install
   ```
3. Copy the env template and fill in real secrets:
   ```bash
   cp .env.example .env
   ```
   Generate random values for the two JWT secrets, e.g.:
   ```bash
   openssl rand -hex 32
   ```
4. Run it:
   ```bash
   npm run start:dev   # dev, auto-restarts on file changes
   ```
   Listens on [http://localhost:3001](http://localhost:3001) by default.

### Other scripts

```bash
npm run build   # compiles src/ -> dist/
npm run start   # runs the compiled dist/main.js (run `build` first, or this fails)
```

> `start` only reflects whatever was last built. After changing source files, either re-run `npm run build` before `npm run start`, or just use `npm run start:dev` day to day — it runs straight from `src/`, no build step.

## Environment variables

| Variable | Purpose |
|---|---|
| `PORT` | Port to listen on (default `3001`) |
| `FRONTEND_ORIGIN` | Allowed CORS origin — the frontend's URL |
| `FRONTEND_URL` | Used to build the password-reset link sent by email |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` | Signing secrets for the two token types — must be long random strings |
| `ACCESS_TTL_SECONDS` / `REFRESH_TTL_SECONDS` | Token lifetimes, in seconds |
| `SMTP_*` | Mail server settings for password-reset emails. Leave blank to disable sending — `forgot-password` then responds with a clear "not configured" error instead of silently failing |
| `NODE_ENV` | Set to `production` when deployed over HTTPS |

## API

This backend never sets cookies itself — every endpoint is plain JSON in, JSON out. The [frontend](../frontend) is what turns the tokens below into `httpOnly` cookies (see `frontend/lib/cookies.ts` and `frontend/app/api/auth/*`).

| Endpoint | Body | Notes |
|---|---|---|
| `POST /auth/signup` | `{ name, email, password }` | Returns `{ user, accessToken, refreshToken }` |
| `POST /auth/login` | `{ email, password }` | Same response shape |
| `POST /auth/refresh` | `{ refreshToken }` | Rotates both tokens; the old refresh token stops working |
| `POST /auth/logout` | `{ refreshToken }` | Revokes that refresh token server-side |
| `POST /auth/forgot-password` | `{ email }` | Always returns the same message, whether or not the email exists |
| `POST /auth/reset-password` | `{ token, password }` | `token` is the one emailed by forgot-password |
| `GET /auth/me` | — (`Authorization: Bearer <accessToken>`) | Returns the logged-in user |
| `GET /profile/data` | — (`Authorization: Bearer`) | Sample protected endpoint |
| `PATCH /profile` | `{ name?, email? }` (`Authorization: Bearer`) | Updates the logged-in user's own profile |

## How auth actually works here

- Passwords are hashed with **bcrypt**; refresh tokens are stored as a **SHA-256 hash**, not the raw token, so a leaked database can't be replayed.
- `access_token` is short-lived (15 min by default) and sent as `Authorization: Bearer <token>` on protected routes; `JwtAuthGuard` verifies it.
- `refresh_token` is long-lived (7 days by default) and **rotates** on every use — `POST /auth/refresh` issues a brand-new pair and invalidates the old refresh token. If an already-used (stale) refresh token is replayed, the whole session is revoked, since that pattern only happens if a token was stolen.
- Nothing here is cookie-aware. The frontend is responsible for persisting the tokens (as cookies) and attaching the access token as a header on each request.
