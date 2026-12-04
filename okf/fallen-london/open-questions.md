---
okf: 1
title: Open questions about Fallen London
kind: open-questions
domain: fallenlondon.com
status: open
updated: 2026-12-04
see_also: [api.md, challenges.md, equipment.md, agents-tab.md, fl-small-mercies.md, christmas.md]
---

# Open questions

Each entry says what is unknown, why it matters, what the code does meanwhile,
and what capture would settle it. When one is settled, move the fact into the
right file and delete the entry.

## Observing the game's own API traffic from a userscript

Raised 2026-11-24 by reading FL Small Mercies (see
[fl-small-mercies.md](fl-small-mercies.md), commit `0ca935a`; check the live
repository first, it may have changed).

- **Unknown:** whether the game makes its `api.fallenlondon.com` calls with
  `XMLHttpRequest` only, or also with `fetch`. Our recorder wrapped both and did
  not note which one each call came through; the extension wraps only XHR.
  *Partial answer (2026-11-24):* in the outfit capture every call came through
  XHR (`outfit/change`, `outfit/equip`, `outfit/rename`, `plan`, `messages`,
  `character/myself`). A page load and storylet calls were not in it.
- **Unknown:** whether a `@grant none`, `@run-at document-start` userscript is
  injected into the page early enough to wrap `XMLHttpRequest` before the
  game's first `GET /api/character/myself`, in each userscript manager we
  support (Tampermonkey, Violentmonkey, Greasemonkey).
- **Unknown:** which actions make the game fetch `/api/character/myself` again,
  so how stale a copy observed at boot gets. *Seen 2026-11-24:* an outfit switch
  and an equip on Possessions each did; a rename did not.
- **Unknown:** the method, body and effect of `/api/outfit/equipHighest`.
- **Matters:** observing the replies the game already fetches would replace our
  own `GET /api/character/myself` (about 350 KB) and the hidden-iframe tab
  loads with zero extra requests.
- **Meanwhile:** nothing depends on it; the scripts fetch or load tabs as before.
- **Capture:** run the recorder with its log noting `xhr` or `fetch` per call,
  through a page load and a few actions; and a `document-start` script per
  manager that logs whether its wrapper saw the boot `/myself`.

## The Agents tab

- **Unknown:** what `/agents` shows a character with no Agents, or one who has
  not unlocked them (an empty list with "0/N Active Plots", a different page,
  or a redirect), and what a filled equipment slot on an agent looks like.
- **Matters:** `readAgents` waits for the "Active Plots" count; a page without
  one reads as a failure, which is banked and retried after an hour rather than
  read as "no agents".
- **Meanwhile:** the Hallowmas panel says "Agents tab could not be read" and
  keeps the Infiltrator row conditional.
- **Capture:** `/agents` on a character with no Agents, and on one with an item
  equipped on an agent.
- **Unknown:** whether an Agent ever shows on the Possessions tab. Nothing
  depends on it any more.

## Challenges that combine stats

- **Unknown:** how a weighted challenge (Shadowy x1 plus Neathproofed x15) is
  sent. All 15 captured challenges had `bonuses: []`.
- **Matters:** the per-stat model would optimise the wrong thing for them.
- **Meanwhile:** a challenge with a non-empty `bonuses` is not modelled.
- **Capture:** open *Use furniture as stepping stones* (or any action known to
  add stats) with the recorder running.

## Do all challenges have to pass?

- **Assumed:** yes, so the chance is the product. Not shown by the capture.
- **Capture:** compare the game's own account of an action with two challenges
  (the wiki guide for the storylet, or a few attempts recorded).

## Kind of non-BasicAbility, non-Skills challenges

- **Unknown:** whether Luck, advanced-skill and other categories follow the
  BasicAbility-broad, Skills-narrow rule.
- **Meanwhile:** the rule, then the check of the prediction against what the
  game shows after an outfit change.
- **Capture:** the same storylet under two outfits, for one such challenge.

## Unlocking an action with equipment

- **Known now:** the wording of locked requirements (see [api.md](api.md)).
- **Unknown:** whether a requirement on a stat can be met by gear in practice
  (no locked stat requirement was captured; the locked ones seen were on story
  qualities, renown and accomplishments).
- **Matters:** the optimizer does not try to unlock anything; it only guards a
  met requirement on a stat gear can change.
- **Capture:** a locked action whose requirement is a stat, such as
  `You need Dangerous 300 (you have 189)`.

## `dirty`, `isOutfit`, and `hasUpdatedCharacter`

- **Unknown:** what `isOutfit` (possessions) means. It is not "worn".
  (`dirty` is settled: the worn items differ from the saved outfit; see
  [equipment.md](equipment.md), "Saved outfits".)
- **Matters:** low; nothing depends on them.

## Second chances

- **Unknown:** the exact effect of spending a second-chance item on the
  displayed percentage.
- **Meanwhile:** ignored.

## Limits

- **Unknown:** any rate limit on the API, and how long the token lasts.
- **Meanwhile:** one request at a time, no polling; an authentication failure
  stops the feature and says so.


## Saved outfits: duplicate names, and switching from a script

Raised 2026-11-24 by the saved-outfit shortcuts requirements
(`docs/superpowers/specs/2026-11-24-saved-outfit-shortcuts-requirements.md`).
Renaming, saving (`POST /api/outfit/save`; there is no auto-save), names,
limits and the outfit control's markup were settled by a capture the same day; see "Saved outfits" in
[equipment.md](equipment.md).

- **Unknown:** whether the server refuses a rename to a name another outfit
  already has. The page refuses it before sending anything.
- **Unknown:** whether a script can switch outfits through the page by setting
  the hidden `#a11y-outfit-dropdown` select, or must click the react-select
  option.
- **Matters:** low. The script keeps names unique itself; the switch can fall
  back to `POST /api/outfit/change` and a reload, as the swaps do.
- **Meanwhile:** nothing uses saved outfits.
- **Capture:** the switch question is settled by a prototype while planning the
  saved-outfit shortcuts.

## Christmas

Raised 2026-12-01 when the `christmas` and `mr-sacks` features were built
from the wiki alone (see [christmas.md](christmas.md)). Nothing has been seen
in game. Each answer goes into christmas.md's status log and its tables.

- **Unknown:** the heading of the storylet a pail opens. **Matters:** every pail
  badge is matched under *A Pail of So-Called Snow* (the item action's wiki
  title); a different heading badges none of the fifteen. Same for
  *Use your Tears of the Bazaar*. **Meanwhile:** assumed. **Capture:** use a
  pail and read the heading.
- **Unknown:** the Mr Sacks day headings from 25 December. **Matters:** the
  badges match the wiki title with or without "Day N: "; anything else draws
  nothing. **Capture:** the heading of each day as it appears.
- **Unknown:** whether Fate options show "(12 FATE)" etc. in their title, and
  whether the Day 3 5-Fate diamond and the 25-Fate Oracle Reprise share a title
  with their free twins. **Meanwhile:** both spellings are matched for Mr Treats
  and the hub; the two twins carry the free option's badge if they share a title.
- **Unknown:** the Myself names of *Putting the Pieces Together: the Taste of
  Lacre*, *Connected: The Masters of the Bazaar* and *Experiencing Strange
  Times: Twelve Days of Mr Sacks*. **Matters:** a different name reads as
  unread: badges show the maximum gain, the panel a dash.
- **Unknown:** whether a ToL gain's cap behaves as the wiki's `cap = N` says
  (the gain stops at N, partial gains allowed). **Capture:** a pail option
  taken one below its cap with a two-level gain (Eat it at 4).
- **Unknown:** the 2026 content with no wiki page: the Department of Parks and
  Game's tree (1–8 December; probably still *Up Close with a Festive Fir*,
  since the Fir's world qualities have been live and climbing since
  2026-12-01, but are its options 2025's?),
  Silas the Showman's bag of tricks (15–22 December), Mr Treats' 2026
  commission, the two new Frosted Debenture items, *The Undercrofts Ancillary*.
  **Capture:** storylet and option titles, and what each gives.
- **Unknown:** which Advent door gives the *Kraken Clock* (a Home Comfort the
  wiki files under "Advent Calendar", page created 2026-12-02); doors 1–3 do
  not. **Matters:** only for the panel, if the doors are ever listed there.
- **Unknown:** on the Myself tab, which of a main stat's two numbers is the
  base level. A real tab (2026-12-04) shows "Dangerous 205/200", "Persuasive
  207/200", "Shadowy 220/224", "Watchful 224/212". **Assumed:** with gear /
  base, since the other reading puts two stats above a 200 cap. **Matters:**
  the Festive Fir badges compute your Gratitude from it (`ffirStatsFrom`;
  here 463 against 490). **Capture:** the same character's `level` and
  `effectiveLevel` from `/api/character/myself`, or Small Mercies' split
  sidebar, next to the Myself rows. Also: whether a stat with no gear bonus
  shows one number or two.
- **Unknown:** whether the 2026 tree pays Gratitude by the same formula as
  2025's (it was fitted to 2025's reports). **Capture:** one Festive Fir
  action's Gratitude next to the badge.
- **Unknown:** Snowballs on the Green's 2026 figures (the rows are 2025's).
- **Unknown:** the Noman's ToL price by date in 2027. **Meanwhile:** the wiki's
  formula (0.8 × day − 0.25, at most 15, changing 09:00 UTC).
