import logging
from datetime import datetime
from ..models.battle_session_model import BattleSession, BattleAction
from ..models.user_model import User
from ..models.quiz_question_model import QuizQuestion
from ..utils.helpers import get_player_max_hp, compute_level_and_rank
from .battle_config_service import get_battle_tier, get_all_battle_tiers
from .battle_resolution import resolve_battle

log = logging.getLogger(__name__)
ABILITIES = {"volt_dash", "sun_burst"}


def get_all_battles(user: User) -> list[dict]:
    return [tier.to_list_dict(user.level) for tier in get_all_battle_tiers()]


def create_battle_session(user: User, tier: str) -> tuple[dict | None, list[str]]:
    battle_tier = get_battle_tier(tier)
    if not battle_tier:
        return None, [f"Unknown battle tier: {tier}"]

    if user.level < battle_tier.required_level:
        return None, [f"You need level {battle_tier.required_level} to enter this battle."]

    session = BattleSession(
        user        = user,
        battle_tier = tier,
        boss_name   = battle_tier.name,
        outcome     = "in_progress",
    )
    session.save()
    return {
        "sessionId":    str(session.id),
        "battleTier":   tier,
        "bossConfig":   battle_tier.to_boss_config_dict(),
        "playerMaxHp":  get_player_max_hp(user.level),
        "playerLevel":  user.level,
    }, []


def submit_battle_action(user: User, session_id: str, data: dict) -> tuple[dict | None, list[str]]:
    session = BattleSession.objects(id=session_id, user=user, outcome="in_progress").first()
    if not session:
        return None, ["Battle session not found or already ended."]

    question_id  = data.get("questionId")
    selected_id  = data.get("selectedOptionId")
    ability_used = data.get("abilityUsed")
    boss_hp      = float(data.get("bossHp", 100))
    player_hp    = int(data.get("playerHp", get_player_max_hp(user.level)))
    phase_num    = int(data.get("phaseNum", 1))

    question = None
    is_correct = False
    reveal = None
    if ability_used in ABILITIES:
        question_id = question_id or "ability"
    else:
        if not question_id:
            return None, ["questionId is required."]
        question = QuizQuestion.objects(id=question_id).first()
        if not question:
            return None, ["Question not found."]
        is_correct = any(o.id == selected_id and o.correct for o in question.options)
        reveal = question.reveal()

    action = BattleAction(
        round           = session.total_rounds + 1,
        question_id     = question_id or "",
        selected_id     = selected_id,
        is_correct      = is_correct,
        ability_used    = ability_used if ability_used in ABILITIES else None,
        boss_hp_after   = boss_hp,
        player_hp_after = player_hp,
    )
    session.actions.append(action)
    session.total_rounds += 1
    if ability_used not in ABILITIES:
        if is_correct:
            session.correct_answers += 1
        else:
            session.wrong_answers += 1
    if phase_num > session.phases_reached:
        session.phases_reached = phase_num
    session.save()

    return {
        "isCorrect": is_correct,
        "round": session.total_rounds,
        "reveal": reveal,
        "ability": ability_used if ability_used in ABILITIES else None,
    }, []


def complete_battle(user: User, session_id: str, data: dict) -> tuple[dict | None, list[str]]:
    session = BattleSession.objects(id=session_id, user=user, outcome="in_progress").first()
    if not session:
        return None, ["Battle session not found or already ended."]

    battle_tier = get_battle_tier(session.battle_tier)
    if not battle_tier:
        return None, [f"Battle tier '{session.battle_tier}' is no longer available."]

    tier = battle_tier.legacy_dict()
    resolved = resolve_battle(
        [
            {"is_correct": action.is_correct, "ability": action.ability_used}
            for action in session.actions
        ],
        tier["phases"],
        get_player_max_hp(user.level),
        battle_tier.victory_xp,
    )
    outcome = resolved["outcome"]
    boss_hp_final = resolved["boss_hp"]
    player_hp_final = resolved["player_hp"]
    combo_peak = resolved["combo_peak"]
    xp_earned = resolved["xp"]

    session.outcome         = outcome
    session.boss_hp_final   = boss_hp_final
    session.player_hp_final = player_hp_final
    session.combo_peak      = combo_peak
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
