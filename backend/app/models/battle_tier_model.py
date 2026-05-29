from mongoengine import (
    Document, StringField, BooleanField, IntField,
    ListField, EmbeddedDocument, EmbeddedDocumentField,
)


class BattlePhase(EmbeddedDocument):
    phase_num            = IntField(required=True)
    hp_floor             = IntField(default=0)
    player_dmg_per_wrong = IntField(required=True)
    boss_dmg_per_correct = IntField(required=True)
    danger_label         = StringField(required=True)


class BattleTier(Document):
    meta = {
        "collection": "battle_tiers",
        "indexes": ["tier_id", "sort_order"],
    }

    tier_id        = StringField(required=True, unique=True)
    name           = StringField(required=True)
    title          = StringField(required=True)
    required_level = IntField(default=1)
    victory_xp     = IntField(default=300)
    sort_order     = IntField(default=0)
    is_active      = BooleanField(default=True)
    phases         = ListField(EmbeddedDocumentField(BattlePhase), required=True)

    def to_boss_config_dict(self) -> dict:
        return {
            "id":            self.tier_id,
            "name":          self.name,
            "title":         self.title,
            "requiredLevel": self.required_level,
            "maxPhases":     len(self.phases),
            "victoryXp":     self.victory_xp,
            "phases": [
                {
                    "phaseNum":          p.phase_num,
                    "hpFloor":           p.hp_floor,
                    "playerDmgPerWrong": p.player_dmg_per_wrong,
                    "bossDmgPerCorrect": p.boss_dmg_per_correct,
                    "dangerLabel":       p.danger_label,
                }
                for p in self.phases
            ],
        }

    def to_list_dict(self, user_level: int) -> dict:
        return {
            "id":            self.tier_id,
            "name":          self.name.upper(),
            "bossTitle":     self.title,
            "requiredLevel": self.required_level,
            "victoryXp":     self.victory_xp,
            "maxPhases":     len(self.phases),
            "unlocked":      user_level >= self.required_level,
            "phases": [
                {
                    "phaseNum":          p.phase_num,
                    "hpFloor":           p.hp_floor,
                    "playerDmgPerWrong": p.player_dmg_per_wrong,
                    "bossDmgPerCorrect": p.boss_dmg_per_correct,
                    "dangerLabel":       p.danger_label,
                }
                for p in self.phases
            ],
        }

    def legacy_dict(self) -> dict:
        """Internal shape used by battle_service helpers."""
        return {
            "id":             self.tier_id,
            "name":           self.name,
            "title":          self.title,
            "required_level": self.required_level,
            "max_phases":     len(self.phases),
            "victory_xp":     self.victory_xp,
            "phases": [
                {
                    "phase_num":            p.phase_num,
                    "hp_floor":             p.hp_floor,
                    "player_dmg_per_wrong": p.player_dmg_per_wrong,
                    "boss_dmg_per_correct": p.boss_dmg_per_correct,
                    "danger_label":         p.danger_label,
                }
                for p in self.phases
            ],
        }
