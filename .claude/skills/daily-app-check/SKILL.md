---
name: daily-app-check
description: The daily bug check of the GLT app - runs the tests, checks the live site, uses the app like a player and reports in Hebrew. Use for the daily check or when asked to look for bugs.
---

# Daily app check

1. `git status`: if there is uncommitted work, leave it alone and check `origin/main` in a separate `git worktree`. Otherwise `git switch main && git pull`.
2. Run together: `npm test` and `node scripts/live-check.mjs` (the live site is up and matches `main`).
3. Look at the screenshots in `test-results/`.
4. Use the built page in a browser like a player, at 390 px, in Minimal and in one dark design. Take one area a day, by weekday:
   Sunday shot logging and undo, Monday stats and streaks, Tuesday workouts and exercise text, Wednesday timer, Thursday workout builder, Friday sign-in screen, guest mode, badges, settings and tour, Saturday voice counting (with a fake recognizer) and offline use.
   Try odd input: empty, very long, fast double taps, reload in the middle. Watch for page errors, cut-off text, spelling mistakes and wrong numbers.
5. Reproduce a suspected bug twice before calling it a bug.

If there is a real bug: fix the most important one on a new branch, add a test for it, run `npm test`, push and open a pull request. One open fix at a time; if one is already waiting, only report. **Never merge or publish without Rafael's yes.** Never touch player data, and never create accounts or write to the real Firebase project: use `tests/fake-firebase.js`.

Report in Hebrew, short: all fine or not, what was checked today, what is broken and what it does to a player, and one question if a fix waits for approval. If all is fine, two lines are enough. Say plainly if a check could not run.
