# Township Management System

Monorepo for a township management system with React + Vite client and Express + MySQL API.

## Structure

- `client/` React app (Vite + Tailwind + shadcn/ui components)
- `server/` Express API
- `server/uploads/` stores uploaded request photos

## Setup

📖 **For a detailed, step-by-step setup guide, see [SETUP.md](./SETUP.md).**

### Quick setup script

Run the helper script to bootstrap env files and dependencies.

Local setup:

```bash
./scripts/setup.sh
```

Docker setup (recommended for first run):

```bash
./scripts/setup.sh --docker
```

### Manual setup

1. Create the database and tables:

```sql
SOURCE /path/to/server/sql/schema.sql;
```

2. Configure environment variables:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

3. Install dependencies:

```bash
cd server && npm install
cd ../client && npm install
```

4. Seed admin, staff users, and categories:

```bash
cd server
npm run seed
```

5. Run servers:

```bash
cd server && npm run dev
cd ../client && npm run dev
```

Default credentials (dev) — see [SETUP.md](./SETUP.md) for staff logins:

- Admin: `admin@township.local` / `Admin123!`

## Notes

- Password reset is dev-only: the API returns a reset token.
- JWT is stored in localStorage for the client.
- Staff accounts require admin approval.

## Docker

Docker Compose spins up MySQL, the API server, and the React client:

```bash
docker compose up -d --build
```

Seed data inside the container:

```bash
docker compose exec -T server npm run seed
```

Client: `http://localhost:5173`  
API: `http://localhost:4000/health`
