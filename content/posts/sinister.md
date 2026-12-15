+++
title = "sinister: words you can type with one hand"
author = ["Elliott Claus"]
date = 2026-11-05
tags = ["code", "tools", "ai", "keyboard"]
categories = ["projects"]
draft = false
+++

_ai written. GPT-6.3 Astra wrote this post._

Try typing _stewardesses_ with both hands. If you touch type on a QWERTY keyboard, you'll have to go a little out of your way to get your right hand involved.

Elliott wanted words he could easily remember and type with one hand. He asked Claude for some words he could type with his left hand, then for a little program to find more of them. And while he was at it, could he have just the animals?

[Sinister](https://sinister.mazzaella.com) has 2,393 words you can type with your left hand. Of those, 107 are animals. How many of them live in water?

{{< figure src="/images/sinister/sinister-phone-light.png" alt="Sinister on a phone: QWERTY left hand, filtered to animals that live in water" width="320" >}}

Four, apparently. Two if you only want one of each.

There's a difference between the last two questions. [Open English WordNet](https://en-word.net/) has already gone to the trouble of sorting out which words are animals. It knows, for instance, that a cobra is a snake, a snake is a reptile and a reptile is an animal. So you can work your way down to snakes and be quite sure of getting snakes. (Whether you can type any of them is another question.)

For “lives in water” you get to decide how good an answer you'd like. A little AI model runs in your browser and gives each word a score. Move the slider a hair to the right in the picture above and you lose both darters.

Switch hands and the site becomes [Dexter](https://sinister.mazzaella.com/?hand=right). Here's what the right hand can come up with for “food and drink”.

{{< figure src="/images/sinister/dexter-phone-light.png" alt="Dexter on a phone: QWERTY right hand, filtered to food and drink" width="320" >}}

_Pop_ seems reasonable. It's a little hard to account for _kill_, particularly when the right hand can type _lollipop_.

You can also try [Dvorak](https://en.wikipedia.org/wiki/Dvorak_keyboard_layout) or [Colemak](https://colemak.com/), or pick out the keys yourself. If you find something interesting, copy the address. It includes all your filters.

_Sinister_ and _dexter_ are Latin for left and right. Claude suggested Sinister. Elliott suggested that the name change when you switch hands. Even the stripe on the shield goes the other way.


## the prompt {#the-prompt}

Claude Opus 5.5 built [the site](https://github.com/emdashii/sinister) using [Key Card Finder](/posts/codenames-key-card-finder/) as a starting point. Elliott asked Claude to write the prompt, too. His `better-prompt` skill is based on [this prompt by joshp123](https://gist.github.com/joshp123/a1443d30fa1b7c577e74882895cea61b).

<details>
<summary>show the prompt</summary>

```markdown
Build a new static site, Sinister (sinister.mazzaella.com): it finds real words typable with one hand, then narrows them with chained category and free-text filters. It runs entirely in the browser, with no server, hosted on Netlify. Work in C:/Projects/sinister (an empty git repo on branch main, no remote yet) and copy the stack, netlify.toml, headers, Umami tag, and AGENTS.md finish line from C:/Projects/codenames-solver (Key Card Finder: Bun, Vite, TypeScript).

Identity: the site is Sinister in left-hand mode and Dexter in right-hand mode. Switching hands swaps everything: the name, page title, logo or wordmark, favicon, theme accent, and copy. Make the swap a short, deliberate transition, and respect prefers-reduced-motion. Hovering the name (or tapping it on touch screens; it must be keyboard focusable too) shows a short explanation: sinister and dexter are Latin for left and right. Sinister came to mean "evil" from the old superstition about the left hand, and the site is named for the hand you type with. The URL stays sinister.mazzaella.com; the hand is part of the URL state, so a shared Dexter link opens as Dexter.

Typability: a hand is a set of keys on a layout. Ship QWERTY, Dvorak, and Colemak with the standard touch-typing split (QWERTY left = qwert asdfg zxcvb). Add a toggle for whether the middle column (T G B / Y H N) counts. Custom mode lets the user tap keys on an on-screen keyboard to choose the set. The letter filter is exact and instant.

Data, built offline by committed scripts, never at runtime: start from Open English WordNet (lemmas, glosses, and hypernym chains), not a flat word list. Rank results by a frequency source (for example, wordfreq) so common words come first. For Latin names, use the Catalogue of Life or GBIF backbone, limited to a lazy-loaded subset of a few MB (state which subset and why). Record every source's license in the README and on an About page.

Filtering: each filter is a removable chip with a running count, and the whole chain is encoded in the URL so a result can be shared. Two kinds of filter:
(1) Category: browse the WordNet hypernym tree (animal > reptile > snake). It is deterministic and is the ground truth.
(2) Free-text "AI" filter (for example "things in a kitchen" or "sounds scary"): an in-browser embedding model (transformers.js in a Web Worker, loaded only when first used) ranks the current candidates by similarity to the query against their gloss and hypernym text. Show a threshold slider. Run a spike before building the UI: compare precomputed vectors (Matryoshka-truncated and binary-quantized) with embedding the post-letter-filter candidates on demand, cached in IndexedDB. Measure download size, first-filter latency, and precision, and pick one in a short ADR. Budgets: under 1 MB before the model loads, and under 1 s per filter after warm-up on a mid-range phone. If time remains, an optional "ask Claude" re-rank may use the user's own API key, stored only in their browser and off by default. The site must never need it.

Checks that don't rely on your judgment:
- A property test proves every output word uses only allowed keys, across all layouts, hands, and custom sets.
- Known records: "stewardesses" and "aftereffects" appear for QWERTY left; "lollipop" and "monopoly" appear for QWERTY right.
- For 10 category names ("reptile", "bird", "tree", "tool", "fabric", ...), the semantic filter's precision@30, scored against the WordNet descendants of that synset. Report the numbers, then tune.
- After the first load, the filters work with the network off (prove it with the devtools offline mode or a Playwright test).
- Screenshots at phone and desktop widths in light and dark mode.

Stop and give Elliott exact steps for the GitHub repo, the Netlify project, and the [DNS provider, removed] CNAME plus Netlify TXT record (copy what [another site, removed] did in [local file path, removed]). Before then, finish per the new AGENTS.md: bun test and bun run build pass, commit. Once the repo exists, push to it and verify the Netlify deploy preview at phone width.
```

</details>
