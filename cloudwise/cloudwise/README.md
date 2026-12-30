# CloudWise
Service-model (IaaS/PaaS/SaaS) and cost advisor. Costs use illustrative rates.

## Run
npm install && npm start  (open http://localhost:3000)

## Deploy (free plans only)
Render Web Service: build `npm install`, start `npm start`.
Environment: ROLL_NO, ADMIN_USER, ADMIN_PASS, DATABASE_URL (free Postgres, e.g. Supabase pooler URL; without it, history is lost on restart).

## Architecture
Browser -> Express on Render (static frontend + API) -> Postgres
