from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel


class CamelModel(BaseModel):
    """Base for API response schemas.

    Python/DB side stays snake_case; JSON in/out is camelCase, matching
    what the Next.js frontend expects (see frontend src/services/api.ts).
    """

    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        from_attributes=True,
    )
