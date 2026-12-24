# mazzaella slop audit, 2026-12-24

Asked for by Elliott on 2026-12-24. Surveyed at `2790c1f`. Read-only: nothing below is deleted yet.

**Bottom line:** about 1,700 lines could go: 988 of finished plans, 420 of a BoardGameGeek updater that can no longer work, 220 of hand-written redirects and about 80 of small dead code. Retiring the old driveway calculator would remove 580 more. Four bugs are fixed in PR #22. One bigger one needs a decision: BoardGameGeek now refuses the site's requests.

Counts marked `~` are the reader's estimates of deleted lines minus replacement. The other counts were measured. "Reader" is the Sonnet 5.6 medium agent that read the whole repository; the parent (Opus 5.6) reproduced every bug listed as fixed and spot-checked the "nothing uses it" claims with `git grep`.

## 1. Bugs

### Needs a decision: the games-played page has no data

BoardGameGeek's API now answers 401 to requests without a token (confirmed with `curl` on 2026-12-24). A new visitor to `/posts/games-played/` sees an error row and a Refresh button that does nothing, and "Update from BGG" on the board games page always fails. A token can't be kept secret in a page. The choices are to fetch the data at build time and publish it as a file, or to remove both features.

When data returns, three more bugs in `bgg-plays.js` will show: dates read one day early in US time zones, a year filter counts records instead of plays, and the totals don't change with the year.

### Fixed in [PR #22](https://github.com/emdashii/mazzaella/pull/22), not merged

| Bug | Where |
|---|---|
| The board game table sorted ages as 10+, 12+, 6+, 8+, and the player-count columns came out unsorted | `static/js/csv-table.js` |
| The hammock form started with four loops instead of one loop and three dogbones | `hammock-suspension`, `pages.org` |
| "Will scrape" on the old driveway calculator didn't follow the car slider | `static/js/driveway.js` |
| Three newer posts returned 404 at their `.md` and `.org` addresses | `netlify.toml` |

### Not fixed

- `/posts/<any>/index.org` serves Markdown, though the home page promises the Org source (confirmed live).
- On a machine without Chromium, the theme or PostCSS, every page test skips and `npm test` still passes. On Windows, Chromium is probably not found unless `CHROMIUM` is set (read, not run).
- The smaller ones are in the reader's notes: a rank of 0 sorts first, and a very long driveway makes the clearance page work for minutes.

## 2. The five removals with the best ratio of lines to risk

Each one stands alone. Do it on a branch, and stop if a check fails.

1. **Finished plans, 988 lines, low risk.** Delete `advisor-plans/`' three older files. First file issues for the open items in `improve-2026-11-06.md`: 2 (BoardGameGeek), 9 (image sizes), 10 (Org download), 11 (descriptions), 12 (RSS) and 14 (about page). Nothing outside the folder links them.
2. **The BoardGameGeek updater, ~420 lines, low risk, needs a yes.** Delete `static/js/bgg-collection-updater.js` and its script tag in `content-org/pages.org` and the exported post. The table reads its CSV without it. This closes issue #2. Update ADR 0006, the privacy page and `tests/console.test.mjs`. Check: `tests/table-sort-page.test.mjs`.
3. **Hand-written redirects, ~220 lines, medium risk.** Generate `_redirects` from the posts with a Hugo template, keeping the 404 rule last. Check: the generated rules match the current list, and `tests/redirects.test.mjs` reads the new file.
4. **Small dead code, ~50 lines, low risk.** The number highlighting in `hours-calculator.js:8` and `hammock-suspension.js:21` that no CSS styles, `getAxleHeight`, `slopeAt`, `playerWins`, `wanttoplay`, and `players` in `bgg-plays.js`, which stores other people's names in the visitor's browser and never reads them. Check: the page tests, one file at a time.
5. **The comment baseline, ~30 lines, low risk.** `tests/comment-baseline.json` is `{}`, so one test can't fail and another guards nothing. Delete the file and both tests, and update AGENTS.md. Check: add a comment and see the remaining test fail.

Also unused: eight images (about 340 KB) and the npm `sass` package. Hugo can't use that package: it needs the standalone Dart Sass.

## 3. Kinds of slop

| Kind | Where | What | Net lines | Risk | Proof nothing broke |
|---|---|---|---:|---|---|
| 1 dead | `bgg-collection-updater.js` (whole) + its `<script>` in board-games (pages.org:1620) | Cannot succeed without a token (bug 1). The CSV table works alone. Also closes issue #2. Update ADR 0006, privacy.md, `console.test.mjs`. **Elliott's call** (or move to a build-time snapshot). | ~420 | low | `table-sort-page` board-games case; load page |
| 1 dead | `hours-calculator.js:8-12`, `hammock-suspension.js:21-25` | Wraps numbers in `span.number`; no CSS anywhere styles it (`git grep -nE "\.number\b"` over the site: none; same grep in theme assets/layouts/static/js: none). | 10 | low | hammock + hours page tests |
| 1 dead | `hours-calculator.js:72` | `on-track` / `behind-schedule` classes: no CSS (`git grep -nE "on-track\|behind-schedule"`: only this line). Either style or drop. | 0-1 | low | hours test |
| 1 dead | `driveway.js:121-124` `getAxleHeight`; `driveway-geometry.js:48-52,232` `slopeAt` (plus other unused exports at 224-240) | `git grep -n "getAxleHeight\|slopeAt"` → definitions and export only | ~11 | low | geometry tests |
| 1 dead | `bgg-plays.js:232-247` `players` | Parsed and stored in the visitor's localStorage (other people's names, user ids), never read. `git grep -nE "\.players\b\|\.userid"` → only the push. | ~14 | low | table-sort played-games case |
| 1 dead | `bgg-plays.js:401-402` `playerWins/playerPlays`; `csv-table.js:146-148` `own/wanttoplay` cases; `bgg-collection-updater.js:159,167-170` `wanttoplay`, unused `gameIds` | No such column (`git grep -nE "playerWins\|playerPlays\|wanttoplay"`); `gameIds` only feeds the recursion | ~12 | low | same |
| 1 dead CSS | `static/css/raw.css:6` `pre { background }` (and likely `padding`) | Theme `.content pre { background-color: var(--bg1) !important }` wins on every post | 1-2 | low | view a code block in both themes |
| 1 unused files | `static/svg/smallMazz.svg`, `smallMazzSvg.svg`, `smallMazzEdges.svg`, `smallMazzInternal.svg`, `images/favicon.ico`, `split-keyboard/totem/corne38.png`, `zmk-adj.png` | `git grep -F <basename>` over content, content-org, layouts, assets, static, hugo.toml, netlify.toml: no hit. ~340 KB. favicon.ico might be better moved to `static/favicon.ico` (browsers ask there). | files | low-med (outside hotlinks) | `links.test.mjs` |
| 1 unused deps | `package.json:4,6,20` | Both `sass` entries: Netlify downloads Dart Sass (`netlify.toml`), build.ps1 requires a `sass` on PATH. `"main": "index.js"` names no file. Today's immutable bump (#20) is probably a transitive of this unused package (unchecked). | 3 + lockfile | medium, unchecked | a Netlify deploy preview and a local Windows build |
| 2 duplicate | `netlify.toml` redirects | 46 hand-written blocks plus 20 commented-out lines. Replace with a Hugo template that writes `_redirects` for every post. Fixes bug 5 for good. Keep the 404 catch-all last. | ~-220 | medium | diff generated rules against the current 46 + 6 new |
| 2 duplicate | `bgg-plays.js:66-86` vs `433-453` vs `499-511` | Year filter written three times; one helper also fixes the quantity bug | ~25 | low | table-sort played-games case |
| 2 duplicate | `bgg-collection-updater.js:359-419` injected CSS | Re-implements `.plays-controls button` from `csv-table.css` (moot if the file goes) | ~55 | low | look at the button |
| 2 duplicate | `csv-table.js:74-101,129-140` vs `bgg-plays.js:6-31,377-388` | Same header/toggle/column code. One shared helper only if both tables stay. | ~35 | medium | table-sort tests |
| 2 duplicate | `driveway.js:150-166` vs `175-190` | Same 51-point minimum loop twice (fix bug 2 while merging) | ~15 | low | old-driveway test |
| 2 fork | `static/js/script.js` | Copy of the theme's script (your own fork) with comments/logs removed and an aria-label. Push that to hugo-texify3 and delete the override. ADRs do not record it. | ~75 | medium | copy button and theme toggle on a preview |
| 3 impossible | `hammock-suspension.js:131` `<2 → return 0` (would crash at `.average.toFixed` if it ran; 4 positive ropes always give ≥4 sums); `driveway.js:24,32` `!this.canvas` after `init` already dereferenced it | | ~3 | low | hammock test |
| 5 one value | `csv-table.js:3,48,60` `opts.delimiter`, `dynamicTyping`, `meta` | one caller | ~5 | low | table test |
| 5 one value | `hugo.toml` `customJS = []`, empty `params.buymeacoffee`, all-false `sharingbuttons`, `math=false` + the branches in `baseof.html:29-33,85-87`; `archetypes/default.md` (posts come from pages.org) | Theme may read some of these; check before removing | ~25 | medium | full build diff of `public/` |
| 6 finished plans | `advisor-plans/` (3 files, 988 lines) | delete-comments done; driveway fixed by 1ab3f8a; improve-11-06 #1,3-7 fixed in #15. **First file issues for what is still open: #2 (bug 1), #9 image sizes, #10 (bug 6), #11 descriptions, #12 RSS, #14 about-site TODO** (#8 contrast unchecked). Git keeps the text. `git grep advisor-plans`: no inbound references outside the folder. | 988 | low | none needed |
| 6 stale | ADR 0006; `content/posts/about-site.md` (pages.org source): public "note: TODO", "other TODOs", and authoring notes ("hugo -D serve", export keys that skip build.ps1) | ADR omits that the API now needs a token. About page publishes a to-do list. | ~15 | low | build |
| 6 decision | Old calculator: `driveway.js` (449), `old-driveway-calculator.test.mjs` (40), its post, `desmos20250810.png` | Superseded by the clearance page and carries bug 2 plus ADR 0002's known error. Retiring it beats fixing it, but it is your writing: ask. Redirect the URL if removed. | ~580 | medium | links test |

Kinds 7, 8, 9: no god file worth splitting (`driveway-clearance.js` is large but one page). Implicit coupling: `updater` → globals `config1`, `formatCellData` and a 500 ms timer (issue #2, goes away with the file).

## 4. Tests

| File / case | Verdict | Evidence |
|---|---|---|
| `hammock-page`, `hours-page`, `table-sort-page`, `home-page`, `image-alt`, `links` | (i) tied to real defects | all added in 2253c70 (#15) with the fixes (infinite loop, last weekday/NaN, keyboard sort, logo overflow, missing alt, dead links) |
| `driveway-geometry`: narrow peak, spike cases, vertical bumper, dense check, preset 1 in vs 0.1 in | (i) | 1ab3f8a, "sampling can miss a real collision" |
| `driveway-geometry`: validateCar run-out | (i) | 2116fbd |
| `driveway-geometry`: flat, crest, sag, continues past last point, slope round-trip | (ii) core geometry, closed forms | 6fe184d, a007aa0 |
| `driveway-geometry`: published sedan answer | (ii) pins a number the post states; asserts constants by design | 2116fbd |
| `driveway-geometry`: "real tires … add clearance" (`tire > point`) | (iii) weak; presets/dense tests exercise real tires | no catch |
| `driveway-geometry`: "one-inch steps … finer steps" (tolerance 0.1) | (iii) superseded by the stricter preset test (<0.01) | no catch; different profile (sharp crest) |
| `driveway-page`: invalid profile/car, pointerleave, margin, headline table, layout widths | (i) | 1ab3f8a; findings 2-5 of the 11-05 review |
| `driveway-page`: loads without errors | (ii) smoke | |
| `old-driveway`: slope on curve, clears-not-scrape | (i) | 0089211 |
| `old-driveway`: no step in road | (ii)/(iii) added as a pin, no catch | 24c56d8 |
| `console.test` | (ii) weak: greps source text for `console.`, tied to issue #3; goes to one file if the updater goes | 71cc35b |
| `comments.test` "no file has more comment lines", scanner, untracked files | (ii)/(i) enforce the AGENTS.md rule; untracked case fixed in ce36ad6 | |
| `comments.test` "baseline matches the comments still in the code" | **loops over nothing**: baseline is `{}`, filter over zero entries, can never fail | verified `cat tests/comment-baseline.json` |
| `comments.test` "baseline only goes down" | cannot fail unless someone adds an entry to `{}`. With no debt left, delete both ratchet tests and the baseline file, make test 1 "no comments", update AGENTS.md (~30 lines, low risk) | |

Gap: nothing tests `_redirects` coverage, the scrape answer against the slider, or sorting of non-name columns (the sort test uses only the name column). The comment scanner skips `.toml`, so `netlify.toml` (18 `#` lines) and `hugo.toml` (9) still carry comments the AGENTS rule forbids.

## 5. Checked and judged deliberate

- build.ps1 `Invoke-Native`, load-path discovery, `--visit`: ADR 0001. Explorer pause (~20 lines): convenience for double-clicking.
- `{{- /**/ -}}` in render-link; Umami production-only; DuckDuckGo params; recent-posts.scss copy of theme styles: ADR 0005.
- Old calculator 51-point sampling and axle approximation: ADR 0002. Answers-withdrawn behaviour, ARIA roles, mobile grid: ADR 0003.
- Offline DevTools harness with closed-form expectations: ADR 0004. Unbounded 202 retry / missing retry: ADR 0006, issue #8.
- Google Analytics wired but off: issue #4.
- `content/posts/*.md` mirroring `content-org/pages.org`: generated export. 26/26 names match and script/form lines on 6 spot-checked posts agree.
- Unrated games showing "1.0": the pages say so.
- Wheel radius = ground clearance in the old calculator: the drawing trick that makes axle line = underside.

## 6. The reader's bug notes, before checking

Sections 3 and 4 refer to these numbers. Where they differ from section 1, section 1 is right.

### A users can hit

| # | Where | Input → expected / actual | How checked |
|---|---|---|---|
| 1 | `static/js/bgg-plays.js:33`, `bgg-collection-updater.js:95` | Fresh visit to `/posts/games-played/`, or "Update from BGG" on board-games. Expected data. BGG's XML API now answers **HTTP 401 `WWW-Authenticate: Bearer realm="xml api"`** to anonymous requests, so both always fail. Games-played shows the error row, the three summary fields stay "Loading…/Never", and **Refresh Data is dead** because its handler is attached at line 41, after the await that threw (line 33). | `curl` of `xmlapi2/thing?id=13` and `xmlapi2/collection?username=test` → `HTTP/2 401`. Page behaviour read, not run. First reported in `advisor-plans/improve-2026-11-06.md` #2, never fixed, and no GitHub issue (#8 is only about 202). |
| 2 | `static/js/driveway.js:148-171`, listener `:72` | Old calculator: the **"will scrape" answer depends on where the position slider is, and moving the slider does not recompute it**. clearance 5, radius 100, angle 13: slider at −50 says YES; at any position outside −72…−36 an input change recomputes to **NO**, next to "max safe distance: 34 inches down driveway". Drag from a clear spot into a scrape and the panel still says NO. | Node: `calculate()` for every slider position. YES only for −72..−36; for angle 25, only −94..−18. Handler reading: slider calls `draw()` only. |
| 3 | `static/js/csv-table.js:171-185` | Board-games: sort by "recommended age range". Expected 6+, 8+, 10+, 12+. Actual **10+, 12+, 6+, 8+**. Sort by "best plays" or "recommended players": the comparator mixes `localeCompare` and numeric subtraction (`'2,3'` vs `'4'` gives text or NaN), so the column comes out unsorted (`2 \| 2,3 \| 2 \| 3,4,5 \| 2 … 3,6 \| 2`). | Ran `sortTable` on the real `static/csv/collection.csv`. This table works today. |
| 4 | `content/posts/hammock-suspension.md:80,90,100` (and pages.org) | `<option value="dogbone" default>`: `default` is not an attribute. All four types start as "continuous loop", although rows 2-4 were meant to be dogbones. A visitor typing their own lengths gets about 2× "rope needed" for those rows unless they notice. Fix: `selected`. | Read. The preset button sets types explicitly, so tests never see it. |
| 5 | `netlify.toml` redirects; promise at `content/_index.md` last paragraph | `/posts/lilypoint-update.md`, `/posts/on-ai-agents.md`, `/posts/on-reading-and-writing-with-ai.md` (and `.org`): the homepage says appending `.md`/`.org` to any post URL works. These three have no redirect, so they 404. | Loop over `content/posts/*.md` against netlify.toml: exactly those 3 are missing. Not fetched live. |
| 6 | `layouts/_default/single.org:1` | `/posts/<any>/index.org` returns the exported **Markdown**, not Org, while the homepage and about-site promise the Org source. | Read (`.File.Path` is the `.md`). Reported 2026-11-06 (#10), unchanged. |
| 7 | `tests/browser.mjs:19-27, 34-37` | On a machine with no Chromium/theme/PostCSS, every page test **skips and `npm test` exits 0**, including `links` and `image-alt`, which need no browser. `findChromium` has no `.exe` names (hugo does, line 22), so on the Windows build machine all browser tests skip unless `CHROMIUM` is set. AGENTS.md says push and deploy when tests pass. | Ran `node --test tests/links.test.mjs tests/image-alt.test.mjs` here: both `# SKIP theme missing`, exit 0. Windows part read, not run. |

### Latent behind bug 1 (bite as soon as BGG data returns or is snapshotted)

| Where | Problem | Checked |
|---|---|---|
| `bgg-plays.js:71,101,415,501` | `new Date('YYYY-MM-DD')` is UTC midnight. In US time zones every "Last Played" shows one day early and 1 January plays count in the previous year. | `TZ=America/Los_Angeles`: `formatDate('2025-03-05')` → `Mar 4, 2025`; year of `2025-01-01` → 2024. |
| `bgg-plays.js:37-39` | Changing the year redraws the table but not Total Plays / Unique Games. | Ran: switched to All, summary still showed the 2025 figure. |
| `bgg-plays.js:74,441,504` | All-years sums play `quantity` (line 163); a year filter counts play records. A record with quantity 10 shows 1. | Ran: `Total Plays: 1`. |
| `bgg-plays.js:462-471` | Unranked games get 0, so they sort first by rank ascending. The `''` checks at 481-482 then never fire for numeric columns. | read, not run |
| `bgg-plays.js:45-47` | Refresh clears the cache before fetching; a failed fetch loses the good copy. | read, not run |

### Minor or theoretical (read unless noted)
- `driveway-clearance.js:50-55`: editing one cell re-reads the whole table from rounded display values (`-0.75` shows as `-0.7`). Ran: sedan worst gap moves −0.34 → −0.31 in; slopes mode −0.33. Small.
- `driveway-clearance.js:691`: "add row" when the last two distances are equal divides by zero and appends a NaN/Infinity row.
- No cap on driveway length: a huge distance (typed, or in a shared `#dw=` link) makes `sweep` run for seconds to minutes. Hammock got a cap; this page did not.
- `hammock-suspension.js`: float sums make separate keys (`10.1+20.2` = 30.299999999999997 ≠ 30.3, ran), so decimal lengths can list "30.3" twice and overcount.
- `csv-table.js:4`: splits on newlines before parsing quotes, so a multi-line BGG comment in the next CSV export breaks that row.
- `build.ps1:103`: the ELPA fallback `-like "org-*"` also matches `org-superstar-…`, which sorts ahead of `org-9.x`. Fallback only (ADR 0001 path is straight).
- `hours-calculator.js:8` / `hammock-suspension.js:21`: submit rewrites `innerHTML` of **every `<p>` on the page** from `textContent`. No paragraph has markup to lose today; the first link added to either post's text would vanish on Calculate.
