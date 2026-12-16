# SendIT (React frontend)

[![CI](https://github.com/Princesso/SendIT-React/actions/workflows/ci.yml/badge.svg)](https://github.com/Princesso/SendIT-React/actions/workflows/ci.yml)

SendIT is a courier app: customers book parcel deliveries, track them from pickup to doorstep, change the destination or cancel while a parcel is in transit, and admins update where parcels are and confirm delivery.

This repository is the **web frontend**. It talks to the **[Send-IT API](https://github.com/Princesso/Send-IT)** (Node.js, Express and PostgreSQL).

> SendIT was built as part of a software engineering bootcamp and modernised in 2026 with a new design, current tooling and a security review.

![SendIT landing page](docs/screenshots/landing.png)

## Screenshots

| Dashboard                                               | Parcel tracking                                      |
| ------------------------------------------------------- | ---------------------------------------------------- |
| ![Dashboard](docs/screenshots/dashboard.png)            | ![Parcel detail](docs/screenshots/parcel-detail.png) |
| **Book a delivery**                                     | **Admin console**                                    |
| ![New delivery form](docs/screenshots/new-delivery.png) | ![Admin console](docs/screenshots/admin.png)         |
| **Login with validation**                               | **Confirmations**                                    |
| ![Login](docs/screenshots/login-validation.png)         | ![Cancel dialog](docs/screenshots/cancel-dialog.png) |

<p align="center"><img src="docs/screenshots/mobile-dashboard.png" alt="Mobile dashboard" width="300" /></p>

Screenshots were taken from a production build running against a local Send-IT API.

## Features

- **Accounts:** sign up and log in, with instant form validation and clear API errors (for example "email already registered").
- **Dashboard:** order stats, search, status filters, and loading, empty and error states.
- **Book a delivery:** item, weight, recipient and route, with a live order summary.
- **Tracking:** a timeline for every parcel showing pickup, current location and delivery.
- **Change destination or cancel** a pending parcel, with confirmation dialogs.
- **Admin console:** see every order, update a parcel's current location and mark it delivered. The route is only open to admins.
- **Polished UX:** responsive layout, toasts, keyboard-accessible dialogs, skip link, visible focus and reduced-motion support.

## Tech stack

| Area     | Choice                                                                                 |
| -------- | -------------------------------------------------------------------------------------- |
| UI       | React 19, React Router 7                                                               |
| Build    | Vite 8                                                                                 |
| Styling  | Tailwind CSS 4 with design tokens in `src/index.css`, self-hosted Inter, Lucide icons  |
| Data     | TanStack Query on top of a small `fetch` API client                                    |
| Feedback | Sonner toasts                                                                          |
| Quality  | Vitest, Testing Library, ESLint 9 (flat config, React, hooks and a11y rules), Prettier |
| CI       | GitHub Actions (lint, format check, tests, build, `npm audit`) and Dependabot          |

## Getting started

You need **Node.js 22 or newer** (`.nvmrc` pins 24) and a running Send-IT API.

```bash
git clone https://github.com/Princesso/SendIT-React.git
cd SendIT-React
nvm use            # optional, picks Node 24 from .nvmrc
npm ci
cp .env.example .env.local   # then set VITE_API_URL
npm run dev        # http://localhost:5173
```

### Environment variables

| Variable       | Default                 | Description                                     |
| -------------- | ----------------------- | ----------------------------------------------- |
| `VITE_API_URL` | `http://localhost:4000` | Base URL of the Send-IT API, without `/api/v1`. |

Anything prefixed with `VITE_` ends up in the browser bundle, so never put secrets in it.

### Scripts

| Command           | What it does                                            |
| ----------------- | ------------------------------------------------------- |
| `npm run dev`     | Start the dev server with hot reload                    |
| `npm run build`   | Production build into `dist/`                           |
| `npm run preview` | Serve the production build locally                      |
| `npm test`        | Run the test suite once (`npm run test:watch` to watch) |
| `npm run lint`    | ESLint                                                  |
| `npm run format`  | Prettier (`format:check` in CI)                         |

## Running the frontend and backend together

1. **Start PostgreSQL** and create a database, for example `createdb sendit`.
2. **Start the API** from a checkout of [Send-IT](https://github.com/Princesso/Send-IT):

   ```bash
   cd Send-IT
   npm ci
   export DATABASE_URL=postgres://postgres@localhost:5432/sendit
   export SECRET=$(openssl rand -hex 32)
   export CORS_ORIGINS=http://localhost:5173,http://localhost:4173
   npm start          # http://localhost:4000, creates the tables on start-up
   ```

3. **Start this app** with `VITE_API_URL=http://localhost:4000` in `.env.local` and run `npm run dev`.
4. **Create an admin (optional):** sign up in the app, then promote the account in Postgres:

   ```sql
   UPDATE users SET isadmin = true WHERE email = 'you@example.com';
   ```

   Log out and back in so the new role is picked up.

### API endpoints used

| Screen                      | Endpoint                                                                        |
| --------------------------- | ------------------------------------------------------------------------------- |
| Sign up / log in            | `POST /api/v1/auth/signup`, `POST /api/v1/auth/login`                           |
| Dashboard and admin list    | `GET /api/v1/parcels` (admins get every parcel)                                 |
| Parcel detail               | `GET /api/v1/parcels/:id`                                                       |
| Book a delivery             | `POST /api/v1/parcels`                                                          |
| Change destination / cancel | `PATCH /api/v1/parcels/:id/destination`, `PATCH /api/v1/parcels/:id/cancel`     |
| Admin: location / delivered | `PATCH /api/v1/parcels/:id/currentlocation`, `PATCH /api/v1/parcels/:id/status` |

## Architecture

```
src/
├── api/          # endpoint functions (auth.js, parcels.js) and response normalisers
├── auth/         # AuthProvider, useAuth, route guards, safe post-login redirects
├── components/
│   ├── layout/   # app shell, auth layout, page header, footer
│   ├── parcels/  # list, filters, stats, tracking timeline, action dialogs
│   └── ui/       # design-system primitives: Button, Field, Card, Dialog, StatusBadge…
├── hooks/        # TanStack Query hooks (useParcels, useCreateParcel, …)
├── lib/          # API client, session storage, validation, formatting, config
├── pages/        # one component per route (lazy-loaded)
└── test/         # test setup, render helper, fetch mock, token factory
```

How the pieces connect:

- **One API client** (`src/lib/api.js`) makes every HTTP call. It adds the bearer token, parses JSON, turns failures into an `ApiError` with a readable message, and signs the user out when the API rejects the token.
- **Endpoint modules** (`src/api/*`) map the API's Postgres-style fields (`fromaddress`, `currentlocation`…) to a camelCase view model, so components never deal with raw rows.
- **TanStack Query hooks** handle caching, background refresh, retries on network or 5xx errors, and cache updates after a mutation.
- **AuthProvider** holds the session, exposes `login`, `signup` and `logout`, and signs out when the token expires. `RequireAuth`, `RequireAdmin` and `GuestOnly` protect the routes.
- **Design tokens** (colours, radii, shadows, motion) live in one `@theme` block in `src/index.css`, so the look stays consistent.

## Security

- **No secrets in the repo.** The API URL comes from `VITE_API_URL`, and `.env*` files are git-ignored except `.env.example`.
- **Token storage trade-off.** The API returns the JWT in the response body, so the app keeps it in `sessionStorage`. That scopes it to one tab and clears it when the tab closes, and it's dropped as soon as it expires. Script-readable storage is still exposed to XSS, which is why the app has no `dangerouslySetInnerHTML` (ESLint enforces `react/no-danger`) and production builds ship a strict Content-Security-Policy. The stronger fix is for the API to set an `httpOnly`, `Secure`, `SameSite` cookie.
- **Auth failures** (401, or a 403 for an invalid or expired token) sign the user out and send them to the login page.
- **Role checks in the UI are cosmetic.** The API enforces admin-only routes on the server.
- **Open-redirect safe.** The post-login redirect only accepts same-app paths.
- **Input validation** on every form mirrors the API rules. The API still validates everything again.
- **No sensitive logging.** ESLint blocks `console.log`.
- **Dependencies.** `npm audit` reports 0 vulnerabilities. CI fails on high-severity production advisories, and Dependabot proposes updates.
- **Hosting headers.** A meta tag can't set `frame-ancestors`, so configure your host to send `Content-Security-Policy: frame-ancestors 'none'`, `X-Content-Type-Options: nosniff` and `Strict-Transport-Security`, and rewrite unknown paths to `/index.html` for client-side routing.

## Testing

```bash
npm test
```

The tests cover the API client (errors, 204s, logout on a rejected token), session storage and expiry, validation rules, the route guards, the login and signup flows against a mocked API, and the main parcel journeys: filtering the dashboard, booking, cancelling and admin actions.

## Author

**Princess Egbuna**, [@Princesso](https://github.com/Princesso)
