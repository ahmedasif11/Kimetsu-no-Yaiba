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
        "boss_action": "Foundation — Phase 1",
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
        "boss_action": "Foundation — Phase 1",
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
        "boss_action": "Foundation — Phase 1",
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
        "boss_action": "Foundation — Phase 1",
        "question": "Demon Blood Art is unique to each demon. What determines the power of this art?",
        "options": [
            {"id": 1, "form": "Age",       "name": "Years of existence",  "correct": False},
            {"id": 2, "form": "Cells",     "name": "Cells from Muzan",    "correct": True},
            {"id": 3, "form": "Kills",     "name": "Number of kills",     "correct": False},
            {"id": 4, "form": "Evolution", "name": "Emotional trauma",    "correct": False},
        ],
    },
]


def _option(option_id, form, name, correct=False):
    return {"id": option_id, "form": form, "name": name, "correct": correct}


# Study notes shown before the player answers. They teach the idea
# without naming the correct option.
LESSONS = {
    "The demon charges at full speed. Which basic form redirects momentum without direct clash?":
        "Meet a charge with a flowing cut. A straight clash spends your whole stance on their speed.",
    "Overhead raking strike incoming. Which stance opens the counter-window below the arm?":
        "An overhead rake leaves the space under the arm. Drop the stance and cut into that window.",
    "The demon regenerates rapidly. Your window is one breath. What maximizes single-strike damage?":
        "When the body knits itself, one committed strike matters more than a flurry.",
    "Wide horizontal sweep at leg height. Which form requires the minimal footwork to evade and counter?":
        "A low sweep is beaten by a short step, not a leap. Stay close enough to answer.",
    "Countless razor threads fill the space. Which form threads between them without breaking rhythm?":
        "Threads punish a broken rhythm. Keep the breath and slip the gaps.",
    "The demon fires a web that expands to cover every exit. Your escape form must generate forward momentum. Which?":
        "A closing web is escaped by driving forward, not by backing into a wall.",
    "A supernatural drowsiness spreads. Which mental state resists Blood Demon Art psychological attacks?":
        "Sleep arts fail when the breath stays awake. Name the state that never lets the mind drop.",
    "Multiple copies of the demon appear. Identifying the real body requires which sensory technique?":
        "Copies share a look. The real body is the one your opening breath can track.",
    "Compass Needle shockwave fires in a fixed arc. Which Form bends the body outside the cone of impact?":
        "A fixed arc has an outside. Bend off the line instead of blocking the wave.",
    "Air Type releases multi-directional concussive waves. How do you deflect without being caught in the shockwave?":
        "A shockwave that comes from every side is slipped on the beat between pulses.",
    "Destructive Death: Disorder — 360° pulse-strike. Which form generates a counter-rotation that neutralises the spin?":
        "A spinning strike is answered by turning with it, then cutting against the spin.",
    "Precision shockwave — only a perfect read survives. Which technique exploits the 0.3-second gap in trajectory?":
        "The gap is tiny. The form that wins is the one that moves in that single opening.",
    "Annihilation Type — full-body focused surge. Survival requires precise rhythm over brute force. What breathing state?":
        "Brute force loses to a surge. The breath has to stay even for the whole exchange.",
    "The demon evolves its technique in real time. Adaptability requires which breathing discipline?":
        "A changing art is met by a breath that does not turn off between strikes.",
    "Total Concentration Breathing requires which fundamental control?":
        "The breath is not about speed. It is about how much air the lungs can actually hold and use.",
    "A slayer maintains Total Concentration Breathing even during sleep. This is called?":
        "If the breath stops when you sleep, the art stops. The advanced form never switches off.",
    "Which breathing style is considered the origin of all others?":
        "Every later style is a branch. The first one is the one the sun itself was named for.",
    "To sever a demon's neck you must use a?":
        "Ordinary steel does not finish a demon. The corps carries a blade that changes color in sunlight.",
    "The Hashira are the nine most powerful swordsmen in the Demon Slayer Corps. What is the minimum demon kill count for consideration?":
        "Hashira is a rank with a number attached. It is more than a handful of hunts, and less than a hundred.",
    "Demon Blood Art is unique to each demon. What determines the power of this art?":
        "The art is not earned by age or mood. It comes from how much of Muzan is in the body.",
}

TRAINING_MODULE = {
    "Total Concentration Breathing requires which fundamental control?": "breathing",
    "A slayer maintains Total Concentration Breathing even during sleep. This is called?": "breathing",
    "Which breathing style is considered the origin of all others?": "sword",
    "To sever a demon's neck you must use a?": "sword",
    "The Hashira are the nine most powerful swordsmen in the Demon Slayer Corps. What is the minimum demon kill count for consideration?": "focus",
    "Demon Blood Art is unique to each demon. What determines the power of this art?": "focus",
}

EXTRA_TRAINING = [
    {
        "tier": "normal", "category": "training", "module": "breathing",
        "boss_action": "Refinement — Phase 2",
        "lesson": "A steady count keeps the breath from collapsing when the body wants to gasp.",
        "question": "During a long exchange, what keeps Total Concentration from collapsing?",
        "options": [
            _option(1, "Hold", "Stopping the breath", False),
            _option(2, "Count", "An even inhale and exhale count", True),
            _option(3, "Shout", "A battle cry on every cut", False),
            _option(4, "Sprint", "Running until the lungs burn", False),
        ],
    },
    {
        "tier": "normal", "category": "training", "module": "breathing",
        "boss_action": "Refinement — Phase 2",
        "lesson": "The breath is practiced until it survives a wound, not only a quiet room.",
        "question": "Why do slayers drill breathing while already tired?",
        "options": [
            _option(1, "Habit", "So the breath holds when the body is failing", True),
            _option(2, "Show", "So other slayers can watch the form", False),
            _option(3, "Pain", "Pain itself makes the lungs larger", False),
            _option(4, "Speed", "Tired muscles swing the sword faster", False),
        ],
    },
    {
        "tier": "elite", "category": "training", "module": "breathing",
        "boss_action": "Mastery — Phase 3",
        "lesson": "Water, flame, and the other styles are descendants. Remember which one came first when you are asked for the root.",
        "question": "A new slayer asks which style to copy first. What do you tell them about the root art?",
        "options": [
            _option(1, "Root", "Learn the root, then the branch that fits your body", True),
            _option(2, "Skip", "Skip the basics and invent a style", False),
            _option(3, "Copy", "Copy a Hashira's strongest form on day one", False),
            _option(4, "Wait", "Wait until a demon forces the choice", False),
        ],
    },
    {
        "tier": "elite", "category": "training", "module": "breathing",
        "boss_action": "Mastery — Phase 3",
        "lesson": "Constant breathing is the same art kept through rest, not a second art.",
        "question": "What changes when Total Concentration becomes Constant?",
        "options": [
            _option(1, "Always", "The breath continues through rest and sleep", True),
            _option(2, "Louder", "The slayer breathes loudly so allies can hear", False),
            _option(3, "Weapon", "The sword is replaced by the breath alone", False),
            _option(4, "Once", "The slayer may use it only once per night", False),
        ],
    },
    {
        "tier": "normal", "category": "training", "module": "sword",
        "boss_action": "Refinement — Phase 2",
        "lesson": "The cut that ends a demon is the neck. The body can rebuild anything else.",
        "question": "A demon's arm is gone and already returning. Where does the finishing cut land?",
        "options": [
            _option(1, "Neck", "The neck", True),
            _option(2, "Chest", "The center of the chest", False),
            _option(3, "Eyes", "Both eyes at once", False),
            _option(4, "Legs", "The tendons of both legs", False),
        ],
    },
    {
        "tier": "normal", "category": "training", "module": "sword",
        "boss_action": "Refinement — Phase 2",
        "lesson": "Distance is part of the cut. Too far and the blade never arrives. Too close and you are inside their art.",
        "question": "What does a correct cutting distance give you?",
        "options": [
            _option(1, "Reach", "The neck in range without stepping into the art", True),
            _option(2, "Show", "A longer pose for the other slayers", False),
            _option(3, "Noise", "A louder clash", False),
            _option(4, "Guard", "A locked guard that never moves", False),
        ],
    },
    {
        "tier": "elite", "category": "training", "module": "sword",
        "boss_action": "Mastery — Phase 3",
        "lesson": "Sunlight colors a Nichirin blade. The color is a clue to the breathing that suits the slayer.",
        "question": "What does the color of a Nichirin blade tell the corps?",
        "options": [
            _option(1, "Style", "Which breathing style suits that slayer", True),
            _option(2, "Age", "How many years the slayer has served", False),
            _option(3, "Rank", "Whether they are already a Hashira", False),
            _option(4, "Blood", "How many demons that blade has cut", False),
        ],
    },
    {
        "tier": "elite", "category": "training", "module": "sword",
        "boss_action": "Mastery — Phase 3",
        "lesson": "A form is a path for the blade, not a shout. The name is only useful if the feet and the edge agree.",
        "question": "When is a named sword form actually working?",
        "options": [
            _option(1, "Path", "When the feet, breath, and edge follow the same path", True),
            _option(2, "Name", "When the slayer shouts the form's name", False),
            _option(3, "Speed", "When the swing is the fastest one they can force", False),
            _option(4, "Grip", "When both hands lock and never adjust", False),
        ],
    },
    {
        "tier": "normal", "category": "training", "module": "focus",
        "boss_action": "Refinement — Phase 2",
        "lesson": "Fear narrows the eyes. The drill is to keep watching the shoulders, where the next move starts.",
        "question": "A demon feints high. Where should your eyes stay?",
        "options": [
            _option(1, "Shoulders", "On the shoulders, where the real move begins", True),
            _option(2, "Mouth", "On the teeth", False),
            _option(3, "Sky", "Above the fight, so you are not startled", False),
            _option(4, "Blade", "Only on your own edge", False),
        ],
    },
    {
        "tier": "normal", "category": "training", "module": "focus",
        "boss_action": "Refinement — Phase 2",
        "lesson": "After a mistake, the next breath is the recovery. Chasing the miss costs the following cut.",
        "question": "You miss the neck by a hand's width. What do you do next?",
        "options": [
            _option(1, "Reset", "Reset the breath and take the next opening", True),
            _option(2, "Freeze", "Freeze and replay the miss", False),
            _option(3, "Rush", "Throw three wild cuts to make up the miss", False),
            _option(4, "Call", "Call for a Hashira before moving again", False),
        ],
    },
    {
        "tier": "elite", "category": "training", "module": "focus",
        "boss_action": "Mastery — Phase 3",
        "lesson": "A psychological art wins if you argue with it. The counter is a simple fact you decided before the fight.",
        "question": "Drowsiness starts to pull your eyes shut. What breaks it?",
        "options": [
            _option(1, "Anchor", "A fact you chose before the fight, repeated with the breath", True),
            _option(2, "Sleep", "A short sleep so you wake stronger", False),
            _option(3, "Pain", "Cutting your own hand to stay awake", False),
            _option(4, "Talk", "Asking the demon to repeat its name", False),
        ],
    },
    {
        "tier": "elite", "category": "training", "module": "focus",
        "boss_action": "Mastery — Phase 3",
        "lesson": "Focus at Hashira level is repetition under pressure, not a secret you hear once.",
        "question": "What actually earns the focus the Hashira are known for?",
        "options": [
            _option(1, "Reps", "Repeating the same read until it survives a real hunt", True),
            _option(2, "Secret", "Hearing one secret technique", False),
            _option(3, "Title", "Being given the title first", False),
            _option(4, "Luck", "Meeting a weaker demon on the exam night", False),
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
    for q_data in BATTLE_QUESTIONS + TRAINING_QUESTIONS + EXTRA_TRAINING:
        text = q_data["question"]
        q = QuizQuestion(
            tier        = q_data["tier"],
            category    = q_data["category"],
            module      = q_data.get("module") or TRAINING_MODULE.get(text, ""),
            lesson      = q_data.get("lesson") or LESSONS.get(text, ""),
            boss_action = q_data["boss_action"],
            question    = text,
            options     = [QuizOption(**o) for o in q_data["options"]],
        )
        q.save()
        created += 1
    print(f"Seeded {created} quiz questions.")
    print("Done.")


if __name__ == "__main__":
    seed()
