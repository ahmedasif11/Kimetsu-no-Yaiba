from mongoengine import Document, StringField, BooleanField, IntField


class TrainingPhase(Document):
    meta = {
        "collection": "training_phases",
        "indexes": ["phase_num"],
    }

    phase_num        = IntField(required=True, unique=True)
    name             = StringField(required=True)
    xp_per_correct   = IntField(default=100)
    phase_bonus      = IntField(default=75)
    questions_per_phase = IntField(default=2)
    is_active        = BooleanField(default=True)

    def to_api_dict(self) -> dict:
        return {
            "phaseNum":      self.phase_num,
            "name":          self.name,
            "xpPerCorrect":  self.xp_per_correct,
            "phaseBonus":    self.phase_bonus,
        }

    def legacy_dict(self) -> dict:
        return {
            "phase_num":      self.phase_num,
            "name":           self.name,
            "xp_per_correct": self.xp_per_correct,
            "phase_bonus":    self.phase_bonus,
        }


class TrainingConfig(Document):
    """Singleton-style config for training sessions."""
    meta = {"collection": "training_config"}

    key                 = StringField(required=True, unique=True, default="default")
    questions_per_phase = IntField(default=2)

    @classmethod
    def get_settings(cls) -> "TrainingConfig":
        doc = cls.objects(key="default").first()
        if not doc:
            doc = cls(key="default", questions_per_phase=2).save()
        return doc
