---
name: publish
description: Publish the current main branch of GLT to the live claude.ai artifact. Use only when the user asks to publish or release the app.
---

# Publish GLT

Live artifact: https://claude.ai/artifact/6wntDSxLaD8GH86MsAPZVB. It is public, so every publish reaches all players at once. Only its owner, Rafael, can publish.

1. `git switch main && git pull`. Stop if there are uncommitted changes.
2. `npm test` and `npm run build`. Stop if anything fails.
3. Look for changes made outside the repo: read the live artifact's source and compare it with a build of the git tag `published` (use a temporary `git worktree`, and remove it after). If they differ, show the user the difference and bring it into the repo first. Don't overwrite it.
4. Tell the user in one or two Hebrew sentences what will change for players, and ask for a yes.
5. Publish `dist/index.html` to that same URL with the Artifact tool. Never create a new artifact. Keep the title `GLT`, the sharing, and the capabilities: `db`, `user` (scopes `profile` and `email`), `dictation`, `ui` (`claims: all`).
6. `git tag -f published && git push -f origin published`.
7. Ask the user to open the live app and check that their shots are still there.

If the tool says the account can't edit the artifact, this is not Rafael's account. Don't publish a copy; tell the user that Rafael needs to run `/publish`.
