import httpx


def geocode_city_center(country: str, city: str):
    url = "https://nominatim.openstreetmap.org/search"

    params = {
        "city": city,
        "country": country,
        "format": "jsonv2",
        "limit": 1,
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

    results = response.json()

    if not results:
        return None

    return {
        "latitude": float(results[0]["lat"]),
        "longitude": float(results[0]["lon"]),
    }