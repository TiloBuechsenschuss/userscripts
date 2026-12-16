---
okf: 1
title: Crimbo 2026 Endless Hell Labyrinth
kind: reference
domain: kingdomofloathing.com
status: current
verified: 2026-12-16
see_also: [open-questions.md]
---

# Crimbo 2026 Endless Hell Labyrinth

Used by `KingdomOfLoathing/standalone/crimbo26-helper.js`. Everything marked **verified** was read
from three pages saved on 2026-12-16: the labyrinth, a hot gem pile that could be picked up, and a
stench gem pile that could not.

## The labyrinth page (`crimbo26.php`)

**Verified** (page source).

- "Accessible Mode" shows the places as lists in `<main id="acc">`; `localStorage` `c26acc` is `1`
  while it is on. Lists of closed headings are not in the DOM.
- `window.c26acc()` returns `{ on, fight, poi, dig }`, or null until the rooms are loaded and
  Accessible Mode has been on once. `poi` maps a heading to its entries, open or not.
- An entry is `{ t, xy, h, i, n }`: name, `"x, y"`, link, room index, sort name. A pile's link is
  `crimbo26.php?action=poi&pos=X,Y&page=1`.
- Gem piles are the headings `Pile of <Hot|Cold|Stench|Spooky|Sleaze> Gems`.
- The page polls `action=updates` every 25 seconds (120 when hidden) and drops spent places.
- Closing a place in Map Mode requests `crimbo26.php?action=leave`.

## A gem pile

**Verified.** The title is "A Pile of `<element>` Gems".

| State | Markup |
|---|---|
| Enough resistance | a form to `choice.php` with `pwd`, `whichchoice=1652`, `option=1` and a submit button `Pick them Up (1)` |
| Not enough | the same label on an `<input type="button">` in **no form**, with the misspelled attribute `disable=""`, then `(requires 33 stench resistance)` |

The `(1)` is the adventure cost: **assumed**, from KoL's usual notation.
