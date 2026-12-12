# build.ps1 works around Windows PowerShell 5.1 and Doom's package layout

`build.ps1` builds the site on Elliott's Windows machine. It runs Emacs in batch mode to export `content-org/pages.org` with ox-hugo, and then runs Hugo. Three choices in it look odd, but each one avoids a known failure.

- **Native tools run with `$ErrorActionPreference = 'Continue'`.** Emacs and Hugo print progress on stderr. In Windows PowerShell 5.1, `2>&1` together with `$ErrorActionPreference = 'Stop'` turns each of those lines into a terminating error. `Invoke-Native` relaxes the preference only for the duration of the call. It judges success by the exit code.
- **The ox-hugo load path is discovered, not hard-coded.** ox-hugo needs org, tomelr, and ox-hugo on the Emacs load path. Doom installs these packages under `.local/straight/build-<emacs-version>/`. The version in that folder name changes whenever Doom is rebuilt on a new Emacs. The script searches the `build-*` folders newest first, so a rebuilt Doom wins, and it falls back to `.local/elpa/`.
- **The Org file goes to Emacs through `--visit`.** The script does not put the path in a quoted elisp string. Windows PowerShell 5.1 strips double quotes from arguments to native commands. That turns a quoted path into a bare symbol, and Emacs fails with "Symbol's value as variable is void".
