import logging
from datetime import datetime

from mongoengine.errors import ValidationError

log = logging.getLogger(__name__)

from ..models.battle_session_model import BattleSession, BattleAction
from ..models.user_model import User
from ..models.quiz_question_model import QuizQuestion
from ..utils.helpers import get_player_max_hp, compute_level_and_rank
from .battle_config_service import get_battle_tier, get_all_battle_tiers
from .battle_resolver import repeat_blocked, resolve_ability, resolve_question
from .quiz_service import get_questions_for_tier


def get_all_battles(user: User) -> list[dict]:
    return [tier.to_list_dict(user.level) for tier in get_all_battle_tiers()]


def create_battle_session(user: User, tier: str) -> tuple[dict | None, list[str]]:
    battle_tier = get_battle_tier(tier)
    if not battle_tier:
        return None, [f"Unknown battle tier: {tier}"]

    if user.level < battle_tier.required_level:
        return None, [f"You need level {battle_tier.required_level} to enter this battle."]

    max_hp = get_player_max_hp(user.level)
    session = BattleSession(
        user          = user,
        battle_tier   = tier,
        boss_name     = battle_tier.name,
        outcome       = "in_progress",
        boss_hp       = 100,
        player_hp     = max_hp,
        max_player_hp = max_hp,
        player_level  = user.level,
        player_hp_final = max_hp,
        phase_num     = 1,
    )
    session.save()
    return {
        "sessionId":    str(session.id),
        "battleTier":   tier,
        "bossConfig":   battle_tier.to_boss_config_dict(),
        "playerMaxHp":  max_hp,
        "playerLevel":  user.level,
    }, []


def _load_session(user: User, session_id: str):
    try:
        return BattleSession.objects(id=session_id, user=user, outcome="in_progress").first()
    except (ValidationError, TypeError, ValueError):
        return None


def _state_from_session(session: BattleSession) -> dict:
    return {
        "boss_hp":       float(session.boss_hp if session.boss_hp is not None else 100),
        "player_hp":     int(session.player_hp or 0),
        "max_player_hp": int(session.max_player_hp or get_player_max_hp(session.player_level or 1)),
        "spirit":        int(session.spirit or 0),
        "combo":         int(session.combo or 0),
        "volt_cd":       int(session.volt_cd or 0),
        "sun_cd":        int(session.sun_cd or 0),
        "phase_num":     int(session.phase_num or 1),
        "round":         int(session.total_rounds or 0),
        "combo_peak":    int(session.combo_peak or 0),
    }


def _write_state(session: BattleSession, state: dict, stage: str, is_correct: bool | None) -> None:
    session.boss_hp = state["boss_hp"]
    session.player_hp = state["player_hp"]
    session.max_player_hp = state["max_player_hp"]
    session.spirit = state["spirit"]
    session.combo = state["combo"]
    session.volt_cd = state["volt_cd"]
    session.sun_cd = state["sun_cd"]
    session.phase_num = state["phase_num"]
    session.total_rounds = state["round"]
    session.combo_peak = state["combo_peak"]
    session.phases_reached = max(session.phases_reached or 1, state["phase_num"])
    session.last_stage = stage
    session.last_correct = -1 if is_correct is None else (1 if is_correct else 0)


def _payload(
    session: BattleSession,
    is_correct: bool | None,
    stage: str,
    reveal: dict | None = None,
    ability: str | None = None,
) -> dict:
    return {
        "isCorrect": is_correct,
        "bossHp": session.boss_hp,
        "playerHp": session.player_hp,
        "maxPlayerHp": session.max_player_hp,
        "spiritEnergy": session.spirit,
        "combo": session.combo,
        "phaseNum": session.phase_num,
        "stage": stage,
        "voltDashCooldown": session.volt_cd,
        "sunBurstCooldown": session.sun_cd,
        "round": session.total_rounds,
        "seq": session.action_count,
        "reveal": reveal,
        "ability": ability,
    }


def _action_key(data: dict) -> str:
    if data.get("abilityUsed"):
        return f"ability:{data.get('abilityUsed')}"
    return f"q:{data.get('questionId')}:{data.get('selectedOptionId')}"


def _replay_payload(session: BattleSession) -> dict:
    is_correct = None if session.last_correct == -1 else bool(session.last_correct)
    reveal = None
    ability = None
    if session.actions:
        last = session.actions[-1]
        ability = last.ability_used or None
        if last.question_id and not ability:
            try:
                question = QuizQuestion.objects(id=last.question_id, is_active=True).first()
            except (ValidationError, TypeError, ValueError):
                question = None
            if question:
                reveal = question.reveal()
    return _payload(session, is_correct, session.last_stage or "active", reveal, ability)


def submit_battle_action(user: User, session_id: str, data: dict) -> tuple[dict | None, list[str]]:
    session = _load_session(user, session_id)
    if not session:
        return None, ["Battle session not found or already ended."]

    try:
        seq = int(data.get("seq"))
    except (TypeError, ValueError):
        return None, ["seq is required."]

    if seq <= (session.action_count or 0):
        if session.last_action_key and session.last_action_key != _action_key(data):
            return None, ["Out-of-order action."]
        return _replay_payload(session), []

    if (session.boss_hp or 0) <= 0 or (session.player_hp or 0) <= 0:
        return None, ["Battle session already decided."]
    if seq != (session.action_count or 0) + 1:
        return None, ["Out-of-order action."]

    battle_tier = get_battle_tier(session.battle_tier)
    if not battle_tier:
        return None, [f"Battle tier '{session.battle_tier}' is no longer available."]
    phases = battle_tier.to_boss_config_dict()["phases"]
    state = _state_from_session(session)
    ability = data.get("abilityUsed")
    reveal = None

    if ability:
        updated, stage_or_error = resolve_ability(
            state, str(ability), phases, int(session.player_level or user.level)
        )
        if updated is None:
            return None, [stage_or_error]
        stage = stage_or_error
        is_correct = None
        question_id = ""
        selected_id = None
    else:
        question_id = data.get("questionId") or ""
        try:
            selected_id = int(data.get("selectedOptionId"))
        except (TypeError, ValueError):
            return None, ["selectedOptionId is required."]

        try:
            question = QuizQuestion.objects(id=question_id, is_active=True, category="battle").first() if question_id else None
        except (ValidationError, TypeError, ValueError):
            question = None
        if not question:
            return None, ["Question not found."]
        pool_ids = [item["id"] for item in get_questions_for_tier(session.battle_tier)]
        answered_ids = [
            action.question_id
            for action in session.actions
            if action.question_id and not action.ability_used
        ]
        if str(question.id) not in pool_ids:
            return None, ["That technique is not part of this battle."]
        if repeat_blocked(answered_ids, pool_ids, str(question.id)):
            return None, ["Choose a technique you have not used yet in this cycle."]
        is_correct = any(o.id == selected_id and o.correct for o in question.options)
        reveal = question.reveal()
        updated, stage = resolve_question(state, is_correct, phases)
        if is_correct:
            session.correct_answers += 1
        else:
            session.wrong_answers += 1

    session.action_count = seq
    session.last_action_key = _action_key(data)
    _write_state(session, updated, stage, is_correct)
    session.actions.append(BattleAction(
        round           = session.total_rounds,
        question_id     = question_id or ability or "",
        selected_id     = selected_id,
        is_correct      = bool(is_correct),
        ability_used    = ability,
        boss_hp_after   = session.boss_hp,
        player_hp_after = session.player_hp,
    ))
    session.save()
    return _payload(session, is_correct, stage, reveal, ability if ability else None), []


def complete_battle(user: User, session_id: str, data: dict) -> tuple[dict | None, list[str]]:
    session = _load_session(user, session_id)
    if not session:
        return None, ["Battle session not found or already ended."]

    battle_tier = get_battle_tier(session.battle_tier)
    if not battle_tier:
        return None, [f"Battle tier '{session.battle_tier}' is no longer available."]

    # Outcome comes from server HP, never from the client payload.
    # A session with no recorded hits stays a defeat and pays nothing.
    if (session.action_count or 0) < 1:
        outcome = "defeated"
    elif (session.boss_hp or 0) <= 0 and (session.player_hp or 0) > 0:
        outcome = "victory"
    else:
        outcome = "defeated"

    xp_earned = battle_tier.victory_xp if outcome == "victory" else 0

    session.outcome         = outcome
    session.boss_hp_final   = float(session.boss_hp or 0)
    session.player_hp_final = int(session.player_hp or 0)
    session.combo_peak      = int(session.combo_peak or 0)
    session.xp_earned       = xp_earned
    session.completed_at    = datetime.utcnow()
    session.save()

    user.total_battles += 1
    if outcome == "victory":
        user.demons_slain     += 1
        user.duels_won        += 1
        user.missions_cleared += 1

    new_xp = user.xp + xp_earned
    progression = compute_level_and_rank(new_xp)
    user.xp               = progression["xp"]
    user.level            = progression["level"]
    user.rank             = progression["rank"]
    user.rank_numeric     = progression["rank_numeric"]
    user.xp_to_next_level = progression["xp_to_next_level"]
    user.save()

    try:
        from ..services.leaderboard_service import upsert_player_entry
        upsert_player_entry(user)
    except Exception:
        log.exception("leaderboard update failed after battle")

    return {
        "sessionId":     str(session.id),
        "outcome":       outcome,
        "xpEarned":      xp_earned,
        "updatedPlayer": user.to_profile_dict(),
    }, []


def get_battle_history(user: User, page: int = 1, per_page: int = 10) -> tuple[list, int]:
    qs    = BattleSession.objects(user=user).order_by("-created_at")
    total = qs.count()
    items = qs.skip((page - 1) * per_page).limit(per_page)
    return [s.to_dict() for s in items], total
