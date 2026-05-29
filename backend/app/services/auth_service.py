from flask_jwt_extended import create_access_token, create_refresh_token
from flask_bcrypt import check_password_hash, generate_password_hash
from ..models.user_model import User, LegendaryFeat
from ..utils.validators import validate_registration, validate_login
from ..utils.helpers import compute_level_and_rank


def register_user(data: dict) -> tuple[dict | None, list[str]]:
    errors = validate_registration(data)
    if errors:
        return None, errors

    if User.objects(email=data["email"].lower()).first():
        return None, ["An account with this email already exists."]
    if User.objects(slayer_name=data["slayerName"]).first():
        return None, ["That slayer name is already taken."]

    password_hash = generate_password_hash(data["password"]).decode("utf-8")
    feat = LegendaryFeat(title="FIRST BREATH", description="Took the first step on the path of the Demon Slayer")

    user = User(
        email           = data["email"].lower().strip(),
        password_hash   = password_hash,
        slayer_name     = data["slayerName"].strip(),
        title           = data.get("title", "The Newcomer"),
        affiliation     = data.get("affiliation", "The Demon Slayer Corps"),
        breathing_style = data.get("breathingStyle", "flame"),
        avatar_url      = data.get("avatarUrl", ""),
        banner_url      = data.get("bannerUrl", ""),
        legendary_feat  = feat,
    )
    user.save()

    access_token  = create_access_token(identity=str(user.id))
    refresh_token = create_refresh_token(identity=str(user.id))

    return {
        "user":          user.to_profile_dict(),
        "accessToken":   access_token,
        "refreshToken":  refresh_token,
    }, []


def login_user(data: dict) -> tuple[dict | None, list[str]]:
    errors = validate_login(data)
    if errors:
        return None, errors

    user = User.objects(email=data["email"].lower().strip(), is_active=True).first()
    if not user or not check_password_hash(user.password_hash, data["password"]):
        return None, ["Invalid email or password."]

    access_token  = create_access_token(identity=str(user.id))
    refresh_token = create_refresh_token(identity=str(user.id))

    return {
        "user":          user.to_profile_dict(),
        "accessToken":   access_token,
        "refreshToken":  refresh_token,
    }, []


def refresh_tokens(user_id: str) -> dict:
    access_token  = create_access_token(identity=user_id)
    refresh_token = create_refresh_token(identity=user_id)
    return {"accessToken": access_token, "refreshToken": refresh_token}


def change_password(user: User, data: dict) -> list[str]:
    if not data.get("currentPassword") or not data.get("newPassword"):
        return ["currentPassword and newPassword are required."]
    if not check_password_hash(user.password_hash, data["currentPassword"]):
        return ["Current password is incorrect."]
    if len(data["newPassword"]) < 8:
        return ["New password must be at least 8 characters."]
    user.password_hash = generate_password_hash(data["newPassword"]).decode("utf-8")
    user.save()
    return []
