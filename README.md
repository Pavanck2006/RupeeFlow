# RupeeFlow

PennyPilot – A smart personal finance management application to track daily income, expenses, savings, monthly budgets, and yearly financial reports. Take control of your money with insightful dashboards and analytics.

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
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/rupeeflow?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d
COOKIE_EXPIRE=7
FRONTEND_URL=http://localhost:5173
```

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

### Vercel (frontend)

Set the Vercel project root directory to `frontend`, use `npm run build` as the build command, and `dist` as the output directory. Set these environment variables for Production (and Preview if used):

```text
VITE_API_BASE_URL=https://rupeeflow-af6t.onrender.com/api
VITE_MOCK_MODE=false
```

Production builds fail if `VITE_API_BASE_URL` is missing, not HTTPS, points to localhost, or does not end in `/api`. For another backend host, replace the value with its HTTPS API base URL. The API URL is public configuration; do not put credentials or secrets in `VITE_` variables.

### Backend host

Deploy the `backend/` directory with `npm install` and `npm start`. Configure:

```text
NODE_ENV=production
MONGO_URI=<MongoDB Atlas connection string>
JWT_SECRET=<strong random secret>
JWT_EXPIRE=7d
COOKIE_EXPIRE=7
FRONTEND_URL=https://<your-vercel-domain>
DEMO_LOGIN_ENABLED=true
DEMO_LOGIN_EMAIL=demo@rupeeflow.com
DEMO_LOGIN_PASSWORD=<the temporary demo password>
```

`FRONTEND_URL` must be the exact deployed frontend origin (scheme and host, no path); separate multiple allowed origins with commas. The API uses credentialed CORS and secure, `SameSite=None` HTTP-only JWT cookies in production. Keep MongoDB, JWT, SMTP, and demo-login variables on the backend only. MongoDB must be reachable from the backend host.

When demo login is enabled, the server provisions the demo user in MongoDB with the normal bcrypt password hash and uses the existing JWT-cookie authentication. The login page retrieves and displays the credentials from the backend only while this feature is enabled. These credentials are intentionally public for testing and must not be used for sensitive data. Disable access by setting `DEMO_LOGIN_ENABLED=false` and redeploying; existing demo JWTs are rejected once disabled.
