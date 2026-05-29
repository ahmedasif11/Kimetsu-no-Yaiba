import re


EMAIL_RE    = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
PASSWORD_RE = re.compile(r"^.{8,128}$")


def validate_email(email: str) -> bool:
    return bool(EMAIL_RE.match(email))


def validate_password(password: str) -> bool:
    return bool(PASSWORD_RE.match(password))


def validate_slayer_name(name: str) -> bool:
    return 2 <= len(name.strip()) <= 50


def validate_breathing_style(style: str) -> bool:
    return style in ("flame", "water", "sun")


def validate_registration(data: dict) -> list[str]:
    errors = []
    if not data.get("email") or not validate_email(data["email"]):
        errors.append("Valid email is required.")
    if not data.get("password") or not validate_password(data["password"]):
        errors.append("Password must be 8–128 characters.")
    if not data.get("slayerName") or not validate_slayer_name(data["slayerName"]):
        errors.append("Slayer name must be 2–50 characters.")
    if data.get("breathingStyle") and not validate_breathing_style(data["breathingStyle"]):
        errors.append("Breathing style must be flame, water, or sun.")
    return errors


def validate_login(data: dict) -> list[str]:
    errors = []
    if not data.get("email"):
        errors.append("Email is required.")
    if not data.get("password"):
        errors.append("Password is required.")
    return errors
