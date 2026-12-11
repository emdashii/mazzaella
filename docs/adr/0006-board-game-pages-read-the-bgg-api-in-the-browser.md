# Board-game pages read the BGG XML API from the browser

The board-games and games-played pages (`static/js/bgg-collection-updater.js` and `static/js/bgg-plays.js`) fetch from the BoardGameGeek XML API in the visitor's browser. Results are cached in `localStorage` for 24 hours. The site has no server to fetch from.

The API has two behaviours that the scripts work around:

- **HTTP 202 means "queued".** BGG answers 202 while it prepares a collection or plays response. The scripts wait and request again. They do not treat 202 as success or as an error.
- **The `thing` endpoint takes at most 20 IDs.** Game details are fetched in batches of 20.
