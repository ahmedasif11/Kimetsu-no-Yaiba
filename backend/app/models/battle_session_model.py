from mongoengine import (
    Document, StringField, IntField, FloatField, BooleanField,
    DateTimeField, ReferenceField, ListField, EmbeddedDocument,
    EmbeddedDocumentField, DictField
)
from datetime import datetime
from .user_model import User


class BattleAction(EmbeddedDocument):
    round         = IntField(required=True)
    question_id   = StringField(required=True)
    selected_id   = IntField()
    is_correct    = BooleanField(required=True)
    ability_used  = StringField(default=None)  # "volt_dash" | "sun_burst" | None
    boss_hp_after = FloatField()
    player_hp_after = IntField()
    timestamp     = DateTimeField(default=datetime.utcnow)


class BattleSession(Document):
    meta = {"collection": "battle_sessions", "indexes": ["user", "battle_tier", "created_at"]}

    user         = ReferenceField(User, required=True)
    battle_tier  = StringField(required=True, choices=["normal", "elite", "lower-moon", "upper-moon"])
    boss_name    = StringField(required=True)
    outcome      = StringField(choices=["victory", "defeated", "in_progress"], default="in_progress")
    xp_earned    = IntField(default=0)

    boss_hp_final   = FloatField(default=100)
    player_hp_final = IntField(default=0)
    phases_reached  = IntField(default=1)
    combo_peak      = IntField(default=0)

    # Server-owned combat state. Client HP and victory claims are not trusted.
    boss_hp        = FloatField(default=100)
    player_hp      = IntField(default=0)
    max_player_hp  = IntField(default=900)
    player_level   = IntField(default=1)
    spirit         = IntField(default=0)
    combo          = IntField(default=0)
    volt_cd        = IntField(default=0)
    sun_cd         = IntField(default=0)
    phase_num      = IntField(default=1)
    action_count   = IntField(default=0)
    last_stage     = StringField(default="active")
    last_correct   = IntField(default=-1)  # -1 unknown, 0 false, 1 true
    last_action_key = StringField(default="")

    actions      = ListField(EmbeddedDocumentField(BattleAction))
    total_rounds = IntField(default=0)
    correct_answers = IntField(default=0)
    wrong_answers   = IntField(default=0)

    started_at   = DateTimeField(default=datetime.utcnow)
    completed_at = DateTimeField(default=None)

    created_at   = DateTimeField(default=datetime.utcnow)

    def to_dict(self):
        return {
            "id":             str(self.id),
            "battleTier":     self.battle_tier,
            "bossName":       self.boss_name,
            "outcome":        self.outcome,
            "xpEarned":       self.xp_earned,
            "bossHpFinal":    self.boss_hp_final,
            "playerHpFinal":  self.player_hp_final,
            "phasesReached":  self.phases_reached,
            "comboPeak":      self.combo_peak,
            "totalRounds":    self.total_rounds,
            "correctAnswers": self.correct_answers,
            "wrongAnswers":   self.wrong_answers,
            "startedAt":      self.started_at.isoformat() if self.started_at else None,
            "completedAt":    self.completed_at.isoformat() if self.completed_at else None,
        }
