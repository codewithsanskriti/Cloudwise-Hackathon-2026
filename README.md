# Cloudwise — Cloud Hackathon 2026

A full-stack cloud workload recommendation and cost simulation dashboard.

## Features
- Workload input form (peak requests/second, storage, transfer, users, uptime, budget, workload type)
- REST API recommendation engine
- Monthly and annual cost estimates
- IaaS VM, PaaS, serverless and SaaS model comparison
- Rule-based readiness score and risk notes
- +50% traffic sensitivity comparison
- JSON export
- Optional MongoDB scenario persistence
- Responsive React dashboard

## Stack
- Frontend: React + Vite
- Backend: Node.js + Express
- Database: MongoDB Atlas (optional; API works in demo mode without it)

## Run locally

Requirements: Node.js 20+ and npm.

1. Open this folder in VS Code.
2. Open Terminal and run:
   ```bash
   npm run install:all
   ```
3. Copy `backend/.env.example` to `backend/.env`.
4. (Optional) Add your MongoDB connection string to `backend/.env` as `MONGODB_URI=...`.
5. Copy `frontend/.env.example` to `frontend/.env`.
6. From the project root run:
   ```bash
   npm install
   npm run dev
   ```
7. Open the Vite URL shown in terminal (usually http://localhost:5173).

Backend runs on http://localhost:5001.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | API and database status |
| POST | `/api/recommend` | Generate recommendation |
| POST | `/api/compare` | Compare two workload scenarios |
| GET | `/api/scenarios` | List saved scenarios |
| POST | `/api/scenarios` | Save a scenario (MongoDB required) |

Example request:
```json
{
  "traffic": 120,
  "storage": 80,
  "transfer": 40,
  "users": 25,
  "uptime": 24,
  "workloadType": "web",
  "budget": 12000
}
```

## Pricing assumptions — important
The assignment describes an **ABES Cloud fictional rate card**. The project keeps rates in `backend/src/pricing.js` so they can be edited in one place. The screenshot's small text is not fully legible; verify every rate against the original PDF before final submission. These are simulation estimates, not live AWS/Azure/GCP prices.

## Deployment outline
- Backend: Render Web Service, root directory `backend`, build command `npm install`, start command `npm start`.
- Frontend: Vercel, root directory `frontend`, build command `npm run build`, output directory `dist`.
- Vercel environment variable: `VITE_API_URL=https://YOUR-RENDER-SERVICE.onrender.com`
- Render environment variables: `CLIENT_URL=https://YOUR-VERCEL-APP.vercel.app`, `MONGODB_URI=...` (optional), `NODE_ENV=production`.
- For MongoDB Atlas, create a free cluster, create a database user, and allow the Render service to connect. Use a strong unique password; never commit `.env`.

## Limitations / honest interpretation
This is a deterministic educational recommendation engine based on the fictional ABES rate card and capacity assumptions. It does not query live cloud-provider pricing or deploy workloads to cloud providers. Do not describe it as a live multi-cloud deployment tool unless those integrations are actually implemented.
