// A small pretend page for testing app.js without a browser or any extra
// packages. It has only the parts of a real page that app.js uses.
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const APP = join(dirname(fileURLToPath(import.meta.url)), "..", "app");
const APP_JS = pathToFileURL(join(APP, "app.js")).href;
const HTML = readFileSync(join(APP, "index.html"), "utf8");
// Elements written in index.html, with the attributes app.js reads back.
const STATIC = new Map([...HTML.matchAll(/<(\w+)(\s[^>]*)>/g)]
  .filter((m) => /\sid="[^"]+"/.test(m[2]))
  .map((m) => [m[2].match(/\sid="([^"]+)"/)[1], { tag: m[1], attrs: m[2] }]));

class El {
  constructor(tag) {
    this.tagName = tag.toUpperCase();
    this.children = [];
    this.parent = null;
    this.attrs = {};
    this.style = {};
    this.listeners = {};
    this.hidden = false;
    this.disabled = false;
    this.value = "";
    this.ownText = "";
    this.innerHTML = "";
    this.offsetWidth = 0;
    const classes = new Set();
    const el = this;
    this.classList = {
      add: (...c) => c.forEach((x) => classes.add(x)),
      remove: (...c) => c.forEach((x) => classes.delete(x)),
      toggle: (c, on) => ((on ?? !classes.has(c)) ? classes.add(c) : classes.delete(c)),
      contains: (c) => classes.has(c),
    };
    Object.defineProperty(this, "className", {
      get: () => [...classes].join(" "),
      set: (v) => { classes.clear(); String(v).split(/\s+/).filter(Boolean).forEach((x) => classes.add(x)); },
    });
    Object.defineProperty(this, "textContent", {
      get: () => el.ownText + el.children.map((c) => c.textContent).join(""),
      set: (v) => { el.children.forEach((c) => { c.parent = null; }); el.children = []; el.ownText = String(v); },
    });
  }
  get id() { return this.attrs.id; }
  get firstElementChild() { return this.children[0] ?? null; }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
  removeAttribute(k) { delete this.attrs[k]; }
  append(...kids) {
    for (const k of kids) {
      if (typeof k === "string") { this.ownText += k; continue; }
      k.remove();
      k.parent = this;
      this.children.push(k);
    }
  }
  replaceChildren(...kids) {
    this.children.forEach((c) => { c.parent = null; });
    this.children = [];
    this.ownText = "";
    this.append(...kids);
  }
  remove() {
    if (this.parent) this.parent.children = this.parent.children.filter((c) => c !== this);
    this.parent = null;
  }
  addEventListener(type, fn) { (this.listeners[type] ??= []).push(fn); }
  dispatch(type) { for (const fn of this.listeners[type] ?? []) fn({ type, target: this }); }
  click() { if (!this.disabled) this.dispatch("click"); }
  focus() { this.page.focused = this; }
  // Every element below this one, this one included.
  *all() { yield this; for (const c of this.children) yield* c.all(); }
  find(test) { for (const e of this.all()) if (test(e)) return e; return null; }
  findAll(test) { return [...this.all()].filter(test); }
}

// Opens app.js in a fresh pretend page. getStorage returns the storage, or throws.
export async function openGame(getStorage, { random } = {}) {
  const page = { focused: null, roots: new Map() };
  El.prototype.page = page;
  const byId = (id) => {
    for (const root of page.roots.values()) {
      const hit = root.find((e) => e.id === id);
      if (hit) return hit;
    }
    if (!STATIC.has(id)) return null;
    const { tag, attrs } = STATIC.get(id);
    const e = new El(tag);
    e.setAttribute("id", id);
    e.hidden = /\shidden(\s|$)/.test(attrs);
    page.roots.set(id, e);
    return e;
  };
  globalThis.document = {
    visibilityState: "visible",
    getElementById: byId,
    createElement: (tag) => new El(tag),
    addEventListener() {},
  };
  globalThis.window = { addEventListener() {}, scrollTo() {} };
  Object.defineProperty(globalThis.window, "localStorage", { get: getStorage });
  Object.defineProperty(globalThis, "navigator", { value: {}, configurable: true });
  const realRandom = Math.random;
  if (random) Math.random = random;
  try {
    await import(`${APP_JS}?run=${++openGame.runs}`);
  } finally {
    Math.random = realRandom;
  }
  const $ = byId;
  return {
    $,
    page,
    screen: () => ["s-welcome", "s-maker", "s-home"].filter((id) => !$(id).hidden),
    // The option button for a choice on the current maker step, e.g. option("husky").
    option: (v) => $("opts").find((e) => e.getAttribute("data-v") === v),
    options: () => $("opts").findAll((e) => e.getAttribute("data-k") !== null),
    type(text) { const i = $("nameIn"); i.value = text; i.dispatch("input"); },
  };
}
openGame.runs = 0;

export function memoryStorage(start = {}, { failWrites = false } = {}) {
  const data = { ...start };
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { if (failWrites) throw new Error("QuotaExceededError"); data[k] = String(v); },
  };
}
