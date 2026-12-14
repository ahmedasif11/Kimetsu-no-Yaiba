"""Small in-process limiter for auth routes. One bucket per worker process."""

from collections import defaultdict
from functools import wraps
from time import time

from flask import request

from .response import error_response

_buckets: dict[str, list[float]] = defaultdict(list)


def rate_limit(prefix: str, limit: int, window_sec: int):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            forwarded = request.headers.get("X-Forwarded-For", "")
            ip = (forwarded.split(",")[0].strip() if forwarded else None) or request.remote_addr or "unknown"
            key = f"{prefix}:{ip}"
            now = time()
            hits = [stamp for stamp in _buckets[key] if now - stamp < window_sec]
            if len(hits) >= limit:
                return error_response(
                    "Too many requests. Try again shortly.",
                    ["RATE_LIMITED"],
                    429,
                )
            hits.append(now)
            _buckets[key] = hits[-limit:]
            return fn(*args, **kwargs)
        return wrapper
    return decorator
