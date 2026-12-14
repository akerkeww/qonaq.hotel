import logging
import os
import time
from contextlib import asynccontextmanager
from typing import Optional

from fastapi import Depends, FastAPI, HTTPException, Query
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import ForeignKey, Integer, String, inspect, select, text
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, sessionmaker

os.environ.setdefault("SERVICE_NAME", "hotel-service")
from app.core import install_observability, make_engine, setup_logging  # noqa: E402
from app.demo import DEMO_HOTELS  # noqa: E402

setup_logging()
log = logging.getLogger("hotel-service")
engine = make_engine()
SessionLocal = sessionmaker(bind=engine, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


class Hotel(Base):
    __tablename__ = "hotels"
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(200))
    city: Mapped[str] = mapped_column(String(100), index=True)
    stars: Mapped[int] = mapped_column(Integer, default=3)
    description: Mapped[str] = mapped_column(String(2000), default="")
    address: Mapped[str] = mapped_column(String(300), default="")
    image_url: Mapped[str] = mapped_column(String(300), default="")
    amenities: Mapped[str] = mapped_column(String(300), default="")  # CSV: wifi,pool,spa


class Room(Base):
    __tablename__ = "rooms"
    id: Mapped[int] = mapped_column(primary_key=True)
    hotel_id: Mapped[int] = mapped_column(ForeignKey("hotels.id"), index=True)
    number: Mapped[str] = mapped_column(String(20))
    room_type: Mapped[str] = mapped_column(String(50), default="standard")
    capacity: Mapped[int] = mapped_column(Integer, default=2)
    price_per_night: Mapped[int] = mapped_column(Integer)  # тенге


class HotelIn(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    city: str = Field(min_length=1, max_length=100)
    stars: int = Field(default=3, ge=1, le=5)
    description: str = ""
    address: str = Field(default="", max_length=300)
    image_url: str = Field(default="", max_length=300)
    amenities: list[str] = Field(default_factory=list, max_length=20)


class HotelOut(HotelIn):
    id: int
    min_price: Optional[int] = None      # минимальная цена за ночь среди подходящих номеров
    rooms_available: int = 0             # сколько номеров подошло под фильтры


class RoomIn(BaseModel):
    number: str = Field(min_length=1, max_length=20)
    room_type: str = "standard"
    capacity: int = Field(default=2, ge=1, le=10)
    price_per_night: int = Field(gt=0)


class RoomOut(RoomIn):
    model_config = ConfigDict(from_attributes=True)
    id: int
    hotel_id: int


class CityOut(BaseModel):
    city: str
    hotels: int
    min_price: Optional[int] = None


def split_csv(value: str) -> list[str]:
    return [x.strip() for x in (value or "").split(",") if x.strip()]


def parse_ids(value: Optional[str]) -> set[int]:
    try:
        return {int(x) for x in split_csv(value or "")}
    except ValueError as exc:
        raise HTTPException(422, "ids must be a comma-separated list of integers") from exc


def hotel_out(hotel: Hotel, rooms: list[Room]) -> HotelOut:
    return HotelOut(
        id=hotel.id, name=hotel.name, city=hotel.city, stars=hotel.stars,
        description=hotel.description or "", address=hotel.address or "",
        image_url=hotel.image_url or "", amenities=split_csv(hotel.amenities),
        min_price=min((r.price_per_night for r in rooms), default=None),
        rooms_available=len(rooms),
    )


def get_db():
    with SessionLocal() as db:
        yield db


NEW_HOTEL_COLUMNS = {"address": "VARCHAR(300)", "image_url": "VARCHAR(300)", "amenities": "VARCHAR(300)"}


def migrate_columns() -> None:
    """create_all не добавляет колонки в существующие таблицы — добавляем новые поля отеля сами."""
    cols = {c["name"] for c in inspect(engine).get_columns("hotels")}
    with engine.begin() as conn:
        for name, ddl in NEW_HOTEL_COLUMNS.items():
            if name not in cols:
                conn.execute(text(f"ALTER TABLE hotels ADD COLUMN {name} {ddl} DEFAULT ''"))
                log.info("added column hotels.%s", name)


def init_db(retries: int = 15) -> None:
    for attempt in range(1, retries + 1):
        try:
            Base.metadata.create_all(engine)
            migrate_columns()
            return
        except Exception as exc:  # БД может подниматься дольше приложения
            log.warning("db not ready (%s/%s): %s", attempt, retries, exc)
            time.sleep(2)
    raise RuntimeError("database is unavailable")


def seed_demo() -> None:
    with SessionLocal() as db:
        if db.scalar(select(Hotel.id).limit(1)) is not None:
            return
        for item in DEMO_HOTELS:
            hotel = Hotel(
                name=item["name"], city=item["city"], stars=item["stars"],
                description=item["description"], address=item["address"],
                image_url=item["image_url"], amenities=",".join(item["amenities"]),
            )
            db.add(hotel)
            db.flush()
            for number, rtype, cap, price in item["rooms"]:
                db.add(Room(hotel_id=hotel.id, number=number, room_type=rtype,
                            capacity=cap, price_per_night=price))
        db.commit()
        log.info("demo data seeded")


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    if os.getenv("SEED_DEMO", "false").lower() == "true":
        seed_demo()
    yield


app = FastAPI(
    title="Hotel Service", version="1.1.0", lifespan=lifespan,
    docs_url="/api/hotels/docs", openapi_url="/api/hotels/openapi.json",
)
install_observability(app)


@app.get("/", include_in_schema=False)
def root():
    return {"service": "hotel-service", "status": "ok"}


@app.get("/health", include_in_schema=False)
def health():
    return {"status": "ok"}


@app.get("/ready", include_in_schema=False)
def ready(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    return {"status": "ready"}


@app.post("/api/hotels", response_model=HotelOut, status_code=201)
def create_hotel(data: HotelIn, db: Session = Depends(get_db)):
    payload = data.model_dump()
    payload["amenities"] = ",".join(a.strip() for a in data.amenities if a.strip())
    hotel = Hotel(**payload)
    db.add(hotel)
    db.commit()
    return hotel_out(hotel, [])


SORTS = {"price_asc", "price_desc", "stars_desc", "name"}


@app.get("/api/hotels", response_model=list[HotelOut])
def list_hotels(
    city: Optional[str] = None,
    q: Optional[str] = Query(None, max_length=100, description="поиск по названию"),
    min_stars: int = Query(1, ge=1, le=5),
    max_price: Optional[int] = Query(None, gt=0, description="макс. цена за ночь"),
    guests: Optional[int] = Query(None, ge=1, le=10, description="нужная вместимость номера"),
    amenities: Optional[str] = Query(None, description="CSV: wifi,pool — отель должен иметь все"),
    exclude_room_ids: Optional[str] = Query(None, description="CSV занятых номеров (/busy-rooms)"),
    sort: Optional[str] = Query(None, description="price_asc | price_desc | stars_desc | name"),
    db: Session = Depends(get_db),
):
    if sort and sort not in SORTS:
        raise HTTPException(422, f"sort must be one of {sorted(SORTS)}")
    stmt = select(Hotel).where(Hotel.stars >= min_stars).order_by(Hotel.id)
    if city:
        stmt = stmt.where(Hotel.city.ilike(city))
    if q:
        stmt = stmt.where(Hotel.name.ilike(f"%{q}%"))
    hotels = db.scalars(stmt).all()

    wanted = set(split_csv(amenities or ""))
    if wanted:
        hotels = [h for h in hotels if wanted <= set(split_csv(h.amenities))]

    excluded = parse_ids(exclude_room_ids)
    room_filter_active = bool(guests or max_price or excluded)
    rooms_by_hotel: dict[int, list[Room]] = {h.id: [] for h in hotels}
    if hotels:
        rooms = db.scalars(select(Room).where(Room.hotel_id.in_(rooms_by_hotel)).order_by(Room.id)).all()
        for r in rooms:
            if r.id in excluded:
                continue
            if guests and r.capacity < guests:
                continue
            if max_price and r.price_per_night > max_price:
                continue
            rooms_by_hotel[r.hotel_id].append(r)

    result = [hotel_out(h, rooms_by_hotel[h.id]) for h in hotels
              if rooms_by_hotel[h.id] or not room_filter_active]

    if sort == "price_asc":
        result.sort(key=lambda h: (h.min_price is None, h.min_price or 0))
    elif sort == "price_desc":
        result.sort(key=lambda h: (h.min_price is None, -(h.min_price or 0)))
    elif sort == "stars_desc":
        result.sort(key=lambda h: (-h.stars, h.id))
    elif sort == "name":
        result.sort(key=lambda h: h.name.lower())
    return result


@app.get("/api/hotels/cities", response_model=list[CityOut])
def list_cities(db: Session = Depends(get_db)):
    """Города с числом отелей и ценой «от» — для блока популярных направлений."""
    hotels = db.scalars(select(Hotel)).all()
    rooms = db.scalars(select(Room)).all()
    price_by_hotel: dict[int, int] = {}
    for r in rooms:
        price_by_hotel[r.hotel_id] = min(r.price_per_night, price_by_hotel.get(r.hotel_id, r.price_per_night))
    cities: dict[str, CityOut] = {}
    for h in hotels:
        c = cities.setdefault(h.city, CityOut(city=h.city, hotels=0))
        c.hotels += 1
        price = price_by_hotel.get(h.id)
        if price is not None:
            c.min_price = price if c.min_price is None else min(c.min_price, price)
    return sorted(cities.values(), key=lambda c: (-c.hotels, c.city))


@app.get("/api/hotels/{hotel_id}", response_model=HotelOut)
def get_hotel(hotel_id: int, db: Session = Depends(get_db)):
    hotel = db.get(Hotel, hotel_id)
    if not hotel:
        raise HTTPException(404, "hotel not found")
    rooms = db.scalars(select(Room).where(Room.hotel_id == hotel_id)).all()
    return hotel_out(hotel, list(rooms))


@app.post("/api/hotels/{hotel_id}/rooms", response_model=RoomOut, status_code=201)
def create_room(hotel_id: int, data: RoomIn, db: Session = Depends(get_db)):
    if not db.get(Hotel, hotel_id):
        raise HTTPException(404, "hotel not found")
    room = Room(hotel_id=hotel_id, **data.model_dump())
    db.add(room)
    db.commit()
    return room


@app.get("/api/hotels/{hotel_id}/rooms", response_model=list[RoomOut])
def list_rooms(hotel_id: int, max_price: Optional[int] = None, db: Session = Depends(get_db)):
    stmt = select(Room).where(Room.hotel_id == hotel_id).order_by(Room.id)
    if max_price:
        stmt = stmt.where(Room.price_per_night <= max_price)
    return db.scalars(stmt).all()


@app.get("/api/rooms/{room_id}", response_model=RoomOut)
def get_room(room_id: int, db: Session = Depends(get_db)):
    room = db.get(Room, room_id)
    if not room:
        raise HTTPException(404, "room not found")
    return room


if os.getenv("DEBUG_ENDPOINTS", "false").lower() == "true":

    @app.get("/api/stress", tags=["debug"])
    def stress(ms: int = Query(200, ge=1, le=2000)):
        """Нагружает CPU на ms миллисекунд — для демонстрации срабатывания HPA."""
        end = time.perf_counter() + ms / 1000
        n = 0
        while time.perf_counter() < end:
            n += sum(i * i for i in range(500))
        return {"burned_ms": ms, "iterations": n}

    @app.get("/api/debug/error", tags=["debug"])
    def debug_error():
        """Пишет ERROR в лог — для демонстрации фильтра level=ERROR в Cloud Logging."""
        log.error("demo error triggered on purpose")
        raise HTTPException(500, "demo error")
