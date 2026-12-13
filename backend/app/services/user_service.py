from ..models.user_model import User
from ..utils.helpers import compute_level_and_rank


def get_profile(user: User) -> dict:
    return user.to_profile_dict()


def update_profile(user: User, data: dict) -> tuple[dict | None, list[str]]:
    allowed_fields = {
        "slayerName":     "slayer_name",
        "title":          "title",
        "affiliation":    "affiliation",
        "breathingStyle": "breathing_style",
        "avatarUrl":      "avatar_url",
        "bannerUrl":      "banner_url",
    }

    if "slayerName" in data:
        name = data["slayerName"].strip()
        if len(name) < 2 or len(name) > 50:
            return None, ["Slayer name must be 2–50 characters."]
        existing = User.objects(slayer_name=name).first()
        if existing and str(existing.id) != str(user.id):
            return None, ["That slayer name is already taken."]

    if "breathingStyle" in data and data["breathingStyle"] not in ("flame", "water", "sun"):
        return None, ["Breathing style must be flame, water, or sun."]

    for frontend_key, db_key in allowed_fields.items():
        if frontend_key in data:
            setattr(user, db_key, data[frontend_key])

    user.save()
    return user.to_profile_dict(), []


def add_xp(user: User, amount: int) -> dict:
    """Add XP, handle level-up, persist, return updated profile."""
    if amount <= 0:
        return user.to_profile_dict()

    new_xp = user.xp + amount
    progression = compute_level_and_rank(new_xp)

    user.xp              = progression["xp"]
    user.level           = progression["level"]
    user.rank            = progression["rank"]
    user.rank_numeric    = progression["rank_numeric"]
    user.xp_to_next_level = progression["xp_to_next_level"]
    user.save()
    return user.to_profile_dict()


def get_stats_summary(user: User) -> dict:
    return {
        "demonsSlain":      user.demons_slain,
        "duelsWon":         user.duels_won,
        "missionsCleared":  user.missions_cleared,
        "totalBattles":     user.total_battles,
        "breathingMastery": user.breathing_mastery,
        "concentration":    user.concentration,
        "vitalityLevel":    user.vitality_level,
        "level":            user.level,
        "xp":               user.xp,
        "xpInLevel":        compute_level_and_rank(user.xp or 0)["xp_in_level"],
        "xpToNextLevel":    user.xp_to_next_level,
        "rank":             user.rank,
    }
