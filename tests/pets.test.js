// Checks on the puppies' data and rules (app/pets.js). Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  BREEDS, SIZES, COLLARS, STEPS, NAMES, DEFAULT_CHOICES, choose, checkChoices, randomChoices,
  nameProblem, makePuppy, checkPuppy, puppyLabel, previewLabel, imageFor, newLevels, checkLevels,
  pat, checkMaker,
} from "../app/pets.js";

const APP = join(dirname(fileURLToPath(import.meta.url)), "..", "app");
const NOW = new Date("2026-12-19T09:00:00Z");

test("3 breeds with the okayed names, each with 3 coats that have a picture", () => {
  assert.deepEqual(BREEDS.map((b) => b.name), ["Cavalier", "Labrador", "Husky"]);
  assert.deepEqual(BREEDS.map((b) => b.coats.map((c) => c.name)), [
    ["Ruby and white", "Tricolour", "Black and tan"],
    ["Golden", "Chocolate", "Black"],
    ["Grey", "Black and white", "Red"],
  ]);
  for (const b of BREEDS) for (const c of b.coats) {
    assert.ok(existsSync(join(APP, imageFor({ breed: b.id, coat: c.id }))), `${b.name} ${c.name} picture`);
  }
});

test("5 maker steps; sizes scale 0.8, 0.9, 1; No collar plus 8 colours", () => {
  assert.deepEqual(STEPS.map((s) => s.id), ["breed", "coat", "size", "collar", "name"]);
  assert.deepEqual(SIZES.map((s) => [s.name, s.scale]), [["Small", 0.8], ["Medium", 0.9], ["Big", 1]]);
  assert.equal(COLLARS[0].name, "No collar");
  assert.equal(COLLARS.length, 9);
});

test("changing breed goes back to that breed's first coat", () => {
  let c = choose(DEFAULT_CHOICES, "coat", "tricolour");
  assert.equal(c.coat, "tricolour");
  c = choose(c, "breed", "husky");
  assert.equal(c.breed, "husky");
  assert.equal(c.coat, "grey");
  c = choose(c, "coat", "red");
  assert.equal(imageFor(c), "img/husky-red-v1.webp");
});

test("unknown or mismatched saved choices go back to safe starting values", () => {
  assert.deepEqual(checkChoices(null), { ...DEFAULT_CHOICES });
  const c = checkChoices({ breed: "poodle", coat: "red", size: "huge", collar: "gold", name: 7 });
  assert.deepEqual(c, { ...DEFAULT_CHOICES });
  assert.equal(checkChoices({ breed: "labrador", coat: "tricolour" }).coat, "golden");
  assert.equal(checkChoices({ name: "x".repeat(40) }).name.length, 12);
});

test("name rules: 1 to 12 characters, letters, numbers, spaces, - and ' only", () => {
  for (const ok of ["Biscuit", "Mr Biscuit", "O'Malley", "O\u2019Malley", "Rex-2", "  Zoë  ", "Abcdefghijkl"]) {
    assert.equal(nameProblem(ok), "", ok);
  }
  assert.equal(nameProblem(""), "Give your puppy a name.");
  assert.equal(nameProblem("   "), "Give your puppy a name.");
  for (const bad of ["Pup\u{1F436}", "<b>", "a/b", "Rex!"]) assert.match(nameProblem(bad), /only/, bad);
  assert.match(nameProblem("Abcdefghijklm"), /Up to 12/);
});

test("making a puppy trims the name and refuses a bad one", () => {
  const p = makePuppy({ ...DEFAULT_CHOICES, name: "  Biscuit " }, NOW);
  assert.deepEqual(p, { breed: "cavalier", coat: "ruby-white", size: "medium", collar: "red", name: "Biscuit", madeAt: NOW.toISOString() });
  assert.equal(makePuppy({ ...DEFAULT_CHOICES, name: "" }, NOW), null);
  assert.deepEqual(checkPuppy(p), p);
});

test("a saved puppy that can't be used is refused, not guessed at", () => {
  const good = makePuppy({ ...DEFAULT_CHOICES, name: "Biscuit" }, NOW);
  for (const bad of [null, [], "dog", { ...good, breed: "poodle" }, { ...good, coat: "golden" },
    { ...good, size: 3 }, { ...good, collar: "gold" }, { ...good, name: "" }, { ...good, name: 5 }]) {
    assert.equal(checkPuppy(bad), null, JSON.stringify(bad));
  }
  assert.deepEqual(checkPuppy({ ...good, collar: "none" }).collar, "none");
});

test("Surprise me always gives a full, valid puppy with a collar colour and a listed name", () => {
  for (const r of [0, 0.25, 0.5, 0.75, 0.9999, 1]) {
    const c = randomChoices(() => r);
    assert.deepEqual(checkChoices(c), c);
    assert.notEqual(c.collar, "none");
    assert.ok(NAMES.includes(c.name));
    assert.ok(makePuppy(c, NOW));
  }
  const seen = new Set();
  for (let i = 0; i < 300; i++) seen.add(imageFor(randomChoices()));
  assert.equal(seen.size, 9, "every picture can come up");
});

test("VoiceOver labels for the puppy and the preview", () => {
  assert.equal(puppyLabel({ breed: "husky", coat: "black-white", name: "Luna" }), "Luna, Black and white Husky");
  assert.equal(previewLabel({ ...DEFAULT_CHOICES, size: "big", collar: "none" }), "Ruby and white Cavalier, big, no collar");
  assert.equal(previewLabel(DEFAULT_CHOICES), "Ruby and white Cavalier, medium, red collar");
});

test("levels start at 80 and 80; a pat adds 5 happiness, never above 100", () => {
  const l = newLevels(NOW);
  assert.deepEqual(l, { fullness: 80, happiness: 80, updatedAt: NOW.toISOString() });
  assert.equal(pat(l).happiness, 85);
  assert.equal(pat(l).fullness, 80);
  assert.equal(pat({ ...l, happiness: 98 }).happiness, 100);
  assert.deepEqual(checkLevels(null, NOW), l);
  assert.deepEqual(checkLevels({ fullness: 300, happiness: "x", updatedAt: 1 }, NOW), { fullness: 100, happiness: 80, updatedAt: NOW.toISOString() });
});

test("a half-made puppy carries on from the same step", () => {
  assert.equal(checkMaker(null), null);
  assert.deepEqual(checkMaker({ step: 3, choices: { breed: "labrador", coat: "black", size: "small", collar: "none", name: "Pip" } }),
    { step: 3, choices: { breed: "labrador", coat: "black", size: "small", collar: "none", name: "Pip" } });
  assert.equal(checkMaker({ step: 9, choices: {} }).step, 0);
});
