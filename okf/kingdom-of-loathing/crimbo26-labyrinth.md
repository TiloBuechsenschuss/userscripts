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
- The headings `Guard Towers` and `Portals` gather places with differing titles; there `t` is
  `<title>, in <room name>`. Under every other heading `t` is the bare room name.
- The page polls `action=updates` every 25 seconds (120 when hidden) and drops spent places.
- Closing a place in Map Mode requests `crimbo26.php?action=leave`.

## The map (Map Mode)

**Verified** (source of a page saved 2026-12-19).

- `<canvas id="cv">` in `#view`, repainted in full on every change. "View Whole Map" is the button `#all`.
- `c26acc()` data is rebuilt only while Accessible Mode is on, so it is null or old in Map Mode. `c26setacc(true)`
  builds it at once; `c26setacc(false)` goes back.
- `c26roombox(i)` returns `[left, top, size]` of room `i` in CSS pixels of the canvas.
- `c26open(i)` says whether a room is dug; `c26spent(x, y)`, with the shown coordinates, whether its place is used up.
  `c26dugcount()` is 0 until the rooms are loaded.
- `dig` has the shape of `fight`: first letter of the neighbouring room to entries `Dig through, next to <room>`.
  The entry's `i` and `xy` are those of the room still to be dug.

## Rooms to fight in

**Verified** (page source): `c26acc().fight` maps a room's first letter, "The " left out, to its entries.
Here `t` is the name plus " (1)", `n` is the bare name, and the link is `crimbo26.php?action=adventure&pos=X,Y`.
The saved page lists about 42,000 rooms, so three letters fit two or three on average.

**From the wiki:** each of the three words' first letters names one of the room's monsters, and the last
word names its drop. The table is `LETTERS` in the helper.

## A gem pile

**Verified.** The title is "A Pile of `<element>` Gems".

| State | Markup |
|---|---|
| Enough resistance | a form to `choice.php` with `pwd`, `whichchoice=1652`, `option=1` and a submit button `Pick them Up (1)` |
| Not enough | the same label on an `<input type="button">` in **no form**, with the misspelled attribute `disable=""`, then `(requires 33 stench resistance)` |

The `(1)` is the adventure cost: **assumed**, from KoL's usual notation.

## A gem vein

**From the wiki, not captured** ([A Gem Vein](https://wiki.kingdomofloathing.com/A_Gem_Vein), read 2026-12-18).

- Title "A Gem Vein", `whichchoice=1647`, button `Mine the Vein`, 1 adventure, no resistance needed.
- The title names no element; the page text names the gem: Hell rubies (hot), sapphires (cold),
  hematites (spooky), emeralds (stench), amethysts (sleaze), diamonds (no element).
- The room's name tells the element too, see below.
- A mattock or digpick that is equipped gives more gems. An infernal chisel you own does too, and is used up.
- "A Giant Vein of Gems" is another place (`whichchoice=1658`), shared between players.

**Verified** (saved labyrinth page).

- The heading is `Gem Vein` (7362 entries on 2026-12-16); giant veins are `Giant Vein of Gems` (203).
- An entry's `t` is the room's name, `The <adjective> <noun> <location>` (`zoneName`). The words come from
  the page's `WORDS`: `<element>_1`, `<element>_2`, `all_3`, where `physical` is no element.
- Grody (stench), Ruined and Yawning (spooky) are also `physical_1` words, and Evil (spooky) is also a
  `physical_2` word, so only "Ruined Evil" and "Yawning Evil" rooms fit two elements.

**Assumed:** a vein's gems match its room's element. The helper checks the vein's page before mining.
