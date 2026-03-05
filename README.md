# Township Management System

Monorepo for a township management system with React + Vite client and Express + MySQL API.

## Structure

- `client/` React app (Vite + Tailwind + shadcn/ui components)
- `server/` Express API
- `server/uploads/` stores uploaded request photos

## Setup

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

4. Seed admin user + categories:

```bash
cd server
npm run seed
```

5. Run servers:

```bash
cd server && npm run dev
cd ../client && npm run dev
```

Default admin credentials (dev):

- `admin@township.local`
- `Admin123!`

## Notes

- Password reset is dev-only: the API returns a reset token.
- JWT is stored in localStorage for the client.
- Staff accounts require admin approval.
