# Known issues

2. **Player data has no access rules.** The artifact database has an empty rule list, so data under `players/` is shared: usernames separate players in the interface but don't protect the data. The username check in `js/22-sign-in.js` runs only in the page. Moving private data to `data/users/<id>/` fixes it, but needs a careful migration of existing data.
3. **Players outside the owner's organization may not be able to save to the account.** The platform lets outsiders with a public link read shared data but not write it. Their shots then stay on their device only. Test with a second account before inviting players. A fix may need a separate backend.
4. **A new visitor starts as `Rafa11`.** It is the default in `js/01-core.js`, so until a username is chosen the page connects to that player's data.
