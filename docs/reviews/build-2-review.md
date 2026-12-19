# Fresh-agent review of build step 2 (335f82d..db83a35), 19 Dec 2026
57/57 tests pass. Findings:
1. app/app.js:331-334, 347: "copy was kept" shown even when the copy couldn't be stored; a newer-version save drops the puppy and lets the user make one that never saves. Fix: show only when keepCopy succeeded; for newer, keep the puppy, show "reopen" only.
2. app/styles.css:39-40: stage min-height 15rem/21rem grows with text size; at the largest sizes the choices and Feed/Play/Shop need scrolling (mockup has the same rule). Fix: min(15rem,45vh) / min(21rem,55vh).
3. app/index.html:39: VoiceOver reads the dice emoji ("game die, Surprise me"). Fix: aria-hidden span.
4. app/app.js:173: first step's Back says "Start" but goes to Welcome. Optional aria-label "Back to start".
5. app/pets.js:168: name rule allows × and ÷. Exclude \u00D7 and \u00F7.
Fine: matches mockup (steps, wording, sizes, collars incl. identical numbers and pictures, Surprise me, pat); CSP clean; saving/half-made maker/old saves; offline list + cache v3; 44pt targets, rem, VoiceOver labels, Reduce Motion; nothing publishes or spends.
Test gaps: finding 1; no test pins collar numbers to the mockup; mask/position/large-text layout need a real Safari look.

## What changed (builder, 19 Dec 2026)
- Finding 1: fixed (73bcf34). The "copy was kept" message only shows when the copy was really stored. If it couldn't be, the old save is left as it is and a new message says so. A save from a newer version keeps its puppy untouched; Make your puppy then shows the reopen message instead of making a puppy that could never save. Tests added for both.
- Finding 2 (stage height at large text): the owner said yes on 19 Dec. The puppy area and picture are now capped by screen height, so they shrink only at big text sizes; normal sizes look the same as the mockup (mockup updated to match).
- Finding 3: fixed (6a98140). The dice emoji is hidden from VoiceOver. Test added.
- Finding 4: fixed (bf95d22). On step 1, VoiceOver says "Back to start". Test added.
- Finding 5: fixed (9fdcff8). Names can't use × or ÷; accented letters still work. Test added.
- Test gap: a test now pins the 9 collar fits to the mockup numbers (fdb2720).
- Still needs a real Safari look: collar mask and position, large-text layout.
- 65 tests pass. Not live.

## Words for the owner to okay
The owner okayed the new message on 19 Dec ("Yes to both").
New message (shows when a saved game can't be read and the game couldn't keep a copy):
> Your saved game couldn't be read. It was left as it is, so this game won't save.

Already in the game, now also shown when you tap Make your puppy on a save from a newer version:
> Close and reopen the game to get the latest version.

VoiceOver only (not on screen), step 1's Start button: "Back to start".
