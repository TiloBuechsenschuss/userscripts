# Kingdom of Loathing: auto-mine.js

The mining engine and advisor.

> Split out of [`AGENTS.md`](../../../AGENTS.md) on 2026-12-13, word for word. "Above", "below" and "this file" may
> refer to text that now sits in a neighbouring file; search `docs/dev/` for the name.

- `auto-mine.js` is a **port of the KoLmafia script [loathers/oreo](https://github.com/loathers/oreo)**
  into the browser: it farms 1,970 carat gold in the Velvet / Gold Mine. Treat the
  `THE STRATEGY CORE` section as a **translation of `oreo/src/strategy.ts`, not as our code** —
  the row weights, the cluster weights, the 0.496 second-gold chance and the calibrated λ
  constants (`ev` 3571; `ev-cluster` 3714 low-visibility / 3500 high) are all theirs. When oreo
  changes, re-port and re-run the tests rather than tuning numbers here until they pass.
  `tests/auto-mine-strategy.test.mjs` is a direct port of oreo's own `test/strategy.test.ts`,
  kept in its order, and is the thing that says the port is still faithful.
  What is deliberately **not** ported: the λ calibration harness (a seeded synthetic board
  generator and a sweep; it needs mall prices, and recalibrating means running oreo in KoLmafia
  and pasting the number into the panel's λ field), the Meat accounting, and every action that
  *acquires* something. oreo buys dynamite and potions of detection, equips the mining outfit,
  and restores HP to survive cave-ins. **This script buys and equips nothing.** It reads
  what you already hold — dynamite from `api.php?what=inventory`, Object Detection from the
  status effects — and each missing prerequisite is a named refusal instead. Healing is the
  single exception, and it still casts nothing of its own: when HP reaches the panel's floor it
  clicks **`ux-enhancers.js`'s own `#tm-charpane-heal` button** in the charpane frame, because
  that script already owns the list of heal skills and the order to try them in and a second
  copy here would be a second copy to keep in step. The `heal at floor` checkbox turns it off,
  and with it off — or with `ux-enhancers.js` not installed, or a max HP below the floor — the
  run stops at the floor exactly as it did before. The click is fire-and-forget (the other frame
  reports nothing back and ends by reloading itself, destroying the button), so progress is
  polled off `api.php` until HP clears the floor, stalls for four reads, or 40 reads pass. The drill and the
  15 Hot Resistance oreo checks for are not checked at all, on purpose: without them KoL does
  not render the mine page, so a readable grid *is* that check.
  **Two frames, one file**: engine and panel in the menu frame (the only one that survives a
  turn), and an **advisor on `mining.php` itself**. Both run the same controller, so they cannot
  disagree about the best square; the advisor merely assumes no dynamite, since it can't know
  whether you meant to spend a stick.
  The Start button lives **inside the advisor's box**, at the right-hand end of the line that
  says which square to dig. It started out in the charpane beside Auto Combat's, and moved
  because — unlike a fight, which can begin anywhere — a mining run has exactly one place it
  makes sense to start, and the advice beside the button is the run's first move spelled out.
  The script therefore **no longer runs on `charpane.php` at all** and its two `@match` lines are
  gone; the charpane is still *read* across the frames, for the character name and for
  `ux-enhancers.js`'s button, which needs no `@match`. Consequences worth knowing: the button
  appears only where `runAdvisor` gets as far as painting (mine 6, readable grid), which is
  exactly where a run could start; and since the box is repainted on every load, the box is a
  **row of two nodes** — a text span (`#tm-automine-advice-text`) and the button — because the
  advisor writes `textContent`, and writing it on the box would delete the button. That is what
  `tests/auto-mine-advice-box.test.mjs` exists to catch.
  The move also made the advisor **load-bearing**, which cost a second bug: `runAdvisor` used to
  compute the advice and paint at the end, so a throw on the way meant no box — and therefore no
  button, no panel, and no way to undo the preference that caused the throw. It now builds the
  box **before** anything that can throw and reports the error into the span. The throw itself
  was `setDynamitePrice` rejecting `Infinity` via `Number.isFinite`, when `Infinity` is exactly
  what `makeController` passes for a dynamite field of 0 or blank (and what the constructor
  already defaults to) — i.e. **the shipped defaults threw**. Keep the sentinel legal: only NaN
  and negatives are wrong there.
  Two coordinate systems meet in here and mixing them up is the classic bug. KoL's is
  `(col,row)`, both 1..6, **row 1 at the top**; oreo's is a flat 0..35 with **index 0..5 as the
  front row** — KoL row 6, the one you stand in — which is what lets `isLegal` say "row 0 is
  always reachable". `coordinateToIndex`/`indexToCoordinate` convert. The `which` parameter is
  `col + 8*row`, over the **8-wide grid including the unbreakable border**, not the 6-wide
  interior.
  The page contract is KoLmafia's `MineDecorator.java`, which is why the tests can assert
  against the four state strings `MineDecoratorTest` pins to KoL's real responses. Squares carry
  `alt='<Name> (col,row)'` (`Open Cavern` → `o`, `Promising Chunk of Wall` → `*`, `Rocky Wall`
  → `X`); the state string is those 36 characters in KoL reading order; diggable squares are
  wrapped in an `<a href='mining.php?...which=N...'>`, and that anchor is KoL's own statement of
  reachability, which the advisor cross-checks `isLegal` against rather than trusting either
  alone. There are **two readers** — regex over response text for the engine, DOM for the
  advisor — because the callers have different things in hand; both go through `stateFromTiles`,
  and the test asserts they agree.
  The one that bit during development, and the reason `resultScope` exists: KoLmafia's relay
  **redraws squares you have already opened with the art of what you found there**, so scoping
  a dig's result to "everything after `Results:`" reports gold on every page for the rest of the
  run once you have struck it. The scope has to end at the grid (`<div id='preload'>` /
  `<div id='postload'>`), not at the end of the document.
  Both stores are **suffixed with the character name**, and `characterName()` is more careful
  than it looks, for a reason that cost a real bug: the name is read from the charpane's
  `charsheet.php` link, and `ux-enhancers.js` finishes by **reloading the charpane**. During
  that reload the link isn't there, the probe came up empty, and the old code answered
  `'unknown'` — so every key became `...:unknown`, an empty bucket. The day's turn count read
  back as 0 just after a heal and returned a moment later, and anything written in between went
  to the stray bucket. Now a failed probe never answers: it falls through to a per-frame cache,
  then to the name persisted under `tm-automine-character`, and `getStatus()` feeds `api.php`'s
  own `name` in as the authoritative source. The live probe is still tried **first**, though —
  a charpane that says someone else is a multi switching characters, not noise, and the cache
  must not be sticky enough to hand character B character A's cavern. Stray `:unknown` buckets
  are deleted rather than merged, since on a multi they could belong to either character.
  The same symptom survived that fix for a second reason: **the name is case-folded before it
  becomes a key** (0.8). api.php and the charpane can spell one name differently (KoLmafia's
  fixtures have api.php's `dEvstEr5` against the charpane's `Devster5`); with the compact
  charpane the key alternated between the two spellings, and the heal's charpane reload left the
  api.php one in force, so the count read from an empty bucket. On first resolving a name,
  `joinSpellings()` folds pre-0.8 case-variant buckets into the lower-case key (same-day turns
  summed, older days and ambiguous layouts dropped).
  `tests/auto-mine-character-key.test.mjs` covers all of it.
  There is no `mineLayout6` here, so what each opened square held is kept in `localStorage`
  under `tm-automine-layout` (suffixed with the character name, like the pyramid state in
  `quest-helper.js`), cleared on a cavern reset and whenever the state shows nothing open — which
  is what keeps the advisor honest after *you* press Find New Cavern. A sparkle that yields no
  item is recorded as a cave-in, which is how mafia reads it too, and it matters because it is
  proof that square was not ore.
  Turns are **measured** from `api.php`'s adventure total, never counted from requests, because
  free mining actions (Unaccompanied Miner, Loded) dig without spending one; `turns=0` is oreo's
  "free actions only" and stops the moment a dig costs an adventure.
  The panel also shows **turns mined today**, kept in `localStorage` under `tm-automine-daily`
  (character-suffixed like the layout) as `{ day, turns }`. "Today" is **KoL's** day, not the
  browser's: the day key is `api.php`'s `rollover` — the unix time of the *next* rollover —
  with `daynumber` and then the local date as fallbacks. Resetting at local midnight would cut a
  KoL day in half. There is no timer: reading the counter with a day key that doesn't match the
  stored one *is* the reset, so nothing has to be running at rollover. **"Match" is
  `sameDay()`, not `===`**: `rollover` wobbles by a few seconds between requests (KoLmafia's
  fixtures have day 7036 as both `1652844597` and `1652844603`), and the exact comparison read
  each wobble as a new day, zeroing the count for good. That surfaced as "heal resets the
  count", because the heal poll makes the most status reads. Rollover keys within an hour are
  one day, and a same-day write keeps the stored key so it cannot creep. The run's own total is measured from the adventure count it started
  with, but the day's is the **per-pass difference**, clamped at zero, so stopping and starting
  again keeps counting and eating a lasagna mid-run credits no turns. Opening the panel while
  idle spends one `api.php` read to learn the current day, or a panel opened the morning after a
  run would show yesterday's turns as today's.
  **Confirmed working in-game** (2026-09-05): a live run in the Velvet / Gold Mine drove the
  page, picked squares and reset caverns as intended. Confirmed again at 0.5, after the button
  moved into the advice box: the button appears on `mining.php` and Start drives a run from
  there. The **heal path is confirmed too**: a run that reached the HP floor pressed
  `ux-enhancers.js`'s button, cleared the floor and carried on, so the click-and-poll across
  frames works against the real charpane.
  Still **unverified in-game**, and worth saying plainly because each was written against a
  fixture rather than a watched run: the daily counter actually rolling over (it has only been
  seen counting *within* a day); and the dynamite
  path — `api.php?what=inventory` returning a plain `{itemId: count}` map is taken from
  convention rather than from a fixture. Dynamite fails safe (a count of 0 means no route
  discount, never a different square), so a wrong read costs turns rather than digging in the
  wrong place; check it there first if dynamite never seems to apply.
