"""Pure combat rules shared by the battle API.

Mirrors the arena client: question hits use the current phase, abilities spend
spirit, and a phase advances only after boss HP falls through that phase's floor.
"""

from __future__ import annotations

MAX_SPIRIT = 6
VOLT_DASH_SPIRIT_COST = 2
VOLT_DASH_COOLDOWN = 3
VOLT_DASH_DAMAGE = 15
SUN_BURST_SPIRIT_COST = 6
SUN_BURST_COOLDOWN = 8
SUN_BURST_DAMAGE = 25
SUN_BURST_HEAL_PCT = 15
SUN_BURST_UNLOCK_LEVEL = 3


def _ordered_phases(phases: list[dict]) -> list[dict]:
    return sorted(phases, key=lambda phase: phase.get("phaseNum", 0))


def phase_for_hp(boss_hp: float, phases: list[dict]) -> int:
    """Phase whose floor the boss has not yet fallen through."""
    ordered = _ordered_phases(phases)
    if not ordered:
        return 1
    for phase in ordered:
        if boss_hp > phase.get("hpFloor", 0):
            return int(phase.get("phaseNum", 1))
    return int(ordered[-1].get("phaseNum", 1))


def phase_config(phase_num: int, phases: list[dict]) -> dict:
    for phase in phases:
        if int(phase.get("phaseNum", 0)) == int(phase_num):
            return phase
    ordered = _ordered_phases(phases)
    return ordered[0] if ordered else {
        "phaseNum": 1,
        "hpFloor": 0,
        "playerDmgPerWrong": 100,
        "bossDmgPerCorrect": 20,
    }


def _outcome(boss_hp: float, player_hp: int, current_phase: int, phases: list[dict]) -> tuple[str, int]:
    if player_hp <= 0:
        return "defeated", current_phase
    if boss_hp <= 0:
        return "victory", phase_for_hp(boss_hp, phases)
    next_phase = phase_for_hp(boss_hp, phases)
    if next_phase > current_phase:
        return "phase-transition", next_phase
    return "active", current_phase


def repeat_blocked(answered_ids: list[str], pool_ids: list[str], question_id: str) -> bool:
    """True when this question was already used in the current pass through the pool."""
    if not pool_ids or question_id not in pool_ids:
        return True
    cycle_pos = len(answered_ids) % len(pool_ids)
    used = set(answered_ids[-cycle_pos:]) if cycle_pos else set()
    return question_id in used


def resolve_question(state: dict, is_correct: bool, phases: list[dict]) -> tuple[dict, str]:
    phase = phase_config(state["phase_num"], phases)
    boss_hp = float(state["boss_hp"])
    player_hp = int(state["player_hp"])
    spirit = int(state["spirit"])
    combo = int(state["combo"])

    if is_correct:
        boss_hp = max(0.0, boss_hp - float(phase.get("bossDmgPerCorrect", 0)))
        spirit = min(MAX_SPIRIT, spirit + 1)
        combo += 1
    else:
        player_hp = max(0, player_hp - int(phase.get("playerDmgPerWrong", 0)))
        spirit = max(0, spirit - 1)
        combo = 0

    stage, phase_num = _outcome(boss_hp, player_hp, int(state["phase_num"]), phases)
    updated = {
        **state,
        "boss_hp": boss_hp,
        "player_hp": player_hp,
        "spirit": spirit,
        "combo": combo,
        "volt_cd": max(0, int(state["volt_cd"]) - 1),
        "sun_cd": max(0, int(state["sun_cd"]) - 1),
        "phase_num": phase_num,
        "round": int(state["round"]) + 1,
        "combo_peak": max(int(state["combo_peak"]), combo),
    }
    return updated, stage


def resolve_ability(state: dict, ability: str, phases: list[dict], player_level: int) -> tuple[dict | None, str]:
    boss_hp = float(state["boss_hp"])
    player_hp = int(state["player_hp"])
    spirit = int(state["spirit"])
    combo = int(state["combo"])
    volt_cd = int(state["volt_cd"])
    sun_cd = int(state["sun_cd"])

    if ability == "volt_dash":
        if spirit < VOLT_DASH_SPIRIT_COST or volt_cd > 0:
            return None, "Volt Dash is not ready."
        boss_hp = max(0.0, boss_hp - VOLT_DASH_DAMAGE)
        spirit -= VOLT_DASH_SPIRIT_COST
        volt_cd = VOLT_DASH_COOLDOWN
    elif ability == "sun_burst":
        if player_level < SUN_BURST_UNLOCK_LEVEL:
            return None, "Sun Burst unlocks at level 3."
        if spirit < SUN_BURST_SPIRIT_COST or sun_cd > 0:
            return None, "Sun Burst is not ready."
        boss_hp = max(0.0, boss_hp - SUN_BURST_DAMAGE)
        heal = round(int(state["max_player_hp"]) * (SUN_BURST_HEAL_PCT / 100))
        player_hp = min(int(state["max_player_hp"]), player_hp + heal)
        spirit = 0
        combo += 5
        sun_cd = SUN_BURST_COOLDOWN
    else:
        return None, "Unknown ability."

    stage, phase_num = _outcome(boss_hp, player_hp, int(state["phase_num"]), phases)
    updated = {
        **state,
        "boss_hp": boss_hp,
        "player_hp": player_hp,
        "spirit": spirit,
        "combo": combo,
        "volt_cd": volt_cd,
        "sun_cd": sun_cd,
        "phase_num": phase_num,
        "combo_peak": max(int(state["combo_peak"]), combo),
    }
    return updated, stage
