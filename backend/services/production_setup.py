import os

from extensions import db, hash_password
from models import User
from services.catalog_setup import ensure_catalog


def initialize_production():
    """Initialize reference data on the first release without creating demo workshops."""
    email = os.environ['PLATFORM_ADMIN_EMAIL'].strip().lower()
    password = os.environ['PLATFORM_ADMIN_PASSWORD']
    ensure_catalog()
    if User.query.filter_by(Role='platform_admin').first() is None:
        if User.query.filter_by(Email=email).first() is not None:
            raise RuntimeError('The configured supervisor email already belongs to another account.')
        db.session.add(User(
            Name='Platform Supervisor',
            Email=email,
            Contact='platform-supervisor',
            Password_Hash=hash_password(password),
            Role='platform_admin',
            Is_Active=True,
        ))
    db.session.commit()
