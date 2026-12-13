"""Unit tests for combat, progression, and public quiz payloads. No database."""

import os
import unittest

os.environ.setdefault("FLASK_ENV", "development")

from app.config.config import DevelopmentConfig, assert_safe_runtime
from app.models.quiz_question_model import QuizOption, QuizQuestion
from app.services.battle_resolver import phase_for_hp, repeat_blocked, resolve_ability, resolve_question
from app.services.training_service import phase_from_question
from app.services.user_service import _safe_asset_url
from app.utils.helpers import compute_level_and_rank, xp_for_level


ELITE = [
    {"phaseNum": 1, "hpFloor": 45, "playerDmgPerWrong": 120, "bossDmgPerCorrect": 14},
    {"phaseNum": 2, "hpFloor": 0, "playerDmgPerWrong": 180, "bossDmgPerCorrect": 11},
]

UPPER = [
    {"phaseNum": 1, "hpFloor": 60, "playerDmgPerWrong": 150, "bossDmgPerCorrect": 10},
    {"phaseNum": 2, "hpFloor": 30, "playerDmgPerWrong": 200, "bossDmgPerCorrect": 8},
    {"phaseNum": 3, "hpFloor": 0, "playerDmgPerWrong": 260, "bossDmgPerCorrect": 6},
]


def _state(**overrides):
    base = {
        "boss_hp": 100.0,
        "player_hp": 900,
        "max_player_hp": 900,
        "spirit": 0,
        "combo": 0,
        "volt_cd": 0,
        "sun_cd": 0,
        "phase_num": 1,
        "round": 0,
        "combo_peak": 0,
    }
    base.update(overrides)
    return base


class ProgressionTests(unittest.TestCase):
    def test_thresholds(self):
        self.assertEqual(xp_for_level(1), 500)
        self.assertEqual(xp_for_level(2), 700)

    def test_xp_inside_level_is_not_the_career_total(self):
        early = compute_level_and_rank(200)
        self.assertEqual(early["level"], 1)
        self.assertEqual(early["xp_in_level"], 200)
        self.assertEqual(early["xp_to_next_level"], 500)

        leveled = compute_level_and_rank(500)
        self.assertEqual(leveled["level"], 2)
        self.assertEqual(leveled["xp"], 500)
        self.assertEqual(leveled["xp_in_level"], 0)
        self.assertEqual(leveled["xp_to_next_level"], 700)
        self.assertEqual(leveled["rank"], "Mizunoe")

        mid = compute_level_and_rank(700)
        self.assertEqual(mid["level"], 2)
        self.assertEqual(mid["xp_in_level"], 200)


class BattlePhaseTests(unittest.TestCase):
    def test_opening_hp_stays_in_phase_one(self):
        self.assertEqual(phase_for_hp(100, ELITE), 1)
        self.assertEqual(phase_for_hp(90, UPPER), 1)
        self.assertEqual(phase_for_hp(50, UPPER), 2)
        self.assertEqual(phase_for_hp(10, UPPER), 3)

    def test_correct_answer_uses_current_phase_damage(self):
        state, stage = resolve_question(_state(), True, UPPER)
        self.assertEqual(state["boss_hp"], 90)
        self.assertEqual(state["phase_num"], 1)
        self.assertEqual(stage, "active")
        self.assertEqual(state["spirit"], 1)
        self.assertEqual(state["round"], 1)

    def test_phase_changes_only_after_crossing_the_floor(self):
        state, stage = resolve_question(_state(boss_hp=61, phase_num=1), True, UPPER)
        self.assertEqual(state["boss_hp"], 51)
        self.assertEqual(stage, "phase-transition")
        self.assertEqual(state["phase_num"], 2)

    def test_wrong_answer_can_defeat_the_player(self):
        state, stage = resolve_question(_state(player_hp=50), False, ELITE)
        self.assertEqual(state["player_hp"], 0)
        self.assertEqual(stage, "defeated")

    def test_victory_when_boss_reaches_zero(self):
        state, stage = resolve_question(_state(boss_hp=10, phase_num=2), True, ELITE)
        self.assertEqual(state["boss_hp"], 0)
        self.assertEqual(stage, "victory")

    def test_abilities_require_spirit(self):
        updated, message = resolve_ability(_state(), "volt_dash", ELITE, 5)
        self.assertIsNone(updated)
        self.assertIn("not ready", message)

        ready, stage = resolve_ability(_state(spirit=2), "volt_dash", ELITE, 1)
        self.assertEqual(ready["boss_hp"], 85)
        self.assertEqual(ready["spirit"], 0)
        self.assertEqual(ready["volt_cd"], 3)
        self.assertEqual(stage, "active")
        self.assertEqual(ready["round"], 0)

    def test_sun_burst_is_level_locked_and_heals(self):
        blocked, message = resolve_ability(_state(spirit=6), "sun_burst", ELITE, 2)
        self.assertIsNone(blocked)
        self.assertIn("level 3", message)

        ready, stage = resolve_ability(_state(spirit=6, player_hp=100, max_player_hp=900), "sun_burst", ELITE, 3)
        self.assertEqual(ready["boss_hp"], 75)
        self.assertEqual(ready["player_hp"], 100 + round(900 * 0.15))
        self.assertEqual(ready["spirit"], 0)
        self.assertEqual(ready["combo"], 5)
        self.assertEqual(stage, "active")


class QuestionCycleTests(unittest.TestCase):
    def test_one_known_answer_cannot_be_spammed_inside_a_cycle(self):
        pool = ["a", "b", "c"]
        self.assertFalse(repeat_blocked([], pool, "a"))
        self.assertTrue(repeat_blocked(["a"], pool, "a"))
        self.assertFalse(repeat_blocked(["a"], pool, "b"))
        self.assertFalse(repeat_blocked(["a", "b", "c"], pool, "a"))
        self.assertTrue(repeat_blocked(["a", "b", "c", "a"], pool, "a"))

    def test_training_phase_comes_from_the_question(self):
        self.assertEqual(phase_from_question("Foundation — Phase 1"), 1)
        self.assertEqual(phase_from_question("Refinement — Phase 2"), 2)
        self.assertEqual(phase_from_question("Mastery — Phase 3"), 3)
        self.assertIsNone(phase_from_question("Unlabeled technique"))


class QuizPrivacyTests(unittest.TestCase):
    def test_public_question_hides_the_answer(self):
        question = QuizQuestion(
            tier="normal",
            category="battle",
            boss_action="Lunge",
            question="Which form?",
            options=[
                QuizOption(id=1, form="Water", name="Surface Slash", correct=False),
                QuizOption(id=2, form="Flame", name="Unknowing Fire", correct=True),
            ],
        )
        public = question.to_public_dict()
        self.assertNotIn("correct", public["options"][0])
        self.assertNotIn("correct", public["options"][1])
        self.assertTrue(question.to_dict()["options"][1]["correct"])


class ProfileUrlTests(unittest.TestCase):
    def test_rejects_scriptable_urls(self):
        self.assertEqual(_safe_asset_url("javascript:alert(1)")[0], None)
        self.assertEqual(_safe_asset_url("http://example.com/a.png")[0], None)
        self.assertEqual(_safe_asset_url("/api/v1/uploads/avatars/abc.png")[0], "/api/v1/uploads/avatars/abc.png")
        self.assertTrue(_safe_asset_url("https://cdn.example.com/a.png")[0].startswith("https://"))


class ProductionGuardTests(unittest.TestCase):
    def test_development_defaults_are_allowed(self):
        previous = os.environ.get("FLASK_ENV")
        os.environ["FLASK_ENV"] = "development"
        try:
            assert_safe_runtime(DevelopmentConfig)
        finally:
            if previous is None:
                os.environ.pop("FLASK_ENV", None)
            else:
                os.environ["FLASK_ENV"] = previous


if __name__ == "__main__":
    unittest.main()
