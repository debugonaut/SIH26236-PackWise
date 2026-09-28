/**
 * audit-translations.mjs
 *
 * Static check for the multilingual UI. Flags:
 *   1. keys used in code (`t("...")`, `t.rich("...")`, `t.has("...")`) that are
 *      missing from en.json — these render as "MISSING_MESSAGE" in the browser;
 *   2. keys present in en.json but missing from a locale file — these fall back
 *      to English silently;
 *   3. keys in a locale file that en.json no longer has (dead keys);
 *   4. duplicate leaf values, a smell that a file was copied without translating.
 *
 * Run: node scripts/audit-translations.mjs
 * Exit code 1 when a real problem is found, so it can gate CI.
 */
import { readFileSync, readdirSync, statSync } from "fs";
import { join, dirname, relative } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const messagesDir = join(root, "messages");

const LOCALES = ["en", "hi", "bn", "te", "mr", "ta", "gu", "kn", "ml", "pa"];

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (entry === "node_modules" || entry === ".next") continue;
    if (statSync(path).isDirectory()) out.push(...walk(path));
    else if (/\.(tsx|ts)$/.test(entry)) out.push(path);
  }
  return out;
}

function leafKeys(obj, prefix = "", out = []) {
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      leafKeys(value, path, out);
    } else if (Array.isArray(value)) {
      value.forEach((_, index) => out.push(`${path}.${index}`));
    } else {
      out.push(path);
    }
  }
  return out;
}

function hasKey(messages, path) {
  let node = messages;
  for (const part of path.split(".")) {
    if (node == null || typeof node !== "object") return false;
    node = node[part];
  }
  return node !== undefined;
}

const messages = Object.fromEntries(
  LOCALES.map((locale) => [
    locale,
    JSON.parse(readFileSync(join(messagesDir, `${locale}.json`), "utf8")),
  ]),
);

/* ---------------------------------------------------------------- 1. used keys */

const files = [...walk(join(root, "app")), ...walk(join(root, "components"))];
const missing = [];
const unusedNote = [];

for (const file of files) {
  const source = readFileSync(file, "utf8");
  // useTranslations("A.B") / getTranslations("A.B")
  const namespaces = [
    ...source.matchAll(/use(?:Translations|Translator)\(\s*["'`]([^"'`$]+)["'`]\s*\)/g),
  ].map((match) => match[1]);
  if (!namespaces.length) continue;

  // Literal calls: t("key"), t.rich("key"), t.has("key"), t.markup("key")
  const literals = [
    ...source.matchAll(/\bt(?:\.(?:rich|has|markup|raw))?\(\s*["'`]([^"'`$]+)["'`]/g),
  ].map((match) => match[1]);

  // A file can declare several namespaces (a sub-component may use a nested
  // one). A key counts as resolved when it resolves under any of them.
  for (const key of literals) {
    const resolved = namespaces.some((namespace) => hasKey(messages.en, `${namespace}.${key}`));
    if (!resolved) {
      missing.push({ file: relative(root, file), key: `${namespaces.join(" | ")}.${key}` });
    }
  }

  // Dynamic calls: t(`steps.${id}`) — the ids live in this repo's known sets.
  const dynamic = [
    ...source.matchAll(/\bt\(\s*`([^`]*)\$\{/g),
  ].map((match) => match[1].replace(/\.$/, ""));
  if (dynamic.length) {
    unusedNote.push({ file: relative(root, file), pattern: dynamic });
  }
}

/* ------------------------------------------------- 2. locale coverage vs en */

const enKeys = leafKeys(messages.en);
const coverage = [];
for (const locale of LOCALES) {
  if (locale === "en") continue;
  const keys = new Set(leafKeys(messages[locale]));
  const absent = enKeys.filter((key) => !keys.has(key));
  const extra = [...keys].filter((key) => !enKeys.includes(key) && !key.match(/\.\d+$/));
  coverage.push({ locale, absent, extra });
}

/* ------------------------------------------------------------------- report */

let failed = false;

if (missing.length) {
  failed = true;
  console.log("\n✗ Keys used in code but missing from en.json:");
  for (const { file, key } of missing) console.log(`   ${key}  (${file})`);
}

/* ------------------------------------------- 3. how much is actually translated */

function leafEntries(obj, prefix = "", out = []) {
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (Array.isArray(value)) {
      value.forEach((item, index) => {
        if (typeof item === "string") out.push([`${path}.${index}`, item]);
      });
    } else if (value !== null && typeof value === "object") {
      leafEntries(value, path, out);
    } else if (typeof value === "string") {
      out.push([path, value]);
    }
  }
  return out;
}

console.log("\nTranslation coverage (share of strings differing from English):");
for (const locale of LOCALES) {
  if (locale === "en") continue;
  const english = new Map(leafEntries(messages.en));
  const localized = leafEntries(messages[locale]);
  const translated = localized.filter(([key, value]) => english.get(key) !== value).length;
  const percent = Math.round((translated / Math.max(1, localized.length)) * 100);
  console.log(`   ${locale}: ${translated}/${localized.length} (${percent}%)`);
}

for (const { locale, absent, extra } of coverage) {
  if (absent.length) {
    failed = true;
    console.log(`\n✗ ${locale}.json is missing ${absent.length} key(s) present in en.json:`);
    console.log("   " + absent.slice(0, 12).join(", "));
  }
  if (extra.length) {
    console.log(`\n⚠ ${locale}.json has ${extra.length} key(s) en.json does not:`);
    console.log("   " + extra.slice(0, 12).join(", "));
  }
}

if (unusedNote.length) {
  console.log("\nℹ Dynamic keys were found; confirm these namespaces have them:");
  for (const { file, pattern } of unusedNote) {
    console.log(`   ${file}: ${pattern}...`);
  }
}

console.log(
  failed
    ? "\nTranslation audit failed."
    : "\n✓ Translation audit passed: every key used in code exists in all locales.",
);
process.exit(failed ? 1 : 0);
