# Fresh-eyes review of build step 1, round 2 (check of the fixes)

Reviewer: a second fresh agent with no history of this project, given the repo after the round 1 fixes (commit `55fd05e`).
What changed in response is listed at the end.

## Findings (as handed back)

All 23 tests pass; each new test fails on the old code, so the tests really check the fixes. All 9 findings are fixed (7 waits on the owner's okay of the messages). Nothing broken. Three small gaps:

1. app/app.js:35: storage can be readable but not writable (phone full, older Safari private browsing); first save fails quietly, no message (confirmed). Fix: if the first save() fails, show the "won't let the game save" message.
2. app/sw.js fromCopy: after 3s, if there's no copy of that file it returns an error though the network might still answer. Minor. Fix: with no copy, wait for the network.
3. sw tests can't catch clone-after-use, and don't test install/old-copy clearing. Fix: comment in sw.js, one install/activate test.

Fine: workflow limits, page kept as ./ only, cache name clears old copy, save copies never overwritten, go-live rules in plan.md/releases.md match AGENTS.md rule 4, //host check, manifest and accessibility tests.

## What changed in response

Each fix was saved as its own commit, with a test that fails on the old code.

- Round 1 finding 7 (messages): the owner okayed all four, with the "won't save" message changed to "This browser won't let the game save. Turn off private browsing, or try another browser." so it suits her Android friend too.
1. First save fails: the "won't save" message now shows. Tested.
2. No copy on the phone: after the 3-second wait it keeps waiting for the network, and only gives up if that fails. Tested (slow answer, and offline).
3. Comment in sw.js on why the copy is cloned first; new tests for install (every file kept) and activate (older copies cleared). Checked that each test fails if that code breaks.

Also: `docs/plan.md` now gives the order for the first go-live, because Cloudflare publishes as soon as it's connected.

28 tests pass. These last fixes were not re-checked by a third agent; the build 2 review will cover the files again.
