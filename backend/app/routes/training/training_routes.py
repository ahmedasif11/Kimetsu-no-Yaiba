from flask import Blueprint, request
from ...services.training_service import (
    create_training_session, submit_training_answer,
    complete_training_session, get_training_history
)
from ...middlewares.auth_middleware import jwt_required_user
from ...utils.response import success_response, error_response, paginated_response
from ...utils.pagination import get_pagination_params

training_bp = Blueprint("training", __name__)


@training_bp.post("/sessions")
@jwt_required_user
def start_session(current_user):
    data = request.get_json(silent=True) or {}
    result, errors = create_training_session(current_user, data.get("module") or "")
    if errors:
        return error_response(errors[0], errors, 400)
    return success_response(result, "Training session started", 201)


@training_bp.post("/sessions/<session_id>/answers")
@jwt_required_user
def submit_answer(current_user, session_id):
    data = request.get_json(silent=True) or {}
    result, errors = submit_training_answer(current_user, session_id, data)
    if errors:
        return error_response("Answer submission failed", errors, 400)
    return success_response(result, "Answer recorded")


@training_bp.post("/sessions/<session_id>/complete")
@jwt_required_user
def finish_session(current_user, session_id):
    data = request.get_json(silent=True) or {}
    result, errors = complete_training_session(current_user, session_id, data)
    if errors:
        return error_response("Could not complete session", errors, 400)
    return success_response(result, "Training session completed")


@training_bp.get("/history")
@jwt_required_user
def training_history(current_user):
    page, per_page = get_pagination_params(default_per_page=10)
    items, total = get_training_history(current_user, page, per_page)
    return paginated_response(items, total, page, per_page, "Training history retrieved")
