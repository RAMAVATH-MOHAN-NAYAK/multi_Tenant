# Notes Backend (Express + MongoDB)

## Setup
1. Copy `.env.example` to `.env` and set `MONGO_URL` and `JWT_SECRET`.
2. `npm install`
3. `npm run seed` to create tenants and users
4. `npm run dev` to start server on port 4000

## Seeded accounts (password: password)
- admin@acme.test (Admin, tenant: acme)
- user@acme.test (Member, tenant: acme)
- admin@globex.test (Admin, tenant: globex)
- user@globex.test (Member, tenant: globex)

API endpoints:
- GET /health
- POST /auth/login { email, password }
- GET/POST /notes (Authorization: Bearer <token>)
- GET/PUT/DELETE /notes/:id (Authorization: Bearer <token>)
- POST /tenants/:slug/upgrade (Authorization: Bearer <token>, admin only)
