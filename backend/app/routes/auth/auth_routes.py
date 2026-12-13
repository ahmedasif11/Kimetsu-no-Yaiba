from flask import Blueprint
from flask_jwt_extended import jwt_required, get_jwt_identity
from mongoengine.errors import ValidationError

from ...models.user_model import User
from ...services.auth_service import register_user, login_user, refresh_tokens, change_password
from ...middlewares.auth_middleware import jwt_required_user
from ...utils.response import success_response, error_response, json_dict
from ...utils.rate_limit import rate_limit

auth_bp = Blueprint("auth", __name__)


@auth_bp.post("/register")
@rate_limit("register", limit=8, window_sec=60)
def register():
    data = json_dict()
    result, errors = register_user(data)
    if errors:
        return error_response("Registration failed", errors, 400)
    return success_response(result, "Account created successfully", 201)


@auth_bp.post("/login")
@rate_limit("login", limit=10, window_sec=60)
def login():
    data = json_dict()
    result, errors = login_user(data)
    if errors:
        return error_response("Login failed", errors, 401)
    return success_response(result, "Login successful")


@auth_bp.post("/refresh")
@jwt_required(refresh=True)
def refresh():
    user_id = get_jwt_identity()
    try:
        user = User.objects(id=user_id, is_active=True).first()
    except (ValidationError, TypeError, ValueError):
        user = None
    if not user:
        return error_response("User not found or inactive", ["USER_NOT_FOUND"], 401)
    tokens = refresh_tokens(str(user.id))
    return success_response(tokens, "Tokens refreshed")


@auth_bp.post("/change-password")
@jwt_required_user
@rate_limit("change-password", limit=5, window_sec=60)
def change_pw(current_user):
    data = json_dict()
    errors = change_password(current_user, data)
    if errors:
        return error_response("Password change failed", errors, 400)
    return success_response(None, "Password changed successfully")


@auth_bp.get("/me")
@jwt_required_user
def me(current_user):
    return success_response(current_user.to_profile_dict(), "Authenticated user")
