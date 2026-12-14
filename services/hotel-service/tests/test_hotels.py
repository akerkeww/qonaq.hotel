from app.main import app
from fastapi.testclient import TestClient


def test_health_and_ready():
    with TestClient(app) as client:
        assert client.get("/health").json() == {"status": "ok"}
        assert client.get("/ready").status_code == 200


def test_seeded_hotels_and_filter():
    with TestClient(app) as client:
        all_hotels = client.get("/api/hotels").json()
        assert len(all_hotels) >= 3
        astana = client.get("/api/hotels", params={"city": "astana"}).json()
        assert astana and {h["city"] for h in astana} == {"Astana"}


def test_create_hotel_and_room():
    with TestClient(app) as client:
        hotel = client.post("/api/hotels", json={"name": "Test", "city": "Aktau", "stars": 4}).json()
        room = client.post(f"/api/hotels/{hotel['id']}/rooms",
                           json={"number": "7", "price_per_night": 20000}).json()
        assert room["hotel_id"] == hotel["id"]
        got = client.get(f"/api/rooms/{room['id']}").json()
        assert got["price_per_night"] == 20000


def test_validation_and_404():
    with TestClient(app) as client:
        assert client.post("/api/hotels", json={"name": "", "city": "X"}).status_code == 422
        assert client.get("/api/hotels/99999").status_code == 404
        assert client.get("/api/rooms/99999").status_code == 404


def test_metrics_exposed():
    with TestClient(app) as client:
        client.get("/api/hotels")
        body = client.get("/metrics").text
        assert "http_requests_total" in body


def test_search_filters_and_sort():
    with TestClient(app) as client:
        # по гостям: для 6 человек подходят только отели с большими номерами
        big = client.get("/api/hotels", params={"guests": 6}).json()
        assert big and all(h["rooms_available"] >= 1 for h in big)
        # цена «от» и сортировка
        cheap = client.get("/api/hotels", params={"sort": "price_asc"}).json()
        prices = [h["min_price"] for h in cheap if h["min_price"] is not None]
        assert prices == sorted(prices)
        # удобства: должны быть все запрошенные
        pool = client.get("/api/hotels", params={"amenities": "pool,spa"}).json()
        assert pool and all({"pool", "spa"} <= set(h["amenities"]) for h in pool)
        # поиск по названию
        found = client.get("/api/hotels", params={"q": "nomad"}).json()
        assert [h["name"] for h in found] == ["Nomad Palace"]
        assert client.get("/api/hotels", params={"sort": "bogus"}).status_code == 422


def test_exclude_busy_rooms():
    with TestClient(app) as client:
        astana = client.get("/api/hotels", params={"q": "Nomad"}).json()[0]
        rooms = client.get(f"/api/hotels/{astana['id']}/rooms").json()
        busy = ",".join(str(r["id"]) for r in rooms)
        # все номера заняты -> отель скрыт; не заняты -> виден
        assert client.get("/api/hotels", params={"q": "Nomad", "exclude_room_ids": busy}).json() == []
        first = str(rooms[0]["id"])
        left = client.get("/api/hotels", params={"q": "Nomad", "exclude_room_ids": first}).json()
        assert left[0]["rooms_available"] == len(rooms) - 1
        assert client.get("/api/hotels", params={"exclude_room_ids": "a,b"}).status_code == 422


def test_cities_and_new_fields():
    with TestClient(app) as client:
        cities = {c["city"]: c for c in client.get("/api/hotels/cities").json()}
        assert cities["Astana"]["hotels"] >= 2 and cities["Astana"]["min_price"] > 0
        created = client.post("/api/hotels", json={
            "name": "Amen", "city": "Aktau", "stars": 3, "amenities": ["wifi", "pool"],
            "image_url": "/img/scenes/sea.svg"}).json()
        got = client.get(f"/api/hotels/{created['id']}").json()
        assert got["amenities"] == ["wifi", "pool"] and got["image_url"].endswith("sea.svg")
