MAKEUP_RECOMMENDATIONS = {
    "autumn_deep": {
        "lipstick": ["Deep brick red", "Brown burgundy", "Warm wine"],
        "foundation": ["Pilih berdasarkan kedalaman warna kulit dan undertone hangat atau netral"],
        "blush": ["Terracotta", "Burnt peach", "Warm cinnamon"],
        "eyeshadow": ["Bronze", "Chocolate brown", "Olive", "Copper"],
    },
    "autumn_soft": {
        "lipstick": ["Muted rose brown", "Soft terracotta", "Warm nude"],
        "foundation": ["Pilih berdasarkan kedalaman warna kulit dan undertone hangat atau netral"],
        "blush": ["Dusty peach", "Muted apricot", "Soft terracotta"],
        "eyeshadow": ["Soft bronze", "Taupe", "Olive brown", "Warm beige"],
    },
    "autumn_warm": {
        "lipstick": ["Warm coral", "Terracotta", "Caramel nude"],
        "foundation": ["Pilih berdasarkan kedalaman warna kulit dan undertone hangat"],
        "blush": ["Peach", "Apricot", "Warm coral"],
        "eyeshadow": ["Gold", "Copper", "Warm brown", "Olive"],
    },
    "spring_bright": {
        "lipstick": ["Bright coral", "Warm pink", "Clear peach"],
        "foundation": ["Pilih berdasarkan kedalaman warna kulit dan undertone hangat atau netral"],
        "blush": ["Bright peach", "Coral pink", "Apricot"],
        "eyeshadow": ["Champagne", "Golden beige", "Clear turquoise", "Warm brown"],
    },
    "spring_light": {
        "lipstick": ["Peach pink", "Light coral", "Soft warm pink"],
        "foundation": ["Pilih berdasarkan kedalaman warna kulit dan undertone hangat atau netral"],
        "blush": ["Light peach", "Soft coral", "Pastel pink"],
        "eyeshadow": ["Champagne", "Light gold", "Peach beige", "Soft brown"],
    },
    "spring_warm": {
        "lipstick": ["Warm coral", "Peach nude", "Tomato red"],
        "foundation": ["Pilih berdasarkan kedalaman warna kulit dan undertone hangat"],
        "blush": ["Warm peach", "Apricot", "Salmon"],
        "eyeshadow": ["Gold", "Warm beige", "Bronze", "Peach brown"],
    },
    "summer_cool": {
        "lipstick": ["Mauve rose", "Cool pink", "Berry rose"],
        "foundation": ["Pilih berdasarkan kedalaman warna kulit dan undertone dingin atau netral"],
        "blush": ["Cool pink", "Rose", "Soft berry"],
        "eyeshadow": ["Mauve", "Cool taupe", "Lavender", "Soft grey"],
    },
    "summer_light": {
        "lipstick": ["Light rose", "Pink nude", "Soft mauve"],
        "foundation": ["Pilih berdasarkan kedalaman warna kulit dan undertone dingin atau netral"],
        "blush": ["Baby pink", "Light rose", "Soft pink"],
        "eyeshadow": ["Lavender", "Pearl", "Light taupe", "Soft pink"],
    },
    "summer_soft": {
        "lipstick": ["Dusty rose", "Muted mauve", "Rose nude"],
        "foundation": ["Pilih berdasarkan kedalaman warna kulit dan undertone dingin atau netral"],
        "blush": ["Dusty pink", "Muted rose", "Soft mauve"],
        "eyeshadow": ["Mauve brown", "Soft plum", "Rose taupe", "Grey"],
    },
    "winter_bright": {
        "lipstick": ["Fuchsia", "Blue-red", "Bright berry"],
        "foundation": ["Pilih berdasarkan kedalaman warna kulit dan undertone dingin atau netral"],
        "blush": ["Cool pink", "Bright rose", "Berry"],
        "eyeshadow": ["Silver", "Icy pink", "Charcoal", "Jewel tones"],
    },
    "winter_cool": {
        "lipstick": ["Blue-red", "Cool berry", "Plum"],
        "foundation": ["Pilih berdasarkan kedalaman warna kulit dan undertone dingin"],
        "blush": ["Cool rose", "Berry pink", "Plum pink"],
        "eyeshadow": ["Silver", "Cool grey", "Plum", "Navy"],
    },
    "winter_deep": {
        "lipstick": ["Deep burgundy", "Plum", "Wine red"],
        "foundation": ["Pilih berdasarkan kedalaman warna kulit dan undertone dingin atau netral"],
        "blush": ["Deep berry", "Plum rose", "Cool wine"],
        "eyeshadow": ["Charcoal", "Deep plum", "Navy", "Silver"],
    },
}


EXTENDED_CATEGORY_GUIDES = {
    "autumn": {
        "primer": ["Hydrating atau smoothing primer"],
        "concealer": ["Warm beige", "Golden beige", "Warm neutral"],
        "powder": ["Warm beige", "Translucent warm"],
        "eyeliner": ["Soft brown", "Chocolate brown", "Bronze brown"],
        "mascara": ["Brown black", "Deep brown"],
        "eyebrows": ["Warm brown", "Deep warm brown"],
        "highlighter": ["Champagne gold", "Warm bronze"],
        "lip_care": ["Nourishing lip balm", "Clear lip gloss"],
        "setting": ["Natural glow", "Soft matte setting spray"],
    },
    "spring": {
        "primer": ["Hydrating atau illuminating primer"],
        "concealer": ["Light warm beige", "Peach beige", "Warm neutral"],
        "powder": ["Light warm beige", "Translucent powder"],
        "eyeliner": ["Soft brown", "Peach brown"],
        "mascara": ["Brown black", "Soft black"],
        "eyebrows": ["Natural warm brown", "Soft brown"],
        "highlighter": ["Champagne", "Soft golden pearl"],
        "lip_care": ["Hydrating lip balm", "Clear gloss"],
        "setting": ["Natural glow", "Dewy setting spray"],
    },
    "summer": {
        "primer": ["Hydrating atau smoothing primer"],
        "concealer": ["Cool beige", "Neutral beige", "Rosy beige"],
        "powder": ["Translucent", "Neutral beige"],
        "eyeliner": ["Grey brown", "Soft charcoal"],
        "mascara": ["Soft black", "Brown black"],
        "eyebrows": ["Ash brown", "Soft cool brown"],
        "highlighter": ["Pearl pink", "Cool champagne"],
        "lip_care": ["Nourishing lip balm", "Clear lip gloss"],
        "setting": ["Natural satin", "Soft glow setting spray"],
    },
    "winter": {
        "primer": ["Smoothing atau blurring primer"],
        "concealer": ["Cool beige", "Neutral beige", "Rosy beige"],
        "powder": ["Translucent", "Neutral powder"],
        "eyeliner": ["Charcoal", "Black", "Deep plum"],
        "mascara": ["Black", "Deep black"],
        "eyebrows": ["Cool dark brown", "Deep ash brown"],
        "highlighter": ["Icy pearl", "Cool champagne"],
        "lip_care": ["Nourishing lip balm", "Clear gloss"],
        "setting": ["Natural satin", "Long-wear setting spray"],
    },
}

def get_makeup_recommendations(predicted_class: str) -> dict:
    """Return makeup color suggestions for a predicted personal color."""

    class_name = predicted_class.lower()
    recommendations = MAKEUP_RECOMMENDATIONS.get(class_name)

    if recommendations is not None:
        season = class_name.split("_", 1)[0]
        recommendations = {
            **recommendations,
            **EXTENDED_CATEGORY_GUIDES.get(season, {}),
        }

    if recommendations is None:
        raise ValueError(
            f"Unsupported personal color category: {predicted_class}"
        )

    return {
        "personal_color": predicted_class,
        "categories": [
            {
                "category": category,
                "shades": shades,
            }
            for category, shades in recommendations.items()
        ],
        "disclaimer": (
            "Saran warna makeup berdasarkan kategori personal color. "
            "Foundation tetap perlu dicocokkan dengan warna kulit secara langsung."
        ),
    }
