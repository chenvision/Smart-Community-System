# app/__init__.py
import os
from flask import Flask
from config import Config
from .models import User, Post  # example models
from .routes import main_bp, auth_bp, api_bp
from extensions import db, migrate, login_manager, mail, CORS


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Initialize extensions with app
    db.init_app(app)
    migrate.init_app(app, db)
    login_manager.init_app(app)
    mail.init_app(app)
    CORS(app, resources={r"/api/*": {"origins": app.config['CORS_ORIGINS']}})

    # Register blueprints
    app.register_blueprint(main_bp)
    app.register_blueprint(auth_bp, url_prefix='/auth')
    app.register_blueprint(api_bp, url_prefix='/api')

    # Login settings
    login_manager.login_view = 'auth.login'
    login_manager.login_message_category = 'info'

   
    @app.shell_context_processor
    def make_shell_context():
        return {'db': db, 'User': User, 'Post': Post}

    return app