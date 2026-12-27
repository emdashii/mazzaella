# Site templates: theme overrides, analytics, and the search box

Small decisions in the site's own layouts on top of the hugo-texify3 theme.

- **Homepage "newest posts".** `assets/sass/layouts/recent-posts.scss` copies the post-group styles from the theme's `list.scss`, because the theme scopes those styles to the /posts page's `#main`. Touch screens get no hover highlight, so on narrow screens each row is separated by a rule, and the titles take the width that the indent used.
- **Analytics run on production builds only.** Umami loads only when `hugo.IsProduction`. Netlify deploy previews are production builds too, so `data-domains="mazzaella.com"` keeps preview visits out of the counts. Google Analytics is tracked separately in issue #4. The tag sets `data-exclude-hash`: the driveway clearance tool keeps a car's dimensions in the address hash, and Umami was counting each set as its own page (2026-12-27).
- **The empty `{{- /**/ -}}` at the end of `layouts/_markup/render-link.html` must stay.** It trims the file's trailing newline. Without it, every rendered link is followed by a space.
- **DuckDuckGo search box parameters.** The /posts search form sends `kf=-1` (no favicons), `kh=1` (HTTPS), `kae=d` (dark theme), and `k1=-1` (no ads).
