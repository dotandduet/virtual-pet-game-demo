// Saving the game on this phone (docs/spec.md, "Data the app keeps").
// Everything lives in the browser's storage for the game's own web address.
// Nothing is ever sent anywhere.

export const SAVE_KEY = "virtual-pet-game.save";
export const BROKEN_KEY = "virtual-pet-game.save.unreadable";
export const SAVE_VERSION = 1;

// A brand-new game: no puppy yet, 20 starting coins, sound and music on.
export function newSave(now) {
  return {
    version: SAVE_VERSION,
    createdAt: now.toISOString(),
    puppy: null,   // { breed, coat, size, collar, name, madeAt } once made (app/pets.js)
    maker: null,   // puppy maker in progress: { step, choices }
    levels: null,  // { fullness, happiness, updatedAt }, set when the puppy is made
    wallet: { coins: 20, earnedToday: 0, day: null },
    bag: { treats: { biscuit: 0, bone: 0, pupcake: 0 }, toys: [] },
    settings: { sound: true, music: true },
  };
}

// A free name for a copy of unreadable data, e.g.
// "virtual-pet-game.save.unreadable.2026-12-19T09:00:00.000Z".
function brokenKeyFor(storage, now) {
  const base = `${BROKEN_KEY}.${now.toISOString()}`;
  let key = base;
  for (let n = 2; storage.getItem(key) !== null; n++) key = `${base}.${n}`;
  return key;
}

function looksLikeSave(s) {
  return s !== null && typeof s === "object" && !Array.isArray(s) &&
    Number.isInteger(s.version) && s.version >= 1 &&
    typeof s.wallet === "object" && s.wallet !== null &&
    typeof s.bag === "object" && s.bag !== null &&
    typeof s.settings === "object" && s.settings !== null;
}

// Returns { save, status, canSave }.
// status: "new" (nothing saved yet), "loaded", "recovered" (saved data was
// unreadable: a copy was kept aside and a fresh game started), "newer" (saved
// by a newer version of the game: used as is but never overwritten), or
// "unavailable" (the browser won't let the game read its storage).
export function loadSave(storage, now) {
  let raw;
  try {
    raw = storage.getItem(SAVE_KEY);
  } catch {
    return { save: newSave(now), status: "unavailable", canSave: false };
  }
  if (raw === null) return { save: newSave(now), status: "new", canSave: true };

  let parsed = null;
  try { parsed = JSON.parse(raw); } catch { parsed = null; }

  if (!looksLikeSave(parsed)) {
    // Never delete what we can't read: keep a copy aside first, under its
    // own name (with the time), so an older copy is never overwritten.
    try {
      storage.setItem(brokenKeyFor(storage, now), raw);
    } catch {
      // Couldn't keep a copy, so don't overwrite the original either.
      return { save: newSave(now), status: "recovered", canSave: false };
    }
    return { save: newSave(now), status: "recovered", canSave: true };
  }
  if (parsed.version > SAVE_VERSION) {
    return { save: parsed, status: "newer", canSave: false };
  }
  return { save: parsed, status: "loaded", canSave: true };
}

// Keeps a copy of a whole save aside under its own name (with the time),
// never overwriting an earlier copy. Used when part of a save, like the
// puppy, can't be used. Returns true or false.
export function keepCopy(storage, save, now) {
  try {
    storage.setItem(brokenKeyFor(storage, now), JSON.stringify(save));
    return true;
  } catch {
    return false;
  }
}

// Opens the game from the browser's storage. getStorage returns the storage
// (normally window.localStorage). If the browser refuses storage, or returns
// none, the game still opens, but it says it can't save and never pretends to.
export function openSave(getStorage, now) {
  let storage = null;
  try { storage = getStorage(); } catch { storage = null; }
  if (!storage) return { storage: null, save: newSave(now), status: "unavailable", canSave: false };
  return { storage, ...loadSave(storage, now) };
}

// Writes the whole save in one go. If the write fails (for example the
// phone is full), the old save stays exactly as it was. Returns true or false.
export function writeSave(storage, save) {
  let text;
  try { text = JSON.stringify(save); } catch { return false; }
  try {
    storage.setItem(SAVE_KEY, text);
    return true;
  } catch {
    return false;
  }
}
