# CareAtHome — On-Demand Home Nursing & Elder Care Booking Platform

Full-stack booking app: patients browse nurses/caregivers and book home visits;
nurses manage their profile/availability and accept, reject, or complete bookings.

- **Backend**: Node.js + Express + PostgreSQL, JWT auth
- **Frontend**: React (Vite) + React Router

## 1. Run locally

**Database (pick one):**
- Install Postgres locally, create a `homecare` database, OR
- `docker run --name pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=homecare -p 5432:5432 -d postgres:16-alpine`

**Backend:**
```bash
cd backend
cp .env.example .env      # edit DATABASE_URL / JWT_SECRET
npm install
npm run dev               # http://localhost:5000
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev                # http://localhost:5173
```
The frontend calls `http://localhost:5000/api` by default. To change it, create
`frontend/.env` with `VITE_API_URL=http://localhost:5000/api`.

Tables are created automatically on backend startup (see `backend/db.js`).

## 2. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit: CareAtHome booking platform"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```
`.env` is git-ignored, so secrets never get committed — set them as environment
variables on whatever host you deploy to instead.

## 3. Going live with no single point of failure

A single VM running one Node process and one database is the classic SPOF setup:
if that one machine, process, or disk dies, the whole app goes down. The fix is
redundancy at every layer plus health-checked automatic failover:

| Layer | SPOF risk | Fix |
|---|---|---|
| Frontend | One server serves static files | Deploy to **Vercel** or **Netlify** — static assets are served from their global CDN with automatic redundancy, no server to go down |
| Backend | One Node process | Deploy on **Render**, **Railway**, or **Fly.io** with **2+ instances/replicas**; their built-in load balancer routes around any instance that fails the `/api/health` check |
| Database | One Postgres box | Use a **managed Postgres with replication/failover**: Neon, Supabase, or Railway Postgres (all offer this on free/low tiers); avoid a single self-hosted Postgres container in production |
| DNS/Edge | One origin | Put **Cloudflare** in front (free tier) for DDoS protection and edge caching |

This repo already includes the pieces needed for that pattern:
- `GET /api/health` — point any load balancer or uptime monitor here
- A **connection pool** (not one connection) in `db.js`
- `docker-compose.yml` + `nginx.conf` — demonstrates 2 backend replicas behind
  an nginx load balancer locally, mirroring the production setup

### Suggested free/low-cost production path
1. **Database**: create a free Neon or Supabase Postgres project, copy its connection string.
2. **Backend**: deploy `backend/` to Render as a Web Service, set `DATABASE_URL`,
   `JWT_SECRET`, `CLIENT_ORIGIN` as environment variables, set instance count to 2.
3. **Frontend**: deploy `frontend/` to Vercel, set `VITE_API_URL` to your Render
   backend URL + `/api`.
4. **DNS**: put your domain behind Cloudflare, pointing at Vercel (frontend) and
   Render (backend subdomain, e.g. `api.yourapp.com`).

With this setup, no single server, process, or disk failure takes the whole
platform down.

## Project structure
```
homecare-platform/
  backend/         Express API (auth, nurses, bookings)
  frontend/        React app (patients + nurses UI)
  docker-compose.yml   local demo: 2 backend replicas + nginx + postgres
  nginx.conf
```

## API summary
- `POST /api/auth/register` — { name, email, password, role: 'patient'|'nurse', phone }
- `POST /api/auth/login` — { email, password }
- `GET /api/nurses` — list nurses
- `PUT /api/nurses/me` — nurse updates own profile (auth: nurse)
- `POST /api/bookings` — patient creates booking (auth: patient)
- `GET /api/bookings/mine` — bookings for current user (auth)
- `PATCH /api/bookings/:id/status` — accept/reject/complete/cancel (auth)
