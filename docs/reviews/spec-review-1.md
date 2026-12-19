# Fresh-eyes review of the spec, round 1

Reviewer: a fresh agent with no history of this project, given only `docs/vision.md` and `docs/spec.md`.
What changed in response is listed at the end.

## Findings (as handed back)

Overall the spec follows the vision closely: puppy maker, floor of 30, offline storage with no account, and the left-out list all match.

1. Beyond the vision: nothing major. Drop "since you last opened the app" vs saved "time last updated": measure from last saved update; say whether levels drop while the app is open.
2. Missing states: phone clock set back (count negative time as zero); daily coin limit reached has no message (add "Come back tomorrow for more coins"); Shop has no "Owned" state for toys; quitting the puppy maker halfway is undefined; can you feed/play during a nap?; empty bag and not enough coins are fine but add a Shop hint; app closed for days is fine.
3. Rules: coin farming: a 1-point raise earns full 3 coins, so close/reopen + feed + play hits the 60/day cap in ~10 min (pay only below ~90, or pay in proportion). Daily reset has no saved date/time and a clock change can reset it (save date, reset at local midnight, never on clock going backwards). Unclear: Cheeky bonus vs cap, Playful 50% vs toys, treats at 100. "Low" has no number. "Hunger" full at 100 reads backwards (rename "Fullness"). Name rule: spaces/emoji? Does Surprise me pick a name?
4. Too big: animations across 6 breeds x 3 ears x 3 sizes. Start with 2-3 breeds, size as a simple scale.
5. Privacy/data: privacy fine; add "no analytics or third-party code". Start over needs a second step. Save after every action, safely, in normal storage so iCloud backup includes it.
6. Accessibility: orange bar is colour-only (add icon/label + number); gear must be 44pt+; VoiceOver labels; Reduce Motion option.

## What changed in the spec

| # | Finding | Change |
|---|---|---|
| 1 | Time measured two ways; open app unclear | Levels are worked out from the saved "last updated" time, and drop at the same slow rate whether the app is open or closed |
| 2 | Clock set back | Negative time counts as zero |
| 2 | Daily limit has no message | "Come back tomorrow for more coins!" |
| 2 | No "Owned" state | Toys you own show **Owned**; treats show how many you have |
| 2 | Quitting the maker halfway | Choices so far are kept; you carry on from the same step |
| 2 | Feed/play during a nap | Feed or Play wakes the puppy with a stretch, then the action happens |
| 2 | Empty trays | Hint: "Buy treats in the Shop" / "Buy more toys in the Shop" |
| 3 | Coin farming | An action earns coins only if the level it raises was below 90 |
| 3 | Daily reset | Saved with its date; resets when the date moves on; never when the clock goes back |
| 3 | Cheeky bonus, Playful, treats at 100 | Bonus counts toward the 60; Playful boosts every toy (rounded down); full levels grey out food |
| 3 | "Low" undefined; "Hunger" reads backwards | Low = below 50; bar renamed **Fullness** |
| 3 | Name rule, Surprise me | 1 to 12 letters, numbers, spaces, - or '; no emoji; Surprise me picks a name you can change |
| 4 | Art too big | 3 breeds in version 1 (the owner to confirm which); size is the same drawing scaled |
| 5 | Privacy, Start over, saving | No analytics, ads or third-party code; Start over has a second step; safe save after every action, included in iCloud backup |
| 6 | Accessibility | Bars have icon, label and number; tap targets 44pt+; VoiceOver labels; follows iPhone's Reduce Motion |
