from ..models.leaderboard_model import LeaderboardEntry
from ..models.user_model import User


CURRENT_SEASON = "season-1"


def get_leaderboard(page: int = 1, per_page: int = 50) -> tuple[list, int]:
    qs    = LeaderboardEntry.objects(season=CURRENT_SEASON).order_by("-xp")
    total = qs.count()
    items = qs.skip((page - 1) * per_page).limit(per_page)
    ranked = []
    for i, entry in enumerate(items):
        d = entry.to_dict()
        d["rank"] = (page - 1) * per_page + i + 1
        ranked.append(d)
    return ranked, total


def get_top_three() -> list[dict]:
    entries = LeaderboardEntry.objects(season=CURRENT_SEASON).order_by("-xp").limit(3)
    result  = []
    for i, entry in enumerate(entries):
        d = entry.to_dict()
        d["rank"] = i + 1
        result.append(d)
    return result


def get_player_rank(user: User) -> dict | None:
    entry = LeaderboardEntry.objects(user=user, season=CURRENT_SEASON).first()
    if not entry:
        return None

    rank_position = LeaderboardEntry.objects(
        season=CURRENT_SEASON, xp__gt=entry.xp
    ).count() + 1

    # Calculate XP needed to reach the next rank
    next_entry = (
        LeaderboardEntry.objects(season=CURRENT_SEASON, xp__gt=entry.xp)
        .order_by("xp")
        .first()
    )
    xp_to_next_rank = (next_entry.xp - entry.xp) if next_entry else 0

    # Win-rate approximation from user model
    total_battles = getattr(user, "total_battles", 0)
    duels_won     = getattr(user, "duels_won", 0)
    win_rate      = round(duels_won / max(total_battles, 1) * 100) if total_battles else 0

    d = entry.to_dict()
    d["rank"]          = rank_position
    d["xpToNextRank"]  = xp_to_next_rank
    d["winRate"]       = win_rate
    d["spiritLevel"]   = entry.spirit_level
    return d


def upsert_player_entry(user: User) -> None:
    """
    Create or update the leaderboard entry for a user.
    Called automatically after every battle or training session.
    """
    entry = LeaderboardEntry.objects(user=user, season=CURRENT_SEASON).first()
    if not entry:
        entry = LeaderboardEntry(user=user, season=CURRENT_SEASON)

    entry.slayer_name     = user.slayer_name
    entry.breathing_style = user.breathing_style
    entry.xp              = user.xp
    entry.spirit_level    = user.spirit_energy
    entry.demons_slain    = getattr(user, "demons_slain", 0)
    entry.duels_won       = getattr(user, "duels_won", 0)
    entry.avatar_url      = user.avatar_url or ""
    entry.save()
