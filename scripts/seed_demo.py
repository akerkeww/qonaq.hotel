#!/usr/bin/env python3
"""Наполняет витрину демо-бронями и отзывами на разных языках (только стандартная библиотека).

Локально запускается автоматически сервисом `seed` из docker-compose. В облаке:
  HOTEL_URL=https://domain BOOKING_URL=https://domain REVIEW_URL=https://domain python3 scripts/seed_demo.py
Повторный запуск безопасен: если отзывы уже есть, скрипт ничего не делает.
"""
import json
import os
import sys
import time
import urllib.error
import urllib.request
from datetime import date, timedelta

HOTEL = os.getenv("HOTEL_URL", "http://hotel-service:8000").rstrip("/")
BOOKING = os.getenv("BOOKING_URL", "http://booking-service:8000").rstrip("/")
REVIEW = os.getenv("REVIEW_URL", "http://review-service:8000").rstrip("/")

# название отеля -> [(гость, оценка, текст)]; тексты намеренно на разных языках — это сценарий для Translate API
REVIEWS = {
    "Nomad Palace": [
        ("John Smith", 5, "Wonderful stay! The panoramic view from the 30th floor is unforgettable and the staff was extremely friendly."),
        ("Анна Козлова", 5, "Отличный отель: спа, завтраки, внимательный персонал. Обязательно вернёмся в следующий раз."),
        ("Liu Wei", 4, "房间非常干净，早餐种类丰富，离市中心很近。游泳池有点拥挤。"),
    ],
    "Baiterek View Suites": [
        ("Markus Weber", 4, "Sehr gute Lage und eine voll ausgestattete Küche. Für einen Geschäftsaufenthalt ideal."),
        ("Айгерім Омарова", 5, "Тамаша апартамент, терезеден басты алаңның көрінісі керемет. Бағасы да ұнады."),
    ],
    "Silk Road Inn": [
        ("Emily Carter", 5, "Charming boutique hotel, mountains right outside the window. The breakfast with local jam was a highlight."),
        ("Mehmet Yılmaz", 4, "Merkezi bir konum ve çok misafirperver personel. Odalar biraz küçük ama çok temiz."),
        ("Дмитрий Орлов", 4, "Уютно и тихо, до Зелёного базара можно дойти пешком. Хотелось бы больше парковочных мест."),
    ],
    "Tengri Peaks Lodge": [
        ("Sophie Laurent", 5, "Un lodge magique au pied des glaciers. Le feu de cheminée et le sauna après le ski, parfait."),
        ("Kim Min-jun", 5, "산 속에서 맞이하는 아침이 정말 환상적이었어요. 공항 픽업 서비스도 매우 편리했습니다."),
    ],
    "Steppe Hostel": [
        ("Tom Becker", 3, "Simple and clean, a great price for backpackers. Showers could be hotter in the morning."),
        ("Ержан Сейтов", 4, "Таза, арзан, қонақтар достық. Ортақ асхана өте ыңғайлы."),
    ],
    "Garden Hotel Shymkent": [
        ("Fatima Rahimova", 5, "Очень уютный сад и бассейн для детей. Дети были в восторге, персонал помогал с каждой мелочью."),
        ("Oliver Grant", 4, "Quiet garden, comfortable family room and a very decent breakfast. Good value for money."),
    ],
    "Caspian Breeze Resort": [
        ("Elena Petrova", 5, "Закаты над Каспием из окна номера — это что-то невероятное. Пляж чистый, бассейн отличный."),
        ("Lucas Moreau", 5, "Superbe resort au bord de la mer Caspienne, le personnel est aux petits soins. Je recommande."),
        ("Aisha Khan", 4, "Beautiful beach and a great spa. Dinner at the restaurant was a bit slow but delicious."),
    ],
    "Burabay Pine Retreat": [
        ("Nurlan Abenov", 5, "Қарағайлы орман, көл жағасындағы коттедж, таза ауа. Демалысымыз тамаша өтті."),
        ("Hannah Fischer", 4, "Wunderschöne Lage am See, Holzhaus mit Kamin. Im Winter ein Traum zum Skifahren."),
    ],
    "Caravanserai Turkestan": [
        ("Yusuf Aydın", 5, "Mozolenin hemen yanında, avlusunda çay içmek harika bir deneyimdi. Kesinlikle tavsiye ederim."),
        ("Ольга Миронова", 4, "Атмосферный отель в духе караван-сарая, вкусный плов на завтрак. Кондиционер шумноват."),
    ],
    "Charyn Canyon Yurt Camp": [
        ("Chloe Bennett", 5, "Sleeping in a yurt next to the canyon was the best part of our trip. The campfire dinner was unforgettable."),
        ("Бауыржан Қалиев", 5, "Түнде жұлдыздар аспанын көріп, таңертең каньонға шықтық. Киіз үйлер жылы әрі жайлы."),
    ],
}


def call(method: str, url: str, body: dict | None = None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method, headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=10) as resp:
        return json.loads(resp.read().decode() or "null")


def wait_ready(url: str, name: str, attempts: int = 90) -> None:
    for _ in range(attempts):
        try:
            call("GET", f"{url}/ready")
            return
        except (urllib.error.URLError, ConnectionError, TimeoutError, OSError):
            time.sleep(2)
    sys.exit(f"{name} is not ready")


def main() -> None:
    for url, name in ((HOTEL, "hotel-service"), (BOOKING, "booking-service"), (REVIEW, "review-service")):
        wait_ready(url, name)
    if call("GET", f"{REVIEW}/api/reviews?limit=1"):
        print("seed: reviews already exist, nothing to do")
        return
    hotels = {h["name"]: h for h in call("GET", f"{HOTEL}/api/hotels")}
    start = date.today() - timedelta(days=200)
    n = 0
    created = 0
    for name, items in REVIEWS.items():
        hotel = hotels.get(name)
        if not hotel:
            continue
        rooms = call("GET", f"{HOTEL}/api/hotels/{hotel['id']}/rooms")
        for i, (guest, rating, text) in enumerate(items):
            check_in = start + timedelta(days=7 * n)
            n += 1
            booking = call("POST", f"{BOOKING}/api/bookings", {
                "room_id": rooms[i % len(rooms)]["id"], "guest_name": guest,
                "guest_email": f"guest{n}@example.com",
                "check_in": check_in.isoformat(), "check_out": (check_in + timedelta(days=3)).isoformat(),
            })
            call("POST", f"{REVIEW}/api/reviews", {
                "booking_id": booking["id"], "guest_name": guest, "rating": rating, "text": text,
            })
            created += 1
    print(f"seed: created {created} bookings and reviews")


if __name__ == "__main__":
    main()
