![Furnico — Crafting Comfort for You](./docs/images/furnico-banner.jpg)

# Furnico

*Crafting Comfort for You* — A full-stack luxury furniture e-commerce application built with React, Vite, Express, MongoDB, and Stripe.

## Features

- **Storefront & Catalog:** Curated home showcase, product browsing and search/filtering, product detail pages with image galleries and live stock visibility.
- **Cart & Checkout:** Persistent shopping cart, protected checkout flow, and order confirmation/tracking (`My Orders` and detailed order views).
- **Payments & Webhooks:** Stripe PaymentIntent integration on the frontend and backend with raw-body Stripe webhook handling.
- **Authentication & Profiles:** JWT-based user registration, login, and profile management.
- **Admin Dashboard:** Protected admin portal (`/admin-dashboard`) for dashboard metrics, revenue analytics, product management, order status updates, and payment records.
- **Health Check & Keep-Alive Automation:** Lightweight `/health` endpoint paired with a GitHub Actions cron workflow that pings the backend every 10 minutes.

### Curated Categories

![Furnico Collection — Sofas, Chairs, Tables, Beds, and Lighting](./docs/images/collection-showcase.jpg)

## Architecture

![Furnico System Architecture](./docs/images/furnico-architecture.jpg)

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 7, Tailwind CSS v4, Redux Toolkit, React Router v7, Framer Motion, Axios, `@stripe/react-stripe-js` |
| **Backend** | Node.js (`>=18.0.0`), Express 5, Mongoose 9 (MongoDB), JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, Stripe SDK |
| **CI/CD & Automation** | GitHub Actions (`health-check.yml`, `ci.yml`), Vercel (`FrontEnd/vercel.json`) |

## Project Structure

```text
Furnico/
├── .github/
│   └── workflows/
│       ├── ci.yml                  # Frontend S3 + CloudFront deploy workflow
│       └── health-check.yml        # 10-minute keep-alive check for /health
├── docs/
│   └── images/                     # README banner, collection showcase, and architecture diagram
├── FrontEnd/
│   ├── src/
│   │   ├── app/                    # Redux store
│   │   ├── components/             # UI, layout, checkout, and admin widgets
│   │   ├── context/                # Auth and cart providers
│   │   ├── hooks/                  # Custom auth/cart hooks
│   │   ├── pages/                  # Storefront, checkout, order, and admin pages
│   │   ├── routes/                 # Application routes (AppRoutes.jsx)
│   │   └── services/               # Axios API clients
│   ├── package.json
│   ├── vercel.json                 # SPA rewrite configuration
│   └── vite.config.js              # Vite + Tailwind + /api dev proxy
└── server/
    ├── config/                     # MongoDB connection & Stripe initialization
    ├── controllers/                # Route handlers
    ├── middleware/                 # Auth, admin, async, and error middleware
    ├── models/                     # Mongoose schemas (User, Product, Category, Order, Payment, Banner)
    ├── routes/                     # Express routers
    ├── utils/                      # JWT token helper
    ├── package.json
    ├── seeder.js                   # Sample categories and products seeder
    └── server.js                   # Express app entry point
```

## Prerequisites

- **Node.js** `>=18.0.0` and **npm**
- **MongoDB** database (local instance or MongoDB Atlas)
- **Stripe** account (publishable key, secret key, and webhook signing secret)

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/jay2006-dev/Furnico.git
cd Furnico
```

### 2. Configure Environment Variables

#### Backend (`server/.env`)

Create a `.env` file in `server/` with the following variables:

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | Server port (defaults to `5000`) |
| `MONGO_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Secret key used to sign JWT tokens |
| `STRIPE_SECRET_KEY` | Yes | Stripe secret API key |
| `STRIPE_WEBHOOK_SECRET` | Yes | Stripe webhook endpoint signing secret |
| `CLIENT_URL` | No | Frontend origin URL |
| `NODE_ENV` | No | Set to `production` to omit stack traces in error responses |

#### Frontend (`FrontEnd/.env`)

Create a `.env` file in `FrontEnd/` with the following variables:

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_URL` | Yes | Base API URL (e.g., `http://localhost:5000/api/v1` or deployed `/api/v1` URL) |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Yes | Stripe publishable key |

> **Note:** In local development, `FrontEnd/vite.config.js` also proxies `/api` requests to `http://localhost:5000`.

### 3. Install Dependencies

```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../FrontEnd
npm install
```

### 4. Seed Sample Data (Optional)

From the `server/` directory, run the seeder to populate 5 categories (`Sofa`, `Chair`, `Table`, `Bed`, `Lighting`) and sample products:

> **Warning:** `seeder.js` deletes all existing documents in the `Product` and `Category` collections before inserting sample data.

```bash
cd server
node seeder.js
```

### 5. Run Locally

Start the backend and frontend in separate terminals:

```bash
# Terminal 1 — Backend (uses nodemon)
cd server
npm run dev
```

```bash
# Terminal 2 — Frontend (Vite dev server)
cd FrontEnd
npm run dev
```

## Available Scripts

### Backend (`server/package.json`)

| Command | Description |
| --- | --- |
| `npm start` | Start Express server (`node server.js`) |
| `npm run dev` | Start development server with `nodemon` |

### Frontend (`FrontEnd/package.json`)

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Build production bundle into `FrontEnd/dist` |
| `npm run lint` | Run ESLint across the frontend codebase |
| `npm run preview` | Preview the production build locally |

## Backend API Overview

### Health Check Endpoints

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | Lightweight keep-alive endpoint returning `{ status, message, timestamp }` |
| `GET` | `/api/v1/health` | Public | Basic API status endpoint (`{ message: "Furnico API running.." }`) |

Example `GET /health` response (`200 OK`):

```json
{
  "status": "healthy",
  "message": "Backend is running",
  "timestamp": "2026-12-01T10:30:00.000Z"
}
```

### Resource Routes

| Prefix | Endpoints | Access |
| --- | --- | --- |
| `/api/v1/auth` | `POST /register`, `POST /login`, `GET /profile`, `PUT /profile` | Public (`register`, `login`), Protected (`profile`) |
| `/api/v1/products` | `GET /`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id` | Public (`GET`), Admin (`POST`, `PUT`, `DELETE`) |
| `/api/v1/categories` | `GET /`, `POST /`, `DELETE /:id` | Public (`GET`), Admin (`POST`, `DELETE`) |
| `/api/v1/orders` | `POST /`, `GET /myorders`, `GET /:id`, `GET /`, `PUT /:id` | Protected (`POST`, `/myorders`, `/:id`), Admin (`GET /`, `PUT /:id`) |
| `/api/v1/payment` | `POST /create-payment-intent`, `GET /` | Protected (`create-payment-intent`), Admin (`GET /`) |
| `/api/v1/admin` | `GET /stats`, `GET /orders`, `PUT /orders/:id`, `GET /products`, `PUT /products/:id`, `DELETE /products/:id`, `GET /revenue`, `GET /payments` | Admin |
| `/api/webhook` | `POST /stripe` | Stripe signature verification (`express.raw`) |

## GitHub Actions & Keep-Alive Automation

### Backend Health Check (`.github/workflows/health-check.yml`)

Runs on a UTC cron schedule every 10 minutes (`*/10 * * * *`) and supports manual runs via `workflow_dispatch`.

- **Required GitHub Repository Secret:**
  - `BACKEND_URL`: Root URL of your deployed backend without `/api/v1` or a trailing slash (for example, `https://your-backend.onrender.com`).
- **Behavior:** Sends a `GET` request to `${BACKEND_URL%/}/health` with a 15s connection timeout, 90s request timeout, and 5-minute job timeout. Any connection error, timeout, or non-`200` status fails the workflow.
- **Setup:** Go to **Settings → Secrets and variables → Actions → New repository secret** and add `BACKEND_URL`, then test manually via **Actions → Backend Health Check → Run workflow**.

### Frontend CI/CD (`.github/workflows/ci.yml`)

Configured for S3 + CloudFront deployment on pushes to `main` touching `client/**`, requiring secrets `AWS_DEPLOY_ROLE_ARN`, `AWS_REGION`, `S3_BUCKET`, and `CLOUDFRONT_DISTRIBUTION_ID`. (Note: the frontend directory in this repository is named `FrontEnd/` and also includes `FrontEnd/vercel.json` for Vercel SPA rewrites.)
