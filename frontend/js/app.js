// Qonaq — одностраничный сайт бронирования (hash-роутинг, без сборки). Данные — из трёх микросервисов.
import { api, ApiError } from "./api.js";
import { LANGS, cityName, getLang, plural, setLang, t } from "./i18n.js";
import {
  addDays, amenityIcon, esc, fmtDate, fmtDateTime, guestsLabel, icon, logoMark, money,
  nightsBetween, nightsLabel, sceneFor, starsRow, stamp, today,
} from "./ui.js";

const $ = (sel, root = document) => root.querySelector(sel);
const view = $("#view");
const AMENITIES = ["wifi", "breakfast", "pool", "parking", "spa", "gym", "airport", "ac", "kids", "pets", "restaurant"];
const MAX_PRICE = 150000;
let renderToken = 0;

/* ---------- маленькие утилиты ---------- */
const store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem(`qonaq.${key}`)) ?? fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(`qonaq.${key}`, JSON.stringify(value)); } catch { /* ignore */ } },
};

function parseHash() {
  const raw = location.hash.replace(/^#/, "") || "/";
  const [path, qs = ""] = raw.split("?");
  return { path, query: Object.fromEntries(new URLSearchParams(qs)) };
}
const qs = (obj) => {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(obj)) if (v !== undefined && v !== null && v !== "") p.set(k, v);
  const s = p.toString();
  return s ? `?${s}` : "";
};
const go = (path) => { location.hash = path; };

function toast(msg, kind = "ok") {
  const el = document.createElement("div");
  el.className = `toast toast-${kind}`;
  el.textContent = msg;
  $("#toasts").append(el);
  setTimeout(() => el.classList.add("out"), 3200);
  setTimeout(() => el.remove(), 3700);
}

const datesCtx = (q) => {
  const checkIn = q.in || addDays(today(), 7);
  let checkOut = q.out || addDays(checkIn, 3);
  if (nightsBetween(checkIn, checkOut) < 1) checkOut = addDays(checkIn, 1);
  return { in: checkIn, out: checkOut, guests: Math.max(1, Math.min(10, Number(q.guests) || 2)), nights: nightsBetween(checkIn, checkOut) };
};
const hasDates = (q) => Boolean(q.in && q.out && nightsBetween(q.in, q.out) >= 1);
const bookingCode = (id) => `QN-${String(id).padStart(5, "0")}`;
const typeLabel = (rt) => { const k = `type.${rt}`; const v = t(k); return v === k ? rt : v; };

/* ---------- общие блоки ---------- */
function skeletonCards(n = 6) {
  return `<div class="grid">${Array.from({ length: n }, () => `<div class="card skel"><div class="arch skel-block"></div><div class="skel-line"></div><div class="skel-line short"></div></div>`).join("")}</div>`;
}

function errorBlock(retryAttr = "") {
  return `<div class="empty"><div class="empty-art" aria-hidden="true">${icon("close")}</div><h2>${esc(t("error.title"))}</h2><p>${esc(t("error.d"))}</p><button class="btn" data-action="reload" ${retryAttr}>${esc(t("error.retry"))}</button></div>`;
}

function amenityChips(list, limit = 4) {
  return `<ul class="chips">${list.slice(0, limit).map((a) => `<li>${amenityIcon(a)}<span>${esc(t(`am.${a}`))}</span></li>`).join("")}${list.length > limit ? `<li class="more">+${list.length - limit}</li>` : ""}</ul>`;
}

function searchForm(values, cities, { compact = false } = {}) {
  const d = values;
  return `<form class="ticket ${compact ? "ticket-compact" : ""}" data-form="search" role="search">
    <label class="field"><span>${icon("pin")}${esc(t("search.where"))}</span>
      <select name="city">
        <option value="">${esc(t("search.anywhere"))}</option>
        ${cities.map((c) => `<option value="${esc(c.city)}" ${c.city === d.city ? "selected" : ""}>${esc(cityName(c.city))}</option>`).join("")}
      </select></label>
    <label class="field"><span>${icon("calendar")}${esc(t("search.in"))}</span>
      <input type="date" name="in" min="${today()}" value="${esc(d.in || "")}"></label>
    <label class="field"><span>${icon("calendar")}${esc(t("search.out"))}</span>
      <input type="date" name="out" min="${addDays(d.in || today(), 1)}" value="${esc(d.out || "")}"></label>
    <label class="field field-narrow"><span>${icon("user")}${esc(t("search.guests"))}</span>
      <input type="number" name="guests" min="1" max="10" value="${esc(d.guests || 2)}"></label>
    <button class="btn btn-saffron" type="submit">${esc(t("search.go"))}${icon("arrow")}</button>
  </form>`;
}

function hotelCard(h, summary, ctx) {
  const dated = ctx.dated;
  const link = `#/hotel/${h.id}${qs({ in: dated ? ctx.in : "", out: dated ? ctx.out : "", guests: ctx.guestsGiven ? ctx.guests : "" })}`;
  const price = h.min_price
    ? dated
      ? `<div class="price"><span class="price-note">${esc(nightsLabel(ctx.nights))} · ${esc(t("from"))}</span><b>${money(h.min_price * ctx.nights)}</b><small>${money(h.min_price)} / ${esc(t("per.night"))}</small></div>`
      : `<div class="price"><span class="price-note">${esc(t("from"))}</span><b>${money(h.min_price)}</b><small>${esc(t("per.night"))}</small></div>`
    : `<div class="price"></div>`;
  return `<article class="card hotel-card">
    <a href="${link}" class="card-link">
      <div class="arch"><img src="${esc(sceneFor(h))}" alt="" loading="lazy"><span class="tag">${esc(cityName(h.city))}</span>${stamp(summary)}</div>
      <div class="card-body">
        <div class="meta">${starsRow(h.stars)}${summary && summary.reviews ? `<span class="muted">${esc(plural("reviews.count", summary.reviews))}</span>` : ""}</div>
        <h3>${esc(h.name)}</h3>
        <p class="addr">${icon("pin")}${esc(h.address || cityName(h.city))}</p>
        ${amenityChips(h.amenities)}
        <div class="card-foot">${price}<span class="go">${icon("arrow")}</span></div>
      </div>
    </a>
  </article>`;
}

const ratingOf = (s) => (s && s.reviews ? s.avg_rating : -1);
const recommended = (a, b, sums) => ratingOf(sums[b.id]) - ratingOf(sums[a.id]) || b.stars - a.stars || a.id - b.id;

/* ---------- страница: главная ---------- */
async function home(token) {
  const [cities, hotels] = await Promise.all([api.cities(), api.hotels({})]);
  const sums = await api.summaries(hotels.map((h) => h.id)).catch(() => ({}));
  if (token !== renderToken) return;
  const imageByCity = {};
  hotels.forEach((h) => { imageByCity[h.city] ??= sceneFor(h); });
  const top = [...hotels].sort((a, b) => recommended(a, b, sums)).slice(0, 4);
  const d = { in: "", out: "", guests: 2, city: "" };

  view.innerHTML = `
  <section class="hero">
    <div class="hero-pattern" aria-hidden="true"></div>
    <div class="hero-copy">
      <p class="eyebrow">${esc(t("hero.eyebrow"))}</p>
      <h1>${esc(t("hero.title"))}</h1>
      <p class="lead">${esc(t("hero.sub"))}</p>
    </div>
    <div class="hero-art" aria-hidden="true">
      <div class="arch arch-xl"><img src="/img/scenes/mountains.svg" alt=""></div>
      <div class="arch arch-sm"><img src="/img/scenes/steppe.svg" alt=""></div>
      <span class="sun"></span>
    </div>
  </section>
  <div class="wrap">${searchForm(d, cities)}</div>

  <section class="wrap section">
    <header class="section-head"><h2>${esc(t("home.cities"))}</h2><p>${esc(t("home.cities.sub"))}</p></header>
    <div class="city-row">
      ${cities.map((c) => `<a class="city-tile" href="#/search${qs({ city: c.city })}">
        <img src="${esc(imageByCity[c.city] || "/img/scenes/city.svg")}" alt="" loading="lazy">
        <span class="city-info"><b>${esc(cityName(c.city))}</b><small>${esc(plural("city.hotels", c.hotels))}${c.min_price ? ` · ${esc(t("from"))} ${money(c.min_price)}` : ""}</small></span>
      </a>`).join("")}
    </div>
  </section>

  <section class="wrap section">
    <header class="section-head"><h2>${esc(t("home.top"))}</h2><p>${esc(t("home.top.sub"))}</p></header>
    <div class="grid grid-4">${top.map((h) => hotelCard(h, sums[h.id], { dated: false, guests: 2 })).join("")}</div>
  </section>

  <section class="why"><div class="wrap">
    <h2>${esc(t("why.title"))}</h2>
    <div class="why-grid">
      ${[1, 2, 3].map((i) => `<div class="why-item"><span class="why-num">${i}</span><h3>${esc(t(`why.${i}.t`))}</h3><p>${esc(t(`why.${i}.d`))}</p></div>`).join("")}
    </div>
  </div></section>`;
}

/* ---------- страница: поиск ---------- */
async function search(token, q) {
  const cities = await api.cities();
  if (token !== renderToken) return;
  const state = {
    city: q.city || "", in: q.in || "", out: q.out || "", guests: q.guests || "",
    sort: q.sort || "rec", stars: Number(q.stars) || 1, maxp: Number(q.maxp) || MAX_PRICE,
    am: (q.am || "").split(",").filter(Boolean), q: q.q || "",
  };

  view.innerHTML = `
  <div class="wrap page-top">
    ${searchForm(state, cities, { compact: true })}
    <div class="results-head">
      <div><h1 id="r-title"></h1><p class="muted" id="r-sub"></p></div>
      <button class="btn btn-ghost filters-toggle" data-action="toggle-filters">${icon("filter")}${esc(t("filters"))}</button>
    </div>
    <div class="results-layout">
      <aside class="filters" id="filters">
        <label class="f-block"><span class="f-title">${esc(t("filters.name"))}</span><input type="search" data-f="q" value="${esc(state.q)}" maxlength="100"></label>
        <label class="f-block"><span class="f-title">${esc(t("filters.sort"))}</span>
          <select data-f="sort">${["rec", "price_asc", "price_desc", "stars_desc", "rating"].map((s) => `<option value="${s}" ${state.sort === s ? "selected" : ""}>${esc(t(`sort.${s}`))}</option>`).join("")}</select></label>
        <div class="f-block"><span class="f-title">${esc(t("filters.stars"))}</span>
          <div class="seg" role="group">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-stars="${n}" class="${state.stars === n ? "on" : ""}" aria-pressed="${state.stars === n}">${n === 1 ? esc(t("filters.any")) : `${n}★`}</button>`).join("")}</div></div>
        <div class="f-block"><span class="f-title">${esc(t("filters.price"))} · <output id="price-out"></output></span>
          <input type="range" data-f="maxp" min="5000" max="${MAX_PRICE}" step="5000" value="${state.maxp}"></div>
        <div class="f-block"><span class="f-title">${esc(t("filters.amen"))}</span>
          <div class="checks">${AMENITIES.map((a) => `<label class="check"><input type="checkbox" data-am="${a}" ${state.am.includes(a) ? "checked" : ""}><span>${amenityIcon(a)}${esc(t(`am.${a}`))}</span></label>`).join("")}</div></div>
        <button class="btn btn-ghost" type="button" data-action="reset-filters">${esc(t("results.reset"))}</button>
      </aside>
      <div class="results" id="results" aria-live="polite">${skeletonCards(4)}</div>
    </div>
  </div>`;

  const out = $("#results");
  const priceOut = $("#price-out");
  const showPrice = () => { priceOut.textContent = state.maxp >= MAX_PRICE ? t("filters.any") : t("filters.upto", { n: money(state.maxp) }); };
  showPrice();
  let seq = 0;
  let timer;

  async function load() {
    const mine = ++seq;
    const ctx = { ...datesCtx(state), dated: hasDates(state), guestsGiven: Boolean(state.guests) };
    $("#r-title").textContent = state.city ? `${t("results.title")} ${t("results.in", { city: cityName(state.city) })}`.replace(/\s+$/, "") : t("results.title");
    $("#r-sub").textContent = ctx.dated ? t("results.dates", { in: fmtDate(ctx.in), out: fmtDate(ctx.out), n: guestsLabel(ctx.guests) }) : "";
    try {
      let busy = [];
      if (ctx.dated) busy = await api.busyRooms(ctx.in, ctx.out).catch(() => []);
      const params = {
        city: state.city, q: state.q, min_stars: state.stars > 1 ? state.stars : "",
        max_price: state.maxp < MAX_PRICE ? state.maxp : "", guests: state.guests || "",
        amenities: state.am.join(","), exclude_room_ids: busy.join(","),
        sort: ["price_asc", "price_desc", "stars_desc"].includes(state.sort) ? state.sort : "",
      };
      const hotels = await api.hotels(params);
      const sums = await api.summaries(hotels.map((h) => h.id)).catch(() => ({}));
      if (mine !== seq || token !== renderToken) return;
      if (state.sort === "rec") hotels.sort((a, b) => recommended(a, b, sums));
      if (state.sort === "rating") hotels.sort((a, b) => ratingOf(sums[b.id]) - ratingOf(sums[a.id]) || a.id - b.id);
      out.innerHTML = hotels.length
        ? `<p class="muted count">${esc(t("results.found", { n: hotels.length }))}</p><div class="grid">${hotels.map((h) => hotelCard(h, sums[h.id], ctx)).join("")}</div>`
        : `<div class="empty"><div class="empty-art" aria-hidden="true">${icon("pin")}</div><h2>${esc(t("results.none"))}</h2><p>${esc(t("results.none.d"))}</p><button class="btn" data-action="reset-filters">${esc(t("results.reset"))}</button></div>`;
    } catch (e) {
      if (mine === seq) out.innerHTML = errorBlock();
    }
  }

  const sync = () => {
    const query = {
      city: state.city, in: state.in, out: state.out, guests: state.guests,
      sort: state.sort === "rec" ? "" : state.sort, stars: state.stars > 1 ? state.stars : "",
      maxp: state.maxp < MAX_PRICE ? state.maxp : "", am: state.am.join(","), q: state.q,
    };
    history.replaceState(null, "", `#/search${qs(query)}`);
  };
  const changed = (delay = 0) => { sync(); clearTimeout(timer); timer = setTimeout(load, delay); };

  const filters = $("#filters");
  filters.addEventListener("input", (e) => {
    const f = e.target.dataset.f;
    if (f === "q") { state.q = e.target.value.trim(); changed(300); }
    if (f === "maxp") { state.maxp = Number(e.target.value); showPrice(); changed(200); }
    if (e.target.dataset.am) {
      state.am = AMENITIES.filter((a) => (a === e.target.dataset.am ? e.target.checked : state.am.includes(a)));
      changed();
    }
  });
  filters.addEventListener("change", (e) => { if (e.target.dataset.f === "sort") { state.sort = e.target.value; changed(); } });
  filters.addEventListener("click", (e) => {
    const b = e.target.closest("[data-stars]");
    if (b) {
      state.stars = Number(b.dataset.stars);
      filters.querySelectorAll("[data-stars]").forEach((x) => { const on = Number(x.dataset.stars) === state.stars; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); });
      changed();
    }
    if (e.target.closest("[data-action=reset-filters]")) go(`/search${qs({ city: state.city, in: state.in, out: state.out, guests: state.guests })}`);
  });
  out.addEventListener("click", (e) => {
    if (e.target.closest("[data-action=reset-filters]")) go(`/search${qs({ city: state.city, in: state.in, out: state.out, guests: state.guests })}`);
  });
  load();
}

/* ---------- страница: отель ---------- */
async function hotelPage(token, id, q) {
  let hotel, rooms;
  try {
    [hotel, rooms] = await Promise.all([api.hotel(id, true), api.rooms(id)]);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) {
      view.innerHTML = `<div class="wrap page-top"><div class="empty"><div class="empty-art">${icon("pin")}</div><h2>${esc(t("hotel.notfound"))}</h2><a class="btn" href="#/search">${esc(t("hotel.back"))}</a></div></div>`;
      return;
    }
    throw e;
  }
  const ctx = datesCtx(q);
  const [busy, sums] = await Promise.all([
    api.busyRooms(ctx.in, ctx.out).catch(() => []),
    api.summaries([id]).catch(() => ({})),
  ]);
  if (token !== renderToken) return;
  const summary = sums[id];
  let reviewLang = getLang();

  view.innerHTML = `
  <div class="wrap page-top">
    <a class="back" href="#/search${qs({ city: hotel.city })}">${icon("back")}${esc(t("hotel.back"))}</a>
    <section class="hotel-hero">
      <div class="arch arch-hero"><img src="${esc(sceneFor(hotel))}" alt=""></div>
      <div class="hotel-head">
        <div class="meta">${starsRow(hotel.stars)}<span class="muted">${esc(cityName(hotel.city))}</span></div>
        <h1>${esc(hotel.name)}</h1>
        ${hotel.address ? `<p class="addr">${icon("pin")}${esc(hotel.address)}, ${esc(cityName(hotel.city))}</p>` : ""}
        <div class="rating-line">${stamp(summary)}<span>${summary && summary.reviews ? `${esc(plural("reviews.count", summary.reviews))} · ${esc(t("reviews.avg"))}` : ""}</span></div>
        <h2 class="h-small">${esc(t("hotel.about"))}</h2>
        <p>${esc(hotel.description)}</p>
        ${hotel.min_price ? `<div class="cta-card"><div class="price"><span class="price-note">${esc(t("from"))}</span><b>${money(hotel.min_price)}</b><small>${esc(t("per.night"))}</small></div><button class="btn btn-saffron" data-action="scroll-rooms">${esc(t("hotel.choose"))}${icon("arrow")}</button></div>` : ""}
      </div>
    </section>

    <section class="block">
      <h2>${esc(t("hotel.amenities"))}</h2>
      <ul class="amen-grid">${hotel.amenities.map((a) => `<li>${amenityIcon(a)}<span>${esc(t(`am.${a}`))}</span></li>`).join("")}</ul>
    </section>

    <section class="block" id="rooms">
      <div class="block-head">
        <h2>${esc(t("hotel.rooms"))}</h2>
        <form class="mini-dates" data-form="dates" data-hotel="${hotel.id}">
          <label>${esc(t("search.in"))}<input type="date" name="in" min="${today()}" value="${ctx.in}"></label>
          <label>${esc(t("search.out"))}<input type="date" name="out" min="${addDays(ctx.in, 1)}" value="${ctx.out}"></label>
          <label>${esc(t("search.guests"))}<input type="number" name="guests" min="1" max="10" value="${ctx.guests}"></label>
          <button class="btn btn-ghost" type="submit">${esc(t("hotel.update"))}</button>
        </form>
      </div>
      <div class="rooms">${rooms.map((r) => roomRow(r, ctx, busy)).join("")}</div>
    </section>

    <section class="block" id="reviews-block">
      <div class="block-head"><h2>${esc(t("hotel.reviews"))}</h2>
        <div class="seg" role="group" aria-label="${esc(t("reviews.lang"))}" id="rev-lang">
          ${[["orig", t("reviews.original")], ...LANGS.map((l) => [l.code, l.label])].map(([c, l]) => `<button type="button" data-rl="${c}" class="${c === reviewLang ? "on" : ""}" aria-pressed="${c === reviewLang}">${esc(l)}</button>`).join("")}
        </div></div>
      <div id="reviews"></div>
    </section>
  </div>`;

  async function loadReviews() {
    const box = $("#reviews");
    try {
      const list = await api.reviews(id, reviewLang === "orig" ? "" : reviewLang);
      if (token !== renderToken) return;
      box.innerHTML = list.length ? list.map((r) => reviewCard(r, reviewLang)).join("") : `<p class="muted">${esc(t("reviews.empty"))}</p>`;
    } catch { box.innerHTML = `<p class="muted">${esc(t("error.d"))}</p>`; }
  }
  $("#rev-lang").addEventListener("click", (e) => {
    const b = e.target.closest("[data-rl]");
    if (!b) return;
    reviewLang = b.dataset.rl;
    $("#rev-lang").querySelectorAll("[data-rl]").forEach((x) => { x.classList.toggle("on", x.dataset.rl === reviewLang); x.setAttribute("aria-pressed", x.dataset.rl === reviewLang); });
    loadReviews();
  });
  loadReviews();
}

function roomRow(r, ctx, busy) {
  const isBusy = busy.includes(r.id);
  const tooSmall = r.capacity < ctx.guests;
  const state = isBusy ? "busy" : tooSmall ? "small" : "free";
  const total = r.price_per_night * ctx.nights;
  return `<article class="room room-${state}">
    <div class="room-main">
      <h3>${esc(typeLabel(r.room_type))} <span class="muted">${esc(t("room.number", { n: r.number }))}</span></h3>
      <p class="muted">${icon("user")}${esc(t("room.capacity", { n: r.capacity }))}</p>
      <p class="room-state state-${state}">${state === "free" ? `${icon("check")}${esc(t("room.free"))}` : esc(state === "busy" ? t("room.busy") : t("room.toosmall"))}</p>
    </div>
    <div class="room-price">
      <b>${money(r.price_per_night)}</b><small>${esc(t("per.night"))}</small>
      <span class="total">${esc(t("room.total", { n: money(total), nights: nightsLabel(ctx.nights) }))}</span>
    </div>
    <div class="room-cta">${state === "free"
      ? `<a class="btn btn-saffron" href="#/book/${r.id}${qs({ in: ctx.in, out: ctx.out, guests: ctx.guests })}">${esc(t("room.book"))}${icon("arrow")}</a>`
      : `<button class="btn" disabled>${esc(t("room.book"))}</button>`}</div>
  </article>`;
}

function reviewCard(r, lang) {
  const shown = lang === "orig" ? r.text : r.display_text || r.text;
  let badge = "";
  if (lang !== "orig") {
    if (r.translations && r.translations[lang] && r.translations[lang] !== r.text) badge = t("reviews.auto");
    else if (r.translation_status === "pending") badge = t("reviews.pending");
  }
  return `<article class="review">
    <div class="avatar" aria-hidden="true">${esc((r.guest_name || "?").trim().charAt(0).toUpperCase())}</div>
    <div class="review-body">
      <header><b>${esc(r.guest_name)}</b>${starsRow(r.rating)}<span class="muted">${esc(fmtDateTime(r.created_at))}</span></header>
      <p>${esc(shown)}</p>
      ${badge ? `<span class="badge">${esc(badge)}</span>` : ""}
    </div>
  </article>`;
}

/* ---------- страница: оформление брони ---------- */
async function bookPage(token, roomId, q) {
  const room = await api.room(roomId).catch((e) => { if (e instanceof ApiError && e.status === 404) return null; throw e; });
  if (!room) { go("/"); return; }
  const hotel = await api.hotel(room.hotel_id);
  const ctx = datesCtx(q);
  const busy = await api.busyRooms(ctx.in, ctx.out).catch(() => []);
  if (token !== renderToken) return;
  const guest = store.get("guest", { name: "", email: "" });
  const total = room.price_per_night * ctx.nights;
  const unavailable = busy.includes(room.id);

  view.innerHTML = `
  <div class="wrap page-top narrow">
    <a class="back" href="#/hotel/${hotel.id}${qs({ in: ctx.in, out: ctx.out, guests: ctx.guests })}">${icon("back")}${esc(hotel.name)}</a>
    <h1>${esc(t("book.title"))}</h1>
    <div class="book-layout">
      <form class="panel" data-form="book" novalidate>
        <div class="alert ${unavailable ? "" : "hidden"}" id="book-alert" role="alert">${unavailable ? esc(t("book.err.conflict")) : ""}</div>
        <label class="f-block"><span class="f-title">${esc(t("book.name"))}</span><input name="name" required maxlength="200" autocomplete="name" value="${esc(guest.name)}"></label>
        <label class="f-block"><span class="f-title">${esc(t("book.email"))}</span><input name="email" type="email" required maxlength="200" autocomplete="email" value="${esc(guest.email)}"><small class="muted">${esc(t("book.email.hint"))}</small></label>
        <input type="hidden" name="room" value="${room.id}"><input type="hidden" name="in" value="${ctx.in}"><input type="hidden" name="out" value="${ctx.out}">
        <button class="btn btn-saffron btn-lg" type="submit" ${unavailable ? "disabled" : ""}>${esc(t("book.submit"))}${icon("arrow")}</button>
      </form>
      <aside class="panel summary">
        <h2 class="h-small">${esc(t("book.summary"))}</h2>
        <div class="arch arch-thumb"><img src="${esc(sceneFor(hotel))}" alt=""></div>
        <h3>${esc(hotel.name)}</h3>
        <p class="muted">${esc(typeLabel(room.room_type))} · ${esc(t("room.number", { n: room.number }))} · ${esc(cityName(hotel.city))}</p>
        <dl class="dl">
          <div><dt>${esc(t("search.in"))}</dt><dd>${esc(fmtDate(ctx.in, { weekday: "short", day: "numeric", month: "long" }))}</dd></div>
          <div><dt>${esc(t("search.out"))}</dt><dd>${esc(fmtDate(ctx.out, { weekday: "short", day: "numeric", month: "long" }))}</dd></div>
          <div><dt>${esc(t("book.nights"))}</dt><dd>${ctx.nights}</dd></div>
          <div><dt>${esc(t("book.price"))}</dt><dd>${money(room.price_per_night)}</dd></div>
          <div class="dl-total"><dt>${esc(t("total"))}</dt><dd>${money(total)}</dd></div>
        </dl>
        <a class="link" href="#/hotel/${hotel.id}${qs({ in: ctx.in, out: ctx.out, guests: ctx.guests })}">${esc(t("book.change"))}</a>
      </aside>
    </div>
  </div>`;
}

async function submitBooking(form) {
  const alertBox = $("#book-alert");
  const btn = form.querySelector("button[type=submit]");
  const name = form.elements.name.value.trim();
  const email = form.elements.email.value.trim();
  const fail = (msg) => { alertBox.textContent = msg; alertBox.classList.remove("hidden"); btn.disabled = false; btn.firstChild.textContent = t("book.submit"); };
  if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return fail(t("book.err.validation"));
  btn.disabled = true;
  btn.firstChild.textContent = t("book.sending");
  try {
    const b = await api.createBooking({
      room_id: Number(form.elements.room.value), guest_name: name, guest_email: email,
      check_in: form.elements.in.value, check_out: form.elements.out.value,
    });
    store.set("guest", { name, email });
    go(`/booking/${b.id}`);
  } catch (e) {
    if (e instanceof ApiError && e.status === 409) fail(t("book.err.conflict"));
    else if (e instanceof ApiError && e.status === 422) fail(t("book.err.validation"));
    else fail(t("book.err.service"));
  }
}

/* ---------- страница: бронь подтверждена ---------- */
async function donePage(token, id) {
  const b = await api.booking(id);
  const hotel = await api.hotel(b.hotel_id);
  if (token !== renderToken) return;
  view.innerHTML = `
  <div class="wrap page-top narrow">
    <div class="done">
      <div class="done-badge" aria-hidden="true">${icon("check")}</div>
      <h1>${esc(t("done.title"))}</h1>
      <p class="lead">${esc(t("done.sub"))}</p>
      <div class="pass">
        <div class="pass-main">
          <p class="muted">${esc(t("done.code"))}</p>
          <p class="code">${bookingCode(b.id)}</p>
          <h3>${esc(hotel.name)}</h3>
          <p class="muted">${esc(cityName(hotel.city))} · ${esc(fmtDate(b.check_in))} — ${esc(fmtDate(b.check_out))} · ${esc(nightsLabel(b.nights))}</p>
        </div>
        <div class="pass-side"><p class="muted">${esc(t("total"))}</p><b>${money(b.total_price)}</b><p class="muted">${esc(b.guest_name)}</p></div>
      </div>
      <div class="row-actions"><a class="btn btn-saffron" href="#/trips">${esc(t("done.trips"))}</a><a class="btn btn-ghost" href="#/search">${esc(t("done.more"))}</a></div>
    </div>
  </div>`;
}

/* ---------- страница: мои брони ---------- */
async function tripsPage(token) {
  const guest = store.get("guest", { name: "", email: "" });
  view.innerHTML = `
  <div class="wrap page-top narrow">
    <h1>${esc(t("trips.title"))}</h1>
    <p class="lead">${esc(t("trips.sub"))}</p>
    <form class="inline-form" data-form="trips">
      <input type="email" name="email" required placeholder="name@example.com" value="${esc(guest.email)}" aria-label="${esc(t("book.email"))}">
      <button class="btn btn-saffron" type="submit">${esc(t("trips.find"))}</button>
    </form>
    <p class="muted small">${esc(t("trips.demo"))}</p>
    <div id="trips-list"></div>
  </div>`;
  if (guest.email) loadTrips(guest.email, token);
}

async function loadTrips(email, token) {
  const box = $("#trips-list");
  if (!box) return;
  box.innerHTML = skeletonCards(2);
  try {
    const list = await api.bookings(email);
    const details = await Promise.all(list.map(async (b) => ({ b, hotel: await api.hotel(b.hotel_id), room: await api.room(b.room_id).catch(() => null) })));
    if (token !== undefined && token !== renderToken) return;
    const reviewed = store.get("reviewed", []);
    box.innerHTML = details.length
      ? details.map(({ b, hotel, room }) => `<article class="trip trip-${b.status}">
          <div class="arch arch-thumb"><img src="${esc(sceneFor(hotel))}" alt=""></div>
          <div class="trip-main">
            <p class="muted">${bookingCode(b.id)} · <span class="status status-${b.status}">${esc(t(`trips.status.${b.status}`))}</span></p>
            <h3><a href="#/hotel/${hotel.id}">${esc(hotel.name)}</a></h3>
            <p class="muted">${esc(cityName(hotel.city))}${room ? ` · ${esc(typeLabel(room.room_type))}` : ""}</p>
            <p>${esc(fmtDate(b.check_in))} — ${esc(fmtDate(b.check_out))} · ${esc(nightsLabel(b.nights))} · <b>${money(b.total_price)}</b></p>
          </div>
          <div class="trip-actions">
            ${b.status === "confirmed" ? `<button class="btn btn-ghost" data-action="cancel" data-id="${b.id}">${esc(t("trips.cancel"))}</button>` : ""}
            ${b.status === "confirmed" ? (reviewed.includes(b.id) ? `<span class="muted">${esc(t("trips.reviewed"))}</span>` : `<button class="btn" data-action="review" data-id="${b.id}" data-name="${esc(b.guest_name)}">${esc(t("trips.review"))}</button>`) : ""}
          </div>
        </article>`).join("")
      : `<div class="empty"><div class="empty-art" aria-hidden="true">${icon("calendar")}</div><p>${esc(t("trips.empty"))}</p><a class="btn" href="#/search">${esc(t("done.more"))}</a></div>`;
  } catch { box.innerHTML = errorBlock(); }
}

function openReviewDialog(bookingId, guestName) {
  const dlg = $("#dlg");
  dlg.innerHTML = `<form method="dialog" class="dlg-form" data-form="review" data-id="${bookingId}" data-name="${esc(guestName)}">
    <header><h2>${esc(t("review.title"))}</h2><button type="button" class="icon-btn" data-action="close-dlg" aria-label="${esc(t("review.cancel"))}">${icon("close")}</button></header>
    <fieldset class="rate"><legend>${esc(t("review.rating"))}</legend>
      ${[5, 4, 3, 2, 1].map((n) => `<input type="radio" name="rating" id="r${n}" value="${n}" ${n === 5 ? "checked" : ""}><label for="r${n}" title="${n}">${icon("star")}</label>`).join("")}
    </fieldset>
    <label class="f-block"><span class="f-title">${esc(t("review.text"))}</span><textarea name="text" rows="5" required maxlength="5000"></textarea><small class="muted">${esc(t("review.text.hint"))}</small></label>
    <div class="alert hidden" id="rev-alert" role="alert"></div>
    <div class="row-actions"><button class="btn btn-saffron" type="submit">${esc(t("review.send"))}</button><button class="btn btn-ghost" type="button" data-action="close-dlg">${esc(t("review.cancel"))}</button></div>
  </form>`;
  dlg.showModal();
  dlg.querySelector("textarea").focus();
}

async function submitReview(form) {
  const text = form.elements.text.value.trim();
  if (!text) return;
  const btn = form.querySelector("button[type=submit]");
  btn.disabled = true;
  try {
    await api.createReview({ booking_id: Number(form.dataset.id), guest_name: form.dataset.name, rating: Number(form.elements.rating.value), text });
    store.set("reviewed", [...store.get("reviewed", []), Number(form.dataset.id)]);
    $("#dlg").close();
    toast(t("trips.reviewed"));
    const email = store.get("guest", {}).email;
    if (email) loadTrips(email);
  } catch {
    const a = $("#rev-alert");
    a.textContent = t("review.err");
    a.classList.remove("hidden");
    btn.disabled = false;
  }
}

/* ---------- роутер и шапка ---------- */
const routes = [
  [/^\/$/, (tk) => home(tk)],
  [/^\/search$/, (tk, _m, q) => search(tk, q)],
  [/^\/hotel\/(\d+)$/, (tk, m, q) => hotelPage(tk, Number(m[1]), q)],
  [/^\/book\/(\d+)$/, (tk, m, q) => bookPage(tk, Number(m[1]), q)],
  [/^\/booking\/(\d+)$/, (tk, m) => donePage(tk, Number(m[1]))],
  [/^\/trips$/, (tk) => tripsPage(tk)],
];

function renderChrome() {
  $("#brand").innerHTML = `${logoMark}<span>Qonaq</span>`;
  $("#nav").innerHTML = `<a href="#/trips" class="nav-link">${esc(t("nav.trips"))}</a>
    <div class="seg seg-lang" role="group" aria-label="Language">${LANGS.map((l) => `<button type="button" data-lang="${l.code}" class="${l.code === getLang() ? "on" : ""}" aria-pressed="${l.code === getLang()}">${l.label}</button>`).join("")}</div>`;
  $("#footer-text").textContent = t("footer.text");
  $("#api-link").textContent = t("footer.api");
}

async function render() {
  const token = ++renderToken;
  const { path, query } = parseHash();
  window.scrollTo({ top: 0 });
  view.innerHTML = `<div class="wrap page-top">${skeletonCards(3)}</div>`;
  const route = routes.find(([re]) => re.test(path));
  if (!route) { go("/"); return; }
  try {
    await route[1](token, path.match(route[0]), query);
  } catch (e) {
    if (token === renderToken) view.innerHTML = `<div class="wrap page-top">${errorBlock()}</div>`;
    console.error(e);
  }
}

document.addEventListener("click", (e) => {
  const lang = e.target.closest("[data-lang]");
  if (lang) { setLang(lang.dataset.lang); renderChrome(); render(); return; }
  const act = e.target.closest("[data-action]");
  if (!act) return;
  switch (act.dataset.action) {
    case "reload": render(); break;
    case "scroll-rooms": $("#rooms")?.scrollIntoView({ behavior: "smooth", block: "start" }); break;
    case "toggle-filters": $("#filters")?.classList.toggle("open"); break;
    case "close-dlg": $("#dlg").close(); break;
    case "cancel":
      if (confirm(t("trips.cancel.ask"))) {
        api.cancelBooking(act.dataset.id).then(() => { toast(t("trips.cancelled")); loadTrips(store.get("guest", {}).email); }).catch(() => toast(t("book.err.service"), "err"));
      }
      break;
    case "review": openReviewDialog(Number(act.dataset.id), act.dataset.name); break;
    default: break;
  }
});

document.addEventListener("submit", (e) => {
  const form = e.target.closest("[data-form]");
  if (!form) return;
  const kind = form.dataset.form;
  if (kind === "review") { e.preventDefault(); submitReview(form); return; }
  e.preventDefault();
  if (kind === "search") {
    const d = new FormData(form);
    go(`/search${qs({ city: d.get("city"), in: d.get("in"), out: d.get("out"), guests: d.get("guests") })}`);
  } else if (kind === "dates") {
    const d = new FormData(form);
    go(`/hotel/${form.dataset.hotel}${qs({ in: d.get("in"), out: d.get("out"), guests: d.get("guests") })}`);
  } else if (kind === "book") submitBooking(form);
  else if (kind === "trips") {
    const email = new FormData(form).get("email").trim();
    store.set("guest", { ...store.get("guest", {}), email });
    loadTrips(email);
  }
});

// выезд не раньше заезда
document.addEventListener("change", (e) => {
  if (e.target.name !== "in") return;
  const form = e.target.form;
  const out = form && form.elements.out;
  if (!out) return;
  const min = addDays(e.target.value || today(), 1);
  out.min = min;
  if (!out.value || out.value < min) out.value = addDays(e.target.value || today(), 3);
});

window.addEventListener("hashchange", render);
renderChrome();
render();
