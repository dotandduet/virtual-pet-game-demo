// Checks on app.js in a pretend page (no browser needed). Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const APP_JS = pathToFileURL(join(dirname(fileURLToPath(import.meta.url)), "..", "app", "app.js")).href;
let run = 0;

// The game's message timers shouldn't keep the test run waiting.
const realSetTimeout = globalThis.setTimeout;
globalThis.setTimeout = (fn, ms) => { const t = realSetTimeout(fn, ms); t.unref?.(); return t; };

// A tiny stand-in for the page: just the elements and events app.js uses.
function pretendPage(getStorage) {
  const els = {};
  const el = () => ({
    textContent: "", innerHTML: "", firstElementChild: { classList: { add() {} } },
    classList: { add() {}, remove() {} }, addEventListener() {},
  });
  globalThis.document = {
    visibilityState: "visible",
    getElementById: (id) => (els[id] ??= el()),
    addEventListener() {},
  };
  globalThis.window = { addEventListener() {} };
  Object.defineProperty(globalThis.window, "localStorage", { get: getStorage });
  Object.defineProperty(globalThis, "navigator", { value: {}, configurable: true });
  return els;
}

test("if Safari refuses storage, the game shows the 'won't save' message", async () => {
  const els = pretendPage(() => { throw new Error("SecurityError"); });
  await import(`${APP_JS}?run=${++run}`);
  assert.match(els.toast.textContent, /won't let the game save/);
});

test("first open saves the new game straight away", async () => {
  const data = {};
  const storage = { getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = String(v); } };
  const els = pretendPage(() => storage);
  await import(`${APP_JS}?run=${++run}`);
  assert.equal(Object.keys(data).length, 1);
  assert.equal(JSON.parse(Object.values(data)[0]).wallet.coins, 20);
  assert.equal(els.toast?.textContent ?? "", "", "no message on a normal first open");
});

test("if the game can read but not write (phone full), the first save shows the 'won't save' message", async () => {
  const storage = { getItem: () => null, setItem: () => { throw new Error("QuotaExceededError"); } };
  const els = pretendPage(() => storage);
  await import(`${APP_JS}?run=${++run}`);
  assert.match(els.toast.textContent, /won't let the game save/);
});
