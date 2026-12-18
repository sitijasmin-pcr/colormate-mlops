import json
from functools import lru_cache
from pathlib import Path
from typing import Optional


DATA_DIR = Path(__file__).resolve().parents[1] / "data"

AESTHETIC_FALLBACKS = {
    "peach": ["korean_fresh", "natural", "strawberry"],
    "tomato": ["sunkissed", "thai_glam", "natural"],
    "espresso": ["latte", "grunge", "western_glam"],
}


@lru_cache(maxsize=1)
def _load_data():
    catalog_path = DATA_DIR / "makeup_style_catalog.json"
    personal_color_path = DATA_DIR / "personal_color_recommendations.json"

    with catalog_path.open("r", encoding="utf-8") as file:
        catalog = json.load(file)

    with personal_color_path.open("r", encoding="utf-8") as file:
        personal_color = json.load(file)

    return catalog, personal_color


def get_makeup_style_options() -> dict:
    """Return available style dimensions and looks for frontend selection."""

    catalog, _ = _load_data()

    return {
        "schema_version": catalog.get("schema_version"),
        "dimensions": catalog.get("dimensions", {}),
        "looks": [
            {
                "id": look["id"],
                "name": look["name"],
                "intensity": look["intensity"],
                "finishes": look.get("finishes", []),
                "inspiration": look.get("inspiration"),
                "aesthetic": look.get("aesthetic"),
                "suitable_occasions": look.get("suitable_occasions", []),
            }
            for look in catalog.get("looks", [])
        ],
    }


def recommend_makeup_styles(
    predicted_class: str,
    look_id: Optional[str] = None,
    inspiration: Optional[str] = None,
    aesthetic: Optional[str] = None,
    finish: Optional[str] = None,
    intensity: Optional[str] = None,
    occasion: Optional[str] = None,
    limit: int = 5,
) -> dict:
    """
    Recommend makeup looks using personal color and user style preferences.

    Personal color controls color adaptation. It does not determine
    cultural inspiration, aesthetic preference, or makeup intensity.
    """

    if not isinstance(predicted_class, str) or not predicted_class.strip():
        raise ValueError("Personal color category must be provided.")

    class_name = predicted_class.strip().lower()
    catalog, personal_color = _load_data()

    class_mapping = personal_color.get("class_mapping", {})
    if class_name not in class_mapping:
        raise ValueError(f"Unsupported personal color category: {class_name}")

    season = class_name.split("_", 1)[0]
    color_adaptation = catalog.get("color_adaptation", {}).get(season)

    if color_adaptation is None:
        raise ValueError(f"Color adaptation not found for season: {season}")

    dimensions = catalog.get("dimensions", {})
    looks = catalog.get("looks", [])

    def validate_choice(dimension: str, value: Optional[str]):
        if value is None:
            return

        valid_ids = {
            item["id"]
            for item in dimensions.get(dimension, [])
        }

        if value not in valid_ids:
            raise ValueError(
                f"Unsupported {dimension}: {value}. "
                f"Available options: {', '.join(sorted(valid_ids))}"
            )

    validate_choice("inspiration", inspiration)
    validate_choice("aesthetic", aesthetic)
    validate_choice("finish", finish)
    validate_choice("intensity", intensity)
    validate_choice("occasion", occasion)

    if not isinstance(limit, int) or isinstance(limit, bool) or not 1 <= limit <= 20:
        raise ValueError("Limit must be an integer between 1 and 20.")

    if look_id:
        selected_look = next(
            (look for look in looks if look["id"] == look_id),
            None,
        )
        if selected_look is None:
            raise ValueError(f"Unknown makeup look: {look_id}")
        candidates = [selected_look]
    else:
        candidates = list(looks)

    aesthetic_fallback_used = False

    if aesthetic:
        matching_aesthetic = [
            look for look in candidates
            if look.get("aesthetic") == aesthetic
        ]

        if matching_aesthetic:
            candidates = matching_aesthetic
        elif not look_id:
            fallback_ids = AESTHETIC_FALLBACKS.get(aesthetic, [])
            fallback_candidates = [
                look for look in candidates
                if look["id"] in fallback_ids
            ]

            candidates = fallback_candidates
            aesthetic_fallback_used = bool(fallback_candidates)
        else:
            candidates = []

    if inspiration:
        candidates = [
            look for look in candidates
            if look.get("inspiration") == inspiration
        ]

    if finish:
        candidates = [
            look for look in candidates
            if finish in look.get("finishes", [])
        ]

    if intensity:
        candidates = [
            look for look in candidates
            if look.get("intensity") == intensity
        ]

    if occasion:
        candidates = [
            look for look in candidates
            if occasion in look.get("suitable_occasions", [])
        ]

    if not candidates:
        raise ValueError(
            "No makeup look matches the selected preferences. "
            "Try changing one or more style filters."
        )

    recommendations = []

    for look in candidates[:limit]:
        recommendations.append({
            "look_id": look["id"],
            "name": look["name"],
            "description": look.get("description") or f"{look['name']} merupakan gaya makeup yang dapat disesuaikan dengan preferensi, teknik, dan kesempatan pengguna.",
            "intensity": look["intensity"],
            "finishes": look.get("finishes", []),
            "inspiration": look.get("inspiration"),
            "aesthetic": aesthetic or look.get("aesthetic"),
            "techniques": look.get("techniques", []),
            "suitable_occasions": look.get("suitable_occasions", []),
            "color_adaptation": {
                "season_family": season,
                "direction": color_adaptation["direction"],
                "suggested_colors": color_adaptation["examples"],
            },
            "aesthetic_fallback": (
                aesthetic_fallback_used
                and look.get("aesthetic") != aesthetic
            ),
        })

    return {
        "personal_color": class_name,
        "season_family": season,
        "selected_preferences": {
            "look_id": look_id,
            "inspiration": inspiration,
            "aesthetic": aesthetic,
            "finish": finish,
            "intensity": intensity,
            "occasion": occasion,
        },
        "recommendations": recommendations,
        "total_recommendations": len(recommendations),
        "disclaimer": (
            "Rekomendasi gaya merupakan panduan styling, bukan hasil "
            "klasifikasi gaya oleh model AI. Pilihan warna diadaptasikan "
            "berdasarkan kategori personal color. Sesuaikan kembali "
            "dengan preferensi dan kondisi kulit masing-masing."
        ),
    }