import re
from datetime import datetime
from ..models.training_session_model import TrainingSession, TrainingAnswer
from ..models.quiz_question_model import QuizQuestion
from ..models.user_model import User
from ..utils.helpers import compute_level_and_rank
from .training_config_service import (
    get_training_phases,
    get_training_phase,
    get_questions_per_phase,
)


def create_training_session(user: User) -> dict:
    phases = get_training_phases()
    session = TrainingSession(user=user, outcome="in_progress")
    session.save()
    return {
        "sessionId":         str(session.id),
        "phases":            [p.to_api_dict() for p in phases],
        "questionsPerPhase": get_questions_per_phase(),
    }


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


def _load_training_session(user: User, session_id: str):
    from mongoengine.errors import ValidationError
    try:
        return TrainingSession.objects(id=session_id, user=user, outcome="in_progress").first()
    except (ValidationError, TypeError, ValueError):
        return None


def _expected_answers() -> int:
    phases = get_training_phases()
    per_phase = get_questions_per_phase()
    if not phases:
        return per_phase * 3
    return per_phase * len(phases)


def submit_training_answer(user: User, session_id: str, data: dict) -> tuple[dict | None, list[str]]:
    session = _load_training_session(user, session_id)
    if not session:
        return None, ["Training session not found or already ended."]

    question_id = str(data.get("questionId") or "")
    selected_id = data.get("selectedId")
    if not question_id or selected_id is None or str(selected_id) == "":
        return None, ["questionId and selectedId are required."]

    if any(answer.question_id == question_id for answer in session.answers):
        return None, ["That technique was already attempted."]
    if len(session.answers) >= _expected_answers():
        return None, ["Training session is already full."]

    try:
        question = QuizQuestion.objects(id=question_id, is_active=True, category="training").first()
    except Exception:
        question = None
    if not question:
        return None, ["Question not found."]
    phase_num = phase_from_question(question.boss_action)
    if phase_num is None:
        return None, ["This technique is not assigned to a training phase."]
    phase_cfg = get_training_phase(phase_num)
    if not phase_cfg:
        return None, ["Unknown training phase."]
    xp_per_correct = phase_cfg.xp_per_correct
    is_correct = any(str(o.id) == str(selected_id) and o.correct for o in question.options)

    xp_earned = xp_per_correct if is_correct else 0

    answer = TrainingAnswer(
        phase       = phase_num,
        question_id = question_id,
        selected_id = str(selected_id) if selected_id else None,
        is_correct  = is_correct,
        xp_earned   = xp_earned,
    )
    session.answers.append(answer)
    session.total_xp_earned += xp_earned
    if is_correct:
        session.correct_count += 1
    else:
        session.incorrect_count += 1
    session.save()

    return {"isCorrect": is_correct, "xpEarned": xp_earned}, []


def _clamp_metric(value) -> float:
    try:
        number = float(value)
    except (TypeError, ValueError):
        return 0.0
    return max(0.0, min(100.0, number))


def complete_training_session(user: User, session_id: str, data: dict) -> tuple[dict | None, list[str]]:
    session = _load_training_session(user, session_id)
    if not session:
        return None, ["Training session not found or already ended."]

    phases = get_training_phases()
    per_phase = get_questions_per_phase()
    expected = _expected_answers()
    corrects_by_phase: dict[int, int] = {}
    for answer in session.answers:
        if answer.is_correct:
            corrects_by_phase[answer.phase] = corrects_by_phase.get(answer.phase, 0) + 1

    bonus = 0
    for phase in phases:
        if corrects_by_phase.get(phase.phase_num, 0) >= per_phase:
            bonus += phase.phase_bonus or 0
    session.total_xp_earned += bonus

    pct = session.correct_count / max(expected, 1)
    if expected > 0 and session.correct_count == expected:
        grade = "S"
    elif pct >= 0.83:
        grade = "A"
    elif pct >= 0.66:
        grade = "B"
    elif pct >= 0.5:
        grade = "C"
    else:
        grade = "D"

    session.outcome      = "complete"
    session.grade        = grade
    session.precision    = _clamp_metric(data.get("precision", 0))
    session.hr           = _clamp_metric(data.get("hr", 0))
    session.spirit       = _clamp_metric(data.get("spirit", 0))
    session.total_questions = expected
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
        pass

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
