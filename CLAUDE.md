# GLT · Green Light Training

Basketball training app: shot tracker on a half court, workouts with a guided timer, workout builder, and a player you dress with money earned by makes.
Plain HTML, CSS and JavaScript, no framework. `src/` is joined into one page, `dist/index.html`, and published as a claude.ai artifact:
https://claude.ai/artifact/6wntDSxLaD8GH86MsAPZVB (public, owned by Rafael)

Two people work on this repo, each with their own Claude Code. Talk to them in Hebrew, short and simple. App text, code and commit messages are in English.

## Commands

- `npm run dev`: preview at http://localhost:5173, rebuilt on every refresh. Once `FBCONF.apiKey` is set, sign-in there uses the real Firebase project.
- `npm run check`: fast checks, no browser.
- `npm test`: checks plus a real-browser run of the main features; screenshots go to `test-results/`.
- `npm run site`: writes `dist/site/`, the standalone website (same page plus the icon and manifest from `site/`).
- `npm run build`: writes `dist/index.html`. Never edit `dist/`; it is not in git.

## Working together

Do the git steps yourself; don't make the users type git commands.

1. Start of a task: `git switch main && git pull`, then a new branch such as `rafael/timer-skip`. If there is uncommitted work, ask first.
2. Check `gh pr list`. If an open pull request touches the same files, say so before starting.
3. One small topic per branch.
4. When done: `npm test`, look at the screenshots for visual changes, commit, push, open a pull request with a short description.
5. Merge only after CI is green and the user says to merge. Never push to `main` directly and never force-push a shared branch.
6. On a merge conflict, keep both people's intent. If they contradict, ask.

To let someone try a change on a real phone before it is merged, point the branch `trial` at it and run the `pages` workflow on `main`: `scripts/trial.mjs` puts it at https://yytrafa.github.io/glt-project/try/ with its own storage and no accounts. Delete the branch when the trial is over.

Only Rafael's account can publish (`/publish`), always from an up-to-date `main`. Don't edit the live artifact any other way, or the repo and the app drift apart.

The standalone website, https://yytrafa.github.io/glt-project/, is separate from the artifact: `.github/workflows/pages.yml` publishes it on every merge to `main`. `window.claude` doesn't exist there; players sign in with email through Firebase (project `glt-app-68c4f`), or join as a guest and stay on their device. Rules are in `firestore.rules`; publishing them is a manual step in the Firebase console.

## Code map

`src/index.html` lists every file in load order through `@include` lines. A new file must be added there; `npm run check` catches a missing one.

| Want to change | File in `src/` |
|---|---|
| Workouts and exercises | `js/10-data-programs.js`; home versions `js/15-data-home-exercises.js` |
| Workout list and page | `js/11-workouts.js`, `css/06-workouts.css` |
| Workout builder | `js/17-builder.js` |
| Guided timer | `js/20-timer.js`, `css/07-timer-figures-builder.css` |
| Court spots and zones, dates, colors of percentages | `js/01-core.js` |
| Logging shots, stats, streaks | `js/03-*` to `js/06-*` |
| Voice counting | `js/07-voice.js` |
| Exercise animations | `js/12-*` to `js/14-*` |
| The player: how the figure is drawn | `js/18-player-figure.js` |
| Clothes and prices, money, levels, shot sounds, the My player screen | `js/21-player.js`, `css/11-player.css` |
| Tour, settings | `js/24-*`, `js/25-*` |
| Anonymous daily usage counts | `js/28-usage-counts.js`; report: `node scripts/usage-report.mjs` |
| "Open as an app" button and guide (phones, website only) | `js/29-home-screen.js`, `css/10-home-screen.css`; pictures in `site/home/` |
| Sign-in inside Claude, saving to the account | `js/22-sign-in.js`, `js/27-account-sync.js` |
| Email accounts on the website, guest to account | `js/19-email-account.js`, `firestore.rules` |
| Designs (skins) | `css/01-base-themes.css`; Arena in `css/09-arena.css` |

## Rules that are easy to break

- All files in `js/` except `00` share one `{ }` scope: no `import`/`export`, and a name can be declared only once across them. Order matters for code that runs while loading.
- Exercise ids are positions: `program.group.index` (`exId`). Saved history, and `HOMEX` use them. Add exercises at the end of a group; inserting or reordering shifts everyone's saved ticks.
- Item ids in `js/21-player.js` are saved with players. Never rename, reuse or remove one. Money is computed from logged makes, never stored.
- Don't rename program ids, spot ids, `localStorage` keys or database paths without a migration.
- User data lives in the artifact database under `players/<username>/`; email accounts on the website live in Firestore under `users/<uid>/`. Never put user data in the repo and never delete it.
- The page must work when `claude.use(...)` returns `null`: it then saves on the device.
- Escape user text with `esc()` before it goes into `innerHTML`.
- Check new UI in Minimal (the default design) and in one dark design, at 390 px width.
- Scripts can load only from public CDNs, and inside Claude the page cannot call other servers, so Firebase works only on the website.

Open problems: `docs/known-issues.md`.
