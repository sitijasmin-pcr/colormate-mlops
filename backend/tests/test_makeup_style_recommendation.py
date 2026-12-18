import pytest

from backend.app.services.makeup_style_recommendation_service import (
    get_makeup_style_options,
    recommend_makeup_styles,
)


ALL_PERSONAL_COLORS = [
    "autumn_deep",
    "autumn_soft",
    "autumn_warm",
    "spring_bright",
    "spring_light",
    "spring_warm",
    "summer_cool",
    "summer_light",
    "summer_soft",
    "winter_bright",
    "winter_cool",
    "winter_deep",
]

EXPECTED_FAMILIES = {
    "autumn": "autumn",
    "spring": "spring",
    "summer": "summer",
    "winter": "winter",
}


def test_style_options_are_available():
    options = get_makeup_style_options()

    assert options["schema_version"] == "1.0.0"
    assert len(options["looks"]) == 25
    assert len(options["dimensions"]["inspiration"]) == 8


@pytest.mark.parametrize("personal_color", ALL_PERSONAL_COLORS)
def test_all_personal_color_categories_return_recommendations(personal_color):
    result = recommend_makeup_styles(personal_color)

    assert result["personal_color"] == personal_color
    assert result["season_family"] == personal_color.split("_")[0]
    assert result["recommendations"]
    assert result["total_recommendations"] > 0

    for recommendation in result["recommendations"]:
        assert recommendation["look_id"]
        assert recommendation["name"]
        assert recommendation["description"]
        assert recommendation["color_adaptation"]["season_family"] == (
            personal_color.split("_")[0]
        )
        assert recommendation["color_adaptation"]["suggested_colors"]


@pytest.mark.parametrize(
    ("personal_color", "preferences", "expected_look"),
    [
        ("spring_warm", {"inspiration": "korean", "occasion": "daily"}, "korean_fresh"),
        ("winter_deep", {"look_id": "douyin"}, "douyin"),
        ("summer_soft", {"aesthetic": "strawberry"}, "strawberry"),
        ("autumn_deep", {"aesthetic": "latte", "finish": "matte"}, "latte"),
        ("winter_bright", {"inspiration": "arabian", "occasion": "party"}, "arabian_eye"),
    ],
)
def test_style_preferences(
    personal_color,
    preferences,
    expected_look,
):
    result = recommend_makeup_styles(personal_color, **preferences)

    returned_ids = [
        item["look_id"] for item in result["recommendations"]
    ]

    assert expected_look in returned_ids


@pytest.mark.parametrize(
    ("personal_color", "invalid_preferences"),
    [
        ("spring_warm", {"inspiration": "not_a_real_style"}),
        ("winter_deep", {"aesthetic": "not_a_real_aesthetic"}),
        ("summer_soft", {"finish": "not_a_real_finish"}),
        ("autumn_deep", {"intensity": "extreme"}),
        ("winter_bright", {"occasion": "underwater"}),
    ],
)
def test_invalid_style_filters_are_rejected(
    personal_color,
    invalid_preferences,
):
    with pytest.raises(ValueError):
        recommend_makeup_styles(personal_color, **invalid_preferences)


@pytest.mark.parametrize(
    "personal_color",
    ["", "unknown_season", "not_a_personal_color"],
)
def test_invalid_personal_color_is_rejected(personal_color):
    with pytest.raises(ValueError):
        recommend_makeup_styles(personal_color)


def test_unknown_look_is_rejected():
    with pytest.raises(ValueError, match="Unknown makeup look"):
        recommend_makeup_styles("spring_warm", look_id="unknown_look")


@pytest.mark.parametrize("invalid_limit", [0, -1, 21, 1.5, True, "5"])
def test_invalid_limit_is_rejected(invalid_limit):
    with pytest.raises(ValueError, match="Limit"):
        recommend_makeup_styles("spring_warm", limit=invalid_limit)


def test_recommendation_limit_is_respected():
    result = recommend_makeup_styles("spring_warm", limit=2)

    assert len(result["recommendations"]) <= 2


def test_recommendation_contains_disclaimer():
    result = recommend_makeup_styles("summer_soft")

    assert result["disclaimer"]
    assert "klasifikasi gaya" in result["disclaimer"]



@pytest.mark.parametrize(
    ("personal_color", "aesthetic", "expected_look"),
    [
        ("spring_warm", "peach", "peach"),
        ("summer_soft", "tomato", "tomato"),
        ("winter_deep", "espresso", "espresso"),
    ],
)
def test_dedicated_aesthetic_look_has_priority(
    personal_color,
    aesthetic,
    expected_look,
):
    result = recommend_makeup_styles(
        personal_color,
        aesthetic=aesthetic,
    )

    recommendations = result["recommendations"]

    assert recommendations
    assert [item["look_id"] for item in recommendations] == [expected_look]
    assert recommendations[0]["aesthetic"] == aesthetic
    assert recommendations[0]["aesthetic_fallback"] is False


@pytest.mark.parametrize(
    ("personal_color", "aesthetic", "finish", "expected_look"),
    [
        ("spring_warm", "peach", "natural", "peach"),
        ("summer_soft", "tomato", "dewy", "tomato"),
        ("winter_deep", "espresso", "matte", "espresso"),
    ],
)
def test_dedicated_aesthetic_respects_finish_filter(
    personal_color,
    aesthetic,
    finish,
    expected_look,
):
    result = recommend_makeup_styles(
        personal_color,
        aesthetic=aesthetic,
        finish=finish,
    )

    assert [item["look_id"] for item in result["recommendations"]] == [
        expected_look
    ]


def test_explicit_look_conflicting_with_aesthetic_is_not_replaced():
    with pytest.raises(ValueError, match="No makeup look matches"):
        recommend_makeup_styles(
            "spring_warm",
            look_id="douyin",
            aesthetic="peach",
        )


def test_explicit_look_matching_aesthetic_is_preserved():
    result = recommend_makeup_styles(
        "spring_warm",
        look_id="peach",
        aesthetic="peach",
    )

    assert [item["look_id"] for item in result["recommendations"]] == [
        "peach"
    ]
    assert result["recommendations"][0]["aesthetic_fallback"] is False

def test_selected_preferences_are_returned():
    result = recommend_makeup_styles(
        "spring_warm",
        inspiration="korean",
        occasion="daily",
    )

    assert result["selected_preferences"]["inspiration"] == "korean"
    assert result["selected_preferences"]["occasion"] == "daily"