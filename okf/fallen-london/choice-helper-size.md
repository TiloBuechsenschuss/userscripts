---
okf: 1
title: Choice Helper's file size and speed
kind: analysis
domain: fallenlondon.com
status: parked
updated: 2026-12-13
verified: sizes and parse time measured 2026-12-13 on version 1.103; nothing profiled in a browser
see_also: [hide-ui-settings.md, index.md]
---

# Choice Helper's file size and speed

`FallenLondon/choice-helper.js` is over 3 MB and Violentmonkey marks it. This file records what was
measured, what it means, and what to do if it ever matters. **Decision of 2026-12-13 (the user's):
leave it as it is.** Nothing below is built.

Requirement for any change: everything in the script stays, features and texts alike.

## The warning

**Verified** (screenshot, 2026-12-13): Violentmonkey's dashboard shows the size in yellow, with the
tooltip "Large script (3,1M). The browser loads it on every page where it runs." It is a size hint,
not an error, and the script works.

- The script runs only where its `@match` lines say, on `fallenlondon.com`. Other sites pay nothing.
- The game is a single-page app, so the script loads once per page load, not on every click.
- 3,1M is the same 3.28 MB, counted in units of 1024 × 1024 bytes.
- **Unknown:** the size at which Violentmonkey starts to warn, so also whether a minified file
  (about 1.8M in its units) would lose the warning.

## Where the bytes are

**Verified**, measured with a small tokenizer on the working copy (CRLF line ends):

| Part | Bytes | Share |
|---|---|---|
| Strings (tooltips, tables, names) | 1,247,537 | 38% |
| Code | 897,394 | 27% |
| Comments | 670,931 | 20% |
| Whitespace and line ends | 464,518 | 14% |
| **Total** | **3,280,380** | |

Repeats of identical string literals add up to 306,542 bytes, the most that sharing them could save
before the cost of the shared names.

## What minifying gives

**Verified**, same file:

| Variant | Bytes | gzip | Parse (Node, median of 25) |
|---|---|---|---|
| As it is | 3,280,380 | 859,056 | 42.5 ms |
| esbuild, whitespace and comments only | 2,140,655 | 576,129 | 38.3 ms |
| esbuild, full | 1,899,591 | 544,328 | 36.8 ms |
| terser, full | 1,891,777 | 529,857 | 40.0 ms |

Only size and parse time were measured. The minified files were not run against the test suites or in
the game.

## Size is not speed

Minifying saves about 6 ms once per page load (in Node; a phone will be slower, **unknown** by how
much). It does not make the script faster while playing: comments and whitespace cost nothing at run
time, and short names do not run faster.

Run time is spent elsewhere, read from the code (`scan`, `schedule`):

- One `MutationObserver` on `document.body` (`childList`, `subtree`) asks for a scan on every change,
  at most one per animation frame.
- Each scan runs every feature that is switched on, 154 entries in `FEATURES` at 1.103. Many of them
  query the page for the same headings and options, and read the greeting again.
- The badges a scan draws are themselves changes, so drawing causes a further scan. `attachBadge`'s
  flag stops that one from drawing again, but it still walks every feature.

**Unknown:** how long a scan takes, and which features cost the most. Measure before changing anything.

## If size matters: a build step

When: an update or a save fails in the userscript manager, the download is a problem, or the warning
should go. Recommended is full esbuild: as small as terser within 1%, and it took about 0.1 s.

1. Keep `FallenLondon/choice-helper.js` as the readable source. Tests go on reading it.
2. Add a build script that writes `dist/choice-helper.min.js`: the metadata block copied unchanged,
   then the minified body (`--minify --charset=utf8`; without the charset option non-ASCII
   characters are escaped and the file grows).
3. Point the `@require` in `all-in-one/fallen-london.js` at the `dist` file and bump its `@version`.
4. Point the source's `@downloadURL` at the `dist` file and bump its `@version`. Installed copies poll the
   old address, find the new version there, and follow the new `@downloadURL` from then on. The source must
   therefore **stay at its present path**.
5. In `scripts/pre-commit`, build and stage `dist` **before** `bump-loaders.mjs --staged` runs, because
   that script bumps a loader when a file it requires is staged.
6. Add a test that rebuilds in memory and compares with the committed `dist` file, and one that runs at
   least one badge suite against the minified file.
7. Update `AGENTS.md`: its distribution rules say each file's path matches its `@downloadURL`, and this
   would be the first exception.

Costs: the first dev dependency (the repo has no `package.json`), a generated file in every commit, and
harder stack traces.

Not worth it:

- **Sharing repeated strings:** at most 0.3 MB, much of which gzip already removes, and the tables get
  harder to read and correct.
- **Splitting the script:** the total stays the same or grows, and shared helpers need another copy.
- **Deleting comments from the source:** 0.67 MB, but they hold each table's source and reasoning. A
  build removes them from the shipped file only.

## If speed matters: measure, then fix the scan

When: the game feels slow opening storylets, changing cards, or on a phone.

1. **Quick check, no code:** switch features off under ⚙ UX, Settings. If play gets smoother, the scans
   are the cause. If not, look elsewhere first.
2. **Measure:** time `scan` as a whole and each `feature.run()` with `performance.now()`, and count scans
   per click, in the game and on a phone if that is where it is slow. Fix only what shows up.
3. **Candidates**, untested, likeliest first:

| Idea | Watch out for |
|---|---|
| Read headings, options and the greeting once per scan and share them | Drop the shared reading at the end of each scan, since React replaces nodes |
| Skip a scan whose changes are only our own badges | Panels and in-page controls also rely on rescans |
| Skip a feature when the area is certainly another one | Only for features whose greeting was captured; a guessed area may never say "no" |
| Look names up in a `Map` instead of walking a table | Aliases, placeholder titles and pictures need the same answers as now |
