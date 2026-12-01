# Hell's Bell Choir: handover

Status: **planner implemented (iotm.js 1.43), not yet tested in game**. This file hands the work to whoever picks it up.
It holds what is known about the December 2026 Item of the Month, what the userscript should do
with it, and where in the repo that goes.

## 0. Handoff: where this stands (keep this section current)

- **Target script:** `KingdomOfLoathing/iotm.js` (currently `@version 1.42`). It already holds
  the other IotM tools and the Black Rose Garden map, and it is pulled into
  `all-in-one/kingdom-of-loathing.js`.
- **Source of the facts below:** early spading in The Ascension Speed Society Discord (#iotm),
  2026-11-30 to 2026-12-01, the day the item went out to subscribers. A wiki draft built from the
  same notes is at `okf/kingdom-of-loathing/hells-bells-wiki-draft.wiki`. **Treat every number
  as preliminary** and check it in the game before hard-coding it.
- **Workshed page captured** 2026-12-01 in aftercore (capture 1 and 5 of section 3). Facts in
  `okf/kingdom-of-loathing/hells-bells.md`: `campground.php?action=workshed` lands on
  `choice.php`, choice 1643; lock-in posts `option=1&bells=N`; `#hb[data-value][data-stuck]`;
  `HB.names` has all 128 chord names. **Numbering verified:** leftmost bell = bell 1 = 64. No new
  `@match` is needed (`choice.php` is matched already). Recorder:
  `docs/tools/kingdom-of-loathing/hellsbells-recorder.js`.
- **Still to capture** (section 3, items 2–4): the cooldown page during a run, demon fights, and
  after-combat lines. Only features 2 and 3 need them.
- **Open questions answered** 2026-12-01 (section 6): build the planner, then the counters; only
  set the bells, never submit; seed table plus learned zone orders; attentive demon shown as
  unknown.
- **Implemented** 2026-12-01, not yet tested in game: `iotm.js` 1.43, per
  `docs/superpowers/plans/2026-12-01-hells-bells-planner.md`. The planner, the cooldown and the
  demon counters are built. The counters rest on assumptions listed in the okf note. The
  zone-order learner is not built.
- **Next step:** test the planner in game (aftercore). Then capture during a run: the cooldown
  page, demon fights (does the fight name the replaced monster? for the learner), and the
  after-combat lines.
- **Process:** captures, then a plan in `docs/superpowers/plans/`, then implementation. Go through
  the open questions in section 6 with the author, one at a time, and write each answer into this
  file.

## 1. What the item does

Hell's Bell Choir is a **workshed**. It has seven bells over an altar, numbered 1 to 7 from left
to right in this file. Each bell is raised or lowered. Together they give a 7-bit state from 0
(silence) to 127 (all bells): bell 1 is worth 64 and bell 7 is worth 1.

- The chat command `/hellsbells N` sets the state directly. Reported reply: `You rearrange your
  bells. / Hell's Bells: G D♭ F (they can be changed now)`.
- **In aftercore** the bells can be changed freely.
- **During an ascension**, a change starts a **30-turn cooldown**. Silencing the bells during the
  cooldown leaves them silent until it ends.
- The knobs, pentagrams and eyes around the altar only change the sound, which is generated in
  the browser. Reportedly they are not submitted with the form. The large central eye plays a
  fixed 42-step sequence (`hellsbells_sequence` in the page source) that never raises bell 1:
  `34,30,42,26,26,39,17,29,31,24,33,29,28,24,6,37,32,10,33,16,8,2,35,21,15,22,2,30,33,28,24,19,8,4,10,22,20,30,33,20,18,9`.
  Players suspect a puzzle (the store text mentions "secret chords"); nothing has been found.
- The charpane shows the current chord (seen in a screenshot, format not recorded).

### 1.1 Bells 1–4: after-combat effect

After every combat, the chord formed by bells 1–4 gives one small effect (about 5–10 points
observed; scaling unknown).

| Bells | Chord | Effect |
|---|---|---|
| none | — | none |
| 4 | veiny C | Muscle substats |
| 3 | B♭ progressive | Mysticality substats |
| 3 4 | graceful B♭ | Moxie substats |
| 2 | A♭ undiminished | all substats (small) |
| 2 4 | A♭ blooded | restore HP |
| 2 3 | A♭ unnatural | restore MP |
| 2 3 4 | polychromatic A♭ | restore HP and MP |
| 1 | G miser | Meat |
| 1 4 | sympathetic G | +1 familiar experience |
| 1 2 | chilling G | cold damage |
| 1 3 | funereal G | physical damage |
| 1 3 4 | G roasted | hot damage |
| 1 2 4 | haunting G | spooky damage |
| 1 2 3 | G revolting | stench damage |
| 1 2 3 4 | irredeemable G | sleaze damage |

The page source carries the chord names (`HB.names`). Read them from there if possible, instead
of copying this table.

Naming rule for the full chord: the bells 5–7 modifier goes **before** the note, except
`tremolo` and `bloated`, which go **after** it (`funereal G tremolo`, `extra-sharp A♭
undiminished`). With bells 1–4 all lowered, bells 5–7 name a note on their own: `7` extra-sharp
F, `6` E♭ tremolo, `6 7` gaudy E♭, `5` unsteady D♭, `5 7` D♭ bloated, `5 6` muffled D♭, `5 6 7`
anticipatory D♭.

### 1.2 Bells 1–4: target monster

Bells 1–4 also give an index from 0 to 15: **bell 4 = 1, bell 3 = 2, bell 2 = 4, bell 1 = 8**.
Each zone has a fixed list of its natural monsters, in a shuffled order. The index picks a
position in that list, modulo its length. While bells 5–7 select a demon, that monster is
replaced by the demon every time it is met naturally.

- The order is **not** monster ID order and not the Peridot of Peril order. It has matched
  between players, classes, paths, moonsigns and days so far. Likely a fixed shuffle per zone;
  the mechanism is unknown.
- Forced encounters are never replaced (Peridot, wishes, waffles, swaps). Olfaction copies are
  natural encounters, so they are replaced.
- A banished target means no demon. A slot that lands on a boss replaces nothing.
- Greg-style queue additions are not targeted.

Known orders (index: monster):

- The Penultimate Fantasy Airship: 0 Burly Sidekick, 1 Quiet Healer, 2 Irritating Series of
  Random Encounters, 3 MagiMechTech MechaMech, 4 Spunky Princess, 5 Protagonist.
- An Unusually Quiet Barroom Brawl: 0 goblin flapper, 1 traveling hobo, 2 undercover agent,
  3 gator-human hybrid, 4 gangster's moll.

More zones were mapped by players in a shared spreadsheet (not in this repo). The order table is
the part the script can add the most value with, and also the part that will grow.

### 1.3 Bells 5–7: demon

| Bells | Modifier | Demon | Notes |
|---|---|---|---|
| none | (plain) | none | no replacement |
| 6 | tremolo | vibrating demon | first **7 per day free**; drops hot powder |
| 7 | extra-sharp | knife-faced demon | scales to 10,000; the others cap at 250 |
| 6 7 | gaudy | collector demon | drops the drops of every other monster in the zone (refract) |
| 5 | unsteady | boozehound demon | new booze, first one per day |
| 5 7 | bloated | abdominous demon | new food, first one per day |
| 5 6 | muffled | overdressed demon | Hellish Leathers outfit pieces |
| 5 6 7 | anticipatory | attentive demon | effect unknown |

- All demons except the first 7 vibrating ones cost a turn. About 66 demons per day were
  reported before they stopped.
- The replaced monster's own drops are lost.

## 2. What the script should do (proposal, to confirm with the author)

Ordered by value. Each is a separate `UI_FEATURES` entry so it can be hidden from the shared
"Userscript settings" box.

1. **Bell planner on the workshed page.** Beside the altar, show:
   - the current state, its effect (section 1.1) and its demon (section 1.3), in words;
   - a picker: choose an effect and a demon, and the script raises the matching bells (it only
     sets the form, it never submits, as `quest-helper.js` does);
   - for the zone you last adventured in, if its order is known, which monster each bells 1–4
     setting replaces, so you can pick the target by name.
2. **Cooldown and daily counters.** During an ascension, count turns since the last change and
   say when the bells can change again (30 turns). Count today's vibrating demons (free left of
   7) and today's total demons. Read the counts from `fight.php` (the demon's name) and reset on
   the day rollover, as Play Ball does with `initBallDoneSniff`.
3. **Fight-page note.** On `fight.php`, when the opponent is a demon, a short line naming what it
   does and, for the vibrating demon, how many free ones are left.
4. **IotM popup entry** (optional). A "Bells" line in the IotM popup that opens the workshed and
   shows the current chord.

Out of scope unless the author asks: solving the "secret chords" puzzle, playing the sounds.

## 3. Captures needed before the plan

Save each capture under `temp/` (git-ignored) and record the facts in a new
`okf/kingdom-of-loathing/hells-bells.md`, as `black-rose-garden.md` does for the garden.

1. **The workshed page.** Which URL opens it (`campground.php?action=workshed` is expected), and
   whether it lands on `choice.php` and with which `whichchoice`. Players report the lock-in
   submits option `1` with an extra `bells` argument (0–127). Capture the full HTML, including
   the inline script holding `HB.names` and `hellsbells_sequence`.
2. **The cooldown message** when changing bells too early during a run, and how the page shows
   the remaining turns.
3. **A demon fight** (`fight.php`): the intro text and how the demon's name appears, for each of
   the seven demons if possible.
4. **The after-combat message** for a few chords, so the fight note can recognise them.
5. **The charpane** with the bells active.

If the page is `campground.php`, add its `@match` lines to `iotm.js` and to the all-in-one
loader, and gate it in the dispatch block at the end of `iotm.js`.

## 4. Where it goes in the code

- `KingdomOfLoathing/iotm.js`:
  - a new `initHellsBells()` (and `initHellsBellsFight()` if feature 3 is built);
  - call it from the dispatch block at the end of the file, on the page found in section 3;
  - new entries in `UI_FEATURES`, for example `{ id: 'hellsbells', label: "Hell's Bells planner
    on the workshed" }`;
  - the effect, demon and zone-order tables as plain constants near the top of the feature, with
    a comment naming their source and date.
- `okf/kingdom-of-loathing/hells-bells.md`: the captured facts (section 3).
- `tests/iotm-hellsbells.test.mjs`: unit tests for the pure parts, run with
  `node tests/iotm-hellsbells.test.mjs`. Follow `tests/iotm-cup13-sort.test.mjs`.

## 5. Repo rules that apply (from `AGENTS.md`)

- Bump `@version` on every user-facing change (next: `1.43`). Keep `@downloadURL` in sync with
  the path.
- `@description` stays one short line. Describe the feature in the `/* ... */` block after
  `// ==/UserScript==`.
- One IIFE, `'use strict'`, no dependencies, `@grant none`, inline styles via `style.cssText`.
- Idempotency guard before injecting UI. Defensive DOM scraping with fallbacks.
- **Colour is never the only carrier of a claim.** The author is red-green weak. Give every
  status a word or a shape mark as well, and never pair red against green.
- Update the `iotm.js` row in `README.md`, add an `AGENTS.md` entry, and add the finished work
  to `TODO.md` under Done once it is tested in the game.

## 6. Open questions for the author

1. Which of the four features in section 2 to build, and in which order?
   **Answer (author, 2026-12-01):** feature 1 (bell planner), then feature 2 (cooldown and demon
   counters). Not the fight-page note, not the IotM popup entry.
2. Should the planner only set the form, or also submit the lock-in? (The repo's KoL helpers
   usually never submit.)
   **Answer (author, 2026-12-01):** only set the bells, by clicking the page's `.hbbell`
   buttons. The player presses the game's own "Lock in" button.
3. Where should the zone orders come from: a hand-kept table in the script, a TSV under `data/`
   like `kol-use-yields-items.tsv`, or orders the script learns from your own fights?
   **Answer (author, 2026-12-01):** a hand-kept seed table in the script for known zones, plus
   orders learned from the player's own fights, stored locally. Caveat: a demon fight may not say
   which monster it replaced. If it does not, learning works only by elimination (a monster met
   naturally while a demon is set is not the target). Check the demon fight capture for the
   replaced monster's name before designing the learner.
4. Should the attentive demon be shown as "unknown" or left out until someone finds out what it
   does?
   **Answer (author, 2026-12-01):** show it as "attentive demon: effect unknown", pickable like
   the others.

## 7. Known unknowns in the game itself

- What the attentive demon does.
- How each zone's monster order is generated.
- Whether the after-combat effects scale.
- The exact daily limits on demons and on refract drops.
- Which way the bell numbering runs was disputed once in the chat. The airship order above (bell
  4 = 1) is from the later, corrected data. Check it in the first capture.
