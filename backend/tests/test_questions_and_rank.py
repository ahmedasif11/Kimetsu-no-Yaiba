from app.models.quiz_question_model import QuizOption, QuizQuestion
from app.utils.helpers import compute_level_and_rank


def test_public_question_hides_the_answer_key():
    question = QuizQuestion(
        tier="normal",
        category="battle",
        boss_action="The demon lunges",
        question="Which form redirects the charge?",
        lesson="A flowing cut redirects force. A head-on clash meets it.",
        module="",
        options=[
            QuizOption(id=1, form="Form I", name="Unknowing Fire", correct=False),
            QuizOption(id=2, form="Form IV", name="Blooming Flame Undulation", correct=True),
        ],
    )
    public = question.to_public_dict()
    assert public["lesson"].startswith("A flowing cut")
    assert "correct" not in public["options"][0]
    assert "correct" not in public["options"][1]
    assert question.to_dict()["options"][1]["correct"] is True


def test_new_slayer_starts_as_mizunoto():
    progress = compute_level_and_rank(0)
    assert progress["level"] == 1
    assert progress["rank"] == "Mizunoto"
    assert progress["xp_in_level"] == 0
    assert progress["xp_to_next_level"] == 500


def test_five_hundred_xp_reaches_the_next_rank():
    progress = compute_level_and_rank(500)
    assert progress["level"] == 2
    assert progress["rank"] == "Mizunoe"
    assert progress["xp_in_level"] == 0
    assert progress["xp"] == 500
