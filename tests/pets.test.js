// Checks on the puppies' data and rules (app/pets.js). Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  BREEDS, SIZES, COLLARS, STEPS, NAMES, DEFAULT_CHOICES, choose, checkChoices, randomChoices,
  nameProblem, makePuppy, checkPuppy, puppyLabel, previewLabel, imageFor, newLevels, checkLevels,
  pat, checkMaker, coatOf, collarShape,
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

// ---------- Collar fit (one per picture, from the collar mockup the owner okayed) ----------

// A WebP picture's width and height, read from its header (no extra packages).
function webpSize(file) {
  const b = readFileSync(join(APP, file));
  assert.equal(b.toString("ascii", 12, 16), "VP8X", `${file} has a VP8X header`);
  return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
}
const inPct = (n) => Number.isFinite(n) && n >= 0 && n <= 100;

test("every coat's picture has its own collar fit, with numbers in range", () => {
  assert.equal(BREEDS.flatMap((b) => b.coats).length, 9);
  for (const b of BREEDS) {
    assert.equal(b.collar, undefined, `${b.name}: no old one-spot-per-breed collar`);
    for (const c of b.coats) {
      const f = c.collar, what = `${b.name} ${c.name}`;
      assert.ok(f, `${what} has a collar fit`);
      for (const p of [f.L, f.C, f.R]) {
        assert.equal(p.length, 2, what);
        assert.ok(p.every(inPct), `${what}: points are within the picture`);
      }
      assert.ok(f.L[0] < f.C[0] && f.C[0] < f.R[0], `${what}: L, C, R run left to right`);
      assert.ok(f.t > 0 && f.t <= 10, `${what}: thickness is a thin band`);
      assert.ok(Math.max(f.L[1], f.C[1], f.R[1]) + f.t <= 100, `${what}: band stays on the picture`);
      // The round tag only stays round if r matches the picture's real shape.
      const { w, h } = webpSize(`img/${c.img}.webp`);
      assert.ok(Math.abs(f.r - h / w) < 0.001, `${what}: r ${f.r} matches the picture (${(h / w).toFixed(4)})`);
    }
  }
});

test("each collar's visible range is sane and covers its middle", () => {
  for (const b of BREEDS) for (const c of b.coats) {
    const { clip, L, C, R } = c.collar, what = `${b.name} ${c.name}`;
    assert.equal(clip.length, 2, what);
    assert.ok(clip.every(inPct), `${what}: clip is within the picture`);
    assert.ok(clip[1] - clip[0] >= 40, `${what}: clip leaves most of the band showing`);
    assert.ok(clip[0] <= C[0] && C[0] <= clip[1], `${what}: the middle (and its tag) shows`);
    assert.ok(clip[0] <= L[0] + 1 && R[0] - 1 <= clip[1], `${what}: clip trims at most a sliver of each end`);
  }
  // Only the Cavalier is trimmed, where its ears hang over the collar ends.
  assert.deepEqual(BREEDS.map((b) => b.coats.every((c) => c.collar.clip[0] === 0 && c.collar.clip[1] === 100)),
    [false, true, true]);
});

test("the collar band is built from the fit, as in the mockup", () => {
  const s = collarShape(coatOf({ breed: "cavalier", coat: "ruby-white" }).collar);
  assert.equal(s.top, "M25 50.5 Q49 57.5 73 50.5");
  assert.equal(s.band, "M25 50.5 Q49 57.5 73 50.5 L73 53.7 Q49 60.7 25 53.7Z");
  assert.equal(s.bottom, "M25 53.7 Q49 60.7 73 53.7");
  assert.deepEqual(s.clip, [24, 74]);
  assert.deepEqual(s.tag, { left: 47.097, top: 56.72, size: 3.805 });

  const h = collarShape(coatOf({ breed: "husky", coat: "grey" }).collar);
  assert.equal(h.band, "M13 58 Q45 69 73 58 L73 61.4 Q45 72.4 13 61.4Z");
  assert.deepEqual(h.tag, { left: 41.273, top: 66.39, size: 5.453 });

  // For every picture, the top edge's curve passes through C at its middle,
  // the band is exactly t thick, and the tag sits centred under C.
  for (const b of BREEDS) for (const c of b.coats) {
    const f = c.collar, s2 = collarShape(f), what = `${b.name} ${c.name}`;
    const q = s2.top.match(/Q(\S+) (\S+)/).slice(1).map(Number);
    const mid = [0, 1].map((i) => 0.25 * f.L[i] + 0.5 * q[i] + 0.25 * f.R[i]);
    assert.ok(Math.abs(mid[0] - f.C[0]) < 0.01 && Math.abs(mid[1] - f.C[1]) < 0.01, `${what}: curve passes through C`);
    const nums = (d) => d.match(/-?\d+(\.\d+)?/g).map(Number);
    const [t0, b0] = [nums(s2.top), nums(s2.bottom)];
    // Same x values; every y value is t lower.
    t0.forEach((n, i) => assert.ok(Math.abs(b0[i] - n - (i % 2 ? f.t : 0)) < 0.001, `${what}: band is t thick`));
    assert.ok(Math.abs(s2.tag.left + s2.tag.size / 2 - f.C[0]) < 0.01, `${what}: tag is centred`);
    assert.ok(s2.tag.top > f.C[1] && s2.tag.top < f.C[1] + f.t, `${what}: tag hangs from the band`);
  }
  // A changed fit changes the band (it isn't fixed text).
  const moved = collarShape({ ...coatOf({ breed: "husky", coat: "grey" }).collar, t: 5 });
  assert.equal(moved.bottom, "M13 63 Q45 74 73 63");
});

test("names can't use the × and ÷ signs, but accented letters next to them still work (review of build step 2, finding 5)", () => {
  for (const bad of ["Rex\u00D7", "\u00F7Bo", "A\u00D7B"]) assert.match(nameProblem(bad), /only/, bad);
  for (const ok of ["\u00D6la", "\u00D8ystein", "Zo\u00EB", "\u00F8", "Chlo\u00E9", "\u00C0\u00FF\u017F"]) assert.equal(nameProblem(ok), "", ok);
});

// The collar fits the owner okayed in the collar mockup (ai-videos/pets/collar-fit.json,
// copied here so the check never reads outside the repo).
const OKAYED_COLLAR_FITS = {
  "cavalier-v1": { L: [25, 50.5], C: [49, 54], R: [73, 50.5], t: 3.2, clip: [24, 74] },
  "cavalier-tricolour-v1": { L: [25, 50.5], C: [49, 54], R: [73, 50.5], t: 3.2, clip: [24, 74] },
  "cavalier-black-tan-v1": { L: [25, 52], C: [48, 55.5], R: [73, 52], t: 3.2, clip: [23, 75] },
  "labrador-v1": { L: [20, 51.5], C: [46, 57.5], R: [72, 51.5], t: 3.4, clip: [0, 100] },
  "labrador-chocolate-v1": { L: [20, 51.5], C: [46, 57.5], R: [72, 51.5], t: 3.4, clip: [0, 100] },
  "labrador-black-v1": { L: [20, 51.5], C: [46, 57.5], R: [72, 51.5], t: 3.4, clip: [0, 100] },
  "husky-v1": { L: [13, 58], C: [44, 63.5], R: [73, 58], t: 3.4, clip: [0, 100] },
  "husky-black-white-v1": { L: [13, 58], C: [44, 63.5], R: [73, 58], t: 3.4, clip: [0, 100] },
  "husky-red-v1": { L: [13, 58], C: [44, 63.5], R: [73, 58], t: 3.4, clip: [0, 100] },
};

test("each of the 9 pictures keeps the collar fit the owner okayed in the mockup", () => {
  const fits = Object.fromEntries(BREEDS.flatMap((b) => b.coats.map((c) => {
    const { L, C, R, t, clip } = c.collar;
    return [c.img, { L, C, R, t, clip }];
  })));
  assert.deepEqual(fits, OKAYED_COLLAR_FITS);
});
