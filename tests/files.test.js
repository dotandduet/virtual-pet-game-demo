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
    // Catches http://, https://, ws:// and addresses written as //host.name
    assert.doesNotMatch(text, /(?:https?:|wss?:)?\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)+/i, `${f} mentions a web address`);
    assert.doesNotMatch(text, /XMLHttpRequest|sendBeacon|WebSocket|EventSource/, `${f} could send data`);
    if (f !== "sw.js") assert.doesNotMatch(text, /\bfetch\s*\(/, `${f} fetches something`);
  }
  // The page itself blocks anything not from its own address.
  assert.match(read("index.html"), /Content-Security-Policy" content="default-src 'self'/);
});

test("the privacy check would catch a hidden //host address", () => {
  const re = /(?:https?:|wss?:)?\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)+/i;
  for (const bad of ['<script src="//cdn.example.com/x.js">', "url(//fonts.example.net/a.woff)", "https://a.b", "wss://x.y"]) {
    assert.match(bad, re, bad);
  }
  for (const fine of ["// a comment", "// Build step 1", "a // b"]) assert.doesNotMatch(fine, re, fine);
});

test("Home Screen settings: opens the game full screen from its own address", () => {
  const m = JSON.parse(read("manifest.webmanifest"));
  assert.equal(m.start_url, "./");
  assert.equal(m.scope, "./");
  assert.ok(m.name && m.short_name, "has a name");
  assert.ok(m.icons.some((i) => i.purpose === "maskable"), "has a maskable icon");
  assert.match(read("index.html"), /name="apple-mobile-web-app-title" content="[^"]+"/);
});

test("accessibility: VoiceOver label, big button, Reduce Motion, language", () => {
  const html = read("index.html");
  assert.match(html, /<html lang="en">/);
  assert.match(html, /id="welcomePup" role="img" aria-label="[^"]+"/, "puppy picture has a VoiceOver label");
  assert.match(html, /id="toast" role="status" aria-live="polite"/, "messages are read out by VoiceOver");
  const css = read("styles.css");
  const big = css.match(/\.big\{[^}]*min-height:(\d+)px/);
  assert.ok(big && Number(big[1]) >= 44, "main button is at least 44 points tall");
  assert.match(css, /@media \(prefers-reduced-motion:reduce\)\{\*\{animation:none!important;transition:none!important\}\}/);
});
