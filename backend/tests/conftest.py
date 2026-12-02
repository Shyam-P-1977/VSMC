import os
import pytest
from sqlalchemy import create_engine, inspect
from sqlalchemy.engine import make_url

from app import create_app
from config import TestConfig
from extensions import db


@pytest.fixture(scope='session')
def database_test_config():
    url = os.environ.get('MYSQL_TEST_DATABASE_URL')
    if not url:
        return TestConfig

    mysql_url = make_url(url)
    if mysql_url.drivername != 'mysql+pymysql' or not (mysql_url.database or '').endswith('_test'):
        pytest.exit('MYSQL_TEST_DATABASE_URL must name a dedicated MySQL database ending in _test.')

    engine = create_engine(mysql_url)
    try:
        if inspect(engine).get_table_names():
            pytest.exit('The MySQL test database must be empty before running this suite.')
    finally:
        engine.dispose()

    class MySQLTestConfig(TestConfig):
        SQLALCHEMY_DATABASE_URI = mysql_url

    return MySQLTestConfig


@pytest.fixture
def app(database_test_config, tmp_path):
    class IsolatedTestConfig(database_test_config):
        UPLOAD_FOLDER = tmp_path

    app = create_app(IsolatedTestConfig)
    with app.app_context():
        try:
            yield app
        finally:
            db.session.remove()
            if db.engine.dialect.name == 'mysql':
                db.drop_all()
            db.engine.dispose()

@pytest.fixture
def client(app):
    return app.test_client()
