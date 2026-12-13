"""Level gates for the three drills.

The dojo cards use the same numbers: breathing at 1, sword at 2, focus at 3.
"""

TRAINING_MODULE_MIN_LEVEL = {
    "breathing": 1,
    "sword": 2,
    "focus": 3,
}


def module_lock_error(level: int, module: str) -> str | None:
    """None when this level may start the drill. A sentence when it may not."""
    name = (module or "").strip().lower()
    required = TRAINING_MODULE_MIN_LEVEL.get(name)
    if required is None:
        return f"Unknown training module: {module}."
    if level < required:
        return f"You need level {required} to start this drill."
    return None
