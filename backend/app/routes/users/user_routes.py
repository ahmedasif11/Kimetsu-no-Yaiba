from flask import Blueprint, request
from ...services.user_service import get_profile, update_profile, get_stats_summary
from ...services.leaderboard_service import upsert_player_entry
from ...middlewares.auth_middleware import jwt_required_user
from ...utils.response import success_response, error_response, json_dict

users_bp = Blueprint("users", __name__)


@users_bp.get("/profile")
@jwt_required_user
def get_my_profile(current_user):
    return success_response(get_profile(current_user), "Profile retrieved")


@users_bp.patch("/profile")
@jwt_required_user
def update_my_profile(current_user):
    data = json_dict()
    result, errors = update_profile(current_user, data)
    if errors:
        return error_response("Profile update failed", errors, 400)
    upsert_player_entry(current_user)
    return success_response(result, "Profile updated")


@users_bp.get("/stats")
@jwt_required_user
def get_stats(current_user):
    return success_response(get_stats_summary(current_user), "Stats retrieved")


@users_bp.post("/avatar")
@jwt_required_user
def upload_avatar(current_user):
    from ...utils.helpers import allowed_file, save_upload
    if "file" not in request.files:
        return error_response("No file provided", ["MISSING_FILE"], 400)
    file = request.files["file"]
    if not file.filename:
        return error_response("Empty filename", ["EMPTY_FILENAME"], 400)
    if not allowed_file(file.filename):
        return error_response("File type not allowed", ["INVALID_FILE_TYPE"], 415)
    try:
        avatar_url = save_upload(file, subfolder="avatars")
    except ValueError:
        return error_response("File type not allowed", ["INVALID_FILE_TYPE"], 415)
    current_user.avatar_url = avatar_url
    current_user.save()
    upsert_player_entry(current_user)
    return success_response({"avatarUrl": current_user.avatar_url}, "Avatar uploaded", 201)
