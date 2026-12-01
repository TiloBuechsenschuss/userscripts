---
okf: 1
title: Hell's Bell Choir page data
kind: reference
domain: kingdomofloathing.com
status: current
verified: 2026-12-01
see_also: [open-questions.md]
---

# Hell's Bell Choir page data

The December 2026 IotM, a workshed. Planned home: `KingdomOfLoathing/iotm.js`. Design and open
questions: `docs/superpowers/specs/2026-12-01-hells-bell-choir-handover.md`.

**Verified** 2026-12-01 in aftercore with `docs/tools/kingdom-of-loathing/hellsbells-recorder.js`
(capture `temp/hellsbells-capture.json`, not committed).

## The workshed page

- The charpane's `[tune]` link and the workshed open `campground.php?action=workshed`, which
  lands on `choice.php?forceoption=0`, **choice 1643**.
- Page text: "Adjust your Hell's Bell Choir to attract various corrupted cenobites and do other
  minor things."
- Two forms, both `POST choice.php` with `whichchoice=1643`, `option=1`, `pwd`, `bells`:
  - lock-in: `<input name="bells" id="hbvalue">` holds the arrangement; the button
    `#hbsave` reads `Lock in <chord name>`;
  - silence: `bells=0`, button `#hbsilence` ("Silence the Bells").
- `<div id="hb" data-value="N" data-stuck="0|1">` holds the current arrangement and whether the
  bells are stuck (the cooldown during a run). Seen only with `data-stuck="0"`.
- Seven `<button type="button" class="hbbell">` in `#hb`, left to right, `aria-label="bell 1"`
  to `"bell 7"`, each with `img` `otherimages/hellsbell<N>.png`. A raised bell has class `up`.

## Numbering

**Verified**: the leftmost bell is bell 1 and is worth 64; the rightmost is bell 7, worth 1. The
page's own code: `isup(i) = value & (64 >> i)` with `i` 0 to 6 left to right. Clicking only the
leftmost bell submitted `bells=64`; `/hellsbells 1` raised only the rightmost.

## The page script

An inline script sets `window.HB`:

| Field | Content |
|---|---|
| `HB.names` | 128 chord names indexed by arrangement, with `&#9837;` for ♭. `names[0]` is `silence`. |
| `HB.sequence` | the big eye's 42 arrangements (same list as the wiki's `hellsbells_sequence`) |
| `HB.tuning` | `{pitch: 196, notes: [0,1,3,5,6,8,10]}` |
| `HB.configure`, `HB.twiddles`, `HB.waves`, `HB.apply` | sound only |

`value`, `stuck` and `render()` are local to the script's closure, not globals. To change the
arrangement from outside, click the `.hbbell` buttons (each click runs the page's own toggle and
`render()`, which updates `#hbvalue` and the lock-in label). While `stuck`, a click only shakes the
bell.

The twiddles (knobs, eyes) are kept in `localStorage` (`hellsbells_twiddles`, `hellsbells_mute`)
and are never submitted.

## Lock-in reply

`choice.php`: "You step away from the bells. They keep ringing without you. Hell's Bells: G".
The reply names only the note, not the full chord name (`G` for `G miser`, arrangement 64).

## Charpane

A block after the quest nudges:
`<center><font size="2"><b>Hell's Bells:</b><br>G miser <a ... href="campground.php?action=workshed">[tune]</a></font></center>`.
It shows the full chord name. The charpane's "Last Adventure" block names the last zone
(`adventure.php?snarfblat=N`).

## How the script uses it

`KingdomOfLoathing/iotm.js` 1.43, Hell's Bells section (tests: `tests/iotm-hellsbells.test.mjs`):

- The planner panel (`#tm-hellsbells`) sits after the silence form. It reads `#hb[data-value]`
  and `#hb[data-stuck]`, and takes chord names from `HB.names`. It sets the bells by clicking
  `.hbbell` and never submits.
- **Assumed:** the last zone is the first `adventure.php?snarfblat=` link in the charpane. The
  2026-12-01 charpane had exactly one, in "Last Adventure".
- **Assumed:** the cooldown is 30 turns played, counted from api.php's `turnsplayed`, which the
  script stores when it sees the lock-in reply. A change made with `/hellsbells N` is not seen.
- **Assumed:** demons are counted at the end of a fight (`window.fightover = true` or
  `#againlink`), when `#monname` is exactly one of the seven demon names in lower case.

## Not yet captured

- The page during a run's cooldown (`data-stuck="1"`) and how it shows the turns left.
- Demon fights and their names on `fight.php`.
- The after-combat lines (the wiki draft has one: "Hell's bells ring out from your workshed. At
  this distance they actually sound pretty relaxing.").
- The `/hellsbells N` chat reply (the recorder saw no chat traffic).
