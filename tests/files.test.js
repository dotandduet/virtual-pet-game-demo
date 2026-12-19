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

test("accessibility: VoiceOver labels, 44-point buttons, Reduce Motion, language", () => {
  const html = read("index.html");
  assert.match(html, /<html lang="en">/);
  assert.match(html, /id="welcomePup" role="img" aria-label="[^"]+"/, "puppy picture has a VoiceOver label");
  assert.match(html, /id="toast" role="status" aria-live="polite"/, "messages are read out by VoiceOver");
  for (const bar of ["fullTrack", "happyTrack"]) {
    assert.match(html, new RegExp(`id="${bar}" role="progressbar" aria-label="(Fullness|Happiness)"`), `${bar} is read out`);
  }
  assert.match(html, /id="coins" role="img" aria-label="[^"]+"/);
  assert.match(html, /id="gear" type="button" aria-label="Settings"/);
  const css = read("styles.css");
  // Every tap target stays at least 44 points, even with the smallest text size.
  for (const cls of ["big", "btn", "card", "chip", "sw", "field", "surprise", "gear", "act"]) {
    const rule = css.match(new RegExp(`\\.${cls}\\{([^}]*)\\}`));
    assert.ok(rule, `.${cls} has a style`);
    assert.match(rule[1], /(^|;)(min-height|height):max\(44px,/, `.${cls} is at least 44 points tall`);
  }
  for (const cls of ["sw", "gear"]) assert.match(css.match(new RegExp(`\\.${cls}\\{([^}]*)\\}`))[1], /(^|;)width:max\(44px,/, `.${cls} is at least 44 points wide`);
  assert.match(css, /@media \(prefers-reduced-motion:reduce\)\{\*\{animation:none!important;transition:none!important\}\}/);
});

test("text follows the phone's text size (the owner uses large text)", () => {
  const css = read("styles.css");
  assert.match(css, /html\{font:-apple-system-body/, "base size comes from the phone");
  assert.doesNotMatch(css, /font(-size)?:[^;}]*\d+px/, "no fixed pixel text sizes");
});

test("nothing is coloured or placed with style= in the page (the privacy lock blocks it)", () => {
  assert.doesNotMatch(read("index.html"), /\sstyle=|<style/);
  assert.doesNotMatch(read("app.js"), /style=|cssText|<style/);
  assert.match(read("index.html"), /style-src 'self'; script-src 'self'/);
});

test("every collar colour has its colour in the style sheet", async () => {
  const { COLLARS } = await import("../app/pets.js");
  const css = read("styles.css");
  for (const c of COLLARS.slice(1)) assert.match(css, new RegExp(`\\.col-${c.id}\\{--c:#[0-9A-Fa-f]{6}\\}`), c.id);
  assert.match(css, /\.sw\.none\{/, "No collar swatch has its own look");
});

test("VoiceOver reads 'Surprise me', not the dice emoji (review of build step 2, finding 3)", () => {
  const html = read("index.html");
  const btn = html.match(/<button[^>]*id="surprise"[^>]*>([\s\S]*?)<\/button>/)[1];
  assert.equal(btn, '<span aria-hidden="true">&#127922;</span> Surprise me');
});

// Big text (the owner's yes, 19 Dec): the puppy area stops growing past part of the
// screen, so the choices and Feed/Play/Shop stay in reach at the largest sizes.
test("puppy area is capped by screen height at big text sizes", () => {
  const css = readFileSync(new URL("../app/styles.css", import.meta.url), "utf8");
  assert.match(css, /\.stage\{[^}]*min-height:min\(15rem,48vh\)/);
  assert.match(css, /\.stage\.big-stage\{min-height:min\(21rem,56vh\)\}/);
  assert.match(css, /\.pup\{[^}]*width:min\(62%,15rem,38vh\)/);
  assert.match(css, /\.stage\.big-stage \.pup\{width:min\(70%,18rem,46vh\)\}/);
});
