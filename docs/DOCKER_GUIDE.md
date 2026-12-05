# Docker Deployment Guide for AI Samrat Project Dashboard

This project is containerized into **3 separate services** using **Docker** and **Docker Compose**: `frontend`, `backend`, and `db`.

---

## Architecture Overview

```
                      +-----------------------------------+
                      |      Host Browser (Port 80)       |
                      +-----------------+-----------------+
                                        |
                                        v
                      +-----------------------------------+
                      |   frontend (Docker Container)     |
                      | - Nginx Alpine                    |
                      | - React 18 + Vite Production SPA  |
                      | - Reverse Proxy (/api, /admin)    |
                      +-----------------+-----------------+
                                        |
                                        v
                      +-----------------------------------+
                      |    backend (Docker Container)     |
                      | - Python 3.11 + Gunicorn WSGI     |
                      | - Django 5.x + DRF                |
                      | - WhiteNoise (Static Assets)      |
                      +-----------------+-----------------+
                                        |
                                        v
                      +-----------------------------------+
                      |       db (Docker Container)       |
                      | - PostgreSQL 16 Alpine            |
                      | - Persistent Volume Data          |
                      +-----------------------------------+
```

1. **Frontend Container (`frontend/Dockerfile`, `frontend/nginx.conf`)**:
   - **Stage 1 (`builder`)**: Compiles the React 18 + Vite TypeScript SPA with `pnpm run build`.
   - **Stage 2 (`nginx:alpine`)**: Serves static SPA assets on port `80` and reverse-proxies `/api/`, `/admin/`, `/static/`, `/uploads/`, `/logout/`, and `/download-dashboard/` to `http://backend:8000`.
2. **Backend Container (`Dockerfile`, `docker-entrypoint.sh`)**:
   - Python 3.11-slim container running Gunicorn on port `8000`.
   - Automatically waits for PostgreSQL health check, applies migrations (`migrate`), collects static files (`collectstatic`), creates the initial admin (`init_admin`), and optionally seeds demo data when `SEED_DEMO_DATA=true`.
3. **Database Container (`db`)**:
   - `postgres:16-alpine` with a persistent `postgres_data` volume and healthcheck.

---

## Quick Start

Make sure you have [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running, then run from the project root:

```bash
docker compose up --build
```

Once built, open your browser:
- **Application URL (Frontend)**: [http://localhost/](http://localhost/)
- **Backend API / Django Admin**: [http://localhost/admin/](http://localhost/admin/) (or directly on `http://localhost:8000/admin/`)

---

## Useful Docker Commands

### Run in Background (Detached Mode)
```bash
docker compose up -d --build
```

### Check Running Containers
```bash
docker compose ps
```

### View Live Logs
```bash
docker compose logs -f backend
docker compose logs -f frontend
```

### Stop Containers
```bash
docker compose down
```

### Reset / Wipe Database (Fresh Re-seed)
```bash
docker compose down -v
docker compose up --build
```

### Run Commands Inside Backend Container
```bash
# Open a shell in the backend container
docker compose exec backend bash

# Create an additional superuser
docker compose exec backend python backend/manage.py createsuperuser

# Re-run migrations
docker compose exec backend python backend/manage.py migrate
```

---

## Environment Configuration

You can override defaults in `.env` or in `docker-compose.yml`:

| Variable | Default | Purpose |
|---|---|---|
| `POSTGRES_DB` | `project_dashboard` | PostgreSQL database name |
| `POSTGRES_USER` | `postgres` | PostgreSQL username |
| `POSTGRES_PASSWORD` | `postgres` | PostgreSQL password |
| `SECRET_KEY` | *(Pre-configured)* | Django security key |
| `DEBUG` | `False` | Production debug toggle |
| `ALLOWED_HOSTS` | `localhost,127.0.0.1,backend,frontend,0.0.0.0` | Allowed host headers |
| `CSRF_TRUSTED_ORIGINS` | `http://localhost,http://127.0.0.1,...` | Trusted CSRF origins |
| `SEED_DEMO_DATA` | `false` | Seed demo dataset on startup |
