from flask import Flask, jsonify
from flask_cors import CORS

from .config.config import Config, assert_safe_runtime
from .extensions.db import init_db
from .extensions.jwt import init_jwt
from .extensions.bcrypt import init_bcrypt
from .middlewares.error_handler import register_error_handlers

from .routes.auth.auth_routes import auth_bp
from .routes.users.user_routes import users_bp
from .routes.battles.battle_routes import battles_bp
from .routes.training.training_routes import training_bp
from .routes.leaderboard.leaderboard_routes import leaderboard_bp
from .routes.quiz.quiz_routes import quiz_bp
from .routes.uploads.upload_routes import uploads_bp


def create_app(config_class=Config):
    assert_safe_runtime(config_class)
    app = Flask(__name__)
    app.config.from_object(config_class)

    CORS(app, resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}}, supports_credentials=True)

    init_db(app)
    init_jwt(app)
    init_bcrypt(app)

    app.register_blueprint(auth_bp,        url_prefix="/api/v1/auth")
    app.register_blueprint(users_bp,       url_prefix="/api/v1/users")
    app.register_blueprint(battles_bp,     url_prefix="/api/v1/battles")
    app.register_blueprint(training_bp,    url_prefix="/api/v1/training")
    app.register_blueprint(leaderboard_bp, url_prefix="/api/v1/leaderboard")
    app.register_blueprint(quiz_bp,        url_prefix="/api/v1/quiz")
    app.register_blueprint(uploads_bp,     url_prefix="/api/v1/uploads")

    @app.get("/api/v1/health")
    def health():
        return jsonify({
            "success": True,
            "message": "ok",
            "data": {"status": "ok"},
            "errors": [],
        })

    register_error_handlers(app)

    return app
