// The puppies: breeds, coats, sizes, collars and names (docs/spec.md, "Puppy maker").
// Each breed and coat is one of the owner's Gemini pictures in img/.
// Saves keep ids (like "cavalier"), never list positions, so the lists can grow later.

// collar: how the collar sits on that picture, all in % of the picture (from
// the collar mockup the owner okayed). L, C, R = points on the collar's top edge
// (left, middle, right); t = how thick it is (% of height); clip = the left
// to right range where it shows (Cavalier ears hang over the ends);
// r = picture height / width (keeps the round tag round).
const CAV = { L: [25, 50.5], C: [49, 54], R: [73, 50.5], t: 3.2, clip: [24, 74] };
const LAB = { L: [20, 51.5], C: [46, 57.5], R: [72, 51.5], t: 3.4, clip: [0, 100] };
const HUS = { L: [13, 58], C: [44, 63.5], R: [73, 58], t: 3.4, clip: [0, 100] };

export const BREEDS = [
  { id: "cavalier", name: "Cavalier", note: "Silky floppy ears",
    coats: [
      { id: "ruby-white", name: "Ruby and white", img: "cavalier-v1", collar: { ...CAV, r: 1.0811 } },
      { id: "tricolour", name: "Tricolour", img: "cavalier-tricolour-v1", collar: { ...CAV, r: 1.0774 } },
      { id: "black-tan", name: "Black and tan", img: "cavalier-black-tan-v1",
        collar: { L: [25, 52], C: [48, 55.5], R: [73, 52], t: 3.2, clip: [23, 75], r: 1.0884 } },
    ] },
  { id: "labrador", name: "Labrador", note: "Soft round ears",
    coats: [
      { id: "golden", name: "Golden", img: "labrador-v1", collar: { ...LAB, r: 1.1636 } },
      { id: "chocolate", name: "Chocolate", img: "labrador-chocolate-v1", collar: { ...LAB, r: 1.17 } },
      { id: "black", name: "Black", img: "labrador-black-v1", collar: { ...LAB, r: 1.1615 } },
    ] },
  { id: "husky", name: "Husky", note: "Pointy ears, blue eyes",
    coats: [
      { id: "grey", name: "Grey", img: "husky-v1", collar: { ...HUS, r: 1.4579 } },
      { id: "black-white", name: "Black and white", img: "husky-black-white-v1", collar: { ...HUS, r: 1.4545 } },
      { id: "red", name: "Red", img: "husky-red-v1", collar: { ...HUS, r: 1.4512 } },
    ] },
];

// Size shows the same picture smaller or bigger.
export const SIZES = [
  { id: "small", name: "Small", scale: 0.8 },
  { id: "medium", name: "Medium", scale: 0.9 },
  { id: "big", name: "Big", scale: 1 },
];

// Collar colours live in styles.css (.col-red and so on): the page's privacy
// lock (CSP) blocks colours written into the page itself.
export const COLLARS = [
  { id: "none", name: "No collar" },
  { id: "red", name: "Red" },
  { id: "orange", name: "Orange" },
  { id: "yellow", name: "Yellow" },
  { id: "green", name: "Green" },
  { id: "teal", name: "Teal" },
  { id: "blue", name: "Blue" },
  { id: "purple", name: "Purple" },
  { id: "pink", name: "Pink" },
];

export const NAMES = ["Biscuit", "Waffles", "Mochi", "Teddy", "Maple", "Nugget", "Rosie", "Pepper", "Bear", "Luna", "Pip", "Honey"];

export const STEPS = [
  { id: "breed", title: "Pick a breed" },
  { id: "coat", title: "Pick a coat colour" },
  { id: "size", title: "Pick a size" },
  { id: "collar", title: "Pick a collar" },
  { id: "name", title: "Name your puppy" },
];

export const NAME_MAX = 12;
export const START_LEVEL = 80;
export const PAT_HAPPINESS = 5;

export const DEFAULT_CHOICES = Object.freeze({ breed: "cavalier", coat: "ruby-white", size: "medium", collar: "red", name: "" });

const byId = (list, id) => list.find((x) => x.id === id);
export const breedOf = (id) => byId(BREEDS, id) ?? BREEDS[0];
export const coatOf = (c) => byId(breedOf(c.breed).coats, c.coat) ?? breedOf(c.breed).coats[0];
export const sizeOf = (id) => byId(SIZES, id) ?? SIZES[1];
export const collarOf = (id) => byId(COLLARS, id) ?? COLLARS[0];
export const imageFor = (c) => `img/${coatOf(c).img}.webp`;

// The collar's shape for one picture's fit, as SVG paths in a 0-100 box
// stretched over the picture, plus where the round tag goes. The top edge is
// a curve through L, C and R; the band is that curve and the same curve t lower.
const num = (x) => +x.toFixed(3);
export function collarShape(fit) {
  const { L, C, R, t, r } = fit;
  // Control point that makes the curve pass through C at its middle.
  const cx = num(2 * C[0] - (L[0] + R[0]) / 2), cy = num(2 * C[1] - (L[1] + R[1]) / 2);
  const lo = (y) => num(y + t);
  const top = `M${L[0]} ${L[1]} Q${cx} ${cy} ${R[0]} ${R[1]}`;
  const band = `${top} L${R[0]} ${lo(R[1])} Q${cx} ${lo(cy)} ${L[0]} ${lo(L[1])}Z`;
  const bottom = `M${L[0]} ${lo(L[1])} Q${cx} ${lo(cy)} ${R[0]} ${lo(R[1])}`;
  const size = num(1.1 * t * r); // % of width, so it stays round on any picture
  return { top, band, bottom, clip: [...fit.clip],
    tag: { left: num(C[0] - size / 2), top: num(C[1] + t * 0.85), size } };
}

// Names: 1 to 12 characters once spaces at the ends are removed. Letters
// (accented ones too), numbers, spaces, hyphens and apostrophes. No emoji.
export const cleanName = (name) => String(name ?? "").trim();
// Accented letters: \u00C0-\u017F without the × and ÷ signs in that range.
const NAME_OK = /^[A-Za-z0-9 '\u2019\-\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u017F]+$/;
export function nameProblem(name) {
  const n = cleanName(name);
  if (!n) return "Give your puppy a name.";
  if (!NAME_OK.test(n)) return "Letters, numbers, spaces, - and ' only.";
  if (n.length > NAME_MAX) return `Up to ${NAME_MAX} letters.`;
  return "";
}

// Picks a choice. Changing the breed goes back to that breed's first coat.
export function choose(choices, key, id) {
  const next = { ...choices, [key]: id };
  if (key === "breed") next.coat = breedOf(id).coats[0].id;
  return checkChoices(next);
}

// Makes saved or half-made choices safe to use: anything unknown goes back
// to its starting value, and a coat always belongs to its breed.
export function checkChoices(c) {
  const src = c && typeof c === "object" ? c : {};
  const breed = byId(BREEDS, src.breed) ? src.breed : DEFAULT_CHOICES.breed;
  const coats = breedOf(breed).coats;
  return {
    breed,
    coat: byId(coats, src.coat) ? src.coat : coats[0].id,
    size: byId(SIZES, src.size) ? src.size : DEFAULT_CHOICES.size,
    collar: byId(COLLARS, src.collar) ? src.collar : DEFAULT_CHOICES.collar,
    name: typeof src.name === "string" ? src.name.slice(0, NAME_MAX) : "",
  };
}

// "Surprise me": a random breed, coat, size, collar colour and name.
export function randomChoices(rand = Math.random) {
  const pick = (list) => list[Math.min(list.length - 1, Math.floor(rand() * list.length))];
  const breed = pick(BREEDS);
  return {
    breed: breed.id,
    coat: pick(breed.coats).id,
    size: pick(SIZES).id,
    collar: pick(COLLARS.slice(1)).id, // always a colour, like the mockup
    name: pick(NAMES),
  };
}

// The finished puppy, as saved. Returns null if the name isn't allowed.
export function makePuppy(choices, now) {
  const c = checkChoices(choices);
  if (nameProblem(c.name)) return null;
  return { breed: c.breed, coat: c.coat, size: c.size, collar: c.collar, name: cleanName(c.name), madeAt: now.toISOString() };
}

// A saved puppy, checked. Returns null if it can't be used as it is.
export function checkPuppy(p) {
  if (!p || typeof p !== "object" || Array.isArray(p)) return null;
  const breed = byId(BREEDS, p.breed);
  if (!breed || !byId(breed.coats, p.coat) || !byId(SIZES, p.size) || !byId(COLLARS, p.collar)) return null;
  if (typeof p.name !== "string" || nameProblem(p.name)) return null;
  return { breed: p.breed, coat: p.coat, size: p.size, collar: p.collar, name: cleanName(p.name),
    madeAt: typeof p.madeAt === "string" ? p.madeAt : null };
}

// What VoiceOver says for the puppy, e.g. "Biscuit, Ruby and white Cavalier".
export function puppyLabel(p) {
  const c = checkChoices(p);
  const name = cleanName(c.name);
  const what = `${coatOf(c).name} ${breedOf(c.breed).name}`;
  return name ? `${name}, ${what}` : what;
}

// What VoiceOver says for the maker's preview picture.
export function previewLabel(c) {
  const collar = collarOf(c.collar);
  return `${coatOf(c).name} ${breedOf(c.breed).name}, ${sizeOf(c.size).name.toLowerCase()}, ` +
    (collar.id === "none" ? "no collar" : `${collar.name.toLowerCase()} collar`);
}

// Levels: a new puppy starts at 80 and 80.
export function newLevels(now) {
  return { fullness: START_LEVEL, happiness: START_LEVEL, updatedAt: now.toISOString() };
}

const level = (n) => (Number.isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : START_LEVEL);
export function checkLevels(l, now) {
  if (!l || typeof l !== "object") return newLevels(now);
  return { fullness: level(l.fullness), happiness: level(l.happiness),
    updatedAt: typeof l.updatedAt === "string" ? l.updatedAt : now.toISOString() };
}

// Pat: +5 happiness, never above 100. (Coins for pats come in build step 4.)
export function pat(levels) {
  return { ...levels, happiness: Math.min(100, levels.happiness + PAT_HAPPINESS) };
}

// Puppy maker in progress, as saved: { step, choices }. Null if unusable.
export function checkMaker(m) {
  if (!m || typeof m !== "object") return null;
  const step = Number.isInteger(m.step) && m.step >= 0 && m.step < STEPS.length ? m.step : 0;
  return { step, choices: checkChoices(m.choices) };
}
