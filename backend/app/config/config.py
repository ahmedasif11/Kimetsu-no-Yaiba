import os
from datetime import timedelta
from dotenv import load_dotenv

load_dotenv()


class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", "change-me-in-production")
    DEBUG = os.getenv("FLASK_DEBUG", "false").lower() == "true"

    MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017/kimetsu_no_gakusha")

    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "jwt-secret-change-me")
    JWT_ACCESS_TOKEN_EXPIRES  = timedelta(hours=int(os.getenv("JWT_ACCESS_EXPIRES_HOURS",  "24")))
    JWT_REFRESH_TOKEN_EXPIRES = timedelta(days=int(os.getenv("JWT_REFRESH_EXPIRES_DAYS", "30")))

    CORS_ORIGINS = os.getenv("CORS_ORIGINS", "*").split(",")

    MAX_CONTENT_LENGTH = 5 * 1024 * 1024  # 5 MB upload limit
    UPLOAD_FOLDER = os.getenv("UPLOAD_FOLDER", "uploads")
    ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "gif", "webp"}

    BCRYPT_LOG_ROUNDS = int(os.getenv("BCRYPT_LOG_ROUNDS", "12"))


class DevelopmentConfig(Config):
    DEBUG = True


class ProductionConfig(Config):
    DEBUG = False


config_map = {
    "development": DevelopmentConfig,
    "production":  ProductionConfig,
    "default":     DevelopmentConfig,
}

_INSECURE_SECRETS = {
    "",
    "change-me-in-production",
    "jwt-secret-change-me",
    "change-me-32-chars-minimum",
}


def assert_safe_runtime(config_class) -> None:
    """Refuse to boot a production process that is still using template secrets."""
    if os.getenv("FLASK_ENV", "development") != "production":
        return
    if config_class.DEBUG:
        raise RuntimeError("Production startup refused: set FLASK_DEBUG=false.")
    if config_class.SECRET_KEY in _INSECURE_SECRETS or config_class.JWT_SECRET_KEY in _INSECURE_SECRETS:
        raise RuntimeError("Production startup refused: set unique SECRET_KEY and JWT_SECRET_KEY.")
    origins = [origin.strip() for origin in config_class.CORS_ORIGINS]
    if not origins or "*" in origins:
        raise RuntimeError("Production startup refused: set CORS_ORIGINS to the frontend origin.")
