#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

function copy_env_if_missing() {
  local source_file="$1"
  local target_file="$2"
  if [ ! -f "$target_file" ]; then
    cp "$source_file" "$target_file"
  fi
}

copy_env_if_missing "$ROOT_DIR/.env.example" "$ROOT_DIR/.env"
copy_env_if_missing "$ROOT_DIR/server/.env.example" "$ROOT_DIR/server/.env"
copy_env_if_missing "$ROOT_DIR/client/.env.example" "$ROOT_DIR/client/.env"

if [[ "${1:-}" == "--docker" ]]; then
  echo "Starting Docker services..."
  docker compose -f "$ROOT_DIR/docker-compose.yml" up -d --build

  echo "Waiting for MySQL to be ready..."
  set -a
  source "$ROOT_DIR/.env"
  set +a

  until docker compose -f "$ROOT_DIR/docker-compose.yml" exec -T mysql \
    mysqladmin ping -h localhost -u root -p"$MYSQL_ROOT_PASSWORD" --silent; do
    sleep 2
  done

  echo "Seeding admin user and categories..."
  docker compose -f "$ROOT_DIR/docker-compose.yml" exec -T server npm run seed

  echo "Docker setup complete."
  echo "Client: http://localhost:5173"
  echo "API: http://localhost:4000/health"
  exit 0
fi

echo "Installing local dependencies..."
(cd "$ROOT_DIR/server" && npm install)
(cd "$ROOT_DIR/client" && npm install)

cat <<'OUTPUT'
Local setup complete.

Next steps:
1) Ensure MySQL is running locally.
2) Create schema: mysql -u root -p < server/sql/schema.sql
3) Seed data: cd server && npm run seed
4) Run servers:
   - cd server && npm run dev
   - cd client && npm run dev
OUTPUT
