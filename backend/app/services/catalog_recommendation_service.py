import json
from functools import lru_cache
from pathlib import Path

from backend.app.services.makeup_recommendation_service import (
    get_makeup_recommendations,
)


DATA_DIR = Path(__file__).resolve().parents[1] / "data"


@lru_cache(maxsize=1)
def _load_catalog_data():
    catalog_path = DATA_DIR / "makeup_catalog.json"
    recommendations_path = DATA_DIR / "personal_color_recommendations.json"

    with catalog_path.open("r", encoding="utf-8") as file:
        catalog = json.load(file)

    with recommendations_path.open("r", encoding="utf-8") as file:
        recommendations = json.load(file)

    brands = {
        brand["id"]: brand
        for brand in catalog.get("brands", [])
    }

    products = {
        product["id"]: product
        for product in catalog.get("products", [])
    }

    return catalog, recommendations, brands, products


def get_catalog_makeup_recommendations(predicted_class: str) -> dict:
    """Combine legacy color suggestions with verified catalog products."""

    if not isinstance(predicted_class, str) or not predicted_class.strip():
        raise ValueError("Personal color category must be a non-empty string.")

    class_name = predicted_class.strip().lower()

    # Keep the existing response format for frontend compatibility.
    legacy = get_makeup_recommendations(class_name)

    catalog, data, brands, products = _load_catalog_data()

    mapping = data.get("class_mapping", {}).get(class_name)
    if mapping is None:
        raise ValueError(
            f"Personal color mapping not found: {class_name}"
        )

    profile_id = mapping.get("profile_id")
    profile = data.get("profiles", {}).get(profile_id)

    if profile is None:
        raise ValueError(
            f"Personal color profile not found: {profile_id}"
        )

    recommended_products = []

    for recommendation in profile.get("product_recommendations", []):
        product_id = recommendation.get("product_id")
        product = products.get(product_id)

        if product is None:
            raise ValueError(
                f"Product not found in catalog: {product_id}"
            )

        brand = brands.get(product.get("brand_id"))
        if brand is None:
            raise ValueError(
                f"Brand not found for product: {product_id}"
            )

        # Complexion products are displayed in the dedicated complexion section.
        if product.get("category") in {"foundation", "concealer", "powder"}:
            continue
        available_shades = {
            shade.get("name"): shade
            for shade in product.get("shades", [])
        }

        selected_shades = []
        for shade_name in recommendation.get("shade_names", []):
            shade = available_shades.get(shade_name)

            if shade is None:
                raise ValueError(
                    f"Shade '{shade_name}' not found in product '{product_id}'"
                )

            selected_shades.append({
                "id": shade.get("id"),
                "name": shade.get("name"),
            })

        recommended_products.append({
            "product_id": product["id"],
            "brand": brand["name"],
            "name": product["name"],
            "category": recommendation.get(
                "category",
                product.get("category"),
            ),
            "product_type": product.get("product_type"),
            "finish": product.get("finish"),
            "recommended_shades": selected_shades,
            "source_basis": recommendation.get("source_basis"),
            "verification_status": product.get("verification_status"),
            "source_urls": product.get("source_urls", []),
            "image_url": product.get("image_url"),
        })

    # Palette percentages describe suggested styling proportions,
    # not classifier probabilities or model confidence.
    palette_roles = [
        ("Warna utama", "Dominant"),
        ("Warna pendamping", "Supporting"),
        ("Warna aksen", "Accent"),
        ("Warna kontras", "Contrast"),
    ]
    palette_percentages = [35, 30, 20, 15]

    palette_details = [
        {
            "hex": color,
            "label": palette_roles[index][0],
            "role": palette_roles[index][1],
            "percentage": palette_percentages[index],
        }
        for index, color in enumerate(profile.get("palette", []))
    ]

    complexion_products = []
    for product in products.values():
        if product.get("category") not in {"foundation", "concealer", "powder"}:
            continue

        brand = brands.get(product.get("brand_id"), {})
        complexion_products.append({
            "product_id": product["id"],
            "brand": brand.get("name"),
            "name": product.get("name"),
            "product_type": product.get("product_type"),
            "finish": product.get("finish"),
            "available_shades": [
                {
                    "id": shade.get("id"),
                    "name": shade.get("name"),
                    "undertone": shade.get("undertone"),
                    "skin_depth": shade.get("skin_depth"),
                }
                for shade in product.get("shades", [])
            ],
            "shade_matching_policy": product.get("shade_matching_policy"),
            "verification_status": product.get("verification_status"),
            "source_urls": product.get("source_urls", []),
            "image_url": product.get("image_url"),
        })

    color_intelligence_report = {
        "title": "Color Intelligence Prescription",
        "profile": {
            "profile_id": profile_id,
            "display_name": profile.get("display_name"),
            "predicted_class": class_name,
            "look_name": mapping.get("look_name", profile.get("look_name")),
            "modifier": mapping.get("modifier"),
            "description": profile.get("description"),
            "mapping_basis": profile.get("mapping_basis"),
        },
        "color_palette": {
            "items": palette_details,
            "total_percentage": sum(
                item["percentage"] for item in palette_details
            ),
            "percentage_basis": "Suggested styling proportion, not model confidence.",
        },
        "complexion": {
            "guidance": (
                "Pilih complexion berdasarkan skin depth dan undertone. "
                "Uji shade pada area rahang hingga leher dalam pencahayaan alami. "
                "Personal color tidak menentukan shade complexion secara otomatis."
            ),
            "products": complexion_products,
        },
        "makeup_recommendations": legacy.get("categories", []),
        "makeup_look": profile.get("makeup_look", {}),
        "product_prescription": recommended_products,
        "sources": profile.get("sources", []),
    }

    return {
        **legacy,
        "profile_id": profile_id,
        "profile_name": profile.get("display_name"),
        "look_name": mapping.get("look_name", profile.get("look_name")),
        "modifier": mapping.get("modifier"),
        "description": profile.get("description"),
        "makeup_look": profile.get("makeup_look", {}),
        "palette": profile.get("palette", []),
        "palette_details": palette_details,
        "products": recommended_products,
        "color_intelligence_report": color_intelligence_report,
        "catalog_version": catalog.get("catalog_version"),
        "mapping_policy": data.get("mapping_policy"),
    }
