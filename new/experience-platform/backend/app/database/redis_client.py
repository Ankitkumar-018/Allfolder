import logging

import redis

from app.config import settings

logger = logging.getLogger(__name__)

_client: redis.Redis | None = None


def get_redis() -> redis.Redis | None:
    """Returns a shared Redis client, or None if Redis is unreachable.

    Callers must treat a None return (or any redis.RedisError) as a cache
    miss and fall through to the database — Redis is a cache, not a
    source of truth, so its unavailability must never break a request.
    """
    global _client
    if _client is None:
        _client = redis.Redis.from_url(settings.redis_url, decode_responses=True)
    try:
        _client.ping()
        return _client
    except redis.RedisError:
        logger.warning("Redis unavailable at %s; caching disabled for this request", settings.redis_url)
        return None
