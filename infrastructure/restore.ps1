param(
  [string]$File = $(Read-Host "Укажите путь к файлу бэкапа (.sql)")
)

$ErrorActionPreference = "Stop"

$remoteFile = "/tmp/network-restore-$([guid]::NewGuid()).sql"
docker compose cp $File postgres:$remoteFile
docker compose exec -T postgres psql -U network -d network -f $remoteFile
docker compose exec -T postgres rm $remoteFile

Write-Host "Restore complete: $File"
