// Мелкие помощники для разметки: экранирование, иконки, форматирование.
import { locale, plural, t } from "./i18n.js";

export const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const money = (n) => `${Number(n).toLocaleString(locale()).replace(/ /g, " ")} ${t("currency")}`;

export const iso = (d) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
};
export const today = () => iso(new Date());
export const addDays = (isoDate, n) => {
  const d = new Date(`${isoDate}T00:00:00`);
  d.setDate(d.getDate() + n);
  return iso(d);
};
export const nightsBetween = (a, b) => Math.round((new Date(`${b}T00:00:00`) - new Date(`${a}T00:00:00`)) / 864e5);
export const fmtDate = (isoDate, opts = { day: "numeric", month: "short" }) =>
  new Date(`${isoDate}T00:00:00`).toLocaleDateString(locale(), opts);
export const fmtDateTime = (v) => new Date(v).toLocaleDateString(locale(), { day: "numeric", month: "long", year: "numeric" });
export const nightsLabel = (n) => plural("night", n);
export const guestsLabel = (n) => plural("guest", n);

const SCENES = ["city", "mountains", "steppe", "sea", "lake", "canyon", "dome"];
export function sceneFor(hotel) {
  if (hotel.image_url) return hotel.image_url;
  let h = 0;
  for (const ch of `${hotel.city}${hotel.name}`) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return `/img/scenes/${SCENES[h % SCENES.length]}.svg`;
}

const P = (d) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICONS = {
  wifi: P('<path d="M2.5 9a15 15 0 0 1 19 0M5.5 12.5a10.5 10.5 0 0 1 13 0M8.6 16a6 6 0 0 1 6.8 0"/><circle cx="12" cy="19.2" r=".9" fill="currentColor"/>'),
  breakfast: P('<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3M12 3v3"/>'),
  pool: P('<path d="M3 19c1.5 0 1.5-1 3-1s1.5 1 3 1 1.5-1 3-1 1.5 1 3 1 1.5-1 3-1 1.5 1 3 1M8 14V6a2 2 0 0 1 4 0M15 14V6a2 2 0 0 1 4 0M8 9h7M8 12h7"/>'),
  parking: P('<rect x="4" y="3" width="16" height="18" rx="4"/><path d="M9.5 17V8h3.5a2.8 2.8 0 0 1 0 5.6H9.5"/>'),
  spa: P('<path d="M12 4c2.5 3 3.5 5.5 0 9-3.5-3.5-2.5-6 0-9zM5 11c3 .2 5 2 7 6-4 .5-6.5-1.5-7-6zM19 11c-3 .2-5 2-7 6 4 .5 6.5-1.5 7-6zM6 20h12"/>'),
  gym: P('<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>'),
  airport: P('<path d="M10.5 13.5 4 11l1-1.5 6 .3 4.2-5.3a1.6 1.6 0 0 1 2.5 2l-2.6 6.2 5.4 4.4-1 1.7-6.6-2.3-2 3.7-1.4-.5.4-5z"/>'),
  ac: P('<rect x="3" y="5" width="18" height="8" rx="2"/><path d="M7 17c0 1.5-1 1.5-1 3M12 17c0 1.5-1 1.5-1 3M17 17c0 1.5-1 1.5-1 3M7 9h6"/>'),
  kids: P('<circle cx="12" cy="7" r="3"/><path d="M6 20v-3a6 6 0 0 1 12 0v3M9.5 14.5 12 17l2.5-2.5"/>'),
  pets: P('<circle cx="6.5" cy="10" r="1.8"/><circle cx="10" cy="6" r="1.8"/><circle cx="14" cy="6" r="1.8"/><circle cx="17.5" cy="10" r="1.8"/><path d="M12 11c3 0 5 3.2 5 5.3 0 1.5-1.2 2.2-2.5 2.2-1 0-1.6-.5-2.5-.5s-1.500.5-2.500.5C8.200 18.500 7 17.800 7 16.300 7 14.200 9 11 12 11z"/>'),
  restaurant: P('<path d="M7 3v8M4.500 3v5a2.500 2.500 0 0 0 5 0V3M7 11v10M17 21V3c-2.500 1.500-3.500 5-3.500 8H17"/>'),
  pin: P('<path d="M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>'),
  user: P('<circle cx="12" cy="8" r="3.500"/><path d="M5 20c0-3.900 3.100-6 7-6s7 2.100 7 6"/>'),
  calendar: P('<rect x="3.500" y="5" width="17" height="15.500" rx="2.500"/><path d="M3.500 10h17M8 3v4M16 3v4"/>'),
  check: P('<path d="m5 12.500 4.500 4.500L19 7.500"/>'),
  arrow: P('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  back: P('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
  filter: P('<path d="M4 6h16M7 12h10M10 18h4"/>'),
  close: P('<path d="M6 6l12 12M18 6 6 18"/>'),
  star: '<svg class="ico ico-star" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="m12 2.800 2.800 5.800 6.300.9-4.600 4.400 1.100 6.300-5.600-3-5.600 3 1.100-6.300L2.900 9.500l6.300-.9z"/></svg>',
};
export const icon = (name) => ICONS[name] || "";
export const amenityIcon = (code) => ICONS[code] || ICONS.check;

export const starsRow = (n) => `<span class="stars" aria-label="${n} ★">${ICONS.star.repeat(n)}</span>`;

export function stamp(summary) {
  if (!summary || !summary.reviews) return `<span class="stamp stamp-new"><b>${esc(t("rating.new"))}</b></span>`;
  return `<span class="stamp" title="${esc(plural("reviews.count", summary.reviews))}"><b>${summary.avg_rating.toFixed(1)}</b><small>/5</small></span>`;
}

export const logoMark = `<svg class="logo-mark" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" stroke-width="2.200"/><circle cx="20" cy="20" r="5" fill="#E9A23B"/>${
  [0, 60, 120, 180, 240, 300].map((a) => `<path d="M20 20 L${(20 + 18 * Math.cos((a * Math.PI) / 180)).toFixed(2)} ${(20 + 18 * Math.sin((a * Math.PI) / 180)).toFixed(2)}" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`).join("")
}</svg>`;
