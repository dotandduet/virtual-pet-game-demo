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

(Filled in as each fix is saved.)
