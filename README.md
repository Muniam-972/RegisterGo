# RegisterGo

A simple form-builder app: create custom registration forms, share a public link or QR code, collect responses, and export them to Excel/CSV.

Live demo: https://register-go-mswu.vercel.app/

## Features

- **Auth** — Email/password signup & signin (bcrypt-hashed passwords).
- **Form builder** — Add text, email, number, textarea, dropdown, and checkbox fields.
- **Public sharing** — Each form gets a public URL. Anyone with the link can submit a response (no account required).
- **Offline QR code** — Generated locally with the `qrcode` package; download as PNG.
- **Responses dashboard** — View all submissions per form.
- **Export** — Download responses as **CSV** or **Excel (.xlsx)**. Both work with Google Sheets via *File → Import*.

## Tech stack

- **Framework**: Next.js 16 (App Router, Turbopack)
- **UI**: React 19, Tailwind CSS
- **Database**: PostgreSQL via [`pg`](https://node-postgres.com/)
- **Auth**: bcryptjs (passwords) + client-side session in `localStorage`
- **Other**: `qrcode` for QR generation, `xlsx` for Excel export

## Project structure

```
app/
  api/
    auth/{signin,signup}/route.js   # auth endpoints
    forms/route.js                  # list / create forms
    forms/[id]/route.js             # get / delete a form
    forms/[id]/submissions/route.js # submit / list responses
  create-form/page.tsx              # form builder UI
  previous-forms/page.tsx           # forms list + share modal (QR + link)
  forms/[id]/page.tsx               # public submission page
  forms/[id]/responses/page.tsx     # owner-only responses view + export
  signin/, signup/, dashboard/      # auth pages
contexts/AuthContext.tsx            # localStorage-backed auth
lib/
  db.js                             # pg Pool + auto schema migration
  queries/users.js                  # user queries
sql/schema.sql                      # reference schema (auto-applied at runtime)
```

## Local development

### 1. Clone & install

```bash
git clone <your-repo-url>
cd registergo
npm install
```

### 2. Provision a Postgres database

Easiest free options:
- **Neon** — https://neon.tech (recommended)
- **Supabase** — https://supabase.com
- **Vercel Postgres** — if you're already on Vercel

Or run Postgres locally and create a database named `registergo`.

### 3. Configure environment variables

Create a `.env` (or `.env.local`) file in the project root:

```env
# Postgres connection string
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DBNAME?sslmode=require

# Optional. Set to "false" only if your DB has no SSL (e.g. local Postgres).
# Hosted DBs (Neon/Supabase/Vercel/Railway) require SSL — leave this unset.
# PGSSL=false

# Optional. Forces a specific public base URL when generating share links/QRs.
# If unset, links use the current browser origin.
# NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

> Schema is applied automatically on the first DB query — no manual migration needed.
> The reference DDL lives in `sql/schema.sql`.

### 4. Run

```bash
npm run dev
```

Open http://localhost:3000.

> **Note**: Next.js loads env vars at startup. If you edit `.env` while the dev server is running, you must stop it (Ctrl+C) and restart.

## Deployment (Vercel)

1. Push the repo to GitHub.
2. Import it in Vercel.
3. In **Project Settings → Environment Variables**, add:
   - `DATABASE_URL` — your Postgres connection string (Production, Preview, Development).
   - `NEXT_PUBLIC_SITE_URL` *(optional)* — your custom domain.
4. Deploy. Tables auto-create on first request.

If you change env vars later, **redeploy** for them to take effect on existing deployments.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start dev server with Turbopack |
| `npm run build` | Production build |
| `npm start` | Run the production build |
| `npm run lint` | Run ESLint |

