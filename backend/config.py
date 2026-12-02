import os
from datetime import timedelta
from pathlib import Path
from urllib.parse import parse_qs, urlparse

import certifi
from dotenv import load_dotenv

basedir = Path(__file__).resolve().parent
load_dotenv(basedir / '.env')


def database_url():
    value = os.environ.get('DATABASE_URL', '')
    for prefix in ('postgres://', 'postgresql://'):
        if value.startswith(prefix):
            return 'postgresql+psycopg://' + value[len(prefix):]
    return value


def _resolve_ssl_ca():
    explicit_ca = os.environ.get('DB_SSL_CA', '').strip()
    if explicit_ca:
        return explicit_ca
    system_ca = Path('/etc/ssl/certs/ca-certificates.crt')
    if system_ca.exists():
        return str(system_ca)
    return certifi.where()


def build_engine_options(db_uri: str) -> dict:
    options = {
        'pool_pre_ping': True,
        'pool_recycle': int(os.environ.get('DB_POOL_RECYCLE', '300')),
    }
    if db_uri.startswith('mysql+pymysql://'):
        parsed = urlparse(db_uri)
        query = parse_qs(parsed.query)
        host = (parsed.hostname or '').lower()
        needs_ssl = (
            os.environ.get('DB_SSL', '').lower() == 'true'
            or bool(os.environ.get('DB_SSL_CA', '').strip())
            or 'ssl_ca' in query
            or 'tidbcloud.com' in host
        )
        if needs_ssl and 'ssl_ca' not in query:
            options['connect_args'] = {
                'ssl': {
                    'ca': _resolve_ssl_ca(),
                }
            }
    return options


def _parse_origins():
    raw = os.environ.get('FRONTEND_ORIGINS') or os.environ.get(
        'CORS_ORIGINS',
        'http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000,http://127.0.0.1:3000',
    )
    return [origin.strip() for origin in raw.split(',') if origin.strip()]


class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY')
    JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY')
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=8)

    SQLALCHEMY_DATABASE_URI = database_url()
    SQLALCHEMY_ENGINE_OPTIONS = build_engine_options(SQLALCHEMY_DATABASE_URI)
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    FRONTEND_ORIGINS = _parse_origins()
    FRONTEND_ORIGIN_REGEX = os.environ.get('FRONTEND_ORIGIN_REGEX', '').strip()

    STORAGE_BACKEND = os.environ.get('STORAGE_BACKEND', 'local').strip().lower()
    UPLOAD_FOLDER = basedir / os.environ.get('UPLOAD_FOLDER', 'uploads')
    STORE_ATTACHMENTS_IN_DATABASE = os.environ.get('ATTACHMENT_STORAGE') == 'database'

    CLOUDINARY_CLOUD_NAME = os.environ.get('CLOUDINARY_CLOUD_NAME', '').strip()
    CLOUDINARY_API_KEY = os.environ.get('CLOUDINARY_API_KEY', '').strip()
    CLOUDINARY_API_SECRET = os.environ.get('CLOUDINARY_API_SECRET', '').strip()

    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16 MB max upload
    ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'webp'}
    ALLOWED_MIME_TYPES = {'image/jpeg', 'image/png', 'image/webp'}

    GST_RATE = 18.0


class TestConfig(Config):
    TESTING = True
    SECRET_KEY = 'local-test-session-key'
    JWT_SECRET_KEY = 'local-test-signing-key-for-isolated-tests'
    SQLALCHEMY_DATABASE_URI = 'sqlite:///:memory:'
    SQLALCHEMY_ENGINE_OPTIONS = {}
    STORAGE_BACKEND = 'local'
    WTF_CSRF_ENABLED = False
