from mongoengine.errors import ValidationError

from ..models.quiz_question_model import QuizQuestion
from .battle_config_service import get_tier_order


def _find_question(question_id: str):
    try:
        return QuizQuestion.objects(id=question_id, is_active=True).first()
    except (ValidationError, TypeError, ValueError):
        return None


def get_questions_for_tier(tier: str, include_answers: bool = False) -> list[dict]:
    tier_order = get_tier_order()
    if not tier_order:
        tier_order = ["normal", "elite", "lower-moon", "upper-moon"]

    tier_idx = tier_order.index(tier) if tier in tier_order else 0
    allowed_tiers = tier_order[: tier_idx + 1]
    questions = QuizQuestion.objects(
        tier__in=allowed_tiers, is_active=True, category="battle"
    )
    if include_answers:
        return [q.to_dict() for q in questions]
    return [q.to_public_dict() for q in questions]


def get_training_questions(include_answers: bool = False, module: str | None = None) -> list[dict]:
    questions = QuizQuestion.objects(is_active=True, category="training")
    if module:
        questions = questions.filter(module=module)
    questions = questions.order_by("tier", "boss_action")
    if include_answers:
        return [q.to_dict() for q in questions]
    return [q.to_public_dict() for q in questions]


def get_question_by_id(question_id: str, include_answer: bool = False) -> dict | None:
    q = _find_question(question_id)
    if not q:
        return None
    return q.to_dict() if include_answer else q.to_public_dict()


def verify_answer(user, question_id: str, selected_option_id: int) -> tuple[bool, str | None, dict | None]:
    """Confirm an attempt that was already recorded. This is not a free answer oracle."""
    q = _find_question(question_id)
    if not q:
        return False, "Question not found.", None

    from ..models.battle_session_model import BattleSession
    from ..models.training_session_model import TrainingSession

    try:
        for session in BattleSession.objects(user=user).only("actions"):
            for action in session.actions:
                if action.question_id == str(q.id) and action.selected_id == selected_option_id:
                    return bool(action.is_correct), None, q.reveal()
        for session in TrainingSession.objects(user=user).only("answers"):
            for answer in session.answers:
                if answer.question_id == str(q.id) and str(answer.selected_id) == str(selected_option_id):
                    return bool(answer.is_correct), None, q.reveal()
    except (ValidationError, TypeError, ValueError):
        return False, "Question not found.", None

    return False, "Record the answer in a battle or training session first.", None
