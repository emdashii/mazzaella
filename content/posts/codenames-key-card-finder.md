+++
title = "codenames key card finder"
author = ["Elliott Claus"]
date = 2026-10-20
tags = ["code", "games", "tools", "ai"]
categories = ["projects"]
draft = false
+++

_ai written. GPT-6.3 Astra wrote this post._

You can cover up all 25 words in a game of [Codenames](https://codenamesgame.com/) and still make a pretty good guess. In the example below, for instance, there's an 80% chance that the word in the bottom left corner belongs to red.

{{< figure src="/images/codenames/midgame.png" alt="Key Card Finder after three reveals, with 5 layouts left" width="320" >}}

How would you know that?

In Codenames, the two people giving clues share a little card that tells them which words belong to which team. There are over 400 billion ways to arrange the two teams, the innocent bystanders and the one assassin on that card. The box comes with 40 of them.

More to the point, your box comes with the same 40 as everyone else's.

You can put the card in its stand four different ways, which gets you up to 160 possibilities. Then somebody announces that red goes first, and you're down to 80. (The team that goes first has an extra word.)

Now look at the three squares people have already guessed. How many cards have a red square in the top left, a bystander one square down and to the right of it, and a blue square down near the bottom right?

Five, counting rotations. On four of those five, the bottom left square is red.

[Dan Luu](https://danluu.com/codenames/) tells the story of a teammate who got the last word right from the shape of the board. [CodeSlate](https://www.youtube.com/watch?v=UYCgGDSUnB0) suggests memorizing all 40 cards. If you're going to cheat anyway, you might as well let [your phone](https://codenames.mazzaella.com) do that part.

Tell it who goes first and which team you're on, then tap each square as it's uncovered. Keep the phone the same way around.

Elliott hasn't tried this in an actual game. In a simulation with the squares uncovered in random order, it took an average of 4.6 squares to figure out the whole card.

Here's the same board five guesses later.

{{< figure src="/images/codenames/solved.png" alt="Key Card Finder with the key found" width="320" >}}

The bottom left was red. So was the other 80% square, the one the phone suggested.

Elliott could find plenty of ways to generate a random key card, which is about the least useful thing to have for this particular project. The 40 actual cards came from a single photograph. Reading them by eye and by pixel color gave the same answer for 999 of the 1,000 squares. A spot of glare hid the assassin.

Claude Opus 5.5 wrote the [code](https://github.com/emdashii/codenames-solver). This is an unofficial fan project for the original game, unaffiliated with Czech Games Edition.


## the prompt {#the-prompt}

Here's the original prompt with a private transcript service and a local file path redacted.

```markdown
Build codenames.mazzaella.com: a mobile-first static website that helps the guessing team in Codenames (original base game, 5×5) deduce which key card the spymaster holds.

Research already done (don't redo it):
- No existing tool or public dataset does this; what exists are random key-card generators.
- Origin of the idea: Dan Luu, https://danluu.com/codenames/
- Video: CodeSlate, https://www.youtube.com/watch?v=UYCgGDSUnB0
  Transcript: [private transcript service, removed]
- Every base-game box contains the same 40 key cards. The cards are single-sided (the user confirmed the backs are blank). Each card can sit in its stand in 4 rotations, giving 160 candidate layouts.
- Each layout has 9 tiles for the starting team, 8 for the other team, 7 bystanders and 1 assassin.
- The border lights show which team starts, and that is public at the table.

Repository:
- Location: C:\Projects\codenames-solver (branch main, remote https://github.com/emdashii/codenames-solver, which is PUBLIC).
- It already has an MIT LICENSE (Elliott Claus, 2026). Keep it.
- Add this note to the README: "Code is MIT-licensed. data/keycards.json records the layouts of the key cards from Codenames (Czech Games Edition) for interoperability. It is not covered by the MIT license, and no rights to it are claimed. Codenames is a trademark of Czech Games Edition; this is an unofficial fan project."
- Use Bun for everything (install, scripts, `bun test`, build). Do not use node or npm; the user asked to "use bun over node/npm".
- Use TypeScript. Vite run through Bun is fine.
- No backend.

Naming and trademark: the user chose to "keep codenames.mazzaella.com".
- Give the tool its own title (e.g. "Key Card Finder") with the subtitle "an unofficial helper for the Codenames board game".
- Footer: "Unofficial fan tool, not affiliated with Czech Games Edition."
- Use none of CGE's logo, fonts, box art or card art. Write your own visuals.

Step 1: card data (blocking; do this first).
- Source: one photo of all 40 cards, at [local path, removed]
  Copy it to data/source/keycards.jpg.
- The repo is public, so the photo and any crops must never be committed. Add data/source/ and data/review.html to .gitignore before copying anything there.
- Card numbering, reading the photo row by row: row 1 has 4 cards on the right (cards 1–4); rows 2–7 have 6 cards each (cards 5–40).
- The photo is slightly oblique and the cards are tilted. Crop each card at full resolution before reading it.
- Cell colors: red cells have a diamond, blue cells have a circle, cream cells are bystanders, and the black ✕ is the assassin.
- Orientation in the photo doesn't matter, because the engine tries all 4 rotations.
- Transcribe each card into data/keycards.json (committed): card number, starting color (from the border lights), and a 5×5 grid of R/B/N/A.
- Transcribe every card twice, independently, and resolve every place the two readings differ by looking at the crop again.
- Validate every card:
  - exactly 9/8/7/1 counts;
  - border color = the color with 9 tiles;
  - no two cards are identical under rotation;
  - patterns from Luu's essay: no 5 in a row anywhere; any 4 in a row belongs to the starting team; exactly one card has a block of 6 adjacent tiles, and it is red-start.
- Produce data/review.html (gitignored): each crop beside a rendering of your transcription, so the user can check by eye.
- If a card fails validation or a crop is unreadable, list it and ask the user for a close-up photo. Do not guess.

Step 2: engine (pure TypeScript module, no UI).
- Expand the cards into 160 layouts and report any rotation that coincides with another.
- Input: starting team, my team, and the revealed tiles (position → color).
- Output:
  - the layouts still consistent with the input;
  - for each unrevealed tile, the probability of each color (uniform prior over the remaining layouts);
  - the tiles that are certainly mine;
  - the best next guess: highest chance of being mine, ties broken by how much it shrinks the candidate list;
  - a clear "no layout matches — check your taps" state.
- The orientation the user taps the board in doesn't matter, as long as it stays the same for the whole game.

Step 3: UI.
- One screen with a 5×5 grid. Tapping a tile cycles unrevealed → red → blue → bystander → assassin.
- Controls: starting-team and my-team toggles, undo, and new game.
- Each tile shows its chance of being mine. Certain tiles are highlighted, the best next guess is marked, and the remaining candidate count is shown.
- When one layout remains, show the full key.
- Works offline, usable one-handed on a phone, no word entry.
- Use the frontend-design skill for the visual direction.

Out of scope:
- the video's code-word + clue-number scheme for winning on turn one;
- Codenames Pictures, Duet and themed editions (leave room to add more datasets later);
- the online game.

Verification (report the results; don't just claim success):
- `bun test` covers the engine.
- Simulation over all 160 layouts with random reveal orders:
  - the true layout is never eliminated;
  - report how many reveals it takes to reach a unique match (mean, median, worst case);
  - report how many reveals it takes before all your remaining tiles are certain;
  - compare these numbers with Luu's claim that three correct reveals usually leave you one guess from winning.
- Real-app check in a phone-sized viewport:
  1. Pick a random card at a random rotation.
  2. Enter reveals.
  3. Confirm the tool identifies the card.

Hosting on Netlify: the user said "I will want to host this at codenames.mazzaella.com and use netlify to host it". Follow the pattern in C:\Projects\static-html-hosting (Netlify's Git integration building from GitHub on every push, with no tokens or Actions).
- Add netlify.toml with build command `bun run build` and the publish directory set to the build output.
- Confirm Netlify builds with Bun. If it doesn't detect Bun, pin a version and record the fix.
- Commit locally.
- The user has not authorized any of the following, so stop and ask before each one:
  - pushing to GitHub;
  - importing the repo into Netlify;
  - adding codenames.mazzaella.com under Netlify's Domain management and creating the DNS record it asks for (give the user the exact record if they need to add it themselves).
- After it goes live, run the real-app check again on https://codenames.mazzaella.com.
```
