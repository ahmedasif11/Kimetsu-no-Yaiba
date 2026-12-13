from mongoengine import (
    Document, StringField, BooleanField, IntField,
    ListField, EmbeddedDocument, EmbeddedDocumentField
)


class QuizOption(EmbeddedDocument):
    id      = IntField(required=True)
    form    = StringField(required=True)
    name    = StringField(required=True)
    correct = BooleanField(required=True, default=False)


class QuizQuestion(Document):
    meta = {"collection": "quiz_questions", "indexes": ["tier", "category"]}

    tier        = StringField(required=True, choices=["normal", "elite", "lower-moon", "upper-moon"])
    category    = StringField(default="battle")   # "battle" | "training"
    boss_action = StringField(required=True)
    question    = StringField(required=True)
    options     = ListField(EmbeddedDocumentField(QuizOption), required=True)
    is_active   = BooleanField(default=True)

    def to_dict(self):
        return {
            "id":         str(self.id),
            "tier":       self.tier,
            "category":   self.category,
            "bossAction": self.boss_action,
            "question":   self.question,
            "options": [
                {"id": o.id, "form": o.form, "name": o.name, "correct": o.correct}
                for o in self.options
            ],
        }

    def to_public_dict(self):
        """Question payload for players. The correct option is checked server-side."""
        return {
            "id":         str(self.id),
            "tier":       self.tier,
            "bossAction": self.boss_action,
            "question":   self.question,
            "options": [
                {"id": o.id, "form": o.form, "name": o.name}
                for o in self.options
            ],
        }
