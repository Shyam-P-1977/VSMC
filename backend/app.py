import os
import re
from flask import Flask, jsonify
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.engine import make_url
from werkzeug.middleware.proxy_fix import ProxyFix
from config import Config
from extensions import db, cors, migrate


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)
    app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1, x_host=1, x_prefix=1)

    database_uri = app.config['SQLALCHEMY_DATABASE_URI']
    allowed_drivers = {'mysql+pymysql', 'postgresql+psycopg'}
    if os.environ.get('VSCMS_ALLOW_SQLITE') == '1':
        allowed_drivers.add('sqlite')
    if not database_uri or (not app.testing and make_url(database_uri).drivername not in allowed_drivers):
        raise RuntimeError('Set DATABASE_URL to a MySQL or PostgreSQL connection URL.')
    if not app.config['SECRET_KEY'] or not app.config['JWT_SECRET_KEY']:
        raise RuntimeError('Set SECRET_KEY and JWT_SECRET_KEY before starting the API.')

    # Initialize extensions
    db.init_app(app)
    migrate.init_app(app, db)

    cors_origins = list(app.config['FRONTEND_ORIGINS'])
    origin_regex = app.config.get('FRONTEND_ORIGIN_REGEX')
    if origin_regex:
        cors_origins.append(re.compile(origin_regex))

    cors.init_app(
        app,
        resources={r"/api/*": {"origins": cors_origins}},
        supports_credentials=True
    )

    # Ensure uploads directory exists for local storage
    if app.config.get('STORAGE_BACKEND') == 'local' and not app.config['STORE_ATTACHMENTS_IN_DATABASE']:
        os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

    # Health check endpoint
    @app.route('/api/health', methods=['GET'])
    def health_check():
        try:
            db.session.execute(text('SELECT 1'))
        except SQLAlchemyError:
            return jsonify({"status": "unavailable", "service": "VSCMS"}), 503
        return jsonify({
            "status": "healthy",
            "service": "Vehicle Service Center Management System (VSCMS)",
            "version": "1.0.0"
        }), 200

    # Import and register blueprints
    from routes.auth import auth_bp
    from routes.vehicle import vehicle_bp
    from routes.catalog import catalog_bp
    from routes.request import request_bp
    from routes.mechanic import mechanic_bp
    from routes.inventory import inventory_bp
    from routes.billing import billing_bp
    from routes.payment import payment_bp
    from routes.notification import notification_bp
    from routes.report import report_bp
    from routes.admin import admin_bp
    from routes.contact import contact_bp
    from routes.center_admin import center_bp
    from routes.platform import platform_bp

    app.register_blueprint(auth_bp)
    app.register_blueprint(vehicle_bp)
    app.register_blueprint(catalog_bp)
    app.register_blueprint(request_bp)
    app.register_blueprint(mechanic_bp)
    app.register_blueprint(inventory_bp)
    app.register_blueprint(billing_bp)
    app.register_blueprint(payment_bp)
    app.register_blueprint(notification_bp)
    app.register_blueprint(report_bp)
    app.register_blueprint(admin_bp)
    app.register_blueprint(contact_bp)
    app.register_blueprint(center_bp)
    app.register_blueprint(platform_bp)

    # Error Handlers
    @app.errorhandler(400)
    def bad_request(e):
        return jsonify({"error": getattr(e, 'description', "Bad request"), "code": "BAD_REQUEST"}), 400

    @app.errorhandler(403)
    def forbidden(e):
        return jsonify({"error": getattr(e, 'description', "Forbidden"), "code": "FORBIDDEN"}), 403

    @app.errorhandler(404)
    def not_found(e):
        return jsonify({"error": "Requested resource not found", "code": "NOT_FOUND"}), 404

    @app.errorhandler(405)
    def method_not_allowed(e):
        return jsonify({"error": "HTTP method not allowed for this endpoint", "code": "METHOD_NOT_ALLOWED"}), 405

    @app.errorhandler(500)
    def server_error(e):
        return jsonify({"error": "Internal server error", "code": "INTERNAL_SERVER_ERROR"}), 500

    with app.app_context():
        import models  # noqa: F401
        if app.testing:
            db.create_all()

        from sqlalchemy import inspect as sa_inspect
        has_schema = sa_inspect(db.engine).has_table('users')

        if has_schema and not app.testing and os.environ.get('VSCMS_INITIALIZE_PRODUCTION') == 'true':
            from services.production_setup import initialize_production
            initialize_production()

        if has_schema and not app.testing and os.environ.get('BOOTSTRAP_DEMO', 'false').lower() == 'true':
            from models import User
            if User.query.first() is None:
                from seed import seed_data
                seed_data()

        # One-time backfill on app startup:
        # For every existing center that has ZERO parts, seed default parts catalog
        if has_schema and not app.testing:
            try:
                from models import Service_Center, Spare_Part
                from services.inventory_service import seed_default_parts
                centers = Service_Center.query.all()
                for c in centers:
                    part_count = Spare_Part.query.filter_by(center_id=c.id).count()
                    if part_count == 0:
                        res = seed_default_parts(c.id)
                        print(f"[*] Backfilled {res['added']} default spare parts for center #{c.id} ({c.name} - {c.center_code})")
            except Exception as e:
                print("[!] Startup inventory backfill error:", e)

    return app


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    debug = os.environ.get('FLASK_DEBUG', '0') == '1'
    create_app().run(host='0.0.0.0', port=port, debug=debug)
