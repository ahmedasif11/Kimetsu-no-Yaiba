import os
from werkzeug.utils import secure_filename
from flask import current_app


SLAYER_RANKS = {
    1:  {"rank": "Mizunoto",   "rankNumeric": 1},
    2:  {"rank": "Mizunoe",    "rankNumeric": 2},
    3:  {"rank": "Kanoto",     "rankNumeric": 3},
    4:  {"rank": "Kanoe",      "rankNumeric": 4},
    5:  {"rank": "Tsuchinoto", "rankNumeric": 5},
    6:  {"rank": "Tsuchinoe",  "rankNumeric": 6},
    7:  {"rank": "Hinoto",     "rankNumeric": 7},
    8:  {"rank": "Hinoe",      "rankNumeric": 8},
    9:  {"rank": "Kinoto",     "rankNumeric": 9},
    10: {"rank": "Hashira",    "rankNumeric": 10},
}

XP_MULTIPLIER = 1.4
BASE_XP_TO_LEVEL = 500


def xp_for_level(level: int) -> int:
    """XP required to advance from `level` to `level+1`."""
    return int(BASE_XP_TO_LEVEL * (XP_MULTIPLIER ** (level - 1)))


def get_player_max_hp(level: int) -> int:
    return 800 + level * 100


def compute_level_and_rank(current_xp: int) -> dict:
    """Given total XP, return level, rank, xp, xp_to_next_level."""
    level = 1
    accumulated = 0
    while level < 10:
        needed = xp_for_level(level)
        if accumulated + needed > current_xp:
            break
        accumulated += needed
        level += 1
    xp_in_level  = current_xp - accumulated
    xp_to_next   = xp_for_level(level) if level < 10 else 0
    rank_info    = SLAYER_RANKS.get(level, SLAYER_RANKS[10])
    return {
        "level":            level,
        "xp":               current_xp,
        "xp_in_level":      xp_in_level,
        "xp_to_next_level": xp_to_next,
        "rank":             rank_info["rank"],
        "rank_numeric":     rank_info["rankNumeric"],
    }


def allowed_file(filename: str) -> bool:
    return (
        "." in filename
        and filename.rsplit(".", 1)[1].lower()
        in current_app.config["ALLOWED_EXTENSIONS"]
    )


def save_upload(file, subfolder: str = "avatars") -> str:
    """Store an upload under a random name. Returns a URL path the API can serve."""
    import uuid

    original = secure_filename(file.filename or "")
    if "." not in original:
        raise ValueError("File type not allowed")
    ext = original.rsplit(".", 1)[1].lower()
    if ext not in current_app.config["ALLOWED_EXTENSIONS"]:
        raise ValueError("File type not allowed")

    stored_name = f"{uuid.uuid4().hex}.{ext}"
    dest_dir = os.path.join(current_app.config["UPLOAD_FOLDER"], subfolder)
    os.makedirs(dest_dir, exist_ok=True)
    file.save(os.path.join(dest_dir, stored_name))
    return f"/api/v1/uploads/{subfolder}/{stored_name}"
