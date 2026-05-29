from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity

from ...services.auth_service import register_user, login_user, refresh_tokens, change_password
from ...middlewares.auth_middleware import jwt_required_user
from ...utils.response import success_response, error_response

auth_bp = Blueprint("auth", __name__)


@auth_bp.post("/register")
def register():
    data = request.get_json(silent=True) or {}
    result, errors = register_user(data)
    if errors:
        return error_response("Registration failed", errors, 400)
    return success_response(result, "Account created successfully", 201)


@auth_bp.post("/login")
def login():
    data = request.get_json(silent=True) or {}
    result, errors = login_user(data)
    if errors:
        return error_response("Login failed", errors, 401)
    return success_response(result, "Login successful")


@auth_bp.post("/refresh")
@jwt_required(refresh=True)
def refresh():
    user_id = get_jwt_identity()
    tokens  = refresh_tokens(user_id)
    return success_response(tokens, "Tokens refreshed")


@auth_bp.post("/change-password")
@jwt_required_user
def change_pw(current_user):
    data   = request.get_json(silent=True) or {}
    errors = change_password(current_user, data)
    if errors:
        return error_response("Password change failed", errors, 400)
    return success_response(None, "Password changed successfully")


@auth_bp.get("/me")
@jwt_required_user
def me(current_user):
    return success_response(current_user.to_profile_dict(), "Authenticated user")
