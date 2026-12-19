// Checks on the offline copy (app/sw.js) with a pretend browser. Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const SW = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "app", "sw.js"), "utf8");
const ORIGIN = "https://game.test";
const page = (body) => ({ ok: true, redirected: false, body, clone() { return { ...this }; } });

// Runs sw.js with a pretend cache and network. network(url) returns a promise.
function pretendWorker(network, cached = {}) {
  const store = new Map(Object.entries(cached).map(([k, v]) => [new URL(k, ORIGIN + "/").href, v]));
  const key = (r) => new URL(typeof r === "string" ? r : r.url, ORIGIN + "/").href;
  const listeners = {};
  vm.runInNewContext(SW, {
    self: { location: { origin: ORIGIN }, addEventListener: (t, fn) => { listeners[t] = fn; } },
    caches: {
      match: async (r) => store.get(key(r)),
      open: async () => ({ put: async (r, res) => { store.set(key(r), res); } }),
    },
    fetch: (req) => network(req.url),
    setTimeout: (fn) => setTimeout(fn, 5), // the 3-second wait, made short for tests
    clearTimeout,
    Response: { error: () => ({ error: true }) },
    URL, Promise, Error,
  });
  function request(path, mode = "no-cors", method = "GET") {
    const ev = {
      request: { url: new URL(path, ORIGIN + "/").href, mode, method },
      waits: [], answer: null,
      waitUntil(p) { this.waits.push(p); },
      respondWith(p) { this.answer = p; },
    };
    listeners.fetch(ev);
    return ev;
  }
  return { store, key, request };
}

const offline = () => Promise.reject(new TypeError("offline"));
const never = () => new Promise(() => {});

test("offline: the Home Screen page opens from the copy kept as ./", async () => {
  const w = pretendWorker(offline, { "./": page("game page") });
  assert.equal((await w.request("/", "navigate").answer).body, "game page");
  assert.equal((await w.request("/index.html", "navigate").answer).body, "game page");
});

test("weak signal: after the wait, the copy is used instead of hanging", async () => {
  const w = pretendWorker(never, { "./styles.css": page("old css") });
  assert.equal((await w.request("/styles.css").answer).body, "old css");
});

test("online: the latest file is used and the copy is refreshed (and the worker waits for it)", async () => {
  const w = pretendWorker(async () => page("new css"), { "./styles.css": page("old css") });
  const ev = w.request("/styles.css");
  assert.equal((await ev.answer).body, "new css");
  assert.equal(ev.waits.length, 1);
  await Promise.all(ev.waits);
  assert.equal(w.store.get(w.key("/styles.css")).body, "new css");
});

test("a slow answer that arrives after the wait still refreshes the copy", async () => {
  let arrive;
  const w = pretendWorker(() => new Promise((r) => { arrive = r; }), { "./app.js": page("old") });
  const ev = w.request("/app.js");
  assert.equal((await ev.answer).body, "old");
  arrive(page("new"));
  await Promise.all(ev.waits);
  assert.equal(w.store.get(w.key("/app.js")).body, "new");
});

test("redirects are never kept as the copy", async () => {
  const w = pretendWorker(async () => ({ ...page("redirected"), redirected: true }), { "./": page("game page") });
  const ev = w.request("/index.html", "navigate");
  await ev.answer;
  await Promise.all(ev.waits);
  assert.equal(w.store.get(w.key("/index.html")), undefined);
  assert.equal(w.store.get(w.key("./")).body, "game page");
});

test("slow signal and no copy yet: it keeps waiting for the network instead of failing", async () => {
  let arrive;
  const w = pretendWorker(() => new Promise((r) => { arrive = r; }));
  const ev = w.request("/icons/icon-512.png");
  setTimeout(() => arrive(page("icon")), 20); // arrives after the wait
  assert.equal((await ev.answer).body, "icon");
});

test("offline and no copy: it gives up with an error", async () => {
  const w = pretendWorker(offline);
  assert.equal((await w.request("/icons/icon-512.png").answer).error, true);
});

test("requests to other websites, and anything but reading, are left alone", () => {
  const w = pretendWorker(offline);
  assert.equal(w.request("https://elsewhere.test/x.js").answer, null);
  assert.equal(w.request("/", "navigate", "POST").answer, null);
});

// Install and activate, with a pretend cache store that can hold several copies.
function pretendInstall(oldCaches) {
  const caches = new Map(oldCaches.map((name) => [name, []]));
  const listeners = {};
  const calls = [];
  vm.runInNewContext(SW, {
    self: {
      location: { origin: ORIGIN },
      addEventListener: (t, fn) => { listeners[t] = fn; },
      skipWaiting: async () => { calls.push("skipWaiting"); },
      clients: { claim: async () => { calls.push("claim"); } },
    },
    caches: {
      open: async (name) => {
        if (!caches.has(name)) caches.set(name, []);
        return { addAll: async (files) => { caches.get(name).push(...files); } };
      },
      keys: async () => [...caches.keys()],
      delete: async (name) => caches.delete(name),
    },
    setTimeout, clearTimeout, URL, Promise, Error,
  });
  const fire = async (type) => {
    let wait;
    listeners[type]({ waitUntil(p) { wait = p; } });
    await wait;
  };
  return { caches, calls, fire };
}

test("install keeps a copy of every game file", async () => {
  const w = pretendInstall([]);
  await w.fire("install");
  assert.equal(w.caches.size, 1);
  const [files] = [...w.caches.values()];
  for (const f of ["./", "./styles.css", "./app.js", "./pets.js", "./save.js", "./img/cavalier-v1.webp", "./manifest.webmanifest"]) {
    assert.ok(files.includes(f), `${f} is kept`);
  }
  assert.ok(w.calls.includes("skipWaiting"));
});

test("activate clears copies kept by older versions, and keeps the new one", async () => {
  const w = pretendInstall(["virtual-pet-game-v1"]);
  await w.fire("install");
  const [, current] = [...w.caches.keys()];
  await w.fire("activate");
  assert.deepEqual([...w.caches.keys()], [current]);
  assert.ok(w.calls.includes("claim"));
});
