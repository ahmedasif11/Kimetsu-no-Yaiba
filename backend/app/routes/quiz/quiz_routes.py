from flask import Blueprint, request
from ...services.quiz_service import (
    get_questions_for_tier, get_training_questions,
    get_question_by_id, verify_answer
)
from ...services.training_locks import module_lock_error
from ...middlewares.auth_middleware import jwt_required_user
from ...utils.response import success_response, error_response

quiz_bp = Blueprint("quiz", __name__)


def _drill_refusal(level: int, question: dict) -> str | None:
    """None when this level may read the question. The lock sentence when it may not."""
    module = (question.get("module") or "").strip()
    if not module:
        return None
    return module_lock_error(level, module)


@quiz_bp.get("/battle")
@jwt_required_user
def battle_questions(current_user):
    tier = request.args.get("tier", "normal")
    questions = get_questions_for_tier(tier)
    return success_response(questions, f"Battle questions for tier '{tier}'")


@quiz_bp.get("/training")
@jwt_required_user
def training_questions(current_user):
    module = (request.args.get("module") or "").strip().lower()
    if module:
        refusal = module_lock_error(current_user.level, module)
        if refusal:
            return error_response(refusal, [refusal], 400)
        questions = get_training_questions(module=module)
    else:
        questions = [
            question for question in get_training_questions()
            if not question.get("module")
            or module_lock_error(current_user.level, question["module"]) is None
        ]
    return success_response(questions, "Training questions retrieved")


@quiz_bp.get("/<question_id>")
@jwt_required_user
def get_question(current_user, question_id):
    q = get_question_by_id(question_id)
    if not q:
        return error_response("Question not found", ["NOT_FOUND"], 404)
    refusal = _drill_refusal(current_user.level, q)
    if refusal:
        return error_response(refusal, [refusal], 400)
    return success_response(q, "Question retrieved")


@quiz_bp.post("/<question_id>/verify")
@jwt_required_user
def verify(current_user, question_id):
    data = request.get_json(silent=True) or {}
    selected = data.get("selectedOptionId")
    if selected is None:
        return error_response("selectedOptionId is required", ["MISSING_FIELD"], 400)
    q = get_question_by_id(question_id)
    if not q:
        return error_response("Question not found.", ["NOT_FOUND"], 404)
    refusal = _drill_refusal(current_user.level, q)
    if refusal:
        return error_response(refusal, [refusal], 400)
    is_correct, err, reveal = verify_answer(question_id, int(selected))
    if err:
        return error_response(err, ["NOT_FOUND"], 404)
    return success_response({"isCorrect": is_correct, "reveal": reveal}, "Answer verified")
