from flask import Blueprint, request
from ...services.battle_service import (
    get_all_battles, create_battle_session, submit_battle_action,
    complete_battle, get_battle_history
)
from ...middlewares.auth_middleware import jwt_required_user
from ...utils.response import success_response, error_response, paginated_response
from ...utils.pagination import get_pagination_params

battles_bp = Blueprint("battles", __name__)


@battles_bp.get("")
@jwt_required_user
def list_battles(current_user):
    battles = get_all_battles(current_user)
    return success_response(battles, "Battles retrieved")


@battles_bp.post("/sessions")
@jwt_required_user
def start_session(current_user):
    data = request.get_json(silent=True) or {}
    tier = data.get("tier")
    if not tier:
        return error_response("Battle tier is required", ["MISSING_TIER"], 400)
    result, errors = create_battle_session(current_user, tier)
    if errors:
        return error_response("Could not start battle", errors, 400)
    return success_response(result, "Battle session started", 201)


@battles_bp.post("/sessions/<session_id>/actions")
@jwt_required_user
def record_action(current_user, session_id):
    data = request.get_json(silent=True) or {}
    result, errors = submit_battle_action(current_user, session_id, data)
    if errors:
        return error_response("Action failed", errors, 400)
    return success_response(result, "Action recorded")


@battles_bp.post("/sessions/<session_id>/complete")
@jwt_required_user
def finish_battle(current_user, session_id):
    data = request.get_json(silent=True) or {}
    result, errors = complete_battle(current_user, session_id, data)
    if errors:
        return error_response("Could not complete battle", errors, 400)
    return success_response(result, "Battle completed")


@battles_bp.get("/history")
@jwt_required_user
def battle_history(current_user):
    page, per_page = get_pagination_params(default_per_page=10)
    items, total = get_battle_history(current_user, page, per_page)
    return paginated_response(items, total, page, per_page, "Battle history retrieved")
