# AGENTS.md

Guidance for AI agents (and humans) working in this repository.

## What this is

A collection of standalone **userscripts** (Tampermonkey / Greasemonkey / Violentmonkey)
for three browser games:

- `KingdomOfLoathing/` — scripts for kingdomofloathing.com
- `TwilightHeroes/` — scripts for twilightheroes.com
- `FallenLondon/` — scripts for fallenlondon.com

- `<game folder>/standalone/` — one `standalone/` subfolder per game folder (`KingdomOfLoathing/standalone/`,
  and `TwilightHeroes/standalone/` or `FallenLondon/standalone/` when those games get one; create it on
  first use) holding scripts that live **entirely alone**. A standalone script is never
  `@require`d by an `all-in-one/` loader and is not listed in one's `@match` union; it carries no
  on/off setting (installing it is what turns it on, so it does not join the shared hide-UI
  switches either); and it holds its own copy of anything it needs. Where it copies a feature
  another script also carries, the copies must stay identical and a test must say so. The game is named by the parent folder and, as for every script, by the `@name` prefix
  (`KoL Black Rose Garden`). Use it for a feature that only some players want, where "optional"
  should mean "not installed" rather than a setting. Currently:
  `KingdomOfLoathing/standalone/black-rose-garden.js`, an extra offer of the map that `iotm.js` also carries
  (see below), and `KingdomOfLoathing/standalone/crimbo26-helper.js`, which is there because the event is
  seasonal. When you add one, list it
  in README's "Standalone scripts" table. `scripts/bump-loaders.mjs` needs no change: it only
  looks at files that `@require` repo files, which a standalone script never does.
- `all-in-one/` — one "loader" userscript per game (`kingdom-of-loathing.js`,
  `twilight-heroes.js`, `fallen-london.js`). Each carries no logic of its own; it
  `@require`s every individual script for that game from GitHub, so a single install
  pulls in the whole set. Bumping a loader is automated — see `scripts/bump-loaders.mjs`.

There is **no build, no bundler, no package manager, and no lint config**, and no test *runner*
or framework. The only tests are a handful of **standalone, dependency-free Node scripts** that
live in the `tests/` folder at the repo root, named `*.test.mjs`, and are run directly with
`node <path>` — see "Verifying a change" below.
Each `.js` file is the shippable artifact: a single self-contained IIFE prefixed with a
`// ==UserScript== ... // ==/UserScript==` metadata block. You edit the file, the user
reloads it in their userscript manager. "Running" a script means installing it in a
userscript manager and loading the matching game page — it cannot be exercised from this repo.

## Knowledge files (`okf/`)

Facts about how a game behaves that took a capture to establish are written down in **OKF**
(open knowledge format) files, under `okf/<game>/`, not only in code comments. Start at
[`okf/fallen-london/index.md`](okf/fallen-london/index.md), which lists its files; `okf/kingdom-of-loathing/` has no index, so
read its file names. What was read out of someone else's project is labelled *assumed* and says which commit.

The format is structured markdown: a front-matter block (`okf: 1`, `title`, `kind`,
`status`, `verified` or `updated`, `see_also`), one topic per file, tables for shapes, and
every claim labelled **verified** (say against what), **assumed**, or **unknown**. Unknown
things live only in `open-questions.md`.

How to use them: read the matching file before writing code against the game's API or its
numbers; when a capture settles a question, move the fact into the right file and delete
the open question; when code depends on an assumption, keep it labelled *assumed* there and
check it at run time in the script. Never put a login token, a character name or other
personal data in them, and do not commit raw captures.

## Distribution model (important)

Each script carries a `@downloadURL` pointing at its own raw GitHub path on `main`, e.g.
`https://raw.githubusercontent.com/.../main/KingdomOfLoathing/iotm.js`. Consequences:

- **The file's location in the repo is its public URL.** Renaming or moving a file breaks
  auto-updates for everyone who has it installed. If you move one, update its `@downloadURL`.
- **Bump `@version` on any user-facing change.** Userscript managers only pull updates when
  the remote `@version` is higher than the installed one. An edit without a version bump will
  not reach installed users.
- Keep the `@match` / `@include` lines in sync with the actual page(s) the script touches.
  Both bare and `www.` hosts are matched deliberately; preserve both.
- **Deleting a script leaves it installed.** A dead `@downloadURL` stops delivering updates but
  does not uninstall anything, so anyone who installed that file keeps running the last copy
  they fetched, forever, against a page that moves on without it. So when a script is removed or
  folded into another one, three things have to happen together: drop its `@require` from the
  matching `all-in-one/` loader and bump the loader's `@version` by hand (`bump-loaders.mjs`
  leaves a loader alone once you have edited it yourself); bump the absorbing script's
  `@version`; and **add a row to README's "Merged / removed scripts" table** saying where the
  feature went and which version of the new host first carried it. That table is the only place
  a user can find out why their script went quiet — keep it current, and don't drop rows from it
  later, since the stale installs it addresses never expire.

## Conventions that recur across scripts

- **`@name` starts with the game's prefix** so a script sorts next to its siblings in the
  userscript manager's (alphabetical) list. Use exactly: `Twilight Heroes ` for `TwilightHeroes/`,
  `KoL ` for `KingdomOfLoathing/`, and `Fallen London ` for `FallenLondon/` (e.g.
  `Twilight Heroes Autobox`, `KoL IotM Menu`, `Fallen London Wiki Links`). Keep the
  prefix identical across a game's scripts — don't expand `KoL` to `Kingdom of Loathing` for
  one script, or it'll sort away from the rest.
- **`@description` is one short line; the feature write-up is a block comment.** A metadata
  tag that runs to thousands of characters breaks syntax highlighting for the rest of the file
  and is miserable to read or diff. Keep `@description` to a single sentence (roughly 100
  characters or fewer) saying what the script is for. Put the full user-facing description of
  what it does — every feature, its limits, any "install X as well" note — in a `/* ... */`
  block comment directly after `// ==/UserScript==` and before the IIFE, headed by the script's
  `@name`, wrapped at about 100 columns, one bullet or short paragraph per feature. Add a new
  feature to that block, not to `@description`. This is separate from the developer notes
  inside the IIFE, which explain how the code works rather than what it does for the player.
  The `all-in-one/` loaders follow the same rule.
- One IIFE, `'use strict';`, no external dependencies, `@grant none` (plain page APIs only).
- **Idempotency guard**: before injecting UI, bail if the element already exists
  (e.g. `if (document.getElementById(...)) return;`). Scripts may run more than once per page.
- **Defensive DOM scraping**: these games emit legacy table/`<font>` HTML. Scripts locate
  anchors by walking from a known `<h2>`/icon, checking `colspan`/`width` attributes, etc.,
  with fallbacks rather than assuming a fixed structure. Match this style when extending them.
- Inline styles via `el.style.cssText`; no stylesheets.
- **Colour is never the only carrier of a claim.** The person these scripts are written for is
  **red-green weak**, so a badge, a row or a control that says what it means *only* in its hue
  says nothing to the reader it exists for. Every claim needs a second channel that survives
  the colour being unreadable: a mark told apart by **shape** (`▲` / `▼`, `✔` / `✘` / `not a
  dock`, `★`, `?`), a word, or the number itself. Colour then makes a screenful quicker to
  skim — which is worth having, and is not the message.
  Two rules follow from it:
  - **Never pair red against green as the whole distinction.** Where a red and a green are the
    right metaphor anyway, separate them along the **blue-yellow** axis, which red-green
    weakness leaves intact: lean the green toward teal and the red toward warm brick, rather
    than using the textbook pair that reads as one muddy colour twice. See
    `PC_COLOR_LEGIT_GAIN` / `PC_COLOR_LEGIT_SPEND`.
  - **A ramp is for a number, not for a category.** A ladder of shades (`zeeColor`,
    `spiteColor`, `fotzColor`) is fine — it is quantity, and the quantity is printed on the
    badge as well. Do not spend a ramp on a distinction the reader must *name*.

  When a test would otherwise assert only "these two colours differ", assert instead that the
  **text alone** still tells them apart — see the palette block in
  `tests/choice-port-carnelian.test.mjs`.

## Game-specific notes

The notes live in `docs/dev/`, one folder per game, and are read **on demand**. This file keeps only what
applies to every task. **Before changing a script, read the file the table names for it**; to find the notes
on one feature, search `docs/dev/` for its registry name or table constant (`grep -rn "flute-street" docs/dev`).
A feature with no notes there (most of the 2026-09-27 and 2026-09-28 batches, for example) is described by the comment above its table in the script.

| Working on | Read first |
|---|---|
| Any Kingdom of Loathing script | [`kingdom-of-loathing/architecture.md`](docs/dev/kingdom-of-loathing/architecture.md): frames, `pwd`, `choice.php`, "The shared menu button row", the hide-UI switches |
| KoL `quest-helper.js`, `auto-combat.js`, `auto-mine.js` | [`quest-helper.md`](docs/dev/kingdom-of-loathing/quest-helper.md), [`auto-combat.md`](docs/dev/kingdom-of-loathing/auto-combat.md), [`auto-mine.md`](docs/dev/kingdom-of-loathing/auto-mine.md) |
| KoL `ux-enhancers.js` | [`ux-enhancers.md`](docs/dev/kingdom-of-loathing/ux-enhancers.md), and [`in-game-status.md`](docs/dev/kingdom-of-loathing/in-game-status.md) for the features added from 1.25 on |
| Any Twilight Heroes script | [`twilight-heroes/architecture.md`](docs/dev/twilight-heroes/architecture.md) |
| Any Fallen London script | [`fallen-london/architecture.md`](docs/dev/fallen-london/architecture.md): the single-page app, verified selectors, what the scripts share, "The tab reader", badges, panels, `carouselRatings`, faction results |
| FL `ux-enhancers.js` (launcher, Factions, equipment) | [`ux-enhancers.md`](docs/dev/fallen-london/ux-enhancers.md) |
| An FL `choice-helper.js` feature | the file of its group in `FEATURE_GROUPS`: [`london.md`](docs/dev/fallen-london/london.md) (also the Economy panel), [`airs-of-london.md`](docs/dev/fallen-london/airs-of-london.md), [`zailing.md`](docs/dev/fallen-london/zailing.md), [`parabola.md`](docs/dev/fallen-london/parabola.md), [`firmament.md`](docs/dev/fallen-london/firmament.md), [`railway.md`](docs/dev/fallen-london/railway.md), [`seasonal.md`](docs/dev/fallen-london/seasonal.md) |
| What has been seen in game, and the "Not verified in-game" list | [`fallen-london/in-game-status.md`](docs/dev/fallen-london/in-game-status.md), [`kingdom-of-loathing/in-game-status.md`](docs/dev/kingdom-of-loathing/in-game-status.md) |
| A test suite | [`fallen-london/tests.md`](docs/dev/fallen-london/tests.md), [`kingdom-of-loathing/tests.md`](docs/dev/kingdom-of-loathing/tests.md) |
| How a game behaves (API, markup, numbers) | `okf/<game>/`, see "Knowledge files" above |

Procedures are skills, under `.claude/skills/`: `planning-a-fallen-london-guide-feature`,
`adding-fallen-london-features`, `merging-userscripts`.

### Rules that break things when missed

The short form; the reasons are in the files above.

- **KoL is framesets.** State may sit in a sibling frame, and any request that acts needs the player's
  `pwd` hash. `choice.php` serves every choice adventure: check `whichchoice` before injecting anything.
- **TH is full-page reloads.** What must survive one goes into `sessionStorage`.
- **FL is a single-page React app.** Features re-run on every DOM change, so they must be idempotent, and
  React reuses nodes, so a badge's flag stores the value it was drawn for, never a boolean.
- **Some code is carried in several files and must stay byte-identical:** `getButtonRow()`, the
  `tm-kol-ui-settings` block and the rare-monster block (KoL), the `tm-fl-ui-settings` block, the wiki-link
  block and every helper the two big FL scripts share. Change all copies; the tests fail on most drift.
- **An FL badge sits beside a heading, never inside it**, and a name is read with `headingName`, not
  `textContent`. `wiki-links.js` shares those headings.
- **FL names are always compared case-insensitively.** The game's capitals are not the wiki's (*The Taste of Lacre*
  against *the Taste of Lacre*), and a miss is silent: no badge, or a level of 0. Anything found by text the game
  shows goes through `sameName` / `normalizeName`, a quality through `qualityIn(scan, name)`, never `===`,
  `indexOf` or `values.get`; a regex on game text takes `i`, and so does an attribute selector (`[title="Map" i]`).
- **FL item names differ between wiki and game** (the game drops a leading article): compare them with `itemKey`
  on both sides. Card and storylet names use `normalizeName`. Changing the key means bumping the item caches.
- **FL writes HTML into names**, even in attributes: never match a raw attribute as if it were text.
- **A new `choice-helper.js` feature must be filed in `FEATURE_GROUPS`**, and whether a guide gets a panel
  is always the user's decision.

### Keeping this file short

Write a feature's notes in its `docs/dev/` file, its open checks in `in-game-status.md` and its suite in
`tests.md`, never here. Add to this file only a rule that applies across scripts, or a row to the table when
a file is added. The skill's `check.mjs` fails when this file passes 25 KB, when a file in `docs/dev/` is
missing from it, or when a new Choice Helper feature has no notes in `docs/dev/fallen-london/`.

## Verifying a change

There is (almost) nothing to run here. Validate by reasoning about the DOM the script targets
and, when possible, by installing the edited file in a userscript manager against the live page.
Don't claim a script "works" from static review alone — say it's untested in-game.

The exception is the bits of **pure logic** worth verifying without a browser. Those are covered
by **standalone Node test scripts** in the `tests/` folder at the repo root, named
`*.test.mjs`. Each is dependency-free (no runner, matching the no-build convention): it
names its script's IIFE, evaluates it against a stub DOM, and returns the internals to assert on.
Run one directly, e.g.:

```
node tests/iotm-cup13-sort.test.mjs
node tests/quest-helper.test.mjs
```

What each suite pins, and when to extend it: [`docs/dev/kingdom-of-loathing/tests.md`](docs/dev/kingdom-of-loathing/tests.md)
and [`docs/dev/fallen-london/tests.md`](docs/dev/fallen-london/tests.md). Describe a new suite there.

The re-expose trick (rename `(function () {` and `return { ... }` the helpers before `})()`) is
how a test reaches an IIFE's internals — copy an existing test when adding one, and put it in the
`tests/` folder at the repo root.
