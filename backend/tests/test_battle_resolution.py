from app.services.battle_resolution import resolve_battle

NORMAL = [
    {
        "phase_num": 1,
        "hp_floor": 0,
        "player_dmg_per_wrong": 100,
        "boss_dmg_per_correct": 20,
    }
]

AKAZA = [
    {"phase_num": 1, "hp_floor": 60, "player_dmg_per_wrong": 150, "boss_dmg_per_correct": 10},
    {"phase_num": 2, "hp_floor": 30, "player_dmg_per_wrong": 200, "boss_dmg_per_correct": 8},
    {"phase_num": 3, "hp_floor": 0, "player_dmg_per_wrong": 260, "boss_dmg_per_correct": 6},
]


def test_no_actions_is_a_defeat_with_no_xp():
    result = resolve_battle([], NORMAL, 900, 300)
    assert result["outcome"] == "defeated"
    assert result["xp"] == 0
    assert result["boss_hp"] == 100


def test_five_correct_answers_defeat_the_hand_demon():
    actions = [{"is_correct": True}] * 5
    result = resolve_battle(actions, NORMAL, 900, 300)
    assert result["outcome"] == "victory"
    assert result["boss_hp"] == 0
    assert result["xp"] == 300


def test_wrong_answers_can_drop_the_slayer():
    actions = [{"is_correct": False}] * 9
    result = resolve_battle(actions, NORMAL, 900, 300)
    assert result["outcome"] == "defeated"
    assert result["player_hp"] == 0
    assert result["xp"] == 0


def test_later_phases_use_their_own_damage():
    # Phase 1 deals 10. Four hits leave the boss at 60, which ends phase 1.
    # The next hit is phase 2 and deals 8.
    actions = [{"is_correct": True}] * 5
    result = resolve_battle(actions, AKAZA, 900, 1200)
    assert result["boss_hp"] == 52
    assert result["phase_num"] == 2
    assert result["outcome"] == "defeated"


def test_volt_dash_is_counted():
    actions = [{"is_correct": True}] * 4 + [{"ability": "volt_dash"}]
    result = resolve_battle(actions, NORMAL, 900, 300)
    assert result["boss_hp"] == 5
    assert result["outcome"] == "defeated"
