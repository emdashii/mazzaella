# Delete comments, 2026-12-11

Elliott's "Every codebase: delete comments, ban new ones with a ratchet" prompt (NetworkSetup `prompts.md`), run on mazzaella. Line numbers are from `main` at `323c700`, before the deletions.

## Scope

Scanned: every tracked `.js`, `.mjs`, `.css`, `.scss`, `.html` (Hugo templates, including inline scripts and styles), and `.ps1` file outside `content/`, `themes/` (the hugo-texify3 submodule, its own repository), `public/`, `resources/`, and `node_modules/`. Skipped: Markdown and Org content, TOML and JSON config, SVG and image assets (no SVG has a comment), and the LilyPond download in `static/lilypond/`.

## Counts

| Category | Comments | Lines | Action |
|---|---:|---:|---|
| Tautology | 348 | 376 | Deleted |
| Excuse | 9 | 14 | Deleted; issues #2 to #6 |
| Stale | 9 | 27 | Deleted |
| Decision Record | 72 | 140 | 64 moved to ADRs 0001 to 0006; 8 already recorded in the post or build.ps1's help |
| **Total** | **438** | **557** | |

A "comment" here is a run of consecutive own-line comments, or one trailing comment. The ratchet counts lines.

## Left alone (step 1)

| Comment | Why |
|---|---|
| `layouts/_markup/render-link.html:9` `{{- /**/ -}}` | Go template whitespace control: it trims the trailing newline from every rendered link. The words "chomp trailing newline" were deleted as a tautology; the empty action stays, and the scanner exempts an empty `{{- /**/ -}}`. |
| `build.ps1:1-36` `<# .SYNOPSIS … #>` | PowerShell comment-based help, which `Get-Help` reads. Treated as a docstring and left out of the audit and the ratchet (36 lines). |

There are no lint or type directives, shebangs, or license headers in scope.

## Lines

- Shed this run: 557 comment lines. The edited files are 538 lines shorter (trailing comments leave their code line, and blank lines left between two deletions were folded).
- Still allowed by the baseline: 0. `tests/comment-baseline.json` is `{}`.
- Shed if every remaining comment goes: 0. Only the two exempt items above remain.

## Every comment

| File:line | Category | Action | Where it went | Comment |
|---|---|---|---|---|
| `assets/sass/layouts/recent-posts.scss:1-2` | Decision Record | moved to ADR | [ADR 0005](../docs/adr/0005-site-templates-theme-overrides-and-analytics.md) | Homepage "newest posts" list. Mirrors the post-group styles in the theme's list.scss, w… |
| `assets/sass/layouts/recent-posts.scss:26-27` | Decision Record | moved to ADR | [ADR 0005](../docs/adr/0005-site-templates-theme-overrides-and-analytics.md) | Touch screens get no hover highlight, so separate rows with a rule and give the titles … |
| `build.ps1:61-62` | Decision Record | deleted; already recorded | already in build.ps1's comment-based help | True when Explorer started this script (double-click), in which case the console window… |
| `build.ps1:74-77` | Decision Record | moved to ADR | [ADR 0001](../docs/adr/0001-build-script-works-around-windows-powershell-and-doom.md) | Native tools here (emacs, hugo) report progress on stderr. Under Windows PowerShell 5.1… |
| `build.ps1:90-93` | Decision Record | moved to ADR | [ADR 0001](../docs/adr/0001-build-script-works-around-windows-powershell-and-doom.md) | ox-hugo needs org, tomelr, and ox-hugo on the Emacs load-path. Doom installs these unde… |
| `build.ps1:104` | Decision Record | moved to ADR | [ADR 0001](../docs/adr/0001-build-script-works-around-windows-powershell-and-doom.md) | Newest build-* directory first, so a rebuilt Doom wins. |
| `build.ps1:139-142` | Decision Record | moved to ADR | [ADR 0001](../docs/adr/0001-build-script-works-around-windows-powershell-and-doom.md) | Pass the file with Emacs' own --visit flag rather than embedding it in a quoted elisp s… |
| `build.ps1:214-216` | Decision Record | deleted; already recorded | already in build.ps1's comment-based help | Double-clicking closes the window the moment the script ends, so hold it open either wa… |
| `layouts/_default/baseof.html:8` | Tautology | deleted |  | author |
| `layouts/_default/baseof.html:11` | Tautology | deleted |  | description |
| `layouts/_default/baseof.html:20` | Tautology | deleted |  | favicon |
| `layouts/_default/baseof.html:26` | Tautology | deleted |  | keywords |
| `layouts/_default/baseof.html:33` | Tautology | deleted |  | math |
| `layouts/_default/baseof.html:38` | Tautology | deleted |  | buymeacoffee |
| `layouts/_default/baseof.html:41` | Tautology | deleted |  | opengraph |
| `layouts/_default/baseof.html:44` | Tautology | deleted |  | permalink |
| `layouts/_default/baseof.html:47` | Tautology | deleted |  | rss |
| `layouts/_default/baseof.html:53` | Tautology | deleted |  | schema |
| `layouts/_default/baseof.html:56` | Tautology | deleted |  | style |
| `layouts/_default/baseof.html:67` | Tautology | deleted |  | title |
| `layouts/_default/baseof.html:74` | Tautology | deleted |  | twitter |
| `layouts/_default/baseof.html:77` | Decision Record | moved to ADR | [ADR 0005](../docs/adr/0005-site-templates-theme-overrides-and-analytics.md) | analytics: production builds only; data-domains skips deploy previews |
| `layouts/_default/baseof.html:93` | Tautology | deleted |  | javascript |
| `layouts/_default/baseof.html:96` | Tautology | deleted |  | custom css |
| `layouts/_default/baseof.html:101` | Tautology | deleted |  | custom js |
| `layouts/_default/baseof.html:106` | Excuse | deleted; issue filed | [#4](https://github.com/emdashii/mazzaella/issues/4) | google analytics: disabled until the measurement plan is ready |
| `layouts/_default/list.html:14` | Decision Record | moved to ADR | [ADR 0005](../docs/adr/0005-site-templates-theme-overrides-and-analytics.md) | no favicons |
| `layouts/_default/list.html:15` | Decision Record | moved to ADR | [ADR 0005](../docs/adr/0005-site-templates-theme-overrides-and-analytics.md) | https |
| `layouts/_default/list.html:16` | Decision Record | moved to ADR | [ADR 0005](../docs/adr/0005-site-templates-theme-overrides-and-analytics.md) | dark theme |
| `layouts/_default/list.html:17` | Decision Record | moved to ADR | [ADR 0005](../docs/adr/0005-site-templates-theme-overrides-and-analytics.md) | no ads |
| `layouts/_markup/render-link.html:9` | Tautology | deleted | kept the empty `{{- /**/ -}}` action; see ADR 0005 | chomp trailing newline |
| `static/css/csv-table.css:118` | Tautology | deleted |  | General layout and container styling |
| `static/css/csv-table.css:131` | Tautology | deleted |  | Year filter dropdown styling |
| `static/css/csv-table.css:160` | Tautology | deleted |  | We'll use a custom select wrapper to add the arrow |
| `static/css/csv-table.css:191` | Tautology | deleted |  | Refresh button styling |
| `static/css/csv-table.css:221` | Tautology | deleted |  | Summary statistics styling |
| `static/css/driveway-clearance.css:1` | Tautology | deleted |  | driveway clearance calculator. Colours come from the theme's Flexoki variables. |
| `static/css/driveway-clearance.css:100-101` | Decision Record | moved to ADR | [ADR 0003](../docs/adr/0003-driveway-clearance-page-behaviour.md) | No answer for the inputs on screen. Keep the space so the page doesn't jump under someo… |
| `static/css/driveway-clearance.css:229-230` | Decision Record | moved to ADR | [ADR 0003](../docs/adr/0003-driveway-clearance-page-behaviour.md) | The theme makes every table its own sideways scroller; this one scrolls in .dc-profile-… |
| `static/css/driveway-clearance.css:246` | Decision Record | moved to ADR | [ADR 0003](../docs/adr/0003-driveway-clearance-page-behaviour.md) | Fits four columns in a 320px screen; full width from about 32rem. |
| `static/css/driveway-clearance.css:298-299` | Decision Record | moved to ADR | [ADR 0003](../docs/adr/0003-driveway-clearance-page-behaviour.md) | Narrow: each direction becomes a block, with its action beside the name and the detail … |
| `static/css/driveway-clearance.css:315` | Decision Record | moved to ADR | [ADR 0003](../docs/adr/0003-driveway-clearance-page-behaviour.md) | Beats the theme's boxed table cells; the row draws the rule. |
| `static/js/bgg-collection-updater.js:1-3` | Excuse | deleted; issue filed | [#2](https://github.com/emdashii/mazzaella/issues/2) | BGG Collection Updater This script fetches collection data from BGG and updates the loa… |
| `static/js/bgg-collection-updater.js:5` | Tautology | deleted |  | Cache settings |
| `static/js/bgg-collection-updater.js:7` | Tautology | deleted |  | 24 hours in milliseconds |
| `static/js/bgg-collection-updater.js:9` | Tautology | deleted |  | Initialize the updater after the table is loaded |
| `static/js/bgg-collection-updater.js:11` | Tautology | deleted |  | Create update controls |
| `static/js/bgg-collection-updater.js:14` | Tautology | deleted |  | Check if we should update data |
| `static/js/bgg-collection-updater.js:17` | Excuse | deleted; issue filed | [#2](https://github.com/emdashii/mazzaella/issues/2) | Small delay to ensure the CSV table is initialized first |
| `static/js/bgg-collection-updater.js:20` | Tautology | deleted |  | Create update button and status |
| `static/js/bgg-collection-updater.js:24` | Tautology | deleted |  | Create controls container |
| `static/js/bgg-collection-updater.js:28` | Tautology | deleted |  | Create status indicator |
| `static/js/bgg-collection-updater.js:40` | Tautology | deleted |  | Create update button |
| `static/js/bgg-collection-updater.js:48` | Tautology | deleted |  | Append controls |
| `static/js/bgg-collection-updater.js:52` | Tautology | deleted |  | Insert after column toggle |
| `static/js/bgg-collection-updater.js:56` | Stale | deleted |  | Add styles if needed (use style tag or reference plays-styles.css) |
| `static/js/bgg-collection-updater.js:60` | Tautology | deleted |  | Fetch collection data from BGG |
| `static/js/bgg-collection-updater.js:62` | Tautology | deleted |  | Your BGG username |
| `static/js/bgg-collection-updater.js:65` | Tautology | deleted |  | Update status |
| `static/js/bgg-collection-updater.js:70` | Tautology | deleted |  | Fetch collection XML from BGG |
| `static/js/bgg-collection-updater.js:73` | Tautology | deleted |  | Process and format data to match CSV structure |
| `static/js/bgg-collection-updater.js:76` | Tautology | deleted |  | Save to cache |
| `static/js/bgg-collection-updater.js:83` | Tautology | deleted |  | Update table with new data |
| `static/js/bgg-collection-updater.js:86` | Tautology | deleted |  | Update status |
| `static/js/bgg-collection-updater.js:97` | Tautology | deleted |  | Check if we should update from cache |
| `static/js/bgg-collection-updater.js:105` | Tautology | deleted |  | Get cached data if available and not expired |
| `static/js/bgg-collection-updater.js:119` | Tautology | deleted |  | Fetch collection data from BGG |
| `static/js/bgg-collection-updater.js:121` | Tautology | deleted |  | Construct API URL - Include all stats, comments, and ratings |
| `static/js/bgg-collection-updater.js:127` | Decision Record | moved to ADR | [ADR 0006](../docs/adr/0006-board-game-pages-read-the-bgg-api-in-the-browser.md) | Handle 202 (processing) status |
| `static/js/bgg-collection-updater.js:129` | Tautology | deleted |  | Wait and retry |
| `static/js/bgg-collection-updater.js:142` | Tautology | deleted |  | Initial data collection from the collection API |
| `static/js/bgg-collection-updater.js:145` | Tautology | deleted |  | Extract basic item info |
| `static/js/bgg-collection-updater.js:153` | Tautology | deleted |  | Extract stats |
| `static/js/bgg-collection-updater.js:161` | Tautology | deleted |  | Extract ratings |
| `static/js/bgg-collection-updater.js:164` | Tautology | deleted |  | Get user's rating |
| `static/js/bgg-collection-updater.js:168` | Tautology | deleted |  | Get average rating |
| `static/js/bgg-collection-updater.js:174` | Tautology | deleted |  | Get weight/complexity |
| `static/js/bgg-collection-updater.js:180` | Tautology | deleted |  | Get rank |
| `static/js/bgg-collection-updater.js:192` | Tautology | deleted |  | Extract status info |
| `static/js/bgg-collection-updater.js:199` | Tautology | deleted |  | Extract additional info |
| `static/js/bgg-collection-updater.js:205` | Tautology | deleted |  | Get list of game IDs to fetch additional details |
| `static/js/bgg-collection-updater.js:211` | Tautology | deleted |  | Fetch additional game details using the thing API |
| `static/js/bgg-collection-updater.js:221` | Tautology | deleted |  | Fetch additional game details from the BGG API |
| `static/js/bgg-collection-updater.js:223` | Decision Record | moved to ADR | [ADR 0006](../docs/adr/0006-board-game-pages-read-the-bgg-api-in-the-browser.md) | Process in batches of 20 (API limit) |
| `static/js/bgg-collection-updater.js:240` | Decision Record | moved to ADR | [ADR 0006](../docs/adr/0006-board-game-pages-read-the-bgg-api-in-the-browser.md) | Handle 202 (processing) status |
| `static/js/bgg-collection-updater.js:242` | Tautology | deleted |  | Wait and retry |
| `static/js/bgg-collection-updater.js:256` | Tautology | deleted |  | Process each game |
| `static/js/bgg-collection-updater.js:263` | Excuse | deleted; issue filed | [#3](https://github.com/emdashii/mazzaella/issues/3) | Let's add some debug logging to see the data structure |
| `static/js/bgg-collection-updater.js:266` | Tautology | deleted |  | Update any additional fields we need |
| `static/js/bgg-collection-updater.js:271` | Tautology | deleted |  | Average rating |
| `static/js/bgg-collection-updater.js:277` | Tautology | deleted |  | Weight/complexity |
| `static/js/bgg-collection-updater.js:283` | Tautology | deleted |  | Rank |
| `static/js/bgg-collection-updater.js:302` | Tautology | deleted |  | Extract best player count |
| `static/js/bgg-collection-updater.js:320` | Tautology | deleted |  | Store best player count |
| `static/js/bgg-collection-updater.js:323` | Tautology | deleted |  | Calculate recommended players |
| `static/js/bgg-collection-updater.js:343` | Tautology | deleted |  | Consider it recommended if at least 60% of votes are for Best or Recommended |
| `static/js/bgg-collection-updater.js:352` | Tautology | deleted |  | Get recommended age |
| `static/js/bgg-collection-updater.js:360` | Tautology | deleted |  | Sort by votes and get the top age |
| `static/js/bgg-collection-updater.js:369` | Tautology | deleted |  | Get language dependence |
| `static/js/bgg-collection-updater.js:377` | Tautology | deleted |  | Sort by votes and get the top language dependence |
| `static/js/bgg-collection-updater.js:395` | Tautology | deleted |  | Format collection data to match your CSV structure |
| `static/js/bgg-collection-updater.js:397` | Tautology | deleted |  | Filter to only include owned games |
| `static/js/bgg-collection-updater.js:401` | Tautology | deleted |  | Update table with new data |
| `static/js/bgg-collection-updater.js:403` | Excuse | deleted; issue filed | [#3](https://github.com/emdashii/mazzaella/issues/3) | Debug: Check if we have the key fields |
| `static/js/bgg-collection-updater.js:414` | Tautology | deleted |  | Update table with new data |
| `static/js/bgg-collection-updater.js:415` | Excuse | deleted; issue filed | [#2](https://github.com/emdashii/mazzaella/issues/2) | Direct reference to config1 |
| `static/js/bgg-collection-updater.js:417` | Tautology | deleted |  | Re-render the table with new data |
| `static/js/bgg-collection-updater.js:421` | Tautology | deleted |  | Render each row |
| `static/js/bgg-collection-updater.js:436` | Tautology | deleted |  | Add styles for the update controls |
| `static/js/bgg-plays.js:1` | Tautology | deleted |  | Cache management |
| `static/js/bgg-plays.js:3` | Tautology | deleted |  | 24 hours in milliseconds |
| `static/js/bgg-plays.js:5` | Tautology | deleted |  | Main function to initialize the plays table |
| `static/js/bgg-plays.js:8` | Tautology | deleted |  | Set up the table headers |
| `static/js/bgg-plays.js:20` | Tautology | deleted |  | Initialize column toggles |
| `static/js/bgg-plays.js:34` | Tautology | deleted |  | Get the plays data |
| `static/js/bgg-plays.js:37` | Tautology | deleted |  | Update year filter |
| `static/js/bgg-plays.js:40` | Tautology | deleted |  | Set up year filter change event |
| `static/js/bgg-plays.js:45` | Tautology | deleted |  | Set up refresh button |
| `static/js/bgg-plays.js:52` | Tautology | deleted |  | Render the table data |
| `static/js/bgg-plays.js:55` | Tautology | deleted |  | Add sort listeners |
| `static/js/bgg-plays.js:60` | Tautology | deleted |  | Update summary stats |
| `static/js/bgg-plays.js:69` | Tautology | deleted |  | Function to filter and render plays based on the selected year |
| `static/js/bgg-plays.js:78` | Tautology | deleted |  | Create a copy of the game with filtered plays |
| `static/js/bgg-plays.js:84` | Tautology | deleted |  | Update quantity for this year |
| `static/js/bgg-plays.js:87` | Tautology | deleted |  | Update most recent play |
| `static/js/bgg-plays.js:102` | Tautology | deleted |  | Function to populate the year filter dropdown |
| `static/js/bgg-plays.js:106` | Tautology | deleted |  | Clear existing options except "All" |
| `static/js/bgg-plays.js:111` | Tautology | deleted |  | Get unique years from plays |
| `static/js/bgg-plays.js:120` | Tautology | deleted |  | Add years to dropdown in descending order |
| `static/js/bgg-plays.js:130` | Tautology | deleted |  | Default to current year if available, otherwise "all" |
| `static/js/bgg-plays.js:137` | Tautology | deleted |  | Function to fetch play data from BGG API with caching |
| `static/js/bgg-plays.js:139` | Tautology | deleted |  | Check if data exists in cache and is fresh |
| `static/js/bgg-plays.js:153` | Tautology | deleted |  | Prepare data structure |
| `static/js/bgg-plays.js:161` | Tautology | deleted |  | Map to track unique games |
| `static/js/bgg-plays.js:165` | Tautology | deleted |  | Fetch plays data (potentially multiple pages) |
| `static/js/bgg-plays.js:173` | Tautology | deleted |  | Process each play |
| `static/js/bgg-plays.js:177` | Tautology | deleted |  | If this is a new game, add it to the map |
| `static/js/bgg-plays.js:188` | Tautology | deleted |  | Update the game data |
| `static/js/bgg-plays.js:193` | Stale | deleted |  | We're not tracking user plays/wins |
| `static/js/bgg-plays.js:196` | Tautology | deleted |  | Check if there are more pages |
| `static/js/bgg-plays.js:202` | Tautology | deleted |  | Sort plays by date (newest first) for each game |
| `static/js/bgg-plays.js:210` | Tautology | deleted |  | Convert map to array and sort by play count |
| `static/js/bgg-plays.js:213` | Tautology | deleted |  | Fetch additional game details (ratings, weight, etc.) |
| `static/js/bgg-plays.js:216` | Tautology | deleted |  | Fetch user collection data to get personal ratings |
| `static/js/bgg-plays.js:219` | Tautology | deleted |  | Calculate total plays |
| `static/js/bgg-plays.js:222` | Tautology | deleted |  | Cache the results |
| `static/js/bgg-plays.js:232` | Tautology | deleted |  | Function to fetch XML from the BGG API |
| `static/js/bgg-plays.js:241` | Decision Record | moved to ADR | [ADR 0006](../docs/adr/0006-board-game-pages-read-the-bgg-api-in-the-browser.md) | BGG is processing the request, wait and retry |
| `static/js/bgg-plays.js:258` | Tautology | deleted |  | Function to parse play data from XML |
| `static/js/bgg-plays.js:273` | Tautology | deleted |  | Parse players |
| `static/js/bgg-plays.js:291` | Tautology | deleted |  | Function to enrich games with user's personal ratings from collection |
| `static/js/bgg-plays.js:294` | Tautology | deleted |  | Fetch user's collection data |
| `static/js/bgg-plays.js:298` | Decision Record | moved to ADR | [ADR 0006](../docs/adr/0006-board-game-pages-read-the-bgg-api-in-the-browser.md) | Handle the 202 status (BGG is processing the request) |
| `static/js/bgg-plays.js:314` | Tautology | deleted |  | Process items in the collection |
| `static/js/bgg-plays.js:321` | Tautology | deleted |  | Extract user rating |
| `static/js/bgg-plays.js:338` | Tautology | deleted |  | Function to enrich game data with details from the BGG API |
| `static/js/bgg-plays.js:340` | Decision Record | moved to ADR | [ADR 0006](../docs/adr/0006-board-game-pages-read-the-bgg-api-in-the-browser.md) | Process games in batches of 20 (API limit) |
| `static/js/bgg-plays.js:351` | Decision Record | moved to ADR | [ADR 0006](../docs/adr/0006-board-game-pages-read-the-bgg-api-in-the-browser.md) | BGG is processing the request, wait and retry |
| `static/js/bgg-plays.js:353` | Tautology | deleted |  | Try this batch again |
| `static/js/bgg-plays.js:365` | Tautology | deleted |  | Process each game in the response |
| `static/js/bgg-plays.js:372` | Tautology | deleted |  | Extract year published |
| `static/js/bgg-plays.js:378` | Tautology | deleted |  | Extract min/max players |
| `static/js/bgg-plays.js:384` | Tautology | deleted |  | Extract playing time |
| `static/js/bgg-plays.js:388` | Tautology | deleted |  | Extract statistics |
| `static/js/bgg-plays.js:391` | Tautology | deleted |  | Extract average rating |
| `static/js/bgg-plays.js:397` | Tautology | deleted |  | Extract weight/complexity |
| `static/js/bgg-plays.js:403` | Tautology | deleted |  | Extract BGG rank |
| `static/js/bgg-plays.js:417` | Tautology | deleted |  | Function to render the plays table |
| `static/js/bgg-plays.js:436` | Tautology | deleted |  | Function to toggle column visibility |
| `static/js/bgg-plays.js:450` | Tautology | deleted |  | Function to format cell data |
| `static/js/bgg-plays.js:471` | Tautology | deleted |  | Function to format date strings |
| `static/js/bgg-plays.js:483` | Tautology | deleted |  | Function to sort the plays table |
| `static/js/bgg-plays.js:489` | Tautology | deleted |  | Update sort indicators |
| `static/js/bgg-plays.js:495` | Tautology | deleted |  | Get the current filtered data |
| `static/js/bgg-plays.js:519` | Tautology | deleted |  | Sort the data |
| `static/js/bgg-plays.js:524` | Tautology | deleted |  | Handle specific column types |
| `static/js/bgg-plays.js:547` | Tautology | deleted |  | Compare the values |
| `static/js/bgg-plays.js:555` | Tautology | deleted |  | Render the sorted data |
| `static/js/bgg-plays.js:559` | Tautology | deleted |  | Function to update summary statistics |
| `static/js/bgg-plays.js:586` | Tautology | deleted |  | Function to clear the cache |
| `static/js/bgg-plays.js:591` | Tautology | deleted |  | Function to clear UI elements before rebuilding |
| `static/js/bgg-plays.js:593` | Tautology | deleted |  | Clear table headers |
| `static/js/bgg-plays.js:597` | Tautology | deleted |  | Clear table body |
| `static/js/bgg-plays.js:601` | Tautology | deleted |  | Clear column toggles |
| `static/js/bgg-plays.js:605` | Tautology | deleted |  | Reset year filter (keeping only the "All" option) |
| `static/js/bgg-plays.js:611` | Tautology | deleted |  | Reset summary stats |
| `static/js/bgg-plays.js:616` | Tautology | deleted |  | End of file |
| `static/js/csv-table.js:1` | Tautology | deleted |  | CSV Parser implementation |
| `static/js/csv-table.js:8` | Tautology | deleted |  | Parse a line respecting quotes |
| `static/js/csv-table.js:19` | Tautology | deleted |  | Handle escaped quotes |
| `static/js/csv-table.js:21` | Tautology | deleted |  | Skip next quote |
| `static/js/csv-table.js:32` | Tautology | deleted |  | Push the last value |
| `static/js/csv-table.js:36` | Tautology | deleted |  | Parse headers |
| `static/js/csv-table.js:39` | Tautology | deleted |  | Parse data rows |
| `static/js/csv-table.js:41` | Tautology | deleted |  | Skip empty lines |
| `static/js/csv-table.js:49` | Tautology | deleted |  | Remove surrounding quotes if they exist |
| `static/js/csv-table.js:54` | Tautology | deleted |  | Convert to number if possible and requested |
| `static/js/csv-table.js:72` | Tautology | deleted |  | Function to initialize the table |
| `static/js/csv-table.js:80` | Tautology | deleted |  | Initialize headers |
| `static/js/csv-table.js:92` | Tautology | deleted |  | Initialize column toggles |
| `static/js/csv-table.js:106` | Tautology | deleted |  | Populate table |
| `static/js/csv-table.js:109` | Tautology | deleted |  | Add sort listeners |
| `static/js/csv-table.js:120` | Tautology | deleted |  | Function to render table data |
| `static/js/csv-table.js:139` | Tautology | deleted |  | Function to toggle column visibility |
| `static/js/csv-table.js:153` | Tautology | deleted |  | Function to format cell data |
| `static/js/csv-table.js:170-173` | Stale | deleted |  | // Function to render table data function renderTableData(data, columnConfig) { const t… |
| `static/js/csv-table.js:175-186` | Stale | deleted |  | data.forEach(row => { const tr = document.createElement('tr'); Object.entries(columnCon… |
| `static/js/csv-table.js:188` | Tautology | deleted |  | Function to sort table |
| `static/js/csv-table.js:194` | Tautology | deleted |  | Update sort indicators |
| `static/js/csv-table.js:200` | Tautology | deleted |  | Get and sort rows |
| `static/js/csv-table.js:221` | Tautology | deleted |  | Reorder rows |
| `static/js/driveway-clearance.js:1-3` | Tautology | deleted |  | driveway-clearance.js - page wiring for the driveway clearance calculator. The geometry… |
| `static/js/driveway-clearance.js:9` | Decision Record | deleted; already recorded | already in [the post](../content/posts/driveway-clearance.md) | Rough archetypes, not any specific model. Inches. |
| `static/js/driveway-clearance.js:30` | Decision Record | moved to ADR | [ADR 0003](../docs/adr/0003-driveway-clearance-page-behaviour.md) | aria-invalid="" means false, so set the word. |
| `static/js/driveway-clearance.js:41` | Tautology | deleted |  | Set while the driveway table holds something that is not a profile. |
| `static/js/driveway-clearance.js:43` | Tautology | deleted |  | Car centre to return to once an invalid edit is corrected. |
| `static/js/driveway-clearance.js:49` | Tautology | deleted |  | ---------- inputs ---------- |
| `static/js/driveway-clearance.js:112` | Tautology | deleted |  | ---------- share link ---------- |
| `static/js/driveway-clearance.js:120` | Decision Record | moved to ADR | [ADR 0003](../docs/adr/0003-driveway-clearance-page-behaviour.md) | Leave the address alone until something differs from the defaults. |
| `static/js/driveway-clearance.js:146` | Tautology | deleted |  | ---------- analysis ---------- |
| `static/js/driveway-clearance.js:164-166` | Decision Record | moved to ADR | [ADR 0003](../docs/adr/0003-driveway-clearance-page-behaviour.md) | Anything that stops the inputs on screen from describing one car on one driveway. Check… |
| `static/js/driveway-clearance.js:177-178` | Decision Record | moved to ADR | [ADR 0003](../docs/adr/0003-driveway-clearance-page-behaviour.md) | No answer for these inputs: take the old one off the page and out of reach (results, dr… |
| `static/js/driveway-clearance.js:245-246` | Decision Record | moved to ADR | [ADR 0003](../docs/adr/0003-driveway-clearance-page-behaviour.md) | Explicit roles keep the table's meaning when narrow screens lay the rows out as grids. |
| `static/js/driveway-clearance.js:256` | Decision Record | moved to ADR | [ADR 0003](../docs/adr/0003-driveway-clearance-page-behaviour.md) | One sentence that never says more than the two verdict rows do. |
| `static/js/driveway-clearance.js:284` | Tautology | deleted |  | ---------- drawing ---------- |
| `static/js/driveway-clearance.js:299-300` | Decision Record | moved to ADR | [ADR 0003](../docs/adr/0003-driveway-clearance-page-behaviour.md) | Series hues: validated pairs for each scheme (blue-600/orange-600 on paper, blue-400/or… |
| `static/js/driveway-clearance.js:319-321` | Decision Record | moved to ADR | [ADR 0003](../docs/adr/0003-driveway-clearance-page-behaviour.md) | Silhouette in the nose-in car frame, as (distance back from the front bumper, height). … |
| `static/js/driveway-clearance.js:343` | Decision Record | moved to ADR | [ADR 0003](../docs/adr/0003-driveway-clearance-page-behaviour.md) | Follow the car at true scale: the car spans about 70% of the width. |
| `static/js/driveway-clearance.js:355` | Tautology | deleted |  | Grid every foot. |
| `static/js/driveway-clearance.js:371` | Tautology | deleted |  | Ground. |
| `static/js/driveway-clearance.js:386` | Tautology | deleted |  | Street edge and last measured point. |
| `static/js/driveway-clearance.js:397` | Tautology | deleted |  | Body. Map nose-in frame (d back from front bumper) to the pose frame. |
| `static/js/driveway-clearance.js:414` | Tautology | deleted |  | Underside, the part that matters. |
| `static/js/driveway-clearance.js:421` | Tautology | deleted |  | Tires. |
| `static/js/driveway-clearance.js:436` | Tautology | deleted |  | Tightest point right now. |
| `static/js/driveway-clearance.js:451` | Decision Record | moved to ADR | [ADR 0003](../docs/adr/0003-driveway-clearance-page-behaviour.md) | Caption in the corner, so it never collides with the drawing. |
| `static/js/driveway-clearance.js:461` | Tautology | deleted |  | Scale bar. |
| `static/js/driveway-clearance.js:471` | Tautology | deleted |  | Clearance chart: x = where the car's centre is, y = smallest gap. |
| `static/js/driveway-clearance.js:509` | Tautology | deleted |  | Margin band and contact line. |
| `static/js/driveway-clearance.js:517` | Tautology | deleted |  | Axes and grid. |
| `static/js/driveway-clearance.js:543` | Decision Record | moved to ADR | [ADR 0003](../docs/adr/0003-driveway-clearance-page-behaviour.md) | Series: nose first solid, tail first dashed, so identity is not colour alone. |
| `static/js/driveway-clearance.js:554` | Tautology | deleted |  | Current position. |
| `static/js/driveway-clearance.js:569` | Tautology | deleted |  | Hover readout. |
| `static/js/driveway-clearance.js:599` | Tautology | deleted |  | ---------- controls ---------- |
| `static/js/driveway-clearance.js:633` | Decision Record | moved to ADR | [ADR 0003](../docs/adr/0003-driveway-clearance-page-behaviour.md) | Read the length each frame: editing the car mid-drive changes it. |
| `static/js/driveway-clearance.js:671` | Decision Record | moved to ADR | [ADR 0003](../docs/adr/0003-driveway-clearance-page-behaviour.md) | NaN (blank or negative) is an input problem, not "keep the last one". |
| `static/js/driveway-clearance.js:703` | Tautology | deleted |  | Jump to the nearer of the two lines at that spot. |
| `static/js/driveway-clearance.js:714` | Tautology | deleted |  | Driveway table. |
| `static/js/driveway-clearance.js:716` | Decision Record | moved to ADR | [ADR 0003](../docs/adr/0003-driveway-clearance-page-behaviour.md) | Switching units redraws the table from the last profile that worked. |
| `static/js/driveway-clearance.js:739` | Decision Record | moved to ADR | [ADR 0003](../docs/adr/0003-driveway-clearance-page-behaviour.md) | Keep at least two driveway points (slope rows are one fewer than points). |
| `static/js/driveway-clearance.js:746` | Decision Record | moved to ADR | [ADR 0003](../docs/adr/0003-driveway-clearance-page-behaviour.md) | Leave a half-typed table alone; add a blank row to it. |
| `static/js/driveway-clearance.js:754` | Decision Record | moved to ADR | [ADR 0003](../docs/adr/0003-driveway-clearance-page-behaviour.md) | Continue the last slope for another 12 inches of run. |
| `static/js/driveway-geometry.js:1-13` | Decision Record | deleted; already recorded | already in [the post](../content/posts/driveway-clearance.md) | driveway-geometry.js - side-view clearance model for a car crossing a driveway. Units a… |
| `static/js/driveway-geometry.js:22` | Decision Record | deleted; already recorded | already in [the post](../content/posts/driveway-clearance.md) | Horizontal run added before the first and after the last measured point. |
| `static/js/driveway-geometry.js:69-71` | Decision Record | moved to ADR | [ADR 0002](../docs/adr/0002-driveway-clearance-geometry.md) | Height of a tire's centre when the tire rests on the ground above x. The tire touches e… |
| `static/js/driveway-geometry.js:85` | Tautology | deleted |  | Contact point on the segment for a centre directly above x. |
| `static/js/driveway-geometry.js:102-104` | Decision Record | moved to ADR | [ADR 0002](../docs/adr/0002-driveway-clearance-geometry.md) | Place the leading wheel one wheelbase from the trailing wheel, both on the ground. The … |
| `static/js/driveway-geometry.js:118-120` | Decision Record | moved to ADR | [ADR 0002](../docs/adr/0002-driveway-clearance-geometry.md) | Underside polyline in the car frame: x forward from the trailing axle, y = height above… |
| `static/js/driveway-geometry.js:129` | Tautology | deleted |  | Names the leading overhang that starts here (see segmentName). |
| `static/js/driveway-geometry.js:135-136` | Tautology | deleted |  | Each underside segment is named after the part it belongs to: the trailing overhang, th… |
| `static/js/driveway-geometry.js:163-166` | Decision Record | deleted; already recorded | already in [the post](../content/posts/driveway-clearance.md) | Smallest vertical gap between one straight underside segment and the ground. Both are s… |
| `static/js/driveway-geometry.js:171-172` | Decision Record | moved to ADR | [ADR 0002](../docs/adr/0002-driveway-clearance-geometry.md) | A segment that is vertical in the world spans no ground, so only its lower end can be c… |
| `static/js/driveway-geometry.js:187-188` | Decision Record | moved to ADR | [ADR 0002](../docs/adr/0002-driveway-clearance-geometry.md) | Trailing-axle positions that take the car from fully on the street to fully past the la… |
| `static/js/driveway-geometry.js:215` | Decision Record | moved to ADR | [ADR 0002](../docs/adr/0002-driveway-clearance-geometry.md) | The wheels must stay on the run-out at both ends of travelRange. |
| `static/js/driveway-geometry.js:229-231` | Decision Record | moved to ADR | [ADR 0002](../docs/adr/0002-driveway-clearance-geometry.md) | Profile helpers. A slope reading is a board laid along the driveway: its length (inches… |
| `static/js/driveway-geometry.js:252-256` | Decision Record | deleted; already recorded | already in [the post](../content/posts/driveway-clearance.md) | Elliott's driveway, left tire track, measured 2026-10-26 with a 2 ft level: rest one en… |
| `static/js/driveway.js:1` | Tautology | deleted |  | driveway.js - Driveway scraping calculator and visualization |
| `static/js/driveway.js:7` | Tautology | deleted |  | pixels per inch |
| `static/js/driveway.js:10` | Tautology | deleted |  | inches |
| `static/js/driveway.js:28` | Tautology | deleted |  | Set responsive canvas size |
| `static/js/driveway.js:31` | Tautology | deleted |  | Add window resize listener |
| `static/js/driveway.js:41` | Tautology | deleted |  | Get container dimensions |
| `static/js/driveway.js:45` | Tautology | deleted |  | Set canvas size |
| `static/js/driveway.js:49` | Tautology | deleted |  | Calculate responsive scale and offsets |
| `static/js/driveway.js:52` | Tautology | deleted |  | 70% from left |
| `static/js/driveway.js:53` | Tautology | deleted |  | 60% from top |
| `static/js/driveway.js:60` | Tautology | deleted |  | Redraw if already initialized |
| `static/js/driveway.js:97-98` | Excuse | deleted; issue filed | [#5](https://github.com/emdashii/mazzaella/issues/5) | Calculation for any point on the circle given one of the other points note: for this fu… |
| `static/js/driveway.js:118` | Decision Record | moved to ADR | [ADR 0002](../docs/adr/0002-driveway-clearance-geometry.md) | based on the geometry of this specific problem, y is always negative |
| `static/js/driveway.js:129` | Decision Record | moved to ADR | [ADR 0002](../docs/adr/0002-driveway-clearance-geometry.md) | based on the geometry of this specific problem, return the bigger x |
| `static/js/driveway.js:135` | Tautology | deleted |  | Y = 0 |
| `static/js/driveway.js:144-145` | Tautology | deleted |  | The line is y = mx (passes through origin) We need to find point (x, y) on this line th… |
| `static/js/driveway.js:147-148` | Tautology | deleted |  | The perpendicular from (h, k) to line y = mx has slope -1/m The foot of perpendicular i… |
| `static/js/driveway.js:150-151` | Tautology | deleted |  | Distance from point (h, k) to line y = mx is \|mh - k\| / sqrt(1 + m²) But we want a poin… |
| `static/js/driveway.js:153-155` | Tautology | deleted |  | The foot of perpendicular from (h, k) to y = mx: x_foot = (h + mk) / (1 + m²) y_foot = … |
| `static/js/driveway.js:160` | Tautology | deleted |  | Vector from (h, k) to foot of perpendicular |
| `static/js/driveway.js:164` | Tautology | deleted |  | Distance from (h, k) to foot of perpendicular |
| `static/js/driveway.js:167-168` | Tautology | deleted |  | We need to move distance r from (h, k) toward the line Unit vector from (h, k) toward f… |
| `static/js/driveway.js:172` | Tautology | deleted |  | Point that is distance r from (h, k) toward the line |
| `static/js/driveway.js:179` | Tautology | deleted |  | Extract coordinates |
| `static/js/driveway.js:183` | Tautology | deleted |  | Handle special cases |
| `static/js/driveway.js:185` | Tautology | deleted |  | Original line is horizontal, perpendicular is vertical |
| `static/js/driveway.js:195` | Tautology | deleted |  | Original line is vertical, perpendicular is horizontal |
| `static/js/driveway.js:204` | Tautology | deleted |  | Calculate perpendicular slope (negative reciprocal) |
| `static/js/driveway.js:207` | Tautology | deleted |  | Calculate y-intercept of perpendicular line: b = y - mx |
| `static/js/driveway.js:210` | Tautology | deleted |  | Calculate y-intercept of original line |
| `static/js/driveway.js:213-215` | Tautology | deleted |  | Find intersection point by solving the system: y = originalSlope * x + origYIntercept y… |
| `static/js/driveway.js:227-228` | Decision Record | moved to ADR | [ADR 0002](../docs/adr/0002-driveway-clearance-geometry.md) | Calculate ground height at given x position Positive x = on road (flat), negative x = d… |
| `static/js/driveway.js:233` | Tautology | deleted |  | Sharp corner - no radius |
| `static/js/driveway.js:235` | Tautology | deleted |  | Flat road |
| `static/js/driveway.js:237` | Tautology | deleted |  | Direct slope |
| `static/js/driveway.js:242` | Tautology | deleted |  | slope for the circle center |
| `static/js/driveway.js:244` | Tautology | deleted |  | slope for the line |
| `static/js/driveway.js:247` | Tautology | deleted |  | Correct circle center calculation from Desmos |
| `static/js/driveway.js:251-252` | Tautology | deleted |  | Calculate tangent points Right tangent point (where circle meets horizontal line y = 0) |
| `static/js/driveway.js:255-258` | Stale | deleted |  | Left tangent point (where circle meets the slope line) Solve for intersection of circle… |
| `static/js/driveway.js:264` | Tautology | deleted |  | On flat road |
| `static/js/driveway.js:267` | Tautology | deleted |  | On sloped section |
| `static/js/driveway.js:270-273` | Decision Record | moved to ADR | [ADR 0002](../docs/adr/0002-driveway-clearance-geometry.md) | On circular arc - solve circle equation for y (x - h)² + (y - k)² = r² y = k ± sqrt(r² … |
| `static/js/driveway.js:275` | Excuse | deleted; issue filed | [#5](https://github.com/emdashii/mazzaella/issues/5) | Shouldn't happen in valid range |
| `static/js/driveway.js:279` | Tautology | deleted |  | Get ground slope at given x position (in radians) |
| `static/js/driveway.js:285` | Tautology | deleted |  | Sharp corner |
| `static/js/driveway.js:287` | Tautology | deleted |  | on the slope |
| `static/js/driveway.js:289` | Tautology | deleted |  | on flat road |
| `static/js/driveway.js:291` | Tautology | deleted |  | With radius - using the formula center at (r/θ, -r) |
| `static/js/driveway.js:295` | Tautology | deleted |  | Get tangent points |
| `static/js/driveway.js:300` | Tautology | deleted |  | On flat road |
| `static/js/driveway.js:303` | Tautology | deleted |  | On sloped section |
| `static/js/driveway.js:306-307` | Tautology | deleted |  | On circular arc - calculate tangent slope using derivative For implicit circle equation… |
| `static/js/driveway.js:312` | Tautology | deleted |  | Near vertical tangent |
| `static/js/driveway.js:315` | Tautology | deleted |  | Tangent slope |
| `static/js/driveway.js:321-322` | Tautology | deleted |  | Get wheel center position (both x and y coordinates) The wheel is tangent to the ground… |
| `static/js/driveway.js:327-329` | Tautology | deleted |  | For a wheel to be tangent to a surface with slope θ: The wheel center must be perpendic… |
| `static/js/driveway.js:332` | Tautology | deleted |  | Offset wheel center by wheel radius in the perpendicular direction |
| `static/js/driveway.js:339` | Tautology | deleted |  | Calculate axle height (wheel center height) |
| `static/js/driveway.js:345` | Tautology | deleted |  | Calculate car body height at given x position |
| `static/js/driveway.js:351` | Tautology | deleted |  | Outside car bounds |
| `static/js/driveway.js:357` | Tautology | deleted |  | Linear interpolation between wheel centers |
| `static/js/driveway.js:362` | Tautology | deleted |  | Car body is clearance distance above the axle line |
| `static/js/driveway.js:370` | Tautology | deleted |  | Test car at current slider position |
| `static/js/driveway.js:376` | Tautology | deleted |  | Clearance at center: distance from bottom of car to ground |
| `static/js/driveway.js:379` | Tautology | deleted |  | Check if car will scrape at current position |
| `static/js/driveway.js:398` | Tautology | deleted |  | Calculate maximum safe distance |
| `static/js/driveway.js:454` | Tautology | deleted |  | Clear canvas |
| `static/js/driveway.js:457` | Tautology | deleted |  | Draw ground |
| `static/js/driveway.js:460` | Tautology | deleted |  | Draw car |
| `static/js/driveway.js:463` | Tautology | deleted |  | Draw grid and labels |
| `static/js/driveway.js:472` | Tautology | deleted |  | Calculate drawing bounds based on canvas size |
| `static/js/driveway.js:476` | Tautology | deleted |  | Draw ground profile |
| `static/js/driveway.js:491` | Tautology | deleted |  | Draw radius circle visualization if radius > 0 |
| `static/js/driveway.js:496` | Tautology | deleted |  | slope for the line of the angled road |
| `static/js/driveway.js:499` | Stale | deleted |  | Center at (r/m, -r) based on your formula, where m is in radians |
| `static/js/driveway.js:503` | Tautology | deleted |  | Draw the transition circle (dashed) |
| `static/js/driveway.js:518` | Tautology | deleted |  | Mark tangent points |
| `static/js/driveway.js:520` | Tautology | deleted |  | Tangent on flat road (y = 0) |
| `static/js/driveway.js:526` | Tautology | deleted |  | Tangent on slope |
| `static/js/driveway.js:528-529` | Stale | deleted |  | console.log('angleCircleEdge'); console.log(angleCircleEdge); |
| `static/js/driveway.js:542` | Tautology | deleted |  | Fill ground |
| `static/js/driveway.js:570` | Tautology | deleted |  | Get proper wheel center positions |
| `static/js/driveway.js:574` | Tautology | deleted |  | Draw wheels |
| `static/js/driveway.js:578` | Tautology | deleted |  | Rear wheel |
| `static/js/driveway.js:589` | Tautology | deleted |  | Front wheel |
| `static/js/driveway.js:600` | Tautology | deleted |  | Draw axle line |
| `static/js/driveway.js:608` | Tautology | deleted |  | Car body line |
| `static/js/driveway.js:616` | Tautology | deleted |  | Car bottom (dashed line) |
| `static/js/driveway.js:639` | Tautology | deleted |  | Check for scraping |
| `static/js/driveway.js:648` | Tautology | deleted |  | Draw scraping indicator |
| `static/js/driveway.js:665` | Tautology | deleted |  | Calculate responsive grid spacing |
| `static/js/driveway.js:667` | Tautology | deleted |  | Wider spacing on mobile |
| `static/js/driveway.js:670` | Tautology | deleted |  | Calculate drawing bounds |
| `static/js/driveway.js:676` | Tautology | deleted |  | Vertical grid lines |
| `static/js/driveway.js:690` | Tautology | deleted |  | Horizontal grid lines |
| `static/js/driveway.js:706` | Tautology | deleted |  | Initialize the calculator when the page loads |
| `static/js/driveway.js:712` | Tautology | deleted |  | Export for use in other contexts |
| `static/js/hammock-suspension.js:26` | Tautology | deleted |  | Get input values |
| `static/js/hammock-suspension.js:34` | Tautology | deleted |  | Get loop types |
| `static/js/hammock-suspension.js:41` | Tautology | deleted |  | Calculate rope needed for each loop |
| `static/js/hammock-suspension.js:47` | Tautology | deleted |  | continuous loop |
| `static/js/hammock-suspension.js:51` | Tautology | deleted |  | Calculate rope requirements |
| `static/js/hammock-suspension.js:59` | Tautology | deleted |  | Object to store possible lengths and their combinations |
| `static/js/hammock-suspension.js:60` | Tautology | deleted |  | key: final length, value: array of combinations |
| `static/js/hammock-suspension.js:61` | Tautology | deleted |  | Calculate all possible folded lengths for a single loop |
| `static/js/hammock-suspension.js:67` | Tautology | deleted |  | Add the full length |
| `static/js/hammock-suspension.js:70` | Tautology | deleted |  | Keep folding in half until we reach minimum fold length |
| `static/js/hammock-suspension.js:80` | Tautology | deleted |  | Generate all possible combinations of indices |
| `static/js/hammock-suspension.js:98` | Tautology | deleted |  | Calculate all possible combinations |
| `static/js/hammock-suspension.js:108` | Tautology | deleted |  | For each possible number of loops to combine (1 to total loops) |
| `static/js/hammock-suspension.js:110` | Tautology | deleted |  | Generate all possible combinations of that many loops |
| `static/js/hammock-suspension.js:112` | Tautology | deleted |  | Get all possible folding combinations for these loops |
| `static/js/hammock-suspension.js:115` | Tautology | deleted |  | Generate cartesian product of folding options |
| `static/js/hammock-suspension.js:121` | Tautology | deleted |  | Calculate sum for each folding combination |
| `static/js/hammock-suspension.js:134` | Tautology | deleted |  | Calculate average spacing between available lengths |
| `static/js/hammock-suspension.js:154` | Tautology | deleted |  | Format combination description |
| `static/js/hammock-suspension.js:164` | Tautology | deleted |  | Calculate all combinations |
| `static/js/hammock-suspension.js:167` | Tautology | deleted |  | Sort lengths for display |
| `static/js/hammock-suspension.js:171` | Tautology | deleted |  | Create display HTML |
| `static/js/hammock-suspension.js:175` | Tautology | deleted |  | Summary section |
| `static/js/hammock-suspension.js:179` | Tautology | deleted |  | Length range and count |
| `static/js/hammock-suspension.js:186` | Tautology | deleted |  | Spacing analysis |
| `static/js/hammock-suspension.js:192` | Tautology | deleted |  | Rope requirements |
| `static/js/hammock-suspension.js:215` | Tautology | deleted |  | Detailed results section |
| `static/js/hammock-suspension.js:232` | Tautology | deleted |  | Display results |
| `static/js/script.js:1` | Tautology | deleted |  | Add copy button to &lt;pre> blocks |
| `static/js/script.js:11` | Tautology | deleted |  | copy and check SVG icons |
| `static/js/script.js:40` | Tautology | deleted |  | Dark mode toggle |
| `static/js/script.js:75` | Tautology | deleted |  | Scroll to top button |
| `static/js/script.js:77` | Stale | deleted |  | For Safari |
| `static/js/script.js:78` | Stale | deleted |  | For Chrome, Firefox, IE, and Opera |
| `tests/browser.mjs:1-5` | Decision Record | moved to ADR | [ADR 0004](../docs/adr/0004-page-tests-build-the-site-and-use-independent-expectations.md) | Headless Chromium for page tests, driven over the DevTools protocol with no npm depende… |
| `tests/browser.mjs:21` | Tautology | deleted |  | Why a browser test cannot run here, or null when it can. |
| `tests/browser.mjs:122` | Decision Record | moved to ADR | [ADR 0004](../docs/adr/0004-page-tests-build-the-site-and-use-independent-expectations.md) | Always a fresh load, even when only the #hash differs. |
| `tests/browser.mjs:130` | Tautology | deleted |  | Runs fn(...args) in the page and returns its (JSON) result. |
| `tests/browser.mjs:142` | Tautology | deleted |  | Types into the focused element as a person would, firing input events. |
| `tests/browser.mjs:155` | Decision Record | moved to ADR | [ADR 0004](../docs/adr/0004-page-tests-build-the-site-and-use-independent-expectations.md) | The reply may never arrive: the browser exits instead. |
| `tests/driveway-geometry.test.mjs:1-2` | Tautology | deleted |  | Checks the driveway clearance model against cases with a closed-form answer. Run with: … |
| `tests/driveway-geometry.test.mjs:13` | Decision Record | moved to ADR | [ADR 0004](../docs/adr/0004-page-tests-build-the-site-and-use-independent-expectations.md) | a point tire, so textbook formulas apply exactly |
| `tests/driveway-geometry.test.mjs:30` | Tautology | deleted |  | Flat street, then a 13 degree drop that runs well past the wheelbase. |
| `tests/driveway-geometry.test.mjs:40` | Tautology | deleted |  | Flat, then a 10 degree climb: the leading bumper meets the rise first. |
| `tests/driveway-geometry.test.mjs:47-48` | Decision Record | moved to ADR | [ADR 0004](../docs/adr/0004-page-tests-build-the-site-and-use-independent-expectations.md) | Backing in, the rear bumper leads (11 - 40 tan a = 3.9) but the front bumper still trai… |
| `tests/driveway-geometry.test.mjs:65` | Tautology | deleted |  | Stopping on a steady 10 degree drop must not add a sag that bumpers hit. |
| `tests/driveway-geometry.test.mjs:69-70` | Decision Record | moved to ADR | [ADR 0004](../docs/adr/0004-page-tests-build-the-site-and-use-independent-expectations.md) | Bumpers only gain clearance going over a crest, so the tightest moment is parked on the… |
| `tests/driveway-geometry.test.mjs:85` | Tautology | deleted |  | Starting on the flat run-out, the trailing wheel sits at full tire height. |
| `tests/driveway-geometry.test.mjs:122-124` | Decision Record | deleted; already recorded | already in [the post](../content/posts/driveway-clearance.md) | Underside gap at one pose. The gap between two piecewise-straight lines is smallest at … |
| `tests/driveway-geometry.test.mjs:138-139` | Tautology | deleted |  | Flat street with one spike 0.2 in wide. The trailing axle sits at x = 0, so the leading… |
| `tests/driveway-geometry.test.mjs:143-144` | Tautology | deleted |  | Leading bumper underside height at x, and a spike x halfway between the old one-inch sa… |
| `tests/driveway-geometry.test.mjs:184` | Tautology | deleted |  | Seeded, so a failure reproduces. |
| `tests/driveway-geometry.test.mjs:204-205` | Tautology | deleted |  | Exact minimum is never above any sampled gap, and the dense samples (spacing under 0.05… |
| `tests/driveway-geometry.test.mjs:213-215` | Excuse | deleted; issue filed | [#6](https://github.com/emdashii/mazzaella/issues/6) | Backs the page's "less than 0.01 in" note. Travel between poses is still sampled, so th… |
| `tests/driveway-page.test.mjs:1-3` | Tautology | deleted |  | Drives the built driveway clearance page in headless Chromium. Skips (with the reason) … |
| `tests/driveway-page.test.mjs:11` | Tautology | deleted |  | What the visitor can currently read and reach in the results area. |
| `tests/driveway-page.test.mjs:13` | Tautology | deleted |  | The scene: everything from the headline down to the share button. |
| `tests/driveway-page.test.mjs:27-28` | Tautology | deleted |  | Sets an input's value the way typing does: clear it, insert text, so the browser saniti… |
| `tests/driveway-page.test.mjs:69` | Tautology | deleted |  | Loads the page with the driveway editor open, as someone editing it has. |
| `tests/driveway-page.test.mjs:94` | Tautology | deleted |  | Start the drive so withdrawing the answer must also stop it. |
| `tests/driveway-page.test.mjs:101` | Tautology | deleted |  | The slider no longer moves once the drive is stopped. |
| `tests/driveway-page.test.mjs:106` | Tautology | deleted |  | Editing the car meanwhile must not bring back an answer for the old profile. |
| `tests/driveway-page.test.mjs:146-147` | Decision Record | moved to ADR | [ADR 0003](../docs/adr/0003-driveway-clearance-page-behaviour.md) | Hiding the chart can deliver a final pointerleave after the analysis has been cleared. … |
| `tests/driveway-page.test.mjs:155` | Tautology | deleted |  | Full-size pickup: both directions have about 1.8 in to spare. |
| `tests/driveway-page.test.mjs:180-182` | Decision Record | moved to ADR | [ADR 0004](../docs/adr/0004-page-tests-build-the-site-and-use-independent-expectations.md) | One profile where the front bumper meets a dip; swapping the car's front and rear swaps… |
| `tests/driveway-page.test.mjs:184` | Decision Record | moved to ADR | [ADR 0004](../docs/adr/0004-page-tests-build-the-site-and-use-independent-expectations.md) | nose -0.8, tail 1.4 |
| `tests/driveway-page.test.mjs:185` | Decision Record | moved to ADR | [ADR 0004](../docs/adr/0004-page-tests-build-the-site-and-use-independent-expectations.md) | nose 0.4, tail 2.6 |
| `tests/driveway-page.test.mjs:186` | Decision Record | moved to ADR | [ADR 0004](../docs/adr/0004-page-tests-build-the-site-and-use-independent-expectations.md) | nose -2.4, tail -0.2 |
| `tests/driveway-page.test.mjs:187` | Decision Record | moved to ADR | [ADR 0004](../docs/adr/0004-page-tests-build-the-site-and-use-independent-expectations.md) | nose 1.4, tail -0.8 |
| `tests/driveway-page.test.mjs:188` | Decision Record | moved to ADR | [ADR 0004](../docs/adr/0004-page-tests-build-the-site-and-use-independent-expectations.md) | nose 2.6, tail 0.4 |
| `tests/driveway-page.test.mjs:210-211` | Tautology | deleted |  | Every result cell, and the show-me buttons especially, must sit inside the calculator's… |
| `tests/driveway-page.test.mjs:238-240` | Tautology | deleted |  | Tab from the safety margin reaches both show-me buttons in order, and Enter on each jum… |
| `tests/driveway-page.test.mjs:256` | Tautology | deleted |  | Move away from the tightest spot first, so the jump is visible. |
| `tests/driveway-page.test.mjs:273-275` | Tautology | deleted |  | The driveway editor scrolls inside its own box; focusing its last cell brings that cell… |
