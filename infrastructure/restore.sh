#!/usr/bin/env sh
# Восстановление базы из бэкапа.
# Использование: ./restore.sh ./backups/network-20260101-120000.sql.gz
set -eu

FILE="${1:?Usage: $0 <backup.sql.gz>}"
DB_USER="${POSTGRES_USER:-network}"
DB_NAME="${POSTGRES_DB:-network}"

gunzip -c "$FILE" | docker compose exec -T postgres psql -U "$DB_USER" -d "$DB_NAME"

echo "Восстановление завершено: $FILE"
