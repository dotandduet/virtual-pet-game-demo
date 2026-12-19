# Fresh-eyes review of build step 1, round 1

Reviewer: a fresh agent with no history of this project, given the repo as it stood at commit `a8db698`.
What changed in response is listed at the end.

## Findings (as handed back)

npm test passes 10/10. Findings, most important first:

1. app/app.js:10-11: if the browser refuses localStorage, the stand-in returns status "new" and canSave true, so every save silently fails and the "won't let the game save" message never shows (confirmed). Fix: status "unavailable", canSave false.
2. app/save.js:51: copy of an unreadable save uses a single slot; a second bad save overwrites the first copy (confirmed). Fix: don't overwrite, or timestamp the key.
3. app/sw.js:44: Cloudflare Pages redirects /index.html to /, so the cached index.html is a redirect and Safari refuses it offline. Fix: fall back to caches.match("./").
4. app/sw.js:33-41: network-first with no timeout can hang on weak signal; c.put not awaited. Fix: 3s timeout, event.waitUntil.
5. .github/workflows/check.yml: uses metered Actions minutes (2,000 free/month on private repos), runs twice on PRs (push + pull_request), no timeout-minutes. Fix: push to main/live only, timeout-minutes: 5. Publishes nothing, read-only: good.
6. Nothing in the repo enforces the owner's deploy approval; it relies on Cloudflare settings (production branch live, previews off). Fix: add that checklist to plan or README.
7. app/app.js:34: the "puppy maker comes in the next build" toast and three error toasts aren't in the approved mockup. Fix: show the owner the wording before go-live.
8. Step 2 heads-up: mockup swatches use inline style=, which the CSP blocks.
9. Test gaps: no tests for app.js, service worker, second bad save, //host addresses, manifest/label/Reduce Motion.

Fine: atomic saves, newer-version saves never overwritten, saves on background, own-files-only service worker with complete list, Home Screen manifest and icons, CSP and no outside addresses, 56pt button, VoiceOver label, Reduce Motion, scope matches step 1, nothing spends money or auto-deploys.

## What changed in response

Each fix was saved as its own commit.

1. Storage refused: the game now opens with saving off and shows the "won't let the game save" message (`openSave` in save.js). Tested in a pretend page.
2. Unreadable saves: each copy gets its own name with the time, so no copy is ever overwritten. Tested.
3. Offline on Cloudflare: the page is kept as `./` only, redirected answers are never kept, offline fallback uses `./`. New cache name.
4. Weak signal: waits at most 3 seconds, then uses the copy; a late answer still refreshes the copy; `event.waitUntil` keeps the worker alive until it's saved. Tested in a pretend browser.
5. Automatic check: runs only on pushes to `main` and `live`, cancels older runs on the same branch, 5-minute limit.
6. The owner's deploy yes: Cloudflare settings and release rules written in `docs/plan.md`; each yes recorded in `docs/releases.md`.
7. Messages not in the mockup: shown to the owner for her okay before go-live (no change yet).
8. Step 2 heads-up: noted in the plan's build step 2.
9. Test gaps: new tests for app.js, the service worker, a second bad save, `//host` and `ws://` addresses, Home Screen settings and accessibility. 23 tests, all pass.

Next: a second fresh agent checks these fixes before the owner is asked to say yes to going live.
