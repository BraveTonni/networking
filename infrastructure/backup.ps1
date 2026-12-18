param(
  [string]$BackupDir = ".\backups"
)

$ErrorActionPreference = "Stop"
$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$remoteFile = "/tmp/network-backup-$timestamp.sql"
$backupPath = Join-Path $BackupDir "network-$timestamp.sql"

New-Item -ItemType Directory -Force -Path $BackupDir | Out-Null

docker compose exec -T postgres pg_dump -U network -d network -f $remoteFile
docker compose cp postgres:$remoteFile $backupPath
docker compose exec -T postgres rm $remoteFile

Write-Host "Backup saved: $backupPath"
