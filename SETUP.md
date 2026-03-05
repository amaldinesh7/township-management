# Township Management — Setup Guide

Step-by-step setup for developers. Choose **Docker** (easiest) or **Local** (no Docker).

---

## Prerequisites

### For Docker setup (recommended)

- **Docker Desktop** — [Download](https://www.docker.com/products/docker-desktop/)
- **Git** — to clone the repo

### For local setup

- **Node.js** 18+ — [Download](https://nodejs.org/)
- **MySQL** 8.0 — [Download](https://dev.mysql.com/downloads/mysql/) or install via Homebrew: `brew install mysql`
- **Git** — to clone the repo

---

## Option A: Docker Setup (Recommended)

### 1. Clone & open the project

```bash
git clone <repo-url> township-management
cd township-management
```

### 2. Run the automated setup

```bash
chmod +x scripts/setup.sh   # Make the script executable (first time only)
./scripts/setup.sh --docker
```

This script will:

1. Copy `.env.example` → `.env` (and server/client envs) if they don't exist
2. Build and start MySQL, API server, and React client in Docker
3. Wait for MySQL to be ready
4. Seed the admin user and categories

### 3. Open the app

| What           | URL                      |
|----------------|--------------------------|
| React client   | http://localhost:5173    |
| API health     | http://localhost:4000/health |

### 4. Log in

- **Email:** `admin@township.local`
- **Password:** `Admin123!`

---

## Option B: Local Setup (Without Docker)

Use this if you prefer running Node and MySQL directly on your machine.

### 1. Clone & open the project

```bash
git clone <repo-url> township-management
cd township-management
```

### 2. Run the setup script (env files + dependencies)

```bash
chmod +x scripts/setup.sh
./scripts/setup.sh
```

This copies env files and installs npm dependencies. It does **not** start MySQL or the app.

### 3. Start MySQL

Make sure MySQL is running. Examples:

- **macOS (Homebrew):** `brew services start mysql`
- **Windows:** Start MySQL from Services or MySQL Workbench
- **Linux:** `sudo systemctl start mysql` (or `mysql`)

### 4. Create the database and tables

**If MySQL client is installed locally:**

```bash
mysql -u root -p < server/sql/schema.sql
```

Enter your MySQL root password when prompted. The script creates the database and tables.

**If you only have Docker but want to run Node locally:**

```bash
# Start only MySQL in Docker
docker compose up -d mysql

# Wait ~30 seconds for MySQL to start, then run the schema
docker compose exec -T -e MYSQL_PWD=township_root mysql mysql -u root township_management < server/sql/schema.sql
```

### 5. Check environment variables

Ensure `server/.env` has the right DB settings. Default for local MySQL:

```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=        # Your MySQL root password, or leave blank if no password
DB_NAME=township_management
DB_PORT=3306
```

If you use different MySQL user/password, update these. See `server/.env.example` for all options.

### 6. Seed admin user and categories

```bash
cd server
npm run seed
```

### 7. Start the servers

Use two terminals:

**Terminal 1 — API server:**

```bash
cd server
npm run dev
```

**Terminal 2 — React client:**

```bash
cd client
npm run dev
```

### 8. Open the app

- **Client:** http://localhost:5173  
- **API health:** http://localhost:4000/health  

**Login:** `admin@township.local` / `Admin123!`

---

## Environment Variables

### Root `.env` (used by Docker Compose)

| Variable             | Default             | Purpose                                  |
|----------------------|---------------------|------------------------------------------|
| MYSQL_ROOT_PASSWORD  | township_root       | MySQL root password                      |
| MYSQL_DATABASE       | township_management | Database name                            |
| MYSQL_USER           | township_user       | App database user                        |
| MYSQL_PASSWORD       | township_pass       | App database password                    |
| JWT_SECRET           | super_secret_dev_key| Secret for JWT tokens (change in prod!)  |
| ADMIN_EMAIL          | admin@township.local| Admin login email                        |
| ADMIN_PASSWORD       | Admin123!           | Admin login password                     |

### Server `.env`

| Variable       | Default             | Purpose                          |
|----------------|---------------------|----------------------------------|
| PORT           | 4000                | API port                         |
| CLIENT_ORIGIN  | http://localhost:5173| Allowed origin for CORS          |
| DB_HOST        | localhost           | MySQL host (use `mysql` in Docker)|
| DB_USER        | root                | MySQL user                       |
| DB_PASSWORD    | (empty)             | MySQL password                   |
| DB_NAME        | township_management| Database name                    |
| DB_PORT        | 3306                | MySQL port                       |

### Client `.env`

| Variable      | Default                  | Purpose           |
|---------------|--------------------------|-------------------|
| VITE_API_URL  | http://localhost:4000/api| API base URL      |

---

## Troubleshooting

### "command not found: mysql"

You don’t have the MySQL client installed. Either:

1. Install MySQL locally (includes the client), or  
2. Use Docker: `docker compose exec -T -e MYSQL_PWD=township_root mysql mysql -u root township_management < server/sql/schema.sql`

### "the input device is not a TTY"

Use `-T` when piping to `docker compose exec`:

```bash
docker compose exec -T -e MYSQL_PWD=township_root mysql mysql -u root township_management < server/sql/schema.sql
```

### "ECONNREFUSED" or "Cannot connect to MySQL"

- MySQL might not be running: `brew services start mysql` or `docker compose up -d mysql`
- Verify `DB_HOST`, `DB_PORT`, `DB_USER`, and `DB_PASSWORD` in `server/.env`
- If using Docker, use `DB_HOST=mysql` (service name) instead of `localhost`

### Port already in use (3306, 4000, 5173)

Another process is using the port. Either stop it or change the port in:

- `docker-compose.yml` (ports section)
- `server/.env` (PORT)
- `client/.env` (Vite uses 5173 by default)

### Schema already applied / "Table already exists"

If you’ve run the schema before, you can safely ignore this. To reset:

```bash
# With Docker
docker compose down -v   # removes volumes
docker compose up -d      # fresh start
```

---

## Quick Reference

| Action              | Command                                      |
|---------------------|----------------------------------------------|
| Start everything    | `docker compose up -d --build`                |
| Stop everything     | `docker compose down`                        |
| View logs           | `docker compose logs -f`                     |
| Run schema (Docker) | `docker compose exec -T -e MYSQL_PWD=township_root mysql mysql -u root township_management < server/sql/schema.sql` |
| Seed data (Docker)  | `docker compose exec -T server npm run seed`  |
| Seed data (local)   | `cd server && npm run seed`                  |

---

## Default Logins

### Admin

- **Email:** admin@township.local  
- **Password:** Admin123!  

### Staff (seeded for development)

| Email                      | Password   |
|----------------------------|------------|
| jane.smith@township.local  | Staff123!  |
| john.doe@township.local    | Staff123!  |
| alice.wilson@township.local| Staff123!  |

For production, change these in your environment variables.
