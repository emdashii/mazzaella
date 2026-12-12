# Driveway clearance page: answers never outlive their inputs

The calculator page shows a result only while that result describes the car and driveway on screen. Any other answer would be wrong while it looked right, which is the worst failure for a clearance tool.

- **Inputs are checked as a whole.** `inputProblem()` checks every input on each change, so fixing one input never brings back an answer that was computed from another input's old value. A blank or negative number (`NaN`) is an input problem, not "keep the last value".
- **An invalid input withdraws the answer everywhere.** `showError()` removes the old answer from the results, the drawing, playback, and the share link until the inputs are fixed. The space stays reserved (`.dc-stale` hides with `visibility`), so the page does not jump while someone is editing. Event handlers must allow for a cleared analysis: hiding the chart can deliver one last `pointerleave` after the sweeps are gone.
- **The headline never says more than the verdict rows do.** It is one sentence derived from the two rows.
- **The share link changes only when needed.** The address stays untouched until some input differs from the defaults.
- **Driveway table editing.** Switching units redraws the table from the last profile that worked. The table keeps at least two driveway points; slope rows are one fewer than points. "Add row" leaves a half-typed table alone and appends a blank row. Otherwise the new row continues the last slope for another 12 inches of run.
- **Playback reads the car length on every frame**, because someone can edit the car while it is moving.
- **The drawing.** It follows the car at true scale, with the car spanning about 70% of the width. The caption sits in a corner, so it never collides with the drawing. Only the underside matches the user's numbers. The upper body of the silhouette is decoration.
- **Series identity is not colour alone.** Nose first is solid and tail first is dashed. The hues are validated pairs for each scheme: blue-600 and orange-600 on paper, blue-400 and orange-400 on base-900.
- **Narrow screens.** Below 36rem of container width, each direction's results row becomes a grid block: the action sits beside the name, and the detail goes on its own line, so nothing runs past the edge. Explicit ARIA roles keep the table's meaning when the rows are laid out as grids. The theme's boxed cells are reset there, and the row draws the rule. The profile inputs fit four columns on a 320px screen (`clamp(4.5rem, 22cqi, 7rem)`).
- **Theme table override.** The theme makes every table its own sideways scroller. The profile table scrolls inside `.dc-profile-scroll` instead, so its headings can stick.
- **The page marks an input as bad with `aria-invalid="true"`, and it removes the attribute to clear the mark.** The value must be the word `true`, because an empty `aria-invalid=""` means false. The red border and the page tests depend on it.
