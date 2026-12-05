# ==============================================================================
# AI Samrat Project Dashboard - Backend Container (Django + Gunicorn)
# ==============================================================================
FROM python:3.11-slim-bookworm

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

# Install python dependencies with caching and robust retry parameters
COPY requirements.txt .
RUN --mount=type=cache,target=/root/.cache/pip \
    pip install --default-timeout=120 --retries 10 --prefer-binary -r requirements.txt

# Copy backend application, scripts, and static assets
COPY backend /app/backend
COPY scripts /app/scripts
COPY static /app/static

COPY docker-entrypoint.sh /app/docker-entrypoint.sh
RUN chmod +x /app/docker-entrypoint.sh

# Create upload directories, staticfiles cache, and persistent logs directory
RUN mkdir -p /app/uploads/roadmaps /app/uploads/vault /app/backend/staticfiles /app/logs

EXPOSE 8000

ENTRYPOINT ["/app/docker-entrypoint.sh"]
