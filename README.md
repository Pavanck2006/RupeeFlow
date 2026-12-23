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
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/rupeeflow?retryWrites=true&w=majority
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
VITE_API_BASE_URL=https://rupeeflow-2.onrender.com/api
VITE_MOCK_MODE=false
```

Production builds fail if `VITE_API_BASE_URL` is missing, not HTTPS, points to localhost, or does not end in `/api`. For another backend host, replace the value with its HTTPS API base URL. The API URL is public configuration; do not put credentials or secrets in `VITE_` variables.

### Backend host

Deploy the `backend/` directory on Render with `npm install` and `npm start`. Configure:

```text
NODE_ENV=production
MONGO_URI=<MongoDB Atlas connection string>
JWT_SECRET=<strong random secret>
JWT_EXPIRE=7d
COOKIE_EXPIRE=7
FRONTEND_URL=https://rupee-flow-ixr1-psi.vercel.app
DEMO_LOGIN_ENABLED=true
DEMO_LOGIN_EMAIL=demo@rupeeflow.com
DEMO_LOGIN_PASSWORD=RupeeFlow@123
```

Render supplies `PORT`. `FRONTEND_URL` is the exact deployed frontend origin (scheme and host, no path); separate additional allowed origins with commas. The deployed frontend origin is also allow-listed by the backend. The API uses credentialed CORS and secure, `SameSite=None` HTTP-only JWT cookies on Render. Keep MongoDB, JWT, SMTP, and demo-login variables on the backend only. In Atlas, allow connections from the Render service's outbound IP addresses.

When demo login is enabled, the server provisions the demo user in MongoDB (including when the database has no users) with the normal bcrypt password hash and uses the existing JWT-cookie authentication. The login page fetches and displays the credentials from the backend and provides a Demo Login button; the password is not embedded in frontend source. These credentials are intentionally public for testing and must not be used for sensitive data. If the demo email is already owned by a non-demo user, startup stops rather than changing that user's account. Disable demo access with `DEMO_LOGIN_ENABLED=false` and redeploy; existing demo JWTs are rejected once disabled.

Authentication routes include `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `GET /api/auth/account`, and `GET /api/auth/demo-credentials`. Registration requires name, email, password, and confirmPassword. Passwords are hashed by the existing Mongoose model hook.
