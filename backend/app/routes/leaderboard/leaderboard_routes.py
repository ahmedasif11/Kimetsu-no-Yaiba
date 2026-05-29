from flask import Blueprint, request
from ...services.leaderboard_service import get_leaderboard, get_top_three, get_player_rank
from ...middlewares.auth_middleware import jwt_required_user
from ...utils.response import success_response, paginated_response
from ...utils.pagination import get_pagination_params

leaderboard_bp = Blueprint("leaderboard", __name__)


@leaderboard_bp.get("")
def list_rankings():
    page, per_page = get_pagination_params(default_per_page=50)
    items, total = get_leaderboard(page, per_page)
    return paginated_response(items, total, page, per_page, "Leaderboard retrieved")


@leaderboard_bp.get("/top")
def top_three():
    data = get_top_three()
    return success_response(data, "Top 3 retrieved")


@leaderboard_bp.get("/me")
@jwt_required_user
def my_rank(current_user):
    entry = get_player_rank(current_user)
    if not entry:
        return success_response(None, "Not yet on the leaderboard")
    return success_response(entry, "Your rank retrieved")
