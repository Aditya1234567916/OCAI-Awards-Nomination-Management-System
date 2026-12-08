# OCAI Awards 2026 — Nomination & Management System

Full-stack MERN application built with **React 19 + TypeScript + Tailwind CSS v4**, **Node.js + Express**, **MongoDB + Mongoose**, **JWT Authentication + RBAC**, and **Vitest + Supertest** automated integration tests.

---

## Key Features

### Customer Portal
- **Authentication**: Registration, Login, Logout, client + server Zod validation, protected routes, and dark/light Gala theme toggle.
- **Interactive Award Discovery (`/awards`)**: Dynamic MongoDB-backed categories with 3D-tilt award cards, expandable eligibility criteria, server-side search, track filter, age-group filter, and pagination.
- **Guided Nomination Studio (`/nominate`)**:
  - Multi-step interactive wizard paired with a **Live Digital Nomination Pass Preview**.
  - Supports **Self** (auto-fills profile contact) or **Someone Else** nominations.
  - Automatically reveals & requires **Parent / Legal Guardian Information** when age group is **8–17 years**.
  - Enforces **maximum 2 distinct award categories per registered user** and **prevents duplicate nominations** (enforced on both UI and backend + MongoDB compound unique indexes).
  - Generates a unique Nomination ID (`OCAI-2026-XXXXXX`) automatically.
- **My Nominations (`/my-nominations`)**: Search, status filter, 3-step jury pipeline indicator, committee remarks, and downloadable/copyable Official Nomination Pass modal.

### Admin Jury Command Center (`/admin`)
- **Overview & Analytics**: Total Registered Users, Total Nominations, Pending, Accepted, Rejected KPIs, SVG Status Donut chart, and Category Breakdown bars.
- **Nomination Management**: Server-side search & multi-filter table, slide-over Nominee Dossier Drawer, Accept/Reject actions with Admin Remarks.
- **Award Management**: Create award categories, edit details & structured eligibility criteria, activate/deactivate tracks.
- **User Management**: Paginated user directory with nomination quotas and slide-over drawer displaying each user's associated nominations.

---

## Project Structure

```
ocai-awards-2026/
├── backend/         # Express REST API, Mongoose models, JWT/RBAC, seed & Vitest suite
├── frontend/        # React + Vite + TypeScript + Tailwind CSS UI
└── docs/            # API Documentation, DB Schema & Postman Collection
```

---

## Installation & Setup

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure Environment Variables
Copy `backend/.env.example` to `backend/.env` (already preconfigured for local development):
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/ocai_awards_2026
JWT_SECRET=ocai_awards_2026_dev_jwt_secret_key_change_in_prod
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
AUTO_IN_MEMORY_FALLBACK=true
SEED_ON_EMPTY=true
```
> **Note**: If MongoDB is running locally at `MONGODB_URI`, the backend connects directly. When `AUTO_IN_MEMORY_FALLBACK=true`, if local MongoDB is stopped, it seamlessly boots an embedded `MongoMemoryServer` and seeds fictional sample data automatically.

### 3. Seed Sample Data (Optional manual run)
```bash
npm run seed
```

### 4. Start Development Servers (Frontend + Backend)
```bash
npm run dev
```
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api`

---

## Fictional Demo Credentials

| Role | Email | Password |
|---|---|---|
| **Admin Jury** | `admin@ocai-awards.test` | `AdminPassword123!` |
| **Customer** | `aarav@example.test` | `UserPassword123!` |
| **Customer 2** | `sophia@example.test` | `UserPassword123!` |

*(You can also click the one-click Demo Account fill buttons on the Sign In page.)*

---

## Testing & Production Build

Run the automated backend integration & business-rule test suite:
```bash
npm test
```

Build both backend and frontend for production:
```bash
npm run build
```

---

## Documentation
- [API Documentation](docs/API_DOCUMENTATION.md)
- [Database Schema](docs/DATABASE_SCHEMA.md)
- [Postman Collection](docs/OCAI_Awards_2026.postman_collection.json)
