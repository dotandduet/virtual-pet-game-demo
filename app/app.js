// Build step 1: Welcome screen, saving, offline and Home Screen icon.
import { puppy } from "./puppy.js";
import { loadSave, writeSave } from "./save.js";

const $ = (id) => document.getElementById(id);

let storage = null;
try { storage = window.localStorage; } catch { storage = null; }

const memoryOnly = { getItem: () => null, setItem: () => { throw new Error("no storage"); } };
const game = loadSave(storage || memoryOnly, new Date());

function save() {
  if (!game.canSave) return false;
  return writeSave(storage, game.save);
}

let toastTimer;
function toast(text, ms = 3200) {
  const t = $("toast");
  t.textContent = text;
  t.classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("on"), ms);
}

// Welcome screen: the same puppy as the approved mockup.
const pupHolder = $("welcomePup");
pupHolder.innerHTML = puppy({ breed: 0, coat: 0, eye: 0, ear: 0, size: 2, collar: 0, pers: 0 }, "happy", 240);
pupHolder.firstElementChild.classList.add("idle");

$("makeBtn").addEventListener("click", () => {
  // The puppy maker is build step 2.
  toast("The puppy maker comes in the next build!");
});

// First open: save the new game straight away.
if (game.status === "new") save();
if (game.status === "recovered") toast("Your saved game couldn't be read, so a copy was kept and a new game started.", 6000);
if (game.status === "newer") toast("Close and reopen the game to get the latest version.", 6000);
if (!game.canSave && game.status === "unavailable") toast("This browser won't let the game save. Try Safari, not private browsing.", 6000);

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
