# Virtual pet game (working name)

A virtual pet game for iPhone. You pick a puppy (breed, colour, name and lots of other choices), then look after it: feed it, pat it, play with it.

- Who it's for: the owner and her friends
- Where it runs first: Safari on iPhone, saved to the Home Screen (free web game). Real iPhone app later.

## Stages

Each stage ends with the owner's okay before the next one starts.

| Stage | What it produces | Status |
|---|---|---|
| 1. Vision | Up to five questions, then a one-page vision (`docs/vision.md`) | Done: the owner okayed it |
| 2. Spec | Screens, what each does, data kept, what's left out of v1 (`docs/spec.md`) | Done: the owner okayed it, breeds Cavalier, Labrador, Husky |
| 3. Mockups | Clickable mockups of every screen, tried on her phone (`mockups/index.html`) | Done: the owner okayed it, no changes |
| 4. Plan | Simplest way to build and publish, accounts and tools needed (`docs/plan.md`) | Done: the owner okayed the free browser game first (iPhone app later) |

## Build

| Step | What | Status |
|---|---|---|
| 1. Skeleton | Welcome screen, saving, offline, Home Screen icon, automatic check (`app/`, `tests/`) | Two fresh-eyes reviews, all findings fixed (`docs/reviews/`), messages okayed by the owner, 28 tests pass. Waiting on the owner's yes to go live. Not live. |
| 2. Puppy maker and Home | 5-step maker with the Gemini puppy pictures (breed, coat, size, collar, name), Surprise me, Home with the puppy, bars, coins and pat (`app/pets.js`, `app/img/`) | Step 2 built, review fixes and big-text fix done, not live. Collars refitted to each picture as in the owner's okayed mockup. Fresh-eyes review findings 1, 3, 4, 5 fixed (`docs/reviews/build-2-review.md`); finding 2 (layout at large text) waits on the owner, and so does one new message. 65 tests pass. Needs a try on the owner's phone. |

House rules for this project are in `AGENTS.md`.
