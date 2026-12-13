from ..models.user_model import User
from ..utils.helpers import compute_level_and_rank


def get_profile(user: User) -> dict:
    return user.to_profile_dict()


def _clean_text(value, field: str, min_len: int, max_len: int) -> tuple[str | None, str | None]:
    if not isinstance(value, str):
        return None, f"{field} must be text."
    cleaned = value.strip()
    if len(cleaned) < min_len or len(cleaned) > max_len:
        return None, f"{field} must be {min_len}–{max_len} characters."
    return cleaned, None


def _safe_asset_url(value) -> tuple[str | None, str | None]:
    if not isinstance(value, str):
        return None, "Image URL must be text."
    cleaned = value.strip()
    if cleaned == "":
        return "", None
    if cleaned.startswith("/api/v1/uploads/") and ".." not in cleaned:
        return cleaned, None
    if cleaned.startswith("https://") and not cleaned.startswith("https:///") and len(cleaned) <= 500:
        return cleaned, None
    return None, "Image URL must be an uploaded file or an https link."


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
        name, err = _clean_text(data["slayerName"], "Slayer name", 2, 50)
        if err:
            return None, [err]
        existing = User.objects(slayer_name=name).first()
        if existing and str(existing.id) != str(user.id):
            return None, ["That slayer name is already taken."]
        data["slayerName"] = name

    if "title" in data:
        title, err = _clean_text(data["title"], "Title", 1, 50)
        if err:
            return None, [err]
        data["title"] = title

    if "affiliation" in data:
        affiliation, err = _clean_text(data["affiliation"], "Affiliation", 1, 100)
        if err:
            return None, [err]
        data["affiliation"] = affiliation

    if "breathingStyle" in data and data["breathingStyle"] not in ("flame", "water", "sun"):
        return None, ["Breathing style must be flame, water, or sun."]

    for url_field in ("avatarUrl", "bannerUrl"):
        if url_field in data:
            url, err = _safe_asset_url(data[url_field])
            if err:
                return None, [err]
            data[url_field] = url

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
    progression = compute_level_and_rank(user.xp or 0)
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
        "xpInLevel":        progression["xp_in_level"],
        "xpToNextLevel":    progression["xp_to_next_level"],
        "rank":             user.rank,
    }
