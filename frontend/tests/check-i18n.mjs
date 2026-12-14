// Проверка: во всех языках одинаковый набор ключей, а каждый t("...") из кода существует в словаре.
// Запуск: node frontend/tests/check-i18n.mjs  (в CI — job frontend-check)
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

// i18n.js обращается к браузерным объектам — подставляем заглушки до импорта
globalThis.localStorage = { getItem: () => null, setItem() {} };
globalThis.document = { documentElement: {} };
Object.defineProperty(globalThis, "navigator", { value: { language: "ru" }, configurable: true });

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "js");
const { _dictionaries: D } = await import(join(root, "i18n.js"));

let errors = 0;
const fail = (m) => { console.error("✗", m); errors++; };

const base = Object.keys(D.ru);
for (const lang of Object.keys(D)) {
  for (const k of base) if (!(k in D[lang])) fail(`[${lang}] нет перевода: ${k}`);
  for (const k of Object.keys(D[lang])) if (!(k in D.ru)) fail(`[${lang}] лишний ключ: ${k}`);
}

// ключи, использованные в коде (в т.ч. шаблонные вида `am.${a}` проверяем по префиксу)
const used = new Set();
const prefixes = new Set();
for (const f of readdirSync(root).filter((x) => x.endsWith(".js") && x !== "i18n.js")) {
  const src = readFileSync(join(root, f), "utf8");
  for (const m of src.matchAll(/\bt\(\s*["'`]([\w.]+)["'`]/g)) used.add(m[1]);
  for (const m of src.matchAll(/\bt\(\s*`([\w.]+)\.\$\{/g)) prefixes.add(m[1]);
  for (const m of src.matchAll(/\bplural\(\s*["'`]([\w.]+)["'`]/g)) prefixes.add(m[1]);
}
for (const k of used) if (!(k in D.ru)) fail(`в коде используется отсутствующий ключ: ${k}`);
for (const p of prefixes) if (!base.some((k) => k.startsWith(`${p}.`))) fail(`нет ключей с префиксом ${p}.`);

if (errors) process.exit(1);
console.log(`i18n ok: ${base.length} ключей × ${Object.keys(D).length} языка, в коде использовано ${used.size} + ${prefixes.size} шаблонов`);
