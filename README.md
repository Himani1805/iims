# HS Academic Portal (IIMS)

Personal campus academic portal for managing users, master data, academic/admin modules, and activity logs from one place.

Full stack: React frontend + Express API + MongoDB Atlas.  
Docs: [docs/WHAT-WE-BUILT.md](docs/WHAT-WE-BUILT.md)

## Live URLs

| App | URL |
|---|---|
| Frontend | https://iims-five.vercel.app |
| Backend API | https://iims-s9ze.onrender.com |

## Purpose

Admins and staff can:

- Sign in securely and manage their profile
- Assign **designation** (job title) and **access role** (permissions) separately
- Maintain master lists (school, department, programme, designation, …)
- Save and search records across 47 academic/admin modules
- Review audit logs and portal settings

## Tech stack

| Layer | Stack |
|---|---|
| Frontend | React 18, Vite, Chakra UI, React Router, Axios |
| Backend | Node.js, Express, JWT, httpOnly cookies, Helmet, bcrypt, express-validator, rate-limit |
| Database | MongoDB / MongoDB Atlas |
| Hosting | Vercel (FE) + Render (API) |

## Project structure

```text
iims/
  frontend/     Vite React app
  backend/      Express API + models + seed scripts
  docs/         Project documentation
  render.yaml   Backend deploy blueprint (Render)
  README.md
```

## Features

### Auth & security

- Login / signup (first user becomes admin)
- JWT session + httpOnly cookie; Helmet headers
- Forgot / reset password; email verification (SMTP optional)
- Change password; profile name edit
- Public signup can be turned off in Settings
- Deactivated users cannot log in

### Access control

- Admin-managed roles & permission checkboxes
- Defaults: `admin`, `user`, `faculty`
- Designation ≠ role (e.g. Director vs admin)
- Dedicated `view_audit_logs` permission
- Module record views gated by permissions

### Admin tools

- Users: search, pagination, designation, role, activate/deactivate
- Master data CRUD (incl. Designation)
- Audit logs (login, role/designation changes, records, settings)
- Settings: institute name, support email, signup toggle
- Profile dropdown in header (desktop + mobile)

### Modules & data

- Admin + User dashboards with module tiles
- Shared ModuleWorkspace: create / edit / search / soft-delete records
- Pagination + search; summary API for faster dashboards
- Soft-deleted records are hidden from normal lists

### Reporting & academic UIs

- Dashboard overview: totals, 14-day activity chart, top modules
- CSV export: dashboard, users, audit logs, module records
- Attendance board for attendance modules (daily mark + summary)
- Timetable weekly grid for timetable modules

### Performance

- Lazy-loaded routes; split vendor chunks
- RBAC permission cache
- Master data loaded on demand
- Local dashboard tile icons (no heavy CDN)

## Setup

### 1) Backend

```bash
cd backend
npm install
cp .env.example .env
```

`backend/.env` example:

```env
PORT=5050
MONGO_URI=mongodb+srv://USER:PASS@cluster0.xxxxx.mongodb.net/hs_academic_portal?retryWrites=true&w=majority
JWT_SECRET=your_long_random_secret
CLIENT_URL=http://127.0.0.1:5173,https://iims-five.vercel.app
COOKIE_SECURE=true
```

Optional email (forgot / verify):

```env
SMTP_HOST=...
SMTP_PORT=587
SMTP_USER=...
SMTP_PASS=...
SMTP_FROM=HS Academic <noreply@yourdomain.com>
```

Without SMTP, reset/verify links are logged / returned in dev responses.

```bash
npm run seed
npm run seed:master
npm run seed:data
npm run dev
```

API: `http://127.0.0.1:5050`

### 2) Frontend

```bash
cd frontend
npm install
```

Optional `frontend/.env`:

```env
VITE_API_URL=http://127.0.0.1:5050/api
```

```bash
npm run dev
```

App: `http://127.0.0.1:5173`

### Default / demo logins (after `npm run seed`)

| Role | Email | Password |
|---|---|---|
| Admin | `himani@hsacademic.com` | `admin123` |
| Registrar | `registrar@hsacademic.com` | `demo1234` |
| HOD | `hod@hsacademic.com` | `demo1234` |
| Faculty | `faculty@hsacademic.com` | `demo1234` |
| Staff | `staff@hsacademic.com` | `demo1234` |
| Student | `student@hsacademic.com` | `demo1234` |
| User | `user@hsacademic.com` | `demo1234` |

Login page also has **Role-wise demo login** buttons. Change passwords after first use on the live site.

## Main API groups

| Area | Base path |
|---|---|
| Auth / users / profile | `/api/auth/*` |
| Roles | `/api/roles/*` |
| Master data | `/api/master-data/*` |
| Records | `/api/records/*` (incl. `/summary`) |
| Audit logs | `/api/audit-logs` |
| Settings | `/api/settings` |
| Health | `/api/health` |

## Deploy

- **Vercel:** root directory `frontend`; live API URL is in `frontend/.env.production` (Vite’s file name for the deployed build)
- **Render:** root `render.yaml` or `backend/` with `npm start`
- Set `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` on the host; for the live HTTPS site also set `COOKIE_SECURE=true`

## Scripts

Backend:

```bash
npm run dev          # API with watch
npm run seed         # admin user + default roles
npm run seed:master  # master dropdown data
npm run seed:data    # demo records
npm run test:api     # smoke test (API must be running)
```

Frontend:

```bash
npm run dev
npm run build
```

## Should you build more?

**You can stop here for a solid v1.** Core portal, security, RBAC, admin tools, modules, audit, and deploy are done.

Build more only if you need a clear next use case, for example:

1. Richer dashboards (charts / weekly stats)
2. CSV export (users, audit, records)
3. One polished module UI (attendance calendar or timetable grid)
4. Real SMTP + branded emails on the live site (optional)
5. E2E tests / CI

See [docs/WHAT-WE-BUILT.md](docs/WHAT-WE-BUILT.md) for a plain-English feature list.

## Notes

- Do not commit `backend/.env`
- Keep secrets in local env / host dashboards only
- Backend uses port `5050` locally
- Legacy stubs under `frontend/src/Pages/admin/Academic|Administrator` are unused; live path is `ModuleWorkspace`
