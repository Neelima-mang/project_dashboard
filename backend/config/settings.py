"""
Django settings for AI Samrat Private Limited Project Dashboard.
"""

from pathlib import Path
import os
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent

load_dotenv(BASE_DIR / '.env')
load_dotenv(BASE_DIR.parent / '.env')

SECRET_KEY = os.environ.get(
    'SECRET_KEY',
    'django-insecure-ai-samrat-dashboard-secure-key-2026-xyz'
)

DEBUG = os.environ.get('DEBUG', 'True').lower() in ('true', '1', 'yes')

ALLOWED_HOSTS = list(dict.fromkeys(
    [h.strip() for h in os.environ.get('ALLOWED_HOSTS', 'localhost,127.0.0.1,testserver,0.0.0.0').split(',') if h.strip()]
    + ['project-dashboard.aisamrat.com']
))

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'rest_framework',
    'accounts',
    'projects',
    'documents',
]

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'whitenoise.middleware.WhiteNoiseMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'config.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [
            BASE_DIR.parent / 'frontend' / 'dist',
        ],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'config.wsgi.application'

import urllib.parse

# Database Configuration (supports PostgreSQL and SQLite)
DATABASE_URL = os.environ.get('DATABASE_URL', '').strip()
if not DATABASE_URL:
    for candidate in [os.environ.get('DB_PASSWORD', ''), os.environ.get('DB_HOST', '')]:
        if candidate.startswith(('postgres://', 'postgresql://')):
            DATABASE_URL = candidate
            break

USE_POSTGRES = os.environ.get('USE_POSTGRES', '').lower() in ('true', '1', 'yes')

if USE_POSTGRES:
    import socket
    if DATABASE_URL.startswith(('postgres://', 'postgresql://')):
        parsed_url = urllib.parse.urlparse(DATABASE_URL)
        query_params = dict(urllib.parse.parse_qsl(parsed_url.query))
        db_options = {}

        # Set sslmode (required for Cloud databases)
        if 'sslmode' in query_params:
            db_options['sslmode'] = query_params['sslmode']
        elif parsed_url.hostname and ('supabase' in parsed_url.hostname or 'aws' in parsed_url.hostname or 'render' in parsed_url.hostname):
            db_options['sslmode'] = 'require'

        # Only pass channel_binding if not a pooled endpoint (PgBouncer poolers do not support channel_binding)
        if 'channel_binding' in query_params and '-pooler' not in (parsed_url.hostname or ''):
            db_options['channel_binding'] = query_params['channel_binding']

        # Force IPv4 resolution to prevent Windows IPv6 'bad record mac' packet alerts on cloud hosts
        db_host = parsed_url.hostname or 'localhost'
        db_port = parsed_url.port or 5432
        if db_host and db_host != 'localhost' and not db_host.startswith(('127.', '192.', '10.')):
            try:
                for res in socket.getaddrinfo(db_host, db_port, socket.AF_INET):
                    db_options['hostaddr'] = res[4][0]
                    break
            except Exception:
                pass

        db_options['connect_timeout'] = 10
        db_options['keepalives'] = 1
        db_options['keepalives_idle'] = 30
        db_options['keepalives_interval'] = 10
        db_options['keepalives_count'] = 5

        DATABASES = {
            'default': {
                'ENGINE': 'django.db.backends.postgresql',
                'NAME': parsed_url.path.lstrip('/'),
                'USER': parsed_url.username or 'postgres',
                'PASSWORD': parsed_url.password or '',
                'HOST': db_host,
                'PORT': str(db_port),
                'CONN_MAX_AGE': int(os.environ.get('DB_CONN_MAX_AGE', 600)),
                'CONN_HEALTH_CHECKS': True,
                'OPTIONS': db_options,
            }
        }
    else:
        db_host = os.environ.get('DB_HOST', 'localhost')
        db_port = os.environ.get('DB_PORT', '5432')
        db_options = {}

        if 'supabase' in db_host or 'aws' in db_host or 'render' in db_host:
            db_options['sslmode'] = 'require'

        if db_host and db_host != 'localhost' and not db_host.startswith(('127.', '192.', '10.')):
            try:
                for res in socket.getaddrinfo(db_host, int(db_port), socket.AF_INET):
                    db_options['hostaddr'] = res[4][0]
                    break
            except Exception:
                pass

        DATABASES = {
            'default': {
                'ENGINE': 'django.db.backends.postgresql',
                'NAME': os.environ.get('DB_NAME', 'project_dashboard'),
                'USER': os.environ.get('DB_USER', 'postgres'),
                'PASSWORD': os.environ.get('DB_PASSWORD', ''),
                'HOST': db_host,
                'PORT': db_port,
                'CONN_MAX_AGE': int(os.environ.get('DB_CONN_MAX_AGE', 600)),
                'OPTIONS': db_options,
            }
        }
else:
    DATABASES = {
        'default': {
            'ENGINE': 'django.db.backends.sqlite3',
            'NAME': BASE_DIR.parent / 'database' / 'db.sqlite3',
        }
    }

AUTH_USER_MODEL = 'accounts.User'

AUTH_PASSWORD_VALIDATORS = [
    {
        'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
        'OPTIONS': {'min_length': 8},
    },
    {
        'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',
    },
    {
        'NAME': 'accounts.validators.PasswordComplexityValidator',
    },
]

LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'Asia/Kolkata'
USE_I18N = True
USE_TZ = True

STATIC_URL = '/static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'
STATICFILES_DIRS = [
    d for d in [
        BASE_DIR.parent / 'static',
        BASE_DIR.parent / 'frontend' / 'dist',
    ] if d.exists()
]

MEDIA_ROOT = BASE_DIR.parent / 'uploads'
MEDIA_URL = '/uploads/'
MAX_UPLOAD_SIZE = 20 * 1024 * 1024  # 20 MB

LOGIN_URL = '/login/'

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'rest_framework.authentication.SessionAuthentication',
    ],
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticated',
    ],
}

FRONTEND_URL = os.environ.get('FRONTEND_URL', 'http://localhost:5173')
_default_origins = [
    'http://localhost',
    'http://127.0.0.1',
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:5000',
    'http://127.0.0.1:5000',
    'http://localhost:8000',
    'http://127.0.0.1:8000',
    'https://project-dashboard.aisamrat.com',
]
_extra_csrf_origins = [
    o.strip() for o in os.environ.get('CSRF_TRUSTED_ORIGINS', '').split(',') if o.strip()
]

CSRF_TRUSTED_ORIGINS = list(dict.fromkeys(_default_origins + _extra_csrf_origins))

SESSION_COOKIE_HTTPONLY = True
SESSION_COOKIE_SAMESITE = 'Lax'
CSRF_COOKIE_HTTPONLY = False
CSRF_COOKIE_SAMESITE = 'Lax'

# ==============================================================================
# LOGGING CONFIGURATION (Rotating File & Console Logging)
# ==============================================================================
LOGS_DIR = BASE_DIR.parent / 'logs'
os.makedirs(LOGS_DIR, exist_ok=True)
LOGIN_CACHE_DIR = LOGS_DIR / 'login_cache'
os.makedirs(LOGIN_CACHE_DIR, exist_ok=True)

CACHES = {
    'default': {
        'BACKEND': 'django.core.cache.backends.filebased.FileBasedCache',
        'LOCATION': str(LOGIN_CACHE_DIR),
    }
}

# Login Brute-Force Protection
LOGIN_MAX_ATTEMPTS = int(os.environ.get('LOGIN_MAX_ATTEMPTS', 5))
LOGIN_IP_MAX_ATTEMPTS = int(os.environ.get('LOGIN_IP_MAX_ATTEMPTS', 15))
LOGIN_LOCKOUT_SECONDS = int(os.environ.get('LOGIN_LOCKOUT_SECONDS', 30))

LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'formatters': {
        'verbose': {
            'format': '%(asctime)s [%(levelname)s] %(name)s (%(filename)s:%(lineno)d): %(message)s',
            'datefmt': '%Y-%m-%d %H:%M:%S',
        },
        'standard': {
            'format': '%(asctime)s [%(levelname)s] %(name)s: %(message)s',
            'datefmt': '%Y-%m-%d %H:%M:%S',
        },
        'simple': {
            'format': '%(asctime)s [%(levelname)s] %(message)s',
            'datefmt': '%Y-%m-%d %H:%M:%S',
        },
    },
    'handlers': {
        'console': {
            'level': 'INFO',
            'class': 'logging.StreamHandler',
            'formatter': 'standard',
        },
        'file_app': {
            'level': 'INFO',
            'class': 'logging.handlers.RotatingFileHandler',
            'filename': str(LOGS_DIR / 'app.log'),
            'maxBytes': 10 * 1024 * 1024,  # 10 MB per file
            'backupCount': 5,
            'formatter': 'verbose',
            'encoding': 'utf-8',
        },
        'file_error': {
            'level': 'ERROR',
            'class': 'logging.handlers.RotatingFileHandler',
            'filename': str(LOGS_DIR / 'error.log'),
            'maxBytes': 10 * 1024 * 1024,  # 10 MB per file
            'backupCount': 5,
            'formatter': 'verbose',
            'encoding': 'utf-8',
        },
    },
    'loggers': {
        '': {  # Root logger
            'handlers': ['console', 'file_app', 'file_error'],
            'level': 'INFO',
        },
        'django.request': {
            'handlers': ['console', 'file_error'],
            'level': 'ERROR',
            'propagate': False,
        },
        'project_dashboard': {
            'handlers': ['console', 'file_app', 'file_error'],
            'level': 'DEBUG' if DEBUG else 'INFO',
            'propagate': False,
        },
    },
}

