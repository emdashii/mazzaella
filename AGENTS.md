# Agent instructions

Finish line: once `hugo` builds without errors and `node --test tests/*.test.mjs`
passes, commit, push to `main`, and deploy without asking. Ask before making the
repo public.

Source files carry no comments. `tests/comments.test.mjs` fails on a new one:
delete it, or move a decision a reader could not work out from the code into an
ADR in `docs/adr/`.

Before building or changing an interactive or animated post or page (widgets, sliders,
dragging, canvas, charts), read `docs/interactive-pages.md` and check the result against it.
