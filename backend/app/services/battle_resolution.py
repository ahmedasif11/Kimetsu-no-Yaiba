"""Decide a battle from the actions the server already stored.

Hit points on screen are a preview. Experience is awarded only from this
replay, so a client cannot post ``outcome: victory`` and collect the reward.
"""

VOLT_DASH_DAMAGE = 15
SUN_BURST_DAMAGE = 25
SUN_BURST_HEAL_PCT = 15


def phase_for_hp(boss_hp: float, phases: list[dict]) -> dict:
    """The phase whose floor the boss has not yet reached.

    ``hp_floor`` is the boss HP percent where that phase ends. At 100% the
    first phase is active. The last phase stays active down to 0.
    """
    ordered = sorted(phases, key=lambda phase: phase["phase_num"])
    for phase in ordered:
        if boss_hp > phase["hp_floor"]:
            return phase
    return ordered[-1]


def resolve_battle(
    actions: list[dict],
    phases: list[dict],
    max_player_hp: int,
    victory_xp: int,
) -> dict:
    empty = {
        "outcome": "defeated",
        "boss_hp": 100.0,
        "player_hp": max_player_hp,
        "combo_peak": 0,
        "xp": 0,
        "phase_num": 1,
    }
    if not phases:
        return empty

    boss_hp = 100.0
    player_hp = int(max_player_hp)
    combo = 0
    combo_peak = 0
    phase = phase_for_hp(boss_hp, phases)

    for action in actions:
        if player_hp <= 0 or boss_hp <= 0:
            break

        ability = action.get("ability") or None
        if ability == "volt_dash":
            boss_hp = max(0.0, boss_hp - VOLT_DASH_DAMAGE)
        elif ability == "sun_burst":
            boss_hp = max(0.0, boss_hp - SUN_BURST_DAMAGE)
            heal = int(max_player_hp * SUN_BURST_HEAL_PCT / 100)
            player_hp = min(max_player_hp, player_hp + heal)
            combo += 5
        elif action.get("is_correct"):
            boss_hp = max(0.0, boss_hp - phase["boss_dmg_per_correct"])
            combo += 1
        else:
            player_hp = max(0, player_hp - phase["player_dmg_per_wrong"])
            combo = 0

        combo_peak = max(combo_peak, combo)
        if boss_hp > 0 and player_hp > 0:
            nxt = phase_for_hp(boss_hp, phases)
            if nxt["phase_num"] > phase["phase_num"]:
                phase = nxt

    victory = boss_hp <= 0 and player_hp > 0
    return {
        "outcome": "victory" if victory else "defeated",
        "boss_hp": boss_hp,
        "player_hp": player_hp,
        "combo_peak": combo_peak,
        "xp": victory_xp if victory else 0,
        "phase_num": phase["phase_num"],
    }
