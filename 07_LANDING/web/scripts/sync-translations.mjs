/**
 * Syncs all message files with en.json: adds any keys present in en.json but
 * missing from a locale file (falling back to English), and removes keys that
 * en.json no longer has.
 *
 * Run: node scripts/sync-translations.mjs
 */
import { readFileSync, writeFileSync, readdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const messagesDir = join(__dirname, "..", "messages");
const en = JSON.parse(readFileSync(join(messagesDir, "en.json"), "utf-8"));

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function merge(target, source) {
  let changed = false;
  for (const key of Object.keys(source)) {
    if (!(key in target)) {
      target[key] = source[key];
      changed = true;
    } else if (isPlainObject(source[key]) && isPlainObject(target[key])) {
      changed = merge(target[key], source[key]) || changed;
    }
  }
  // Remove keys that no longer exist in the source (English) file.
  for (const key of Object.keys(target)) {
    if (!(key in source)) {
      delete target[key];
      changed = true;
    }
  }
  return changed;
}

const changedLocales = [];

for (const file of readdirSync(messagesDir)) {
  if (!file.endsWith(".json") || file === "en.json") continue;
  const path = join(messagesDir, file);
  const messages = JSON.parse(readFileSync(path, "utf-8"));
  if (merge(messages, en)) {
    writeFileSync(path, JSON.stringify(messages, null, 2) + "\n");
    changedLocales.push(file);
  }
}

console.log(
  changedLocales.length
    ? `Updated: ${changedLocales.join(", ")}`
    : "All locale files already in sync with en.json",
);
