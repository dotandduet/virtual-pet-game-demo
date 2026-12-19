# Plan: how we build and publish version 1

Built from `docs/spec.md` and the approved mockups (`mockups/index.html`).
Status: version 2, rewritten at the owner's request (free, in the browser first). The owner okayed it.

## What changed from version 1 of this plan

The owner doesn't want to pay US$99 a year or use paid cloud Mac builds yet. So version 1 of the game is a **free web game she plays in Safari on her iPhone**, saved to her Home Screen so it opens like an app. The native iPhone app (Swift, TestFlight) moves to "Later", once she knows she likes the game.

## The short version

- **A web game in plain HTML, CSS and JavaScript.** The same kind of page as the mockup she already tapped through, but with real saving and the real game rules. No frameworks and no outside code, which keeps the spec's privacy rule.
- **Free hosting on Cloudflare Pages.** It gives the game its own free web address (`something.pages.dev`) and works with a private GitHub repo. (GitHub's own free hosting needs a paid GitHub plan for private repos.)
- **Every change gets a free automatic check on GitHub.** Tests of the game rules (coins, levels, daily limit, clock rules) run on GitHub's free Linux computers. This only checks the code: nothing leaves GitHub.
- **Nothing goes live without the owner's yes.** Work is saved on the `main` branch. Cloudflare only publishes the `live` branch, and that branch is only updated after the owner says yes to that build. Preview links are switched off.
- **Add to Home Screen.** In Safari: Share > Add to Home Screen. It then opens full screen with its own icon, and works offline once loaded.
- **Friends play from the same link**, iPhone and Android alike, each with their own puppy saved on their own phone.

Why this way: it costs nothing, the owner can play it within days, and the game rules we prove here carry straight over to the iPhone app later.

## Accounts and tools

| What | Cost | Who does it | When |
|---|---|---|---|
| GitHub (private repo `virtual-pet-game`) | Free | Done | Done |
| Claude (writes the code, runs the reviews) | Already have it | Done | Done |
| Cloudflare account | Free | The owner creates it (her account, her email) | Before the first build goes live |
| Connect Cloudflare Pages to GitHub, allowing only the `virtual-pet-game` repo | Free | The owner, with step-by-step help | Before the first build goes live |
| Safari on her iPhone | Free | Already there | First build |

No keys or passwords go in the code or the chat. Nothing to install.

## Spec changes this needs (made after the owner's okay)

- **Saving:** the puppy is saved in the browser's storage on her phone, not the app's storage. It is not in her iCloud backup. Clearing Safari's history and website data deletes the puppy. Safari can also clear a website's saved data if it isn't opened for about a week; adding the game to the Home Screen avoids that.
- **Offline:** works offline after the first visit (the page keeps a copy of itself on the phone).
- **Accessibility:** VoiceOver and Reduce Motion work in the browser too; buttons stay at least 44 x 44 points.
- **Privacy:** still no analytics, ads, tracking or outside code. Cloudflare's optional web analytics stays off. Anyone with the link can open the game, but it shows nothing about the owner.
- **Android:** no longer left out. Her Android friend can play from the same link (tested in the friends step).

No screen changes, so no new mockups are needed. If any screen changes later, it gets a mockup and the owner's okay first.

## Going live: how the owner's yes is kept

Nothing in the code can stop a publish by itself, so these settings and rules do it. The owner sets the Cloudflare ones herself (with step-by-step help) and sends a screenshot so we can both check them. No keys or passwords are needed or shared.

**Cloudflare Pages settings (checked before the first go-live):**
- Connected to GitHub with access to the `virtual-pet-game` repo only.
- Production branch: `live`.
- Preview deployments: off ("None"), so `main` and other branches never get a public link.
- Build command: none. Build output folder: `app`.
- Web Analytics: off.

**First go-live, in this order** (Cloudflare picks its live branch from branches that already exist, and publishes as soon as it's connected):
1. The owner says yes to the build by name.
2. Her yes goes in `docs/releases.md`, and the `live` branch is made at that build.
3. The owner makes her free Cloudflare account and connects Pages to GitHub (the `virtual-pet-game` repo only), choosing `live` as the production branch, no build command, output folder `app`. This publishes the build she said yes to.
4. The owner turns preview deployments off and sends a screenshot of the settings.
5. Nothing is saved to `main` between steps 3 and 4, because until previews are off, any saved change would get its own public link.

**Release rules:**
- Work is saved on `main`. The `live` branch moves only to a build the owner said yes to, by name (for example "yes to build 1").
- Each yes is written in `docs/releases.md`: the build, the commit, the date, and what changed.
- If anything changes after her yes, it needs a new yes.
- GitHub's free plan can't lock the `live` branch on a private repo, so this rule lives here and in `AGENTS.md` (rule 4).

## Build order

Small steps, one at a time. Each milestone follows the same loop:
build to the approved mockup > automatic check > fresh-eyes review of the build > The owner sees findings and changes > The owner says yes > it goes live > The owner tries it.

1. **Skeleton:** Welcome screen, saving, offline, Home Screen icon, the automatic check, and the Cloudflare `live` branch. Proves the whole path works before the game exists.
2. **Puppy maker:** the 5 steps from the picture mockup the owner okayed (breed, coat, size, collar, name), Surprise me, keeps choices if you close halfway, saving. Also the first part of Home: the puppy on its rug, the bars, coins and pat (Feed, Play, Shop and Settings say they come later). Swatch and collar colours come from the style sheet, because the game's privacy lock (CSP) blocks inline `style=`.
3. **Home:** puppy, Fullness and Happiness bars, pat, feed (kibble), play (ball), levels dropping over time, clock rules.
4. **Coins and Shop:** earning rules, daily limit, treats and toys, the bag.
5. **Personality and Settings:** playful, sleepy, cheeky; sound, rename, Start over.
6. **Art and polish:** more reactions, VoiceOver and Reduce Motion check. (The puppy pictures came in with step 2.)
7. **Friends test:** share the link with friends, the Android friend included.

## Later: the real iPhone app

When the owner decides she likes the game, we follow version 1 of this plan: a native Swift app built on GitHub's cloud Macs, then TestFlight. That needs the Apple Developer Program (US$99 a year). The spec and the tested game rules carry over; the screens are rebuilt in Swift. A puppy saved in the browser won't move into the app by itself, so we'd add a simple "move my puppy" step then (a new screen, so mockup first).
