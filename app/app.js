// Build step 2: puppy maker and Home, using the picture puppies.
// Build step 1: Welcome screen, saving, offline and Home Screen icon.
import {
  BREEDS, SIZES, COLLARS, STEPS, NAME_MAX, DEFAULT_CHOICES, breedOf, sizeOf, collarOf,
  imageFor, choose, checkMaker, checkPuppy, checkLevels, randomChoices, nameProblem,
  cleanName, makePuppy, newLevels, pat, puppyLabel, previewLabel,
} from "./pets.js";
import { openSave, writeSave, keepCopy } from "./save.js";

const $ = (id) => document.getElementById(id);

// If the browser refuses storage, status is "unavailable" and nothing is saved.
const now = new Date();
const game = openSave(() => window.localStorage, now);

function save() {
  if (!game.canSave) return false;
  return writeSave(game.storage, game.save);
}

let toastTimer;
function toast(text, ms = 3200) {
  const t = $("toast");
  t.textContent = text;
  t.classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("on"), ms);
}

const CANT_SAVE = "This browser won't let the game save. Turn off private browsing, or try another browser.";
const UNREADABLE = "Your saved game couldn't be read, so a copy was kept and a new game started.";

// Small helper to make an element. Colours and positions are never written
// into the page as text: the privacy lock (CSP) would block them.
function make(tag, { cls, text, attrs } = {}, ...kids) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  for (const [k, v] of Object.entries(attrs ?? {})) e.setAttribute(k, v);
  if (kids.length) e.append(...kids);
  return e;
}

// ---------- The puppy picture on its rug, with the collar on top ----------

const COLLAR_SVG = '<svg viewBox="0 0 100 30" aria-hidden="true" focusable="false">' +
  '<path d="M4 6 Q50 26 96 6 L96 14 Q50 34 4 14Z" fill="currentColor" stroke="rgba(0,0,0,.18)" stroke-width="1"/>' +
  '<circle cx="50" cy="25" r="5.5" fill="#F5C518" stroke="#D4A400" stroke-width="1.2"/></svg>';

// pattable: Home's puppy is a button you tap to pat; the maker's is a picture.
function puppyEl(c, pattable) {
  const breed = breedOf(c.breed), spot = breed.collar, collar = collarOf(c.collar);
  const pup = make(pattable ? "button" : "div", { cls: "pup" });
  if (pattable) {
    pup.type = "button";
    pup.setAttribute("aria-label", `${puppyLabel(c)}. Double tap to pat.`);
  } else {
    pup.setAttribute("role", "img");
    pup.setAttribute("aria-label", previewLabel(c));
  }
  pup.style.transform = `scale(${sizeOf(c.size).scale})`;
  pup.append(make("span", { cls: "rug" })); // spans: a button may only hold inline parts
  const img = make("img", { attrs: { src: imageFor(c), alt: "", draggable: "false" } });
  pup.append(img);
  if (collar.id !== "none") {
    const band = make("span", { cls: `collar col-${collar.id}` });
    band.style.left = `${spot.x - spot.w / 2}%`;
    band.style.top = `${spot.y - 3}%`;
    band.style.width = `${spot.w}%`;
    band.innerHTML = COLLAR_SVG;
    pup.append(band);
  }
  return pup;
}

// A small hop. Reduce Motion turns the animation off in styles.css.
function hop(stageId) {
  const p = $(stageId).firstElementChild;
  if (!p || !p.classList) return;
  p.classList.remove("hop");
  void p.offsetWidth; // restart the animation
  p.classList.add("hop");
}

// ---------- Screens ----------

function show(screen) {
  for (const id of ["s-welcome", "s-maker", "s-home"]) $(id).hidden = id !== screen;
  window.scrollTo?.(0, 0);
}

// ---------- Puppy maker ----------

let maker = null; // { step, choices }
let optionButtons = []; // the current step's option buttons

function saveMaker() {
  game.save.maker = { step: maker.step, choices: { ...maker.choices } };
  save();
}

function startMaker(m) {
  maker = m;
  show("s-maker");
  renderStep();
}

function renderPreview() {
  $("makerStage").replaceChildren(puppyEl(maker.choices, false));
}

// Builds the choices for the current step. Called when the step changes.
function renderStep() {
  const { step, choices } = maker;
  const s = STEPS[step];
  $("steps").replaceChildren(...STEPS.map((_, i) => make("i", { cls: i <= step ? "on" : "" })));
  $("steplab").textContent = `Step ${step + 1} of ${STEPS.length}`;
  $("makerTitle").textContent = s.title;
  renderPreview();

  const opts = $("opts");
  optionButtons = [];
  if (s.id === "breed") {
    opts.replaceChildren(make("div", { cls: "opts" }, ...BREEDS.map((b) =>
      option("card", "breed", b.id, [make("img", { attrs: { src: imageFor({ breed: b.id }), alt: "" } }), b.name, make("small", { text: b.note })]))));
  } else if (s.id === "coat") {
    const b = breedOf(choices.breed);
    opts.replaceChildren(make("div", { cls: "opts" }, ...b.coats.map((c) =>
      option("card", "coat", c.id, [make("img", { attrs: { src: imageFor({ breed: b.id, coat: c.id }), alt: "" } }), c.name]))));
  } else if (s.id === "size") {
    opts.replaceChildren(make("div", { cls: "chips" }, ...SIZES.map((z) => option("chip", "size", z.id, [z.name]))));
  } else if (s.id === "collar") {
    opts.replaceChildren(
      make("div", { cls: "chips" }, ...COLLARS.map((c) => {
        const b = option(c.id === "none" ? "sw none" : `sw col-${c.id}`, "collar", c.id, []);
        b.setAttribute("aria-label", c.name);
        return b;
      })),
      make("p", { cls: "pickname", attrs: { id: "collarName", "aria-hidden": "true" } }));
  } else {
    const input = make("input", { cls: "field", attrs: {
      id: "nameIn", maxlength: String(NAME_MAX), autocomplete: "off", autocapitalize: "words",
      spellcheck: "false", enterkeyhint: "done", placeholder: "e.g. Biscuit", "aria-label": "Puppy's name",
      "aria-describedby": "nameErr" } });
    input.value = choices.name;
    input.addEventListener("input", () => {
      maker.choices = { ...maker.choices, name: input.value };
      saveMaker();
      updateName();
    });
    opts.replaceChildren(input, make("p", { cls: "err", attrs: { id: "nameErr", "aria-live": "polite" } }));
  }
  updatePressed();
  updateName();
  $("back").textContent = step === 0 ? "Start" : "Back";
}

// One option button. Tapping it picks it without rebuilding the step, so
// VoiceOver stays on the button that was tapped.
function option(cls, key, id, kids) {
  const b = make("button", { cls, attrs: { type: "button", "data-k": key, "data-v": id } }, ...kids);
  b.addEventListener("click", () => {
    maker.choices = choose(maker.choices, key, id);
    saveMaker();
    renderPreview();
    updatePressed();
    if (key !== "breed" && key !== "coat") hop("makerStage");
  });
  optionButtons.push(b);
  return b;
}

function updatePressed() {
  for (const b of optionButtons) {
    b.setAttribute("aria-pressed", String(maker.choices[b.getAttribute("data-k")] === b.getAttribute("data-v")));
  }
  const cn = $("collarName");
  if (cn && STEPS[maker.step].id === "collar") cn.textContent = collarOf(maker.choices.collar).name;
}

function updateName() {
  const next = $("next");
  if (STEPS[maker.step].id !== "name") {
    next.disabled = false;
    next.textContent = "Next";
    return;
  }
  const problem = nameProblem(maker.choices.name);
  // Only say what's wrong once something has been typed.
  $("nameErr").textContent = maker.choices.name && problem ? problem : "";
  next.disabled = !!problem;
  next.textContent = problem ? "Meet your puppy!" : `Meet ${cleanName(maker.choices.name)}!`;
}

function goStep(step) {
  maker.step = step;
  saveMaker();
  renderStep();
  window.scrollTo?.(0, 0);
  $("makerTitle").focus?.();
}

$("makeBtn").addEventListener("click", () => {
  // Carry on with any choices made before going back to Welcome.
  const kept = checkMaker(game.save.maker);
  startMaker(kept ?? { step: 0, choices: { ...DEFAULT_CHOICES } });
  saveMaker();
  $("makerTitle").focus?.();
});

$("next").addEventListener("click", () => {
  if (maker.step < STEPS.length - 1) return goStep(maker.step + 1);
  const puppy = makePuppy(maker.choices, new Date());
  if (!puppy) return updateName();
  game.save.puppy = puppy;
  game.save.levels = newLevels(new Date());
  game.save.maker = null;
  maker = null;
  if (!save() && game.status !== "newer") toast(CANT_SAVE, 6000);
  showHome(true);
});

$("back").addEventListener("click", () => {
  if (maker.step > 0) return goStep(maker.step - 1);
  // Back on the first step goes to Welcome; the choices so far are kept.
  show("s-welcome");
  $("makeBtn").focus?.();
});

$("surprise").addEventListener("click", () => {
  maker.choices = randomChoices();
  maker.step = STEPS.length - 1;
  saveMaker();
  renderStep();
  hop("makerStage");
  $("makerTitle").focus?.();
});

// ---------- Home ----------

const HAPPY_WORDS = ["*wag wag*", "Hehe!", "More pats!", "I love you!"];
let bubbleTimer;

function bubble(text) {
  const b = $("bubble");
  if (!b) return;
  b.textContent = text;
  b.classList.add("on");
  clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => b.classList.remove("on"), 1600);
}

function setBar(name, value) {
  $(`${name}Fill`).style.width = `${value}%`;
  $(`${name}Num`).textContent = String(value);
  const track = $(`${name}Track`);
  track.setAttribute("aria-valuenow", String(value));
  track.setAttribute("aria-valuetext", `${value} out of 100${value < 50 ? ", low" : ""}`);
  $(`${name}Bar`).classList.toggle("low", value < 50);
}

function renderLevels() {
  const { fullness, happiness } = game.save.levels;
  setBar("full", fullness);
  setBar("happy", happiness);
  const coins = Number.isFinite(game.save.wallet.coins) ? game.save.wallet.coins : 0;
  $("coinNum").textContent = String(coins);
  $("coins").setAttribute("aria-label", `${coins} ${coins === 1 ? "coin" : "coins"}`);
}

function showHome(greet) {
  const p = game.save.puppy;
  show("s-home");
  $("homeName").textContent = p.name;
  const pup = puppyEl(p, true);
  pup.addEventListener("click", patPuppy);
  $("homeStage").replaceChildren(pup, make("div", { cls: "bubble", attrs: { id: "bubble", "aria-live": "polite" } }));
  renderLevels();
  if (greet) {
    bubble(`Hi! I'm ${p.name}!`);
    hop("homeStage");
    $("homeName").focus?.();
  }
}

function patPuppy() {
  game.save.levels = pat(game.save.levels);
  save();
  renderLevels();
  const heart = make("div", { cls: "heart", text: "\u2764\uFE0F", attrs: { "aria-hidden": "true" } });
  heart.style.left = `${42 + Math.random() * 16}%`;
  heart.style.top = "35%";
  $("homeStage").append(heart);
  setTimeout(() => heart.remove(), 1000);
  bubble(HAPPY_WORDS[Math.floor(Math.random() * HAPPY_WORDS.length)]);
  hop("homeStage");
}

for (const [id, what] of [["feedBtn", "Feed"], ["playBtn", "Play"], ["shopBtn", "Shop"], ["gear", "Settings"]]) {
  $(id).addEventListener("click", () => toast(`${what} comes in a later build.`));
}

// ---------- Opening the game ----------

// A saved puppy that can't be used is kept aside as a copy, never deleted.
let unreadable = game.status === "recovered";
if (game.save.puppy !== null && game.save.puppy !== undefined) {
  const p = checkPuppy(game.save.puppy);
  if (p) {
    game.save.puppy = p;
    game.save.levels = checkLevels(game.save.levels, now);
  } else {
    if (game.canSave && !keepCopy(game.storage, game.save, now)) game.canSave = false;
    game.save.puppy = null;
    game.save.levels = null;
    unreadable = true;
  }
}

const halfMade = game.save.puppy ? null : checkMaker(game.save.maker);
if (game.save.puppy) showHome(false);
else if (halfMade) startMaker(halfMade);
else show("s-welcome");

// First open: save the new game straight away. Some browsers can read but
// not write (phone full, older private browsing), so if that first save
// fails, say so instead of failing quietly.
if (game.status === "new" && !save()) toast(CANT_SAVE, 6000);
if (unreadable) toast(UNREADABLE, 6000);
if (game.status === "newer") toast("Close and reopen the game to get the latest version.", 6000);
if (game.status === "unavailable") toast(CANT_SAVE, 6000);

// Save when the game goes to the background.
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") save();
});
window.addEventListener("pagehide", save);

// Ask the browser to keep the game's saved data (helps stop it being cleared).
if (navigator.storage && navigator.storage.persist) {
  navigator.storage.persist().catch(() => {});
}

// Keep a copy of the game on the phone so it works offline.
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
