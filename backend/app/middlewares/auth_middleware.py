from functools import wraps
from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity
from flask import jsonify
from ..models.user_model import User


def jwt_required_user(fn):
    """Decorator: validates JWT and loads the user into the request context."""
    @wraps(fn)
    def wrapper(*args, **kwargs):
        try:
            verify_jwt_in_request()
            user_id = get_jwt_identity()
            user = User.objects(id=user_id, is_active=True).first()
            if not user:
                return jsonify({
                    "success": False,
                    "message": "User not found or inactive",
                    "data": None,
                    "errors": ["USER_NOT_FOUND"],
                }), 401
            kwargs["current_user"] = user
            return fn(*args, **kwargs)
        except Exception:
            return jsonify({
                "success": False,
                "message": "Invalid or expired token",
                "data": None,
                "errors": ["AUTH_ERROR"],
            }), 401
    return wrapper
