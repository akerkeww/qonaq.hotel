// Переводы интерфейса: ru / en / kk. Язык хранится в localStorage и синхронизирован с языком отзывов (lang=...).
export const LANGS = [
  { code: "ru", label: "RU", locale: "ru-RU" },
  { code: "en", label: "EN", locale: "en-GB" },
  { code: "kk", label: "ҚАЗ", locale: "kk-KZ" },
];

const D = {
  ru: {
    "nav.trips": "Мои брони", "nav.home": "Главная",
    "hero.eyebrow": "қонақ — гость",
    "hero.title": "Дом для гостя — по всему Казахстану",
    "hero.sub": "Отели, лоджи и юрты с честными ценами. Бронь за минуту, отзывы — на вашем языке.",
    "search.where": "Куда", "search.anywhere": "Любой город", "search.in": "Заезд", "search.out": "Выезд",
    "search.guests": "Гости", "search.go": "Найти",
    "home.cities": "Куда поехать", "home.cities.sub": "Города, где нас уже ждут",
    "home.top": "Лучшие по отзывам", "home.top.sub": "Выбор гостей за последнее время",
    "city.hotels.one": "{n} отель", "city.hotels.few": "{n} отеля", "city.hotels.many": "{n} отелей",
    "from": "от", "per.night": "за ночь", "currency": "₸",
    "why.title": "Почему Qonaq",
    "why.1.t": "Цена без сюрпризов", "why.1.d": "Итог считаем сразу: ночи × цена номера. Скрытых сборов нет.",
    "why.2.t": "Отзывы на вашем языке", "why.2.d": "Отзывы иностранных гостей автоматически переводятся на русский, английский и казахский.",
    "why.3.t": "Отмена в один клик", "why.3.d": "Планы изменились? Отмените бронь в разделе «Мои брони» — номер сразу освободится.",
    "results.title": "Отели", "results.found": "Найдено: {n}", "results.none": "Ничего не нашлось",
    "results.none.d": "Попробуйте другие даты, увеличить бюджет или убрать часть фильтров.",
    "results.reset": "Сбросить фильтры", "results.in": "— {city}", "results.dates": "{in} — {out} · {n}",
    "filters": "Фильтры", "filters.sort": "Сортировка", "filters.stars": "Звёзд не меньше", "filters.price": "Бюджет за ночь",
    "filters.any": "любой", "filters.upto": "до {n}", "filters.amen": "Удобства", "filters.name": "Название отеля",
    "sort.rec": "Рекомендуем", "sort.price_asc": "Сначала дешевле", "sort.price_desc": "Сначала дороже",
    "sort.stars_desc": "По звёздам", "sort.rating": "По рейтингу",
    "rating.new": "Новый", "reviews.count.one": "{n} отзыв", "reviews.count.few": "{n} отзыва", "reviews.count.many": "{n} отзывов",
    "night.one": "{n} ночь", "night.few": "{n} ночи", "night.many": "{n} ночей",
    "guest.one": "{n} гость", "guest.few": "{n} гостя", "guest.many": "{n} гостей",
    "rooms.left": "Подходящих номеров: {n}", "total": "Итого", "details": "Подробнее",
    "hotel.about": "Об отеле", "hotel.amenities": "Удобства", "hotel.rooms": "Номера", "hotel.reviews": "Отзывы гостей",
    "hotel.choose": "Выбрать номер", "hotel.dates": "Ваши даты", "hotel.update": "Обновить",
    "hotel.notfound": "Такого отеля нет", "hotel.back": "К списку отелей",
    "room.capacity": "до {n}", "room.number": "№ {n}", "room.book": "Забронировать", "room.busy": "Занято на эти даты",
    "room.toosmall": "Мест меньше, чем гостей", "room.free": "Свободно", "room.total": "{n} за {nights}",
    "reviews.lang": "Язык отзывов", "reviews.original": "Оригинал", "reviews.empty": "Пока нет отзывов — станьте первым.",
    "reviews.auto": "переведено автоматически", "reviews.pending": "перевод готовится", "reviews.avg": "средняя оценка",
    "book.title": "Подтверждение брони", "book.name": "Имя и фамилия", "book.email": "Электронная почта",
    "book.email.hint": "По почте вы найдёте бронь в разделе «Мои брони».", "book.submit": "Забронировать",
    "book.summary": "Ваша поездка", "book.nights": "Ночей", "book.price": "Цена за ночь", "book.change": "Изменить даты",
    "book.err.conflict": "Этот номер уже занят на выбранные даты. Выберите другой номер или даты.",
    "book.err.service": "Сервис бронирования сейчас недоступен. Попробуйте через минуту.",
    "book.err.validation": "Проверьте имя, почту и даты.", "book.sending": "Отправляем…",
    "done.title": "Бронь подтверждена", "done.sub": "Мы закрепили номер за вами. Покажите код при заезде.",
    "done.code": "Код брони", "done.trips": "Мои брони", "done.more": "Найти ещё отель",
    "trips.title": "Мои брони", "trips.sub": "Введите почту, на которую оформляли бронь.", "trips.find": "Показать",
    "trips.empty": "Броней с такой почтой не найдено.", "trips.status.confirmed": "Подтверждена", "trips.status.cancelled": "Отменена",
    "trips.cancel": "Отменить", "trips.cancel.ask": "Отменить эту бронь?", "trips.cancelled": "Бронь отменена",
    "trips.review": "Оставить отзыв", "trips.reviewed": "Спасибо за отзыв!", "trips.demo": "Демо-версия: вход по почте, без пароля.",
    "review.title": "Ваш отзыв", "review.rating": "Оценка", "review.text": "Что понравилось, что нет?",
    "review.text.hint": "Можно писать на любом языке — мы переведём на ru, en и kk.", "review.send": "Отправить", "review.cancel": "Закрыть",
    "review.err": "Не удалось отправить отзыв. Отзыв возможен только по подтверждённой брони.",
    "error.title": "Не получилось загрузить данные", "error.d": "Сервис временно недоступен. Проверьте соединение и повторите.", "error.retry": "Повторить",
    "footer.text": "Учебный проект: микросервисы в Kubernetes, Yandex Cloud.", "footer.api": "Документация API",
    "type.standard": "Стандарт", "type.deluxe": "Делюкс", "type.suite": "Люкс", "type.family": "Семейный", "type.dorm": "Койко-место", "type.yurt": "Юрта",
    "am.wifi": "Wi-Fi", "am.breakfast": "Завтрак", "am.pool": "Бассейн", "am.parking": "Парковка", "am.spa": "Спа",
    "am.gym": "Спортзал", "am.airport": "Трансфер", "am.ac": "Кондиционер", "am.kids": "Для детей", "am.pets": "С питомцами", "am.restaurant": "Ресторан",
  },
  en: {
    "nav.trips": "My trips", "nav.home": "Home",
    "hero.eyebrow": "қонақ — guest",
    "hero.title": "A home for every guest, across Kazakhstan",
    "hero.sub": "Hotels, lodges and yurts at honest prices. Book in a minute, read reviews in your own language.",
    "search.where": "Where", "search.anywhere": "Anywhere", "search.in": "Check-in", "search.out": "Check-out",
    "search.guests": "Guests", "search.go": "Search",
    "home.cities": "Where to go", "home.cities.sub": "Cities that are expecting you",
    "home.top": "Top rated", "home.top.sub": "Guests' favourites",
    "city.hotels.one": "{n} hotel", "city.hotels.few": "{n} hotels", "city.hotels.many": "{n} hotels",
    "from": "from", "per.night": "per night", "currency": "₸",
    "why.title": "Why Qonaq",
    "why.1.t": "No price surprises", "why.1.d": "The total is simple: nights × room price. No hidden fees.",
    "why.2.t": "Reviews in your language", "why.2.d": "Reviews from international guests are translated into Russian, English and Kazakh automatically.",
    "why.3.t": "One-click cancellation", "why.3.d": "Plans changed? Cancel in My trips and the room is released at once.",
    "results.title": "Hotels", "results.found": "Found: {n}", "results.none": "Nothing found",
    "results.none.d": "Try other dates, a bigger budget or fewer filters.",
    "results.reset": "Reset filters", "results.in": "in {city}", "results.dates": "{in} — {out} · {n}",
    "filters": "Filters", "filters.sort": "Sort by", "filters.stars": "Stars at least", "filters.price": "Budget per night",
    "filters.any": "any", "filters.upto": "up to {n}", "filters.amen": "Amenities", "filters.name": "Hotel name",
    "sort.rec": "Recommended", "sort.price_asc": "Price: low to high", "sort.price_desc": "Price: high to low",
    "sort.stars_desc": "Stars", "sort.rating": "Guest rating",
    "rating.new": "New", "reviews.count.one": "{n} review", "reviews.count.few": "{n} reviews", "reviews.count.many": "{n} reviews",
    "night.one": "{n} night", "night.few": "{n} nights", "night.many": "{n} nights",
    "guest.one": "{n} guest", "guest.few": "{n} guests", "guest.many": "{n} guests",
    "rooms.left": "Matching rooms: {n}", "total": "Total", "details": "Details",
    "hotel.about": "About", "hotel.amenities": "Amenities", "hotel.rooms": "Rooms", "hotel.reviews": "Guest reviews",
    "hotel.choose": "Choose a room", "hotel.dates": "Your dates", "hotel.update": "Update",
    "hotel.notfound": "No such hotel", "hotel.back": "Back to hotels",
    "room.capacity": "up to {n}", "room.number": "No. {n}", "room.book": "Book", "room.busy": "Taken for these dates",
    "room.toosmall": "Sleeps fewer than your party", "room.free": "Available", "room.total": "{n} for {nights}",
    "reviews.lang": "Review language", "reviews.original": "Original", "reviews.empty": "No reviews yet — be the first.",
    "reviews.auto": "translated automatically", "reviews.pending": "translation in progress", "reviews.avg": "average rating",
    "book.title": "Confirm your booking", "book.name": "Full name", "book.email": "Email",
    "book.email.hint": "You will find the booking in My trips by this email.", "book.submit": "Book now",
    "book.summary": "Your trip", "book.nights": "Nights", "book.price": "Price per night", "book.change": "Change dates",
    "book.err.conflict": "This room is already taken for the chosen dates. Pick another room or dates.",
    "book.err.service": "Booking service is unavailable right now. Please try again in a minute.",
    "book.err.validation": "Please check your name, email and dates.", "book.sending": "Sending…",
    "done.title": "Booking confirmed", "done.sub": "The room is yours. Show this code at check-in.",
    "done.code": "Booking code", "done.trips": "My trips", "done.more": "Find another hotel",
    "trips.title": "My trips", "trips.sub": "Enter the email you booked with.", "trips.find": "Show",
    "trips.empty": "No bookings found for this email.", "trips.status.confirmed": "Confirmed", "trips.status.cancelled": "Cancelled",
    "trips.cancel": "Cancel", "trips.cancel.ask": "Cancel this booking?", "trips.cancelled": "Booking cancelled",
    "trips.review": "Write a review", "trips.reviewed": "Thanks for your review!", "trips.demo": "Demo: sign in by email, no password.",
    "review.title": "Your review", "review.rating": "Rating", "review.text": "What did you like, what not?",
    "review.text.hint": "Write in any language — we translate to ru, en and kk.", "review.send": "Send", "review.cancel": "Close",
    "review.err": "Could not send the review. Reviews are only possible for confirmed bookings.",
    "error.title": "Couldn't load data", "error.d": "The service is temporarily unavailable. Check your connection and retry.", "error.retry": "Retry",
    "footer.text": "Student project: microservices on Kubernetes, Yandex Cloud.", "footer.api": "API docs",
    "type.standard": "Standard", "type.deluxe": "Deluxe", "type.suite": "Suite", "type.family": "Family", "type.dorm": "Dorm bed", "type.yurt": "Yurt",
    "am.wifi": "Wi-Fi", "am.breakfast": "Breakfast", "am.pool": "Pool", "am.parking": "Parking", "am.spa": "Spa",
    "am.gym": "Gym", "am.airport": "Airport transfer", "am.ac": "Air conditioning", "am.kids": "Kid-friendly", "am.pets": "Pets allowed", "am.restaurant": "Restaurant",
  },
  kk: {
    "nav.trips": "Брондарым", "nav.home": "Басты бет",
    "hero.eyebrow": "қонақ — гость",
    "hero.title": "Қонаққа арналған үй — бүкіл Қазақстанда",
    "hero.sub": "Адал бағалы қонақ үйлер, лоджлар және киіз үйлер. Бір минутта брондаңыз, пікірлерді өз тіліңізде оқыңыз.",
    "search.where": "Қайда", "search.anywhere": "Кез келген қала", "search.in": "Келу", "search.out": "Кету",
    "search.guests": "Қонақтар", "search.go": "Іздеу",
    "home.cities": "Қайда барамыз", "home.cities.sub": "Сізді күтіп тұрған қалалар",
    "home.top": "Ең жоғары бағаланған", "home.top.sub": "Қонақтардың таңдауы",
    "city.hotels.one": "{n} қонақ үй", "city.hotels.few": "{n} қонақ үй", "city.hotels.many": "{n} қонақ үй",
    "from": "бастап", "per.night": "түніне", "currency": "₸",
    "why.title": "Неге Qonaq",
    "why.1.t": "Күтпеген баға жоқ", "why.1.d": "Қорытынды қарапайым: түн саны × нөмір бағасы. Жасырын төлемдер жоқ.",
    "why.2.t": "Пікірлер сіздің тілде", "why.2.d": "Шетелдік қонақтардың пікірлері орысша, ағылшынша және қазақша өздігінен аударылады.",
    "why.3.t": "Бір басумен бас тарту", "why.3.d": "Жоспар өзгерді ме? «Брондарым» бөлімінде бронды бұзыңыз — нөмір бірден босайды.",
    "results.title": "Қонақ үйлер", "results.found": "Табылды: {n}", "results.none": "Ештеңе табылмады",
    "results.none.d": "Басқа күндерді таңдаңыз, бюджетті арттырыңыз немесе сүзгілерді азайтыңыз.",
    "results.reset": "Сүзгілерді тазалау", "results.in": "— {city}", "results.dates": "{in} — {out} · {n}",
    "filters": "Сүзгілер", "filters.sort": "Сұрыптау", "filters.stars": "Кемінде жұлдыз", "filters.price": "Түнгі бюджет",
    "filters.any": "кез келген", "filters.upto": "{n} дейін", "filters.amen": "Қолайлылықтар", "filters.name": "Қонақ үй атауы",
    "sort.rec": "Ұсынылады", "sort.price_asc": "Алдымен арзан", "sort.price_desc": "Алдымен қымбат",
    "sort.stars_desc": "Жұлдыз бойынша", "sort.rating": "Рейтинг бойынша",
    "rating.new": "Жаңа", "reviews.count.one": "{n} пікір", "reviews.count.few": "{n} пікір", "reviews.count.many": "{n} пікір",
    "night.one": "{n} түн", "night.few": "{n} түн", "night.many": "{n} түн",
    "guest.one": "{n} қонақ", "guest.few": "{n} қонақ", "guest.many": "{n} қонақ",
    "rooms.left": "Сәйкес нөмірлер: {n}", "total": "Барлығы", "details": "Толығырақ",
    "hotel.about": "Қонақ үй туралы", "hotel.amenities": "Қолайлылықтар", "hotel.rooms": "Нөмірлер", "hotel.reviews": "Қонақтар пікірі",
    "hotel.choose": "Нөмір таңдау", "hotel.dates": "Сіздің күндеріңіз", "hotel.update": "Жаңарту",
    "hotel.notfound": "Мұндай қонақ үй жоқ", "hotel.back": "Қонақ үйлер тізіміне",
    "room.capacity": "{n} адамға дейін", "room.number": "№ {n}", "room.book": "Брондау", "room.busy": "Бұл күндері бос емес",
    "room.toosmall": "Орын саны қонақтардан аз", "room.free": "Бос", "room.total": "{nights} үшін {n}",
    "reviews.lang": "Пікір тілі", "reviews.original": "Түпнұсқа", "reviews.empty": "Әзірге пікір жоқ — алғашқы болыңыз.",
    "reviews.auto": "өздігінен аударылған", "reviews.pending": "аударылуда", "reviews.avg": "орташа баға",
    "book.title": "Бронды растау", "book.name": "Аты-жөніңіз", "book.email": "Электрондық пошта",
    "book.email.hint": "Бронды осы пошта арқылы «Брондарым» бөлімінен табасыз.", "book.submit": "Брондау",
    "book.summary": "Сіздің сапарыңыз", "book.nights": "Түн саны", "book.price": "Түнгі баға", "book.change": "Күндерді өзгерту",
    "book.err.conflict": "Бұл нөмір таңдалған күндері бос емес. Басқа нөмірді немесе күнді таңдаңыз.",
    "book.err.service": "Брондау қызметі қазір қолжетімсіз. Бір минуттан кейін қайталаңыз.",
    "book.err.validation": "Аты-жөніңізді, поштаңызды және күндерді тексеріңіз.", "book.sending": "Жіберілуде…",
    "done.title": "Бронь расталды", "done.sub": "Нөмір сізге бекітілді. Келгенде кодты көрсетіңіз.",
    "done.code": "Бронь коды", "done.trips": "Брондарым", "done.more": "Басқа қонақ үй табу",
    "trips.title": "Брондарым", "trips.sub": "Брондаған поштаңызды енгізіңіз.", "trips.find": "Көрсету",
    "trips.empty": "Бұл пошта бойынша бронь табылмады.", "trips.status.confirmed": "Расталған", "trips.status.cancelled": "Бұзылған",
    "trips.cancel": "Бас тарту", "trips.cancel.ask": "Осы бронды бұзасыз ба?", "trips.cancelled": "Бронь бұзылды",
    "trips.review": "Пікір қалдыру", "trips.reviewed": "Пікіріңізге рахмет!", "trips.demo": "Демо-нұсқа: пошта арқылы кіру, құпиясөзсіз.",
    "review.title": "Сіздің пікіріңіз", "review.rating": "Баға", "review.text": "Не ұнады, не ұнамады?",
    "review.text.hint": "Кез келген тілде жазыңыз — біз ru, en және kk тіліне аударамыз.", "review.send": "Жіберу", "review.cancel": "Жабу",
    "review.err": "Пікірді жіберу мүмкін болмады. Пікірді тек расталған бронь бойынша қалдыруға болады.",
    "error.title": "Деректерді жүктеу мүмкін болмады", "error.d": "Қызмет уақытша қолжетімсіз. Байланысты тексеріп, қайталаңыз.", "error.retry": "Қайталау",
    "footer.text": "Оқу жобасы: Kubernetes-тегі микросервистер, Yandex Cloud.", "footer.api": "API құжаттамасы",
    "type.standard": "Стандарт", "type.deluxe": "Делюкс", "type.suite": "Люкс", "type.family": "Отбасылық", "type.dorm": "Төсек-орын", "type.yurt": "Киіз үй",
    "am.wifi": "Wi-Fi", "am.breakfast": "Таңғы ас", "am.pool": "Бассейн", "am.parking": "Тұрақ", "am.spa": "Спа",
    "am.gym": "Спортзал", "am.airport": "Трансфер", "am.ac": "Кондиционер", "am.kids": "Балаларға", "am.pets": "Үй жануарларымен", "am.restaurant": "Мейрамхана",
  },
};

let current = "ru";
try {
  const saved = localStorage.getItem("qonaq.lang");
  if (saved && D[saved]) current = saved;
  else {
    const nav = (navigator.language || "ru").slice(0, 2);
    current = D[nav] ? nav : nav === "kk" ? "kk" : "ru";
  }
} catch { /* localStorage может быть недоступен */ }

export const getLang = () => current;
export const locale = () => LANGS.find((l) => l.code === current).locale;
export function setLang(code) {
  if (!D[code]) return;
  current = code;
  try { localStorage.setItem("qonaq.lang", code); } catch { /* ignore */ }
  document.documentElement.lang = code;
}

export function t(key, vars = {}) {
  const str = D[current][key] ?? D.ru[key] ?? key;
  return str.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ""));
}

// Склонение: ru — one/few/many, en/kk — one/many
export function plural(base, n) {
  const rule = new Intl.PluralRules(locale()).select(n);
  const form = rule === "one" ? "one" : rule === "few" ? "few" : "many";
  return t(`${base}.${form}`, { n });
}

export const hasKey = (key) => Object.values(D).every((d) => key in d);
export const _dictionaries = D;
document.documentElement.lang = current;

// Названия городов в базе хранятся латиницей; показываем их на языке интерфейса.
const CITY = {
  Astana: { ru: "Астана", kk: "Астана" }, Almaty: { ru: "Алматы", kk: "Алматы" },
  Shymkent: { ru: "Шымкент", kk: "Шымкент" }, Aktau: { ru: "Актау", kk: "Ақтау" },
  Burabay: { ru: "Бурабай", kk: "Бурабай" }, Turkestan: { ru: "Туркестан", kk: "Түркістан" },
  Charyn: { ru: "Чарын", kk: "Шарын" }, Karaganda: { ru: "Караганда", kk: "Қарағанды" },
};
export const cityName = (c) => (CITY[c] && CITY[c][current]) || c;
