from flask import Blueprint, request
from ...services.user_service import get_profile, update_profile, get_stats_summary
from ...services.leaderboard_service import upsert_player_entry
from ...middlewares.auth_middleware import jwt_required_user
from ...utils.response import success_response, error_response

users_bp = Blueprint("users", __name__)


@users_bp.get("/profile")
@jwt_required_user
def get_my_profile(current_user):
    return success_response(get_profile(current_user), "Profile retrieved")


@users_bp.patch("/profile")
@jwt_required_user
def update_my_profile(current_user):
    data = request.get_json(silent=True) or {}
    result, errors = update_profile(current_user, data)
    if errors:
        return error_response("Profile update failed", errors, 400)
    upsert_player_entry(current_user)
    return success_response(result, "Profile updated")


@users_bp.get("/stats")
@jwt_required_user
def get_stats(current_user):
    return success_response(get_stats_summary(current_user), "Stats retrieved")
