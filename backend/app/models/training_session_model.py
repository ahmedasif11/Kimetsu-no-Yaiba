from mongoengine import (
    Document, StringField, IntField, FloatField, BooleanField,
    DateTimeField, ReferenceField, ListField, EmbeddedDocument,
    EmbeddedDocumentField
)
from datetime import datetime
from .user_model import User


class TrainingAnswer(EmbeddedDocument):
    phase         = IntField(required=True)      # 1 | 2 | 3
    question_id   = StringField(required=True)
    selected_id   = StringField()
    is_correct    = BooleanField(required=True)
    xp_earned     = IntField(default=0)
    timestamp     = DateTimeField(default=datetime.utcnow)


class TrainingSession(Document):
    meta = {"collection": "training_sessions", "indexes": ["user", "created_at"]}

    user            = ReferenceField(User, required=True)
    module          = StringField(default="")  # breathing | sword | focus
    outcome         = StringField(choices=["complete", "in_progress"], default="in_progress")
    grade           = StringField(default=None)   # S | A | B | C | D
    total_xp_earned = IntField(default=0)

    precision = FloatField(default=0)
    hr        = FloatField(default=0)
    spirit    = FloatField(default=0)

    answers         = ListField(EmbeddedDocumentField(TrainingAnswer))
    total_questions = IntField(default=6)
    correct_count   = IntField(default=0)
    incorrect_count = IntField(default=0)
    skipped_count   = IntField(default=0)

    created_at   = DateTimeField(default=datetime.utcnow)
    completed_at = DateTimeField(default=None)

    def to_dict(self):
        return {
            "id":             str(self.id),
            "outcome":        self.outcome,
            "grade":          self.grade,
            "totalXpEarned":  self.total_xp_earned,
            "precision":      self.precision,
            "hr":             self.hr,
            "spirit":         self.spirit,
            "totalQuestions": self.total_questions,
            "correctCount":   self.correct_count,
            "incorrectCount": self.incorrect_count,
            "skippedCount":   self.skipped_count,
            "createdAt":      self.created_at.isoformat() if self.created_at else None,
            "completedAt":    self.completed_at.isoformat() if self.completed_at else None,
        }
