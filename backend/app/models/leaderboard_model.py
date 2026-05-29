from mongoengine import Document, StringField, IntField, DateTimeField, ReferenceField
from datetime import datetime
from .user_model import User


class LeaderboardEntry(Document):
    meta = {"collection": "leaderboard", "indexes": ["-xp", "season", "user"]}

    user            = ReferenceField(User, required=True, unique_with="season")
    season          = StringField(required=True, default="season-1")
    slayer_name     = StringField(required=True)
    breathing_style = StringField(required=True)
    xp              = IntField(default=0)
    spirit_level    = IntField(default=0)
    rank_position   = IntField(default=0)
    demons_slain    = IntField(default=0)
    duels_won       = IntField(default=0)
    avatar_url      = StringField(default="")
    updated_at      = DateTimeField(default=datetime.utcnow)

    def to_dict(self):
        return {
            "rank":           self.rank_position,
            "name":           self.slayer_name,
            "breathingStyle": self.breathing_style,
            "spiritLevel":    self.spirit_level,
            "xp":             self.xp,
            "xpFormatted":    f"{self.xp:,}",
            "demonsSlain":    self.demons_slain,
            "duelsWon":       self.duels_won,
            "avatarUrl":      self.avatar_url,
        }
