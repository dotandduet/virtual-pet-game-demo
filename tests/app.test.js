// Checks on app.js in a pretend page (no browser needed). Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { openGame, memoryStorage } from "./fake-page.js";
import { SAVE_KEY, BROKEN_KEY, newSave } from "../app/save.js";
import { coatOf, collarShape } from "../app/pets.js";

// The game's message timers shouldn't keep the test run waiting.
const realSetTimeout = globalThis.setTimeout;
globalThis.setTimeout = (fn, ms) => { const t = realSetTimeout(fn, ms); t.unref?.(); return t; };

const saved = (s) => JSON.parse(s.data[SAVE_KEY]);
const NOW = new Date("2026-12-19T09:00:00Z");
const PUPPY = { breed: "labrador", coat: "chocolate", size: "small", collar: "none", name: "Pip", madeAt: NOW.toISOString() };

// ---------- Build step 1 ----------

test("if Safari refuses storage, the game shows the 'won't save' message", async () => {
  const g = await openGame(() => { throw new Error("SecurityError"); });
  assert.match(g.$("toast").textContent, /won't let the game save/);
});

test("first open saves the new game straight away and shows Welcome", async () => {
  const s = memoryStorage();
  const g = await openGame(() => s);
  assert.equal(Object.keys(s.data).length, 1);
  assert.equal(saved(s).wallet.coins, 20);
  assert.equal(g.$("toast").textContent, "", "no message on a normal first open");
  assert.deepEqual(g.screen(), ["s-welcome"]);
});

test("if the game can read but not write (phone full), the first save shows the 'won't save' message", async () => {
  const g = await openGame(() => memoryStorage({}, { failWrites: true }));
  assert.match(g.$("toast").textContent, /won't let the game save/);
});

// ---------- Build step 2: puppy maker ----------

test("making a puppy: 5 steps, then Home, and the puppy is saved", async () => {
  const s = memoryStorage();
  const g = await openGame(() => s);
  g.$("makeBtn").click();
  assert.deepEqual(g.screen(), ["s-maker"]);
  assert.equal(g.$("steplab").textContent, "Step 1 of 5");
  assert.equal(g.$("makerTitle").textContent, "Pick a breed");
  assert.deepEqual(g.options().map((b) => b.textContent), ["CavalierSilky floppy ears", "LabradorSoft round ears", "HuskyPointy ears, blue eyes"]);

  g.option("husky").click();
  assert.equal(g.option("husky").getAttribute("aria-pressed"), "true");
  assert.equal(g.option("cavalier").getAttribute("aria-pressed"), "false");
  g.$("next").click();
  assert.equal(g.$("makerTitle").textContent, "Pick a coat colour");
  assert.deepEqual(g.options().map((b) => b.textContent), ["Grey", "Black and white", "Red"]);
  g.option("red").click();
  g.$("next").click();
  assert.deepEqual(g.options().map((b) => b.textContent), ["Small", "Medium", "Big"]);
  g.option("big").click();
  g.$("next").click();
  assert.equal(g.options().length, 9, "No collar and 8 colours");
  assert.equal(g.option("none").getAttribute("aria-label"), "No collar");
  g.option("teal").click();
  assert.equal(g.$("collarName").textContent, "Teal");
  g.$("next").click();
  assert.equal(g.$("makerTitle").textContent, "Name your puppy");
  assert.equal(g.$("next").disabled, true);

  g.type("Luna!");
  assert.match(g.$("nameErr").textContent, /only/);
  assert.equal(g.$("next").disabled, true);
  g.type("  Luna ");
  assert.equal(g.$("nameErr").textContent, "");
  assert.equal(g.$("next").textContent, "Meet Luna!");
  g.$("next").click();

  assert.deepEqual(g.screen(), ["s-home"]);
  assert.equal(g.$("homeName").textContent, "Luna");
  const p = saved(s);
  assert.deepEqual({ ...p.puppy, madeAt: "x" }, { breed: "husky", coat: "red", size: "big", collar: "teal", name: "Luna", madeAt: "x" });
  assert.equal(p.levels.fullness, 80);
  assert.equal(p.levels.happiness, 80);
  assert.equal(p.maker, null, "the half-made puppy is cleared once it's made");
});

test("the preview shows the right picture and size, with the collar fitted to that picture", async () => {
  const g = await openGame(() => memoryStorage());
  g.$("makeBtn").click();
  const pup = () => g.$("makerStage").firstElementChild;
  const img = () => pup().find((e) => e.tagName === "IMG");
  const collar = () => pup().find((e) => e.classList.contains("collar"));
  const tag = () => collar().find((e) => e.classList.contains("tag"));
  const clipId = () => collar().innerHTML.match(/<clipPath id="([^"]+)"/)[1];
  assert.equal(img().getAttribute("src"), "img/cavalier-v1.webp");
  assert.equal(pup().style.transform, "scale(0.9)");
  assert.equal(pup().getAttribute("aria-label"), "Ruby and white Cavalier, medium, red collar");

  // The collar is inside the puppy, so Size scales it with the picture.
  assert.equal(collar().parent, pup());
  assert.ok(collar().classList.contains("col-red"), "colour comes from the style sheet");
  // Masked to the puppy's own outline, using the same picture.
  assert.equal(collar().style.maskImage, 'url("img/cavalier-v1.webp")');
  assert.equal(collar().style.webkitMaskImage, 'url("img/cavalier-v1.webp")');
  // Band, edge lines and trim are this picture's fit (pets.js).
  const s = collarShape(coatOf({ breed: "cavalier", coat: "ruby-white" }).collar);
  for (const d of [s.band, s.top, s.bottom]) assert.ok(collar().innerHTML.includes(`d="${d}"`), d);
  assert.match(collar().innerHTML, /<path d="[^"]+Z" fill="currentColor"\/>/, "band takes the class's colour");
  assert.match(collar().innerHTML, /<rect x="24" y="0" width="50" height="100"\/>/, "trimmed under the ears");
  assert.ok(collar().innerHTML.includes(`clip-path="url(#${clipId()})"`));
  assert.deepEqual([tag().style.left, tag().style.top, tag().style.width, tag().style.marginTop],
    ["47.097%", "56.72%", "3.805%", "-1.9025%"]);
  const firstClip = clipId();

  // Another coat of the same breed has its own fit.
  g.$("next").click();
  g.option("black-tan").click();
  assert.equal(collar().style.maskImage, 'url("img/cavalier-black-tan-v1.webp")');
  assert.ok(collar().innerHTML.includes(`d="${collarShape(coatOf({ breed: "cavalier", coat: "black-tan" }).collar).band}"`));
  assert.match(collar().innerHTML, /<rect x="23" y="0" width="52" height="100"\/>/);
  assert.notEqual(clipId(), firstClip, "each drawing has its own clip id");
  g.$("back").click();

  g.option("husky").click();
  assert.equal(img().getAttribute("src"), "img/husky-v1.webp");
  assert.ok(collar().innerHTML.includes('d="M13 58 Q45 69 73 58 L73 61.4 Q45 72.4 13 61.4Z"'));
  assert.match(collar().innerHTML, /<rect x="0" y="0" width="100" height="100"\/>/, "Husky isn't trimmed");
  assert.deepEqual([tag().style.left, tag().style.top, tag().style.width], ["41.273%", "66.39%", "5.453%"]);
  g.$("next").click(); g.$("next").click();
  g.option("small").click();
  assert.equal(pup().style.transform, "scale(0.8)");
  assert.equal(collar().parent, pup(), "the collar shrinks with the picture");
  g.$("next").click();
  g.option("teal").click();
  assert.ok(collar().classList.contains("col-teal"));
  assert.ok(!collar().classList.contains("col-red"));
  g.option("none").click();
  assert.equal(collar(), null, "No collar draws no collar");
  assert.equal(pup().find((e) => e.classList.contains("tag")), null, "and no tag");
  assert.equal(pup().getAttribute("aria-label"), "Grey Husky, small, no collar");
});

test("no inline style attribute in any markup the game makes (the privacy lock would block it)", async () => {
  const g = await openGame(() => memoryStorage());
  const check = () => {
    for (const root of g.page.roots.values()) for (const e of root.all()) {
      assert.doesNotMatch(e.innerHTML, /style\s*=/i, `${e.tagName} markup`);
      assert.equal(e.getAttribute("style"), null, `${e.tagName} has no style attribute`);
    }
  };
  g.$("makeBtn").click();
  check(); // the preview with its collar
  g.$("surprise").click(); // jumps to the name step with a full puppy
  check();
  g.$("next").click(); // Home, with the pattable puppy and its collar
  assert.deepEqual(g.screen(), ["s-home"]);
  assert.ok(g.$("homeStage").find((e) => e.classList.contains("collar")), "Home's puppy wears its collar");
  check();
});

test("changing breed goes back to that breed's first coat", async () => {
  const g = await openGame(() => memoryStorage());
  g.$("makeBtn").click();
  g.$("next").click();
  g.option("black-tan").click();
  g.$("back").click();
  g.option("labrador").click();
  g.$("next").click();
  assert.equal(g.option("golden").getAttribute("aria-pressed"), "true");
});

test("Surprise me fills every step and jumps to the name, which can still be changed", async () => {
  const s = memoryStorage();
  const g = await openGame(() => s, { random: () => 0.5 });
  g.$("makeBtn").click();
  g.$("surprise").click();
  assert.equal(g.$("makerTitle").textContent, "Name your puppy");
  assert.ok(g.$("nameIn").value.length > 0);
  assert.equal(g.$("next").disabled, false);
  assert.equal(g.$("next").textContent, `Meet ${g.$("nameIn").value}!`);
  const c = saved(s).maker.choices;
  assert.notEqual(c.collar, "none");
  g.type("Bear");
  g.$("next").click();
  assert.equal(saved(s).puppy.name, "Bear");
});

test("closing halfway: choices are kept and the game carries on from the same step", async () => {
  const s = memoryStorage();
  let g = await openGame(() => s);
  g.$("makeBtn").click();
  g.option("labrador").click();
  g.$("next").click(); g.$("next").click(); g.$("next").click();
  g.option("pink").click();
  g = await openGame(() => s);
  assert.deepEqual(g.screen(), ["s-maker"]);
  assert.equal(g.$("makerTitle").textContent, "Pick a collar");
  assert.equal(g.option("pink").getAttribute("aria-pressed"), "true");
  g.$("back").click(); g.$("back").click(); g.$("back").click();
  assert.equal(g.option("labrador").getAttribute("aria-pressed"), "true");
  // Back on step 1 goes to Welcome; Make your puppy carries on with the same choices.
  assert.equal(g.$("back").textContent, "Start");
  g.$("back").click();
  assert.deepEqual(g.screen(), ["s-welcome"]);
  g.$("makeBtn").click();
  assert.equal(g.option("labrador").getAttribute("aria-pressed"), "true");
});

// ---------- Build step 2: Home ----------

test("reopening with a puppy goes straight to Home", async () => {
  const save = { ...newSave(NOW), puppy: PUPPY, levels: { fullness: 70, happiness: 45, updatedAt: NOW.toISOString() } };
  const g = await openGame(() => memoryStorage({ [SAVE_KEY]: JSON.stringify(save) }));
  assert.deepEqual(g.screen(), ["s-home"]);
  assert.equal(g.$("homeName").textContent, "Pip");
  assert.equal(g.$("coinNum").textContent, "20");
  assert.equal(g.$("coins").getAttribute("aria-label"), "20 coins");
  assert.equal(g.$("fullNum").textContent, "70");
  assert.equal(g.$("fullFill").style.width, "70%");
  assert.equal(g.$("happyTrack").getAttribute("aria-valuetext"), "45 out of 100, low");
  assert.ok(g.$("happyBar").classList.contains("low"), "a low level turns the bar orange");
  const pup = g.$("homeStage").firstElementChild;
  assert.equal(pup.tagName, "BUTTON");
  assert.equal(pup.getAttribute("aria-label"), "Pip, Chocolate Labrador. Double tap to pat.");
  assert.equal(pup.find((e) => e.tagName === "IMG").getAttribute("src"), "img/labrador-chocolate-v1.webp");
});

test("an old build-1 save with no puppy still opens, on Welcome", async () => {
  const old = JSON.stringify(newSave(NOW)); // build 1 saves have puppy, maker and levels all null
  const s = memoryStorage({ [SAVE_KEY]: old });
  const g = await openGame(() => s);
  assert.deepEqual(g.screen(), ["s-welcome"]);
  assert.equal(g.$("toast").textContent, "");
  assert.equal(s.data[SAVE_KEY], old, "opening doesn't change it");
});

test("patting the puppy: heart, bubble, hop and +5 happiness, saved", async () => {
  const s = memoryStorage({ [SAVE_KEY]: JSON.stringify({ ...newSave(NOW), puppy: PUPPY, levels: { fullness: 80, happiness: 97, updatedAt: NOW.toISOString() } }) });
  const g = await openGame(() => s);
  const pup = g.$("homeStage").firstElementChild;
  pup.click();
  assert.equal(g.$("happyNum").textContent, "100");
  assert.equal(saved(s).levels.happiness, 100);
  assert.ok(g.$("homeStage").find((e) => e.classList.contains("heart")), "a heart pops up");
  assert.ok(pup.classList.contains("hop"));
  assert.ok(g.$("bubble").textContent.length > 0);
  pup.click();
  assert.equal(saved(s).levels.happiness, 100, "never above 100");
});

test("Feed, Play, Shop and Settings say they come in a later build", async () => {
  const g = await openGame(() => memoryStorage({ [SAVE_KEY]: JSON.stringify({ ...newSave(NOW), puppy: PUPPY }) }));
  for (const [id, what] of [["feedBtn", "Feed"], ["playBtn", "Play"], ["shopBtn", "Shop"], ["gear", "Settings"]]) {
    g.$(id).click();
    assert.equal(g.$("toast").textContent, `${what} comes in a later build.`);
  }
});

test("a saved puppy that can't be read is kept aside as a copy, then the game starts on Welcome", async () => {
  const bad = { ...newSave(NOW), puppy: { ...PUPPY, breed: "poodle" } };
  const s = memoryStorage({ [SAVE_KEY]: JSON.stringify(bad) });
  const g = await openGame(() => s);
  assert.deepEqual(g.screen(), ["s-welcome"]);
  assert.match(g.$("toast").textContent, /couldn't be read, so a copy was kept/);
  const copies = Object.keys(s.data).filter((k) => k.startsWith(BROKEN_KEY));
  assert.equal(copies.length, 1);
  assert.equal(JSON.parse(s.data[copies[0]]).puppy.breed, "poodle");
});

// ---------- Review of build step 2, finding 1 ----------

test("if the copy of an unreadable puppy can't be stored, the game doesn't claim it was kept", async () => {
  const bad = JSON.stringify({ ...newSave(NOW), puppy: { ...PUPPY, breed: "poodle" } });
  const s = memoryStorage({ [SAVE_KEY]: bad }, { failWrites: true });
  const g = await openGame(() => s);
  assert.deepEqual(g.screen(), ["s-welcome"]);
  assert.equal(g.$("toast").textContent, "Your saved game couldn't be read. It was left as it is, so this game won't save.");
  assert.deepEqual(Object.keys(s.data), [SAVE_KEY], "no copy was stored");
  assert.equal(s.data[SAVE_KEY], bad, "the old save is left exactly as it was");
});

test("if a whole unreadable save can't be copied, the game doesn't claim it was kept", async () => {
  const s = memoryStorage({ [SAVE_KEY]: "{broken" }, { failWrites: true });
  const g = await openGame(() => s);
  assert.doesNotMatch(g.$("toast").textContent, /copy was kept/);
  assert.match(g.$("toast").textContent, /left as it is, so this game won't save/);
  assert.equal(s.data[SAVE_KEY], "{broken");
});

test("a newer version's puppy is kept as it is, and no puppy can be made that would never save", async () => {
  const newer = JSON.stringify({ ...newSave(NOW), version: 2, puppy: { ...PUPPY, breed: "poodle" },
    maker: { step: 2, choices: { breed: "husky", coat: "red", size: "big", collar: "red", name: "" } } });
  const s = memoryStorage({ [SAVE_KEY]: newer });
  const g = await openGame(() => s);
  assert.deepEqual(g.screen(), ["s-welcome"], "not the half-made maker either");
  assert.equal(g.$("toast").textContent, "Close and reopen the game to get the latest version.");
  g.$("makeBtn").click();
  assert.deepEqual(g.screen(), ["s-welcome"]);
  assert.equal(g.$("toast").textContent, "Close and reopen the game to get the latest version.");
  assert.deepEqual(Object.keys(s.data), [SAVE_KEY], "no copy made");
  assert.equal(s.data[SAVE_KEY], newer, "the newer save is never changed");
});

test("a newer version's puppy that this version can show still opens on Home, unchanged", async () => {
  const newer = JSON.stringify({ ...newSave(NOW), version: 2, puppy: PUPPY });
  const s = memoryStorage({ [SAVE_KEY]: newer });
  const g = await openGame(() => s);
  assert.deepEqual(g.screen(), ["s-home"]);
  g.$("homeStage").firstElementChild.click();
  assert.equal(s.data[SAVE_KEY], newer);
});

// ---------- Review of build step 2, finding 4 ----------

test("VoiceOver hears 'Back to start' on step 1, and plain 'Back' after that", async () => {
  const g = await openGame(() => memoryStorage());
  g.$("makeBtn").click();
  assert.equal(g.$("back").getAttribute("aria-label"), "Back to start");
  g.$("next").click();
  assert.equal(g.$("back").textContent, "Back");
  assert.equal(g.$("back").getAttribute("aria-label"), null, "the visible word is read");
  g.$("back").click();
  assert.equal(g.$("back").getAttribute("aria-label"), "Back to start");
});
