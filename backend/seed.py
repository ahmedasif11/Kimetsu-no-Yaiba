"""
Seed script — populates MongoDB with game content (battle tiers, training phases, quiz questions).

Usage:
    cd backend && python seed.py
    cd backend && python seed.py --force   # wipe and re-seed

Requires MONGODB_URI in backend/.env (or defaults to localhost).
"""
import sys
import os

sys.path.insert(0, os.path.dirname(__file__))
os.chdir(os.path.dirname(__file__))

from dotenv import load_dotenv
load_dotenv()

import mongoengine
mongoengine.connect(host=os.getenv("MONGODB_URI", "mongodb://localhost:27017/kimetsu_no_gakusha"))

from app.models.quiz_question_model import QuizQuestion, QuizOption
from app.models.battle_tier_model import BattleTier, BattlePhase
from app.models.training_phase_model import TrainingPhase, TrainingConfig

BATTLE_TIERS = [
    {
        "tier_id": "normal", "name": "HAND DEMON", "title": "Blood Fiend",
        "required_level": 1, "victory_xp": 300, "sort_order": 1,
        "phases": [
            {"phase_num": 1, "hp_floor": 0, "player_dmg_per_wrong": 100,
             "boss_dmg_per_correct": 20, "danger_label": "HUNTING PHASE"},
        ],
    },
    {
        "tier_id": "elite", "name": "RUI", "title": "Lower Moon Five",
        "required_level": 3, "victory_xp": 500, "sort_order": 2,
        "phases": [
            {"phase_num": 1, "hp_floor": 45, "player_dmg_per_wrong": 120,
             "boss_dmg_per_correct": 14, "danger_label": "WEB FORMATION"},
            {"phase_num": 2, "hp_floor": 0, "player_dmg_per_wrong": 180,
             "boss_dmg_per_correct": 11, "danger_label": "BLOOD DEMON ART"},
        ],
    },
    {
        "tier_id": "lower-moon", "name": "ENMU", "title": "Lower Moon One",
        "required_level": 5, "victory_xp": 800, "sort_order": 3,
        "phases": [
            {"phase_num": 1, "hp_floor": 40, "player_dmg_per_wrong": 140,
             "boss_dmg_per_correct": 12, "danger_label": "DREAM ENCHANTMENT"},
            {"phase_num": 2, "hp_floor": 0, "player_dmg_per_wrong": 200,
             "boss_dmg_per_correct": 9, "danger_label": "INFINITE DREAM"},
        ],
    },
    {
        "tier_id": "upper-moon", "name": "AKAZA", "title": "Upper Moon Three",
        "required_level": 8, "victory_xp": 1200, "sort_order": 4,
        "phases": [
            {"phase_num": 1, "hp_floor": 60, "player_dmg_per_wrong": 150,
             "boss_dmg_per_correct": 10, "danger_label": "COMPASS NEEDLE"},
            {"phase_num": 2, "hp_floor": 30, "player_dmg_per_wrong": 200,
             "boss_dmg_per_correct": 8, "danger_label": "DESTRUCTIVE DEATH"},
            {"phase_num": 3, "hp_floor": 0, "player_dmg_per_wrong": 260,
             "boss_dmg_per_correct": 6, "danger_label": "ANNIHILATION TYPE"},
        ],
    },
]

TRAINING_PHASES = [
    {"phase_num": 1, "name": "Foundation", "xp_per_correct": 100, "phase_bonus": 75},
    {"phase_num": 2, "name": "Refinement", "xp_per_correct": 150, "phase_bonus": 100},
    {"phase_num": 3, "name": "Mastery", "xp_per_correct": 200, "phase_bonus": 150},
]

BATTLE_QUESTIONS = [
    {
        "tier": "normal", "category": "battle",
        "boss_action": "The demon lunges forward",
        "question": "The demon charges at full speed. Which basic form redirects momentum without direct clash?",
        "options": [
            {"id": 1, "form": "Form I",   "name": "Unknowing Fire",           "correct": False},
            {"id": 2, "form": "Form IV",  "name": "Blooming Flame Undulation", "correct": True},
            {"id": 3, "form": "Form V",   "name": "Flame Tiger",               "correct": False},
            {"id": 4, "form": "Form II",  "name": "Rising Scorching Sun",      "correct": False},
        ],
    },
    {
        "tier": "normal", "category": "battle",
        "boss_action": "Claws rake from above",
        "question": "Overhead raking strike incoming. Which stance opens the counter-window below the arm?",
        "options": [
            {"id": 1, "form": "Low Crouch", "name": "Earth Stance",    "correct": False},
            {"id": 2, "form": "Form III",   "name": "Blazing Universe","correct": True},
            {"id": 3, "form": "Form VII",   "name": "Flame Dance",     "correct": False},
            {"id": 4, "form": "Form VIII",  "name": "Solar Wind",      "correct": False},
        ],
    },
    {
        "tier": "normal", "category": "battle",
        "boss_action": "Demon enters regeneration",
        "question": "The demon regenerates rapidly. Your window is one breath. What maximizes single-strike damage?",
        "options": [
            {"id": 1, "form": "Form II",  "name": "Rising Scorching Sun", "correct": False},
            {"id": 2, "form": "Form IX",  "name": "Rengoku",              "correct": True},
            {"id": 3, "form": "Form III", "name": "Blazing Universe",     "correct": False},
            {"id": 4, "form": "Form VI",  "name": "Sun Blaze",            "correct": False},
        ],
    },
    {
        "tier": "normal", "category": "battle",
        "boss_action": "Wide sweeping tail strike",
        "question": "Wide horizontal sweep at leg height. Which form requires the minimal footwork to evade and counter?",
        "options": [
            {"id": 1, "form": "Leap Back", "name": "Retreat Step",       "correct": False},
            {"id": 2, "form": "Form VI",   "name": "Whirlpool",          "correct": False},
            {"id": 3, "form": "Form I",    "name": "Water Surface Slash","correct": True},
            {"id": 4, "form": "Form X",    "name": "Constant Flux",      "correct": False},
        ],
    },
    {
        "tier": "elite", "category": "battle",
        "boss_action": "Blood Demon Art: Thread deployment",
        "question": "Countless razor threads fill the space. Which form threads between them without breaking rhythm?",
        "options": [
            {"id": 1, "form": "Form IV",  "name": "Striking Tide",   "correct": True},
            {"id": 2, "form": "Form VI",  "name": "Whirlpool",       "correct": False},
            {"id": 3, "form": "Form I",   "name": "Unknowing Fire",  "correct": False},
            {"id": 4, "form": "Form V",   "name": "Blessed Rain",    "correct": False},
        ],
    },
    {
        "tier": "elite", "category": "battle",
        "boss_action": "Hardened thread web launches",
        "question": "The demon fires a web that expands to cover every exit. Your escape form must generate forward momentum. Which?",
        "options": [
            {"id": 1, "form": "Form II",  "name": "Water Wheel",      "correct": False},
            {"id": 2, "form": "Form VII", "name": "Flame Dance",      "correct": False},
            {"id": 3, "form": "Form XI",  "name": "Hinokami Kagura",  "correct": True},
            {"id": 4, "form": "Form I",   "name": "Clear Blue Sky",   "correct": False},
        ],
    },
    {
        "tier": "lower-moon", "category": "battle",
        "boss_action": "Dream Enchantment: Sleep field released",
        "question": "A supernatural drowsiness spreads. Which mental state resists Blood Demon Art psychological attacks?",
        "options": [
            {"id": 1, "form": "Rage State",            "name": "Pure Aggression", "correct": False},
            {"id": 2, "form": "Total Concentration",   "name": "Constant Breath", "correct": True},
            {"id": 3, "form": "Explosive Burst",       "name": "Death Rush",      "correct": False},
            {"id": 4, "form": "Forced Stillness",      "name": "Iron Wall",       "correct": False},
        ],
    },
    {
        "tier": "lower-moon", "category": "battle",
        "boss_action": "Infinite Dream: layered illusion",
        "question": "Multiple copies of the demon appear. Identifying the real body requires which sensory technique?",
        "options": [
            {"id": 1, "form": "Form II",         "name": "Breath Pulse",          "correct": False},
            {"id": 2, "form": "Thunder Form I",  "name": "Thunderclap & Flash",   "correct": True},
            {"id": 3, "form": "Stone Form V",    "name": "Arrowhead Crossbow",    "correct": False},
            {"id": 4, "form": "Form VIII",       "name": "Solar Wind",            "correct": False},
        ],
    },
    {
        "tier": "upper-moon", "category": "battle",
        "boss_action": "Compass Needle deployed",
        "question": "Compass Needle shockwave fires in a fixed arc. Which Form bends the body outside the cone of impact?",
        "options": [
            {"id": 1, "form": "Form I",   "name": "Unknowing Fire",      "correct": False},
            {"id": 2, "form": "Form IX",  "name": "Purgatory",           "correct": True},
            {"id": 3, "form": "Form V",   "name": "Flame Tiger",         "correct": False},
            {"id": 4, "form": "Form II",  "name": "Rising Scorching Sun","correct": False},
        ],
    },
    {
        "tier": "upper-moon", "category": "battle",
        "boss_action": "Air Type: multi-directional punch",
        "question": "Air Type releases multi-directional concussive waves. How do you deflect without being caught in the shockwave?",
        "options": [
            {"id": 1, "form": "Form IV",   "name": "Blooming Flame Undulation", "correct": True},
            {"id": 2, "form": "Form VI",   "name": "Sun Blaze",                 "correct": False},
            {"id": 3, "form": "Form III",  "name": "Blazing Universe",          "correct": False},
            {"id": 4, "form": "Form VIII", "name": "Solar Wind",                "correct": False},
        ],
    },
    {
        "tier": "upper-moon", "category": "battle",
        "boss_action": "Destructive Death: Disorder",
        "question": "Destructive Death: Disorder — 360° pulse-strike. Which form generates a counter-rotation that neutralises the spin?",
        "options": [
            {"id": 1, "form": "Form VII", "name": "Flame Dance",      "correct": False},
            {"id": 2, "form": "Form III", "name": "Beast Breath",     "correct": False},
            {"id": 3, "form": "Form XI",  "name": "Hinokami Kagura",  "correct": True},
            {"id": 4, "form": "Form I",   "name": "Clear Blue Sky",   "correct": False},
        ],
    },
    {
        "tier": "upper-moon", "category": "battle",
        "boss_action": "Shockwave accelerates",
        "question": "Precision shockwave — only a perfect read survives. Which technique exploits the 0.3-second gap in trajectory?",
        "options": [
            {"id": 1, "form": "Water II",  "name": "Water Wheel",         "correct": False},
            {"id": 2, "form": "Flame I",   "name": "Unknowing Fire",      "correct": False},
            {"id": 3, "form": "Thunder I", "name": "Thunderclap & Flash", "correct": True},
            {"id": 4, "form": "Stone V",   "name": "Arrowhead Crossbow",  "correct": False},
        ],
    },
    {
        "tier": "upper-moon", "category": "battle",
        "boss_action": "Annihilation Type charging",
        "question": "Annihilation Type — full-body focused surge. Survival requires precise rhythm over brute force. What breathing state?",
        "options": [
            {"id": 1, "form": "Form X",  "name": "Constant Flux",              "correct": True},
            {"id": 2, "form": "Form VI", "name": "Whirlpool",                  "correct": False},
            {"id": 3, "form": "Form V",  "name": "Blessed Rain After Drought", "correct": False},
            {"id": 4, "form": "Form I",  "name": "Surface Slash",              "correct": False},
        ],
    },
    {
        "tier": "upper-moon", "category": "battle",
        "boss_action": "Technique Refine: evolution detected",
        "question": "The demon evolves its technique in real time. Adaptability requires which breathing discipline?",
        "options": [
            {"id": 1, "form": "Total Concentration", "name": "Constant Breath", "correct": True},
            {"id": 2, "form": "Partial Breath",      "name": "Battle Rhythm",   "correct": False},
            {"id": 3, "form": "Explosive Breath",    "name": "Death Rush",      "correct": False},
            {"id": 4, "form": "Forced Stillness",    "name": "Iron Wall",       "correct": False},
        ],
    },
]

TRAINING_QUESTIONS = [
    {
        "tier": "normal", "category": "training",
        "boss_action": "Foundation — Phase 1",
        "question": "Total Concentration Breathing requires which fundamental control?",
        "options": [
            {"id": 1, "form": "Speed",    "name": "Rapid Inhalation",      "correct": False},
            {"id": 2, "form": "Volume",   "name": "Expanded Lung Capacity", "correct": True},
            {"id": 3, "form": "Rhythm",   "name": "Timed Exhale",          "correct": False},
            {"id": 4, "form": "Pressure", "name": "Chest Compression",     "correct": False},
        ],
    },
    {
        "tier": "normal", "category": "training",
        "boss_action": "Foundation — Phase 1",
        "question": "A slayer maintains Total Concentration Breathing even during sleep. This is called?",
        "options": [
            {"id": 1, "form": "Sleep Stance",  "name": "Dream Form",            "correct": False},
            {"id": 2, "form": "Night Breath",  "name": "Constant Breathing",    "correct": True},
            {"id": 3, "form": "Resting Form",  "name": "Passive Stance",        "correct": False},
            {"id": 4, "form": "Still Breath",  "name": "Meditation Breathing",  "correct": False},
        ],
    },
    {
        "tier": "normal", "category": "training",
        "boss_action": "Refinement — Phase 2",
        "question": "Which breathing style is considered the origin of all others?",
        "options": [
            {"id": 1, "form": "Water",  "name": "Water Breathing",  "correct": False},
            {"id": 2, "form": "Flame",  "name": "Flame Breathing",  "correct": False},
            {"id": 3, "form": "Sun",    "name": "Sun Breathing",    "correct": True},
            {"id": 4, "form": "Stone",  "name": "Stone Breathing",  "correct": False},
        ],
    },
    {
        "tier": "normal", "category": "training",
        "boss_action": "Refinement — Phase 2",
        "question": "To sever a demon's neck you must use a?",
        "options": [
            {"id": 1, "form": "Steel",    "name": "Tempered Steel Blade",    "correct": False},
            {"id": 2, "form": "Nichirin", "name": "Nichirin Blade",          "correct": True},
            {"id": 3, "form": "Spirit",   "name": "Spirit-forged Blade",     "correct": False},
            {"id": 4, "form": "Flame",    "name": "Flame-hardened Katana",   "correct": False},
        ],
    },
    {
        "tier": "elite", "category": "training",
        "boss_action": "Mastery — Phase 3",
        "question": "The Hashira are the nine most powerful swordsmen in the Demon Slayer Corps. What is the minimum demon kill count for consideration?",
        "options": [
            {"id": 1, "form": "Count",   "name": "10 demons",        "correct": False},
            {"id": 2, "form": "Count",   "name": "50 demons",        "correct": True},
            {"id": 3, "form": "Count",   "name": "100 demons",       "correct": False},
            {"id": 4, "form": "Rank",    "name": "Defeat a Hashira", "correct": False},
        ],
    },
    {
        "tier": "elite", "category": "training",
        "boss_action": "Mastery — Phase 3",
        "question": "Demon Blood Art is unique to each demon. What determines the power of this art?",
        "options": [
            {"id": 1, "form": "Age",       "name": "Years of existence",  "correct": False},
            {"id": 2, "form": "Cells",     "name": "Cells from Muzan",    "correct": True},
            {"id": 3, "form": "Kills",     "name": "Number of kills",     "correct": False},
            {"id": 4, "form": "Evolution", "name": "Emotional trauma",    "correct": False},
        ],
    },
]


def seed():
    has_data = (
        QuizQuestion.objects.count() > 0
        or BattleTier.objects.count() > 0
        or TrainingPhase.objects.count() > 0
    )
    if has_data and "--force" not in sys.argv:
        print("Database already has game content. Use --force to wipe and re-seed.")
        return

    if "--force" in sys.argv:
        QuizQuestion.objects.delete()
        BattleTier.objects.delete()
        TrainingPhase.objects.delete()
        TrainingConfig.objects.delete()

    # Battle tiers
    for tier_data in BATTLE_TIERS:
        data = dict(tier_data)
        phases = [BattlePhase(**p) for p in data.pop("phases")]
        BattleTier(phases=phases, **data).save()
    print(f"Seeded {len(BATTLE_TIERS)} battle tiers.")

    # Training phases + config
    for phase_data in TRAINING_PHASES:
        TrainingPhase(**phase_data).save()
    TrainingConfig(key="default", questions_per_phase=2).save()
    print(f"Seeded {len(TRAINING_PHASES)} training phases.")

    # Quiz questions
    created = 0
    for q_data in BATTLE_QUESTIONS + TRAINING_QUESTIONS:
        q = QuizQuestion(
            tier        = q_data["tier"],
            category    = q_data["category"],
            boss_action = q_data["boss_action"],
            question    = q_data["question"],
            options     = [QuizOption(**o) for o in q_data["options"]],
        )
        q.save()
        created += 1
    print(f"Seeded {created} quiz questions.")
    print("Done.")


if __name__ == "__main__":
    seed()
