# Plan: how we build and publish version 1

Built from `docs/spec.md` and the approved mockups (`mockups/index.html`).
Status: written, waiting on the owner's okay.

## The short version

- **Native iPhone app in Swift (SwiftUI).** Apple's own way to make iPhone apps. Gives the smoothest animations, and VoiceOver, Reduce Motion and big tap areas work out of the box. No third-party code, which matches the spec's privacy rules.
- **No Mac needed.** Claude writes the code and saves it to GitHub. GitHub's own Mac computers in the cloud (GitHub Actions) build the app.
- **Every change gets an automatic build check.** It builds the app and runs its tests on a pretend iPhone, plus screenshots of the screens it changed. This only checks the code: nothing leaves GitHub.
- **TestFlight to try it on your phone.** When a build is ready, I ask you. Only after your yes does it go to TestFlight, Apple's app for testing apps before they're in the App Store.
- **Friends come later, also by TestFlight.** Once you're happy, your iPhone friends get a TestFlight invite. The App Store itself is optional and can wait.

Why this way: it's the shortest path from your phone to a real app on your iPhone, with every step saved and checkable.

## Accounts and tools

| What | Cost | Who does it | When |
|---|---|---|---|
| GitHub (private repo `virtual-pet-game`) | Free | Done | Done |
| Claude (writes the code, runs the reviews) | You already have it | Done | Done |
| Apple Account with two-factor sign-in on | Free | The owner (likely already set up on her iPhone) | Before enrolling |
| Apple Developer Program, as an individual | US$99 a year (Apple shows the local price) | The owner: enrol in the Apple Developer app on iPhone. Approval can take a day or two | Now, so it's ready for the first build |
| App Store Connect (comes with the Developer Program): an app record and an app name | Free | The owner, with step-by-step help. The name can change later | Before the first TestFlight build |
| App Store Connect API key, saved as a GitHub secret | Free | The owner creates it; it goes in the repo's GitHub secrets (Settings > Secrets and variables > Actions), never in chat or code | Before the first TestFlight build |
| TestFlight app on her iPhone, and later on friends' iPhones | Free | The owner, friends | First build |

Nothing else to install. A laptop makes the API key step easier (it's a small file to copy), but a phone browser works too.

## Build order

Small steps, one at a time. Each milestone follows the same loop:
build to the approved mockup > automatic build check > fresh-eyes review of the build > The owner sees findings and changes > The owner says yes > TestFlight > The owner tries it.

1. **Skeleton:** an empty app with the Welcome screen, plus the build check and the TestFlight upload. Proves the whole pipeline works before the game exists.
2. **Puppy maker:** all 8 steps, Surprise me, keeps choices if you close halfway, saving.
3. **Home:** puppy, Fullness and Happiness bars, pat, feed (kibble), play (ball), levels dropping over time, clock rules.
4. **Coins and Shop:** earning rules, daily limit, treats and toys, the bag.
5. **Personality and Settings:** playful, sleepy, cheeky; sound, rename, Start over.
6. **Art and polish:** real drawings in layers (3 breeds, ears, eyes, collar), reactions, VoiceOver and Reduce Motion check.
7. **Friends test:** a TestFlight group for iPhone friends. The first build for people outside your own account needs a quick Apple review (often about a day).

Any screen that changes from the mockup gets a new mockup and the owner's okay first.

## Good to know

- TestFlight builds stop working after 90 days, so we upload a fresh one now and then (each with the owner's yes).
- GitHub's free plan includes a monthly allowance of cloud Mac build time. We only build when code changes, and I'll tell the owner if we get close.
- Android (for the one friend) stays after version 1. Because we're building the iPhone app in Swift, Android will be a separate build later. That's the price of the best iPhone version now.
- The App Store is optional for version 1. If the owner wants it later: screenshots, a description, a privacy label ("no data collected") and Apple's review.
