import logging
import re
from datetime import datetime

from mongoengine.errors import ValidationError

from ..models.training_session_model import TrainingSession, TrainingAnswer
from ..models.quiz_question_model import QuizQuestion
from ..models.user_model import User
from ..utils.helpers import compute_level_and_rank
from .training_config_service import (
    get_training_phases,
    get_training_phase,
    get_questions_per_phase,
)
from .training_locks import module_lock_error

log = logging.getLogger(__name__)


def phase_from_question(boss_action: str) -> int | None:
    """Match the client's phase labels, for example 'Foundation — Phase 1'."""
    match = re.search(r"phase\s*(\d)", boss_action or "", re.IGNORECASE)
    if match:
        return max(1, min(3, int(match.group(1))))
    text = (boss_action or "").lower()
    if "refinement" in text:
        return 2
    if "mastery" in text:
        return 3
    if "foundation" in text:
        return 1
    return None


def create_training_session(user: User, module: str) -> tuple[dict | None, list[str]]:
    name = (module or "").strip().lower()
    if not name:
        return None, ["Training module is required."]
    refusal = module_lock_error(user.level, name)
    if refusal:
        return None, [refusal]

    phases = get_training_phases()
    session = TrainingSession(user=user, module=name, outcome="in_progress")
    session.save()
    return {
        "sessionId":         str(session.id),
        "module":            name,
        "phases":            [p.to_api_dict() for p in phases],
        "questionsPerPhase": get_questions_per_phase(),
    }, []


def _load_training_session(user: User, session_id: str):
    try:
        return TrainingSession.objects(id=session_id, user=user, outcome="in_progress").first()
    except (ValidationError, TypeError, ValueError):
        return None


def _answer_module_error(user: User, session: TrainingSession, question: QuizQuestion) -> str | None:
    """Refuse an answer that belongs to a different drill, or to one still locked."""
    question_module = (question.module or "").strip().lower()
    session_module = (session.module or "").strip().lower()
    if session_module:
        if question_module != session_module:
            return "That question is not part of this drill."
        return module_lock_error(user.level, session_module)
    if question_module:
        return module_lock_error(user.level, question_module)
    return None


def submit_training_answer(user: User, session_id: str, data: dict) -> tuple[dict | None, list[str]]:
    session = _load_training_session(user, session_id)
    if not session:
        return None, ["Training session not found or already ended."]

    question_id = str(data.get("questionId") or "")
    selected_id = data.get("selectedId")
    skipped = bool(data.get("skipped"))
    if not question_id or (not skipped and (selected_id is None or str(selected_id) == "")):
        return None, ["questionId and selectedId are required."]

    if any(answer.question_id == question_id for answer in session.answers):
        return None, ["That technique was already attempted."]

    try:
        question = QuizQuestion.objects(id=question_id, is_active=True, category="training").first()
    except (ValidationError, TypeError, ValueError):
        question = None
    if not question:
        return None, ["Question not found."]

    refusal = _answer_module_error(user, session, question)
    if refusal:
        return None, [refusal]

    phase_num = phase_from_question(question.boss_action)
    if phase_num is None:
        return None, ["This technique is not assigned to a training phase."]
    phase_cfg = get_training_phase(phase_num)
    if not phase_cfg:
        return None, ["Unknown training phase."]

    if skipped:
        session.answers.append(TrainingAnswer(
            phase       = phase_num,
            question_id = question_id,
            selected_id = None,
            is_correct  = False,
            xp_earned   = 0,
        ))
        session.skipped_count += 1
        session.save()
        return {
            "isCorrect": False,
            "xpEarned": 0,
            "skipped": True,
            "reveal": question.reveal(),
        }, []

    is_correct = any(str(o.id) == str(selected_id) and o.correct for o in question.options)
    # Experience is the phase rate only. phase_bonus stays on the phase config
    # and is not added, so a perfect six-question drill stays at 900 XP.
    xp_earned = phase_cfg.xp_per_correct if is_correct else 0

    session.answers.append(TrainingAnswer(
        phase       = phase_num,
        question_id = question_id,
        selected_id = str(selected_id) if selected_id else None,
        is_correct  = is_correct,
        xp_earned   = xp_earned,
    ))
    session.total_xp_earned += xp_earned
    if is_correct:
        session.correct_count += 1
    else:
        session.incorrect_count += 1
    session.save()

    return {
        "isCorrect": is_correct,
        "xpEarned": xp_earned,
        "reveal": question.reveal(),
    }, []


def complete_training_session(user: User, session_id: str, data: dict) -> tuple[dict | None, list[str]]:
    session = _load_training_session(user, session_id)
    if not session:
        return None, ["Training session not found or already ended."]

    total_q = session.correct_count + session.incorrect_count + session.skipped_count
    pct = session.correct_count / max(total_q, 1)
    if total_q > 0 and pct == 1:
        grade = "S"
    elif pct >= 0.83:
        grade = "A"
    elif pct >= 0.66:
        grade = "B"
    elif pct >= 0.5:
        grade = "C"
    else:
        grade = "D"

    answered = max(total_q, 1)
    session.outcome      = "complete"
    session.grade        = grade
    session.precision    = round(session.correct_count / answered * 100, 1)
    session.hr           = min(100, 60 + session.correct_count * 4)
    session.spirit       = min(100, 20 + session.correct_count * 8)
    session.completed_at = datetime.utcnow()
    session.save()

    new_xp = user.xp + session.total_xp_earned
    progression = compute_level_and_rank(new_xp)
    user.xp               = progression["xp"]
    user.level            = progression["level"]
    user.rank             = progression["rank"]
    user.rank_numeric     = progression["rank_numeric"]
    user.xp_to_next_level = progression["xp_to_next_level"]
    user.breathing_mastery = min(100, user.breathing_mastery + session.correct_count * 2)
    user.concentration     = min(100, user.concentration + session.correct_count * 1.5)
    user.save()

    try:
        from ..services.leaderboard_service import upsert_player_entry
        upsert_player_entry(user)
    except Exception:
        log.exception("leaderboard update failed after training")

    return {
        "sessionId":     str(session.id),
        "grade":         grade,
        "totalXpEarned": session.total_xp_earned,
        "updatedPlayer": user.to_profile_dict(),
    }, []


def get_training_history(user: User, page: int = 1, per_page: int = 10) -> tuple[list, int]:
    qs    = TrainingSession.objects(user=user).order_by("-created_at")
    total = qs.count()
    items = qs.skip((page - 1) * per_page).limit(per_page)
    return [s.to_dict() for s in items], total
