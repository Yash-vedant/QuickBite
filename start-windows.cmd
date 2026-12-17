@echo off
cd /d "%~dp0"
docker compose up -d --build --wait
if errorlevel 1 (
  docker compose ps
  echo Check Docker Desktop and run docker compose logs --tail=80
  pause
  exit /b 1
)
start "" "http://localhost:4200/login"
