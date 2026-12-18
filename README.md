# FERROUS

A 20-district Rust learning dungeon crawl plus a final boss, a visual Algorithm
Atelier, and a searchable Git/Linux A–Z annex. Built with plain HTML, CSS, and
JavaScript: no framework, no package manager, no build step, and no external
assets.

## Run it

Play online: <https://mehdi-yc.github.io/ferrous/>

Locally, open `index.html` (a redirect) or `ferrous.html` in a browser. It works
offline straight from `file://`.

All scripts are classic deferred `<script>` tags rather than ES modules, because
browsers block ES module imports from `file://` origins. The trade-off is a
small global namespace, `window.Ferrous`, with each file as an IIFE.

## Layout

```text
index.html                    redirect to ferrous.html (for clean hosting)
ferrous.html                  markup, meta tags, and asset tags only
css/
  base.css                    tokens, reset, top bar, screens, buttons
  game.css                    hero, map, play screen, terminal, end, modal, toast
  annex.css                   Git/Linux annex
  algo.css                    Algorithm Atelier
  responsive.css              breakpoints
js/
  core/
    dom.js                    escaping, inline markdown, syntax highlight, shuffle
    store.js                  localStorage-backed store with injectable storage
    scoring.js                pure XP / level / streak formulas
    audio.js                  Web Audio synth, no sound files
    effects.js                toast + confetti factories
    playback.js               reusable frame playback controller
  data/
    chapters.js               20 districts and their riddles
    boss.js                   final boss and its 10 riddles
    annex.js                  Git A–Z, Linux A–Z, primers
    rules.js                  21 field-note rules
    story.js                  win titles and subtitles
  features/
    algorithms.js             pure sort / binary-search / two-pointer traces
    algo-lab.js               Atelier UI (three benches, tabs, transport)
    annex.js                  annex search, letters, tabs
    notes.js                  field notes modal
    home.js                   start screen and district map
    hud.js                    top-bar level, XP, streak, hearts, mute
    game.js                   run state machine, feedback, boss timer
  app.js                      composition root: wiring, navigation, overlays, input
scripts/
  bundle.py                   optional stdlib-only single-file build
tests/
  content.test.js             curriculum shape, 158 riddle IDs, answer formats
  algorithms.test.js          traces vs expected results and brute force
  core.test.js                DOM helpers, store, scoring, playback
dist/
  ferrous.standalone.html     generated single-file copy (not hand-edited)
```

## How it fits together

`js/app.js` is the composition root. It creates the store, audio, effects, and
every feature controller, then passes dependencies in through factory options.
Modules never reach for each other's internals.

- **Core** modules have no game knowledge. `createStore` takes a key, defaults,
  a normalizer, and optionally a `storage` object. `createPlayback` owns frame
  index, play/pause, stepping, looping, and end-state, and calls back with the
  current frame. `scoring` is plain functions.
- **Data** modules are UMD: in a browser they register on `Ferrous.data.*`; in
  Node, `require()` returns the data directly.
- **Algorithm traces** in `js/features/algorithms.js` are pure UMD functions.
  `buildSortFrames`, `buildBinaryFrames`, and `buildPointerFrames` know nothing
  about the DOM; the Atelier renders their frames.
- **Feature controllers** are factories that bind to a root element, receive
  services (`store`, `sfx`, `toast`, `utils`, callbacks), and expose a small
  API. For example `createAnnex` returns `prepare`, `render`, `focusSearch`,
  and `snapshot`; `createGame` returns `startChapter`, `stop`, `pauseTimer`,
  `resumeTimer`, `handleKeydown`, and `getRun`.
- **Overlay navigation** lives only in `js/app.js`. It records each overlay's
  return destination and whether a boss timer was paused, so nested paths like
  play → annex → Atelier → annex → play restore the exact previous screen and
  remaining timer.
- **Persistence** uses one key, `ferrous.save.v1`, managed by `createStore`.
  Invalid or missing data falls back to a clean save.

`Ferrous.app` exposes the wired instances and helpers (`showScreen`,
`launchChapter`, `openAnnex`, `openAlgo`, `state`, `game`, `lab`, and so on)
for debugging and console QA.

## Reuse and change

- **Rebrand or adjust visuals:** edit the CSS custom properties at the top of
  `css/base.css`, or override per-district `--accent` / `--glow` values in the
  data.
- **Change progression rules:** edit `js/core/scoring.js`.
- **Change persistence:** pass a different storage object to `createStore`, or
  change the normalization in `js/app.js`.
- **Add or edit riddles:** update `js/data/chapters.js`, then run the content
  tests. Supported question types are `mcq` (default), `pick`, and `order`.
- **Add a sort algorithm:** add its metadata and trace builder in
  `js/features/algorithms.js`. The Atelier picks it up from `SORT_ALGOS`.
- **Add a screen:** add markup with a `.screen` section and ID, link any new CSS
  in `ferrous.html`, register it in the `screens` map in `js/app.js`, and expose
  it through navigation helpers. Keep overlay routing in `app.js`.
- **Mount a controller elsewhere:** pass a different `root` element. The Annex,
  Notes, Atelier, Home, HUD, and Game controllers query within the supplied
  scope and attach their own listeners.

## Keyboard

- `1`–`9` answers multiple choice or picks a code line.
- `Enter` compiles an ordered program or advances after feedback.
- `Escape` closes field notes first, then the annex, the Atelier, or returns to
  the map according to the active screen.
- `/` focuses annex search.
- `Space` toggles Atelier playback when focus is not on a control; arrow keys
  move between tabs.

## Tests and bundle

Requires Node.js 20+ and Python 3.9+.

```sh
node --test tests/        # unit tests (content, algorithm traces, core)
node --check js/app.js    # syntax check a single file
python3 scripts/bundle.py # writes dist/ferrous.standalone.html
```

`scripts/bundle.py` inlines the stylesheets and scripts from `ferrous.html`
into one file for sharing or offline use. The source under `css/` and `js/`
remains the place to edit; never hand-edit `dist/`.
