#!/usr/bin/env sh
# Бэкап базы данных PostgreSQL контейнера network-postgres.
set -eu

TIMESTAMP=$(date +%Y%m%d-%H%M%S)
BACKUP_DIR="${BACKUP_DIR:-./backups}"
DB_USER="${POSTGRES_USER:-network}"
DB_NAME="${POSTGRES_DB:-network}"

mkdir -p "$BACKUP_DIR"

docker compose exec -T postgres pg_dump -U "$DB_USER" -d "$DB_NAME" | gzip > "$BACKUP_DIR/network-$TIMESTAMP.sql.gz"

echo "Бэкап сохранён: $BACKUP_DIR/network-$TIMESTAMP.sql.gz"
