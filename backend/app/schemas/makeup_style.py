from pydantic import BaseModel, ConfigDict, Field


class MakeupStyleRecommendationRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    personal_color: str = Field(
        min_length=1,
        max_length=64,
        description="Predicted 12-season personal color category",
    )

    look_id: str | None = Field(default=None, max_length=64)
    inspiration: str | None = Field(default=None, max_length=64)
    aesthetic: str | None = Field(default=None, max_length=64)
    finish: str | None = Field(default=None, max_length=64)
    intensity: str | None = Field(default=None, max_length=64)
    occasion: str | None = Field(default=None, max_length=64)

    limit: int = Field(
        default=5,
        ge=1,
        le=20,
        description="Maximum number of makeup style recommendations",
    )
