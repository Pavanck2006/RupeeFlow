# RupeeFlow

PennyPilot is a personal finance management application for tracking income, expenses, savings, monthly budgets, and yearly financial reports. The personal dashboard uses a private Cloudflare Access gateway; it has no in-app login or registration screen.

## Deployed Application

[Open the Yearly Reports page](https://rupee-flow-61xsnvtnc-pavanck2006.vercel.app/reports/yearly).

## Project Structure

- `backend/` – Node.js + Express API server (port 5000)
- `frontend/` – React + Vite client (port 5173)

## Prerequisites

- Node.js (v18+)
- MongoDB Atlas account (or a MongoDB connection string)

## Getting Started

### 1. Install dependencies

From the repository root (`RupeeFlow/`):

```bash
# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

### 2. Configure environment variables

**Backend** (`backend/.env`): copy `backend/.env.example` to `backend/.env` and fill in your values:

```
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/rupeeflow?retryWrites=true&w=majority
PERSONAL_USER_EMAIL=<email of the existing personal account>
PERSONAL_PROFILE_NAME=Pavan C K
FRONTEND_URL=http://localhost:5173
```

For local development, `PERSONAL_USER_EMAIL` selects the existing data owner and Cloudflare is not required. If it is omitted, the API only auto-selects an account when exactly one non-demo account exists. Production always requires a valid Cloudflare Access identity.

**Frontend** (`frontend/.env`): copy `frontend/.env.example` to `frontend/.env`:

```
VITE_API_BASE_URL=http://localhost:5000/api
VITE_MOCK_MODE=false
```

### 3. Running the project

Run both the backend and frontend in separate terminals:

**Backend** (from `backend/`):

```bash
# Development (auto-reloads)
npm run dev

# Production
npm start
```

**Frontend** (from `frontend/`):

```bash
# Development with hot-reload
npm run dev

# Production build
npm run build

# Preview production build
npm run preview

# Lint
npm run lint
```

Once running, the API is at `http://localhost:5000` and the frontend is at `http://localhost:5173`.

## Deployment

The app's data APIs must not be exposed without protection. Production uses Cloudflare Access at the frontend domain, a Vercel server-side API proxy, and Cloudflare Access JWT verification on Render. Direct calls to the public Render hostname are rejected unless they carry a valid, correctly-audienced Access assertion.

### Cloudflare Access and DNS

1. Add a custom domain to Cloudflare and connect a frontend hostname to the Vercel project.
2. Create a Cloudflare Access self-hosted application for that hostname and allow only your email address.
3. Configure the Access application audience tag and team domain in Render.
4. Allow only your email in the Cloudflare Access policy. It must already exist on a non-demo MongoDB user profile; the API does not create or merge user accounts. `PERSONAL_USER_EMAIL` can optionally pin the backend to that email; if unset, the backend uses the verified Cloudflare Access identity.
5. Access the app through the Cloudflare-protected custom hostname. The default `vercel.app` hostname is not the private entry point.

### Vercel (frontend)

Set the Vercel project root directory to `frontend`, use `npm run build` as the build command, and `dist` as the output directory. Set these environment variables for Production (and Preview if used):

```text
VITE_API_BASE_URL=https://<your-cloudflare-protected-frontend-domain>/api
VITE_MOCK_MODE=false
BACKEND_API_URL=https://rupeeflow-2.onrender.com/api
```

`BACKEND_API_URL` is read only by the Vercel server-side function; do not rename it to a `VITE_` variable. The browser calls the same-origin `/api` proxy, which forwards Cloudflare's signed assertion to Render. Set `VITE_API_BASE_URL` to the protected frontend URL ending in `/api`; if omitted, production defaults to the same-origin `/api` path (never localhost).

### Render (backend)

Deploy the `backend/` directory on Render with `npm install` and `npm start`. Configure:

```text
NODE_ENV=production
MONGO_URI=<MongoDB Atlas connection string>
FRONTEND_URL=https://<your-cloudflare-protected-frontend-domain>
PERSONAL_PROFILE_NAME=Pavan C K
CLOUDFLARE_ACCESS_TEAM_DOMAIN=<your-team>.cloudflareaccess.com
CLOUDFLARE_ACCESS_AUD=<Cloudflare Access application audience tag>
```

Render supplies `PORT`. Set `FRONTEND_URL` to the exact custom frontend origin (scheme and host, no path). In Atlas, allow connections from the Render service's outbound IP addresses.
`PERSONAL_USER_EMAIL` is optional in production; set it only if you want an additional email pin. Without it, requests still require a valid Cloudflare Access JWT, and its verified email must match an existing non-demo MongoDB account.

### MongoDB data migration

Financial records were previously stored in `backend/data/rupeeflow.json`, while MongoDB held user profiles. This JSON file is gitignored, so it may not be present in a Render deployment. Before deploying, back up the file and run the migration from the local `backend/` directory, where the legacy file exists and `.env` points to the intended MongoDB database:

```bash
npm run migrate:legacy
```

The command copies legacy users, transactions, budgets, and categories into MongoDB with their existing IDs and owner IDs. It is idempotent, does not overwrite existing MongoDB records, and leaves the JSON file untouched. Verify the migrated record counts before deploying. Backend startup also runs the same migration if the JSON file is available there. New financial records are written to MongoDB.

The production backend fails closed if Cloudflare Access configuration is missing, the Access assertion is invalid, or the identity email does not match the configured personal account. No demo user is provisioned or displayed. Existing demo records, if any, are not deleted.
