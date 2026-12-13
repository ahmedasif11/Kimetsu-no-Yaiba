from contextlib import ExitStack
from types import SimpleNamespace
from unittest.mock import patch

from flask import Flask

from app.routes.quiz.quiz_routes import quiz_bp
from app.services.training_locks import module_lock_error

REVEAL = {
    "correctOptionId": 2,
    "correctForm": "Form IV",
    "correctName": "Blooming Flame Undulation",
    "lesson": "A flowing cut redirects force.",
}


def _question(module: str) -> dict:
    return {
        "id": "q-1",
        "tier": "normal",
        "module": module,
        "lesson": "Read this before you answer.",
        "bossAction": "The drill begins",
        "question": f"Prompt for {module or 'battle'}",
        "options": [
            {"id": 1, "form": "Form I", "name": "Unknowing Fire"},
            {"id": 2, "form": "Form IV", "name": "Blooming Flame Undulation"},
        ],
    }


def _ask(level: int, question: dict, method: str):
    app = Flask(__name__)
    app.config["TESTING"] = True
    app.register_blueprint(quiz_bp, url_prefix="/api/v1/quiz")
    slayer = SimpleNamespace(level=level, xp=0)
    with ExitStack() as stack:
        stack.enter_context(patch("app.middlewares.auth_middleware.verify_jwt_in_request"))
        stack.enter_context(
            patch("app.middlewares.auth_middleware.get_jwt_identity", return_value="slayer-1")
        )
        user_model = stack.enter_context(patch("app.middlewares.auth_middleware.User"))
        user_model.objects.return_value.first.return_value = slayer
        stack.enter_context(
            patch("app.routes.quiz.quiz_routes.get_question_by_id", return_value=question)
        )
        verify = stack.enter_context(
            patch(
                "app.routes.quiz.quiz_routes.verify_answer",
                return_value=(True, None, REVEAL),
            )
        )
        client = app.test_client()
        path = f"/api/v1/quiz/{question['id']}"
        if method == "GET":
            response = client.get(path)
        else:
            response = client.post(path + "/verify", json={"selectedOptionId": 2})
        return response, verify, slayer


def test_fetching_and_verifying_a_drill_question_follows_the_level_gate():
    # module, level, whether that level may open the question
    cases = [
        ("breathing", 1, True),
        ("sword", 1, False),
        ("sword", 2, True),
        ("focus", 2, False),
        ("focus", 3, True),
        ("", 1, True),
    ]
    for module, level, allowed in cases:
        question = _question(module)
        for method in ("GET", "POST"):
            response, verify, slayer = _ask(level, question, method)
            body = response.get_json()
            assert slayer.xp == 0
            if allowed:
                assert response.status_code == 200
                assert body["success"] is True
                if method == "GET":
                    assert body["data"]["question"] == question["question"]
                    assert verify.called is False
                else:
                    assert body["data"]["isCorrect"] is True
                    assert body["data"]["reveal"] == REVEAL
                    verify.assert_called_once()
            else:
                assert response.status_code == 400
                assert body["success"] is False
                assert body["data"] is None
                assert body["message"] == module_lock_error(level, module)
                text = response.get_data(as_text=True)
                assert question["question"] not in text
                assert "Blooming Flame Undulation" not in text
                assert verify.called is False


def test_a_drill_below_its_level_is_refused_and_a_high_enough_level_is_accepted():
    assert module_lock_error(1, "breathing") is None

    assert module_lock_error(1, "sword") == "You need level 2 to start this drill."
    assert module_lock_error(2, "sword") is None

    assert module_lock_error(2, "focus") == "You need level 3 to start this drill."
    assert module_lock_error(3, "focus") is None
