import json
from collections.abc import Callable
from typing import Any

from app.database.redis_client import get_redis

DEFAULT_TTL_SECONDS = 300


def cache_get_or_set(key: str, loader: Callable[[], Any], ttl: int = DEFAULT_TTL_SECONDS) -> Any:
    """Cache-aside read: try Redis, fall back to `loader()` on miss or
    when Redis is unreachable, per docs/system-design.md section 17.
    """
    client = get_redis()
    if client is not None:
        cached = client.get(key)
        if cached is not None:
            return json.loads(cached)

    value = loader()

    if client is not None:
        client.setex(key, ttl, json.dumps(value, default=str))

    return value


def cache_invalidate(*keys: str) -> None:
    client = get_redis()
    if client is not None and keys:
        client.delete(*keys)


def cache_invalidate_prefix(prefix: str) -> None:
    client = get_redis()
    if client is None:
        return
    for key in client.scan_iter(match=f"{prefix}*"):
        client.delete(key)
