from mongoengine import (
    Document, StringField, IntField, FloatField, BooleanField,
    DateTimeField, EmbeddedDocument, EmbeddedDocumentField, ListField
)
from datetime import datetime


class LegendaryFeat(EmbeddedDocument):
    title       = StringField(required=True, default="FIRST BREATH")
    description = StringField(required=True, default="Took the first step on the path of the Demon Slayer")


class User(Document):
    meta = {"collection": "users", "indexes": ["email", "slayer_name"]}

    email          = StringField(required=True, unique=True, max_length=254)
    password_hash  = StringField(required=True)
    slayer_name    = StringField(required=True, unique=True, max_length=50)
    title          = StringField(default="The Newcomer", max_length=50)
    affiliation    = StringField(default="The Demon Slayer Corps", max_length=100)
    breathing_style = StringField(default="flame", choices=["flame", "water", "sun"])
    avatar_url     = StringField(default="")
    banner_url     = StringField(default="")

    rank           = StringField(default="Mizunoto")
    rank_numeric   = IntField(default=1, min_value=1, max_value=10)
    level          = IntField(default=1, min_value=1, max_value=10)
    xp             = IntField(default=0, min_value=0)
    xp_to_next_level = IntField(default=500)
    spirit_energy  = IntField(default=100, min_value=0)
    max_spirit_energy = IntField(default=100)

    demons_slain    = IntField(default=0, min_value=0)
    duels_won       = IntField(default=0, min_value=0)
    missions_cleared = IntField(default=0, min_value=0)
    total_battles   = IntField(default=0, min_value=0)

    breathing_mastery = FloatField(default=10.0, min_value=0, max_value=100)
    concentration     = FloatField(default=10.0, min_value=0, max_value=100)
    vitality_level    = FloatField(default=20.0, min_value=0, max_value=100)

    legendary_feat = EmbeddedDocumentField(LegendaryFeat, default=LegendaryFeat)

    is_active  = BooleanField(default=True)
    created_at = DateTimeField(default=datetime.utcnow)
    updated_at = DateTimeField(default=datetime.utcnow)

    def save(self, *args, **kwargs):
        self.updated_at = datetime.utcnow()
        return super().save(*args, **kwargs)

    def to_profile_dict(self):
        from ..utils.helpers import compute_level_and_rank

        progression = compute_level_and_rank(self.xp or 0)
        return {
            "id":               str(self.id),
            "email":            self.email,
            "slayerName":       self.slayer_name,
            "title":            self.title,
            "affiliation":      self.affiliation,
            "rank":             self.rank,
            "rankNumeric":      self.rank_numeric,
            "level":            self.level,
            "xp":               self.xp,
            "xpInLevel":        progression["xp_in_level"],
            "xpToNextLevel":    progression["xp_to_next_level"],
            "spiritEnergy":     self.spirit_energy,
            "maxSpiritEnergy":  self.max_spirit_energy,
            "breathingStyle":   self.breathing_style,
            "avatarUrl":        self.avatar_url,
            "bannerUrl":        self.banner_url,
            "demonsSlain":      self.demons_slain,
            "duelsWon":         self.duels_won,
            "missionsCleared":  self.missions_cleared,
            "totalBattles":     self.total_battles,
            "breathingMastery": self.breathing_mastery,
            "concentration":    self.concentration,
            "vitalityLevel":    self.vitality_level,
            "legendaryFeat": {
                "title":       self.legendary_feat.title,
                "description": self.legendary_feat.description,
            },
            "createdAt": self.created_at.isoformat() if self.created_at else None,
        }
