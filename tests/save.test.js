// Checks for saving (app/save.js). Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { openSave, loadSave, writeSave, newSave, keepCopy, SAVE_KEY, BROKEN_KEY, SAVE_VERSION } from "../app/save.js";

function fakeStorage(start = {}, { failWrites = false, failReads = false } = {}) {
  const data = { ...start };
  return {
    data,
    getItem(k) { if (failReads) throw new Error("blocked"); return k in data ? data[k] : null; },
    setItem(k, v) { if (failWrites) throw new Error("full"); data[k] = String(v); },
  };
}
const NOW = new Date("2026-12-19T09:00:00Z");

test("first open starts a new game with 20 coins and sound on", () => {
  const r = loadSave(fakeStorage(), NOW);
  assert.equal(r.status, "new");
  assert.equal(r.canSave, true);
  assert.equal(r.save.version, SAVE_VERSION);
  assert.equal(r.save.puppy, null);
  assert.equal(r.save.wallet.coins, 20);
  assert.deepEqual(r.save.settings, { sound: true, music: true });
});

test("a saved game comes back exactly the same", () => {
  const s = fakeStorage();
  const game = newSave(NOW);
  game.wallet.coins = 33;
  assert.equal(writeSave(s, game), true);
  const r = loadSave(s, NOW);
  assert.equal(r.status, "loaded");
  assert.deepEqual(r.save, game);
});

test("if a save fails, the old save stays untouched", () => {
  const old = JSON.stringify(newSave(NOW));
  const s = fakeStorage({ [SAVE_KEY]: old }, { failWrites: true });
  const game = newSave(NOW);
  game.wallet.coins = 99;
  assert.equal(writeSave(s, game), false);
  assert.equal(s.data[SAVE_KEY], old);
});

test("unreadable saved data is kept aside, never deleted", () => {
  for (const junk of ["{not json", "null", "[]", '{"version":1}', '{"version":"1"}']) {
    const s = fakeStorage({ [SAVE_KEY]: junk });
    const r = loadSave(s, NOW);
    assert.equal(r.status, "recovered", junk);
    assert.equal(r.canSave, true);
    assert.equal(s.data[`${BROKEN_KEY}.${NOW.toISOString()}`], junk);
    assert.equal(r.save.puppy, null);
  }
});

test("if the copy can't be kept aside, the game won't overwrite the original", () => {
  const s = fakeStorage({ [SAVE_KEY]: "{broken" }, { failWrites: true });
  const r = loadSave(s, NOW);
  assert.equal(r.status, "recovered");
  assert.equal(r.canSave, false);
  assert.equal(s.data[SAVE_KEY], "{broken");
});

test("a save from a newer version is used but never overwritten", () => {
  const newer = { ...newSave(NOW), version: SAVE_VERSION + 1 };
  const r = loadSave(fakeStorage({ [SAVE_KEY]: JSON.stringify(newer) }), NOW);
  assert.equal(r.status, "newer");
  assert.equal(r.canSave, false);
});

test("blocked storage doesn't crash the game", () => {
  const r = loadSave(fakeStorage({}, { failReads: true }), NOW);
  assert.equal(r.status, "unavailable");
  assert.equal(r.canSave, false);
});

test("if the browser refuses storage, the game says it can't save (never pretends to)", () => {
  const refused = openSave(() => { throw new Error("SecurityError"); }, NOW);
  assert.equal(refused.status, "unavailable");
  assert.equal(refused.canSave, false);
  const missing = openSave(() => null, NOW);
  assert.equal(missing.status, "unavailable");
  assert.equal(missing.canSave, false);
  const ok = openSave(() => fakeStorage(), NOW);
  assert.equal(ok.status, "new");
  assert.equal(ok.canSave, true);
});

test("a second unreadable save gets its own copy: the first copy is never overwritten", () => {
  const s = fakeStorage({ [SAVE_KEY]: "{first bad" });
  loadSave(s, NOW);
  s.data[SAVE_KEY] = "{second bad";
  loadSave(s, NOW);                                   // same moment
  s.data[SAVE_KEY] = "{third bad";
  loadSave(s, new Date("2026-12-20T09:00:00Z"));      // next day
  const copies = Object.keys(s.data).filter((k) => k.startsWith(BROKEN_KEY)).map((k) => s.data[k]);
  assert.deepEqual(copies.sort(), ["{first bad", "{second bad", "{third bad"]);
});

test("keepCopy puts a whole save aside under its own name and never overwrites an earlier copy", () => {
  const s = fakeStorage();
  const game = newSave(NOW);
  assert.equal(keepCopy(s, game, NOW), true);
  assert.equal(keepCopy(s, { ...game, wallet: { coins: 5 } }, NOW), true);
  const copies = Object.keys(s.data).filter((k) => k.startsWith(BROKEN_KEY));
  assert.equal(copies.length, 2);
  assert.deepEqual(JSON.parse(s.data[copies[0]]), game);
  assert.equal(keepCopy(fakeStorage({}, { failWrites: true }), game, NOW), false);
});
