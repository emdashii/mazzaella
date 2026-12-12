# Board-game pages read the BGG XML API from the browser

The board-games and games-played pages (`static/js/bgg-collection-updater.js` and `static/js/bgg-plays.js`) fetch from the BoardGameGeek XML API in the visitor's browser. Results are cached in `localStorage` for 24 hours. The site has no server to fetch from.

The API has two behaviours that the scripts work around:

- **HTTP 202 means "queued".** BGG answers 202 while it prepares a response. Three of the five requests wait 3 seconds and ask again: both requests in `bgg-collection-updater.js`, and the collection request in `bgg-plays.js`. The plays and game-details requests in `bgg-plays.js` do not retry. Their 202 checks are inside `if (!response.ok)`, and `ok` is true for 202, so they read the 202 response as data. Issue #8 tracks this.
- **The `thing` endpoint takes at most 20 IDs.** Game details are fetched in batches of 20.
