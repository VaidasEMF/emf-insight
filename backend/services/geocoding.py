
import httpx
import unicodedata
from difflib import SequenceMatcher


def _normalize_country(value: str) -> str:
    """
    Normalize country names for comparison only.
    Does not modify stored profile data.
    """
    value = unicodedata.normalize("NFKD", value)

    value = "".join(
        char for char in value
        if not unicodedata.combining(char)
    )

    return " ".join(value.casefold().split())


def _normalize_place_name(value: str) -> str:
    """
    Normalize place names for comparison only.
    Does not modify stored profile data.
    """
    value = unicodedata.normalize("NFKD", value)

    value = "".join(
        char for char in value
        if not unicodedata.combining(char)
    )

    return " ".join(value.casefold().split())


def _matches_photon_place_name(city: str, result_name: str) -> bool:
    expected_name = _normalize_place_name(city)
    candidate_name = _normalize_place_name(result_name)

    # Exact match is always accepted.
    if expected_name == candidate_name:
        return True

    # Avoid fuzzy matching very short city names.
    if min(len(expected_name), len(candidate_name)) < 5:
        return False

    similarity = SequenceMatcher(
        None,
        expected_name,
        candidate_name,
    ).ratio()

    return similarity >= 0.88

def _matches_nominatim_place_name(
    city: str,
    result: dict,
) -> bool:
    expected_name = _normalize_place_name(city)

    names = set()

    primary_name = result.get("name")
    if primary_name:
        names.add(primary_name)

    namedetails = result.get("namedetails") or {}

    for key, value in namedetails.items():
        if (
            key.startswith("name:")
            or key.startswith("alt_name")
            or key.startswith("official_name")
            or key in {"name", "official_name", "alt_name"}
        ):
            if isinstance(value, str):
                names.add(value)

    return any(
        _normalize_place_name(name) == expected_name
        for name in names
        if name
    )

def _geocode_with_photon(
    country: str,
    city: str,
    country_code: str | None = None,
):
    url = "https://photon.komoot.io/api/"

    params = {
        "q": f"{city}, {country}",
        "limit": 5,
        "lang": "en",
    }

    headers = {
        "User-Agent": "EMFInsight/1.0"
    }

    with httpx.Client(timeout=10.0) as client:
        response = client.get(
            url,
            params=params,
            headers=headers,
        )
        response.raise_for_status()

    features = response.json().get("features", [])

    expected_country = _normalize_country(country)
    allowed_place_types = {
        "city",
        "town",
        "village",
        "hamlet",
        "locality",
    }

    for feature in features:

        properties = feature.get("properties", {})

        result_country = properties.get("country")

        if not result_country:
            continue

        if country_code:
            result_country_code = (
                properties.get("countrycode") or ""
            ).strip().casefold()

            if result_country_code != country_code.strip().casefold():
                continue

        # Require an exact place-name match.
        result_name = properties.get("name")

        if not result_name:
            continue

        if not _matches_photon_place_name(city, result_name):
            continue

        # Accept settlements only, never streets or other objects.
        if properties.get("osm_key") != "place":
            continue

        if properties.get("osm_value") not in allowed_place_types:
            continue

        # The result must belong to the requested country.
        if (
            _normalize_country(result_country)
            != expected_country
        ):
            continue

        coordinates = (
            feature.get("geometry", {})
            .get("coordinates", [])
        )

        if len(coordinates) < 2:
            continue

        longitude, latitude = coordinates

        return {
            "latitude": float(latitude),
            "longitude": float(longitude),
        }

    return None


def geocode_city_center(
    country: str,
    city: str,
    country_code: str | None = None,
):

    if not country or not city:
        return None

    # =====================================
    # 1. PRIMARY GEOCODING - NOMINATIM
    # =====================================

    url = "https://nominatim.openstreetmap.org/search"

    params = {
        "city": city,
        "country": country,
        "format": "jsonv2",
        "addressdetails": 1,
        "namedetails": 1,
        "limit": 5,
    }

    headers = {
        "User-Agent": "EMFInsight/1.0"
    }

    try:
        with httpx.Client(timeout=10.0) as client:
            response = client.get(
                url,
                params=params,
                headers=headers,
            )
            response.raise_for_status()

        results = response.json()

    except (httpx.TimeoutException, httpx.NetworkError):
        return _geocode_with_photon(
            country,
            city,
            country_code=country_code,
        )

    expected_country = _normalize_country(country)

    for result in results:

        # Require an exact place-name match.
        if not _matches_nominatim_place_name(city, result):
            continue

               # Require the result to belong to the requested country.
        address = result.get("address") or {}

        if country_code:
            result_country_code = (
                address.get("country_code") or ""
            ).strip().casefold()

            if result_country_code != country_code.strip().casefold():
                continue
        else:
            result_country = address.get("country")

            if not result_country:
                continue

            if (
                _normalize_country(result_country)
                != expected_country
            ):
                continue

        return {
            "latitude": float(result["lat"]),
            "longitude": float(result["lon"]),
        }


    # =====================================
    # 2. FALLBACK GEOCODING - PHOTON
    # =====================================

    return _geocode_with_photon(
        country,
        city,
        country_code=country_code,
    )
