# Qonaq — сайт бронирования

Статический сайт (HTML + CSS + ES-модули, без сборки). Данные берёт из трёх микросервисов по REST.

| Файл | Что внутри |
|---|---|
| `index.html`, `styles.css` | каркас и весь дизайн (цвета и шрифты — переменные в `:root`) |
| `js/app.js` | страницы и роутинг: главная, поиск, отель, бронь, «Мои брони» |
| `js/api.js` | клиент REST (hotel / booking / review) |
| `js/i18n.js` | тексты интерфейса ru / en / kk, названия городов |
| `js/ui.js` | иконки, форматирование, логотип |
| `img/scenes/*.svg` | иллюстрации отелей (замените на фото — путь хранится в `hotel.image_url`) |
| `nginx/` | конфиг для облака (`default.conf`) и для docker compose (`compose.conf`) |

## Как поменять бренд
* Название: `index.html` (title), `js/app.js` (`renderChrome`), `js/i18n.js` (`why.title`).
* Цвета: переменные `--ink`, `--saffron`, `--teal`, `--paper` в начале `styles.css`.
* Новый язык: добавьте блок в `js/i18n.js` (`D`) и запись в `LANGS`.

## Запуск
`docker compose up --build` из корня проекта → http://localhost:8080
