// Checks on the game's files: offline copy, Home Screen icon, privacy. Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const APP = join(dirname(fileURLToPath(import.meta.url)), "..", "app");
const read = (f) => readFileSync(join(APP, f), "utf8");
function allFiles(dir = APP, base = "") {
  return readdirSync(dir).flatMap((f) => {
    const full = join(dir, f), rel = base ? `${base}/${f}` : f;
    return statSync(full).isDirectory() ? allFiles(full, rel) : [rel];
  });
}

test("the offline copy lists every game file, and every listed file exists", () => {
  const sw = read("sw.js");
  const listed = [...sw.matchAll(/"\.\/([^"]*)"/g)].map((m) => m[1]).filter(Boolean);
  for (const f of listed) assert.ok(existsSync(join(APP, f)), `sw.js lists missing file ${f}`);
  // The page itself is kept as "./" (Cloudflare redirects /index.html to /).
  assert.ok(sw.includes('"./",'), 'sw.js must keep the page as "./"');
  assert.ok(!listed.includes("index.html"), "keep the page as ./ only, not ./index.html");
  for (const f of allFiles()) {
    if (f === "sw.js" || f === "index.html") continue;
    assert.ok(listed.includes(f), `${f} is not in the offline copy list in sw.js`);
  }
});

test("Home Screen icon and app settings are in place", () => {
  const html = read("index.html");
  assert.match(html, /rel="apple-touch-icon" href="icons\/icon-180\.png"/);
  assert.match(html, /rel="manifest" href="manifest\.webmanifest"/);
  const m = JSON.parse(read("manifest.webmanifest"));
  assert.equal(m.display, "standalone");
  for (const i of m.icons) assert.ok(existsSync(join(APP, i.src)), `missing icon ${i.src}`);
  for (const size of [180, 192, 512]) {
    const png = readFileSync(join(APP, `icons/icon-${size}.png`));
    assert.equal(png.readUInt32BE(16), size, `icon-${size}.png width`);
    assert.equal(png.readUInt32BE(20), size, `icon-${size}.png height`);
  }
});

test("privacy: the game loads nothing from other websites and sends nothing", () => {
  for (const f of allFiles().filter((f) => /\.(html|js|css|webmanifest)$/.test(f))) {
    const text = read(f);
    assert.doesNotMatch(text, /https?:\/\//, `${f} mentions a web address`);
    assert.doesNotMatch(text, /XMLHttpRequest|sendBeacon|WebSocket|EventSource/, `${f} could send data`);
    if (f !== "sw.js") assert.doesNotMatch(text, /\bfetch\s*\(/, `${f} fetches something`);
  }
  // The page itself blocks anything not from its own address.
  assert.match(read("index.html"), /Content-Security-Policy" content="default-src 'self'/);
});
