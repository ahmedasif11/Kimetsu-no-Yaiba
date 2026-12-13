from flask import Blueprint, request
from ...services.quiz_service import (
    get_questions_for_tier, get_training_questions,
    get_question_by_id, verify_answer
)
from ...middlewares.auth_middleware import jwt_required_user
from ...utils.response import success_response, error_response, json_dict

quiz_bp = Blueprint("quiz", __name__)


@quiz_bp.get("/battle")
@jwt_required_user
def battle_questions(current_user):
    tier = request.args.get("tier", "normal")
    questions = get_questions_for_tier(tier)
    return success_response(questions, f"Battle questions for tier '{tier}'")


@quiz_bp.get("/training")
@jwt_required_user
def training_questions(current_user):
    questions = get_training_questions()
    return success_response(questions, "Training questions retrieved")


@quiz_bp.get("/<question_id>")
@jwt_required_user
def get_question(current_user, question_id):
    q = get_question_by_id(question_id)
    if not q:
        return error_response("Question not found", ["NOT_FOUND"], 404)
    return success_response(q, "Question retrieved")


@quiz_bp.post("/<question_id>/verify")
@jwt_required_user
def verify(current_user, question_id):
    data = json_dict()
    selected = data.get("selectedOptionId")
    if selected is None:
        return error_response("selectedOptionId is required", ["MISSING_FIELD"], 400)
    try:
        selected_id = int(selected)
    except (TypeError, ValueError):
        return error_response("selectedOptionId must be a number", ["INVALID_FIELD"], 400)
    is_correct, err = verify_answer(current_user, question_id, selected_id)
    if err:
        status = 404 if "not found" in err.lower() else 400
        code = "NOT_FOUND" if status == 404 else "NOT_RECORDED"
        return error_response(err, [code], status)
    return success_response({"isCorrect": is_correct}, "Answer verified")
