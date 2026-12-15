---
okf: 1
title: Christmas in Choice Helper — coverage and status
kind: feature-status
domain: fallenlondon.com
status: in-progress
updated: 2026-12-15
wiki_checked: 2026-12-15
code: FallenLondon/choice-helper.js 1.107 (features `christmas`, `mr-sacks`, `silas-sack`, `festive-fir`; panel `christmas`)
see_also: [open-questions.md, index.md, hide-ui-settings.md]
---

# Christmas in Choice Helper — coverage and status

This file tracks what Choice Helper knows and badges about Fallen London's
Christmas festival, where every figure came from and when it was checked, and
what is still missing. It is a **living status document**: each time the
feature changes (a wiki re-check, an in-game report, a fix, next year's
season), add a dated entry to the [status log](#status-log) and update the
tables below so they describe the code as it is.

Labels follow the knowledge-base rules ([index.md](index.md)): **verified**
says against what; **assumed** is a working guess the code relies on;
things nobody knows yet are listed in
[open-questions.md](open-questions.md#christmas), not here.

## Status log

Newest first. One entry per step: what changed, what it was checked against,
and the version it shipped in.

### 2026-12-15 (later) — Taste of Lacre read as 0 (Choice Helper 1.107, loader 1.31)

- **Verified** (a real Myself item the user pasted): the game names the quality
  *Putting the Pieces Together: The Taste of Lacre*, with a capital "The"; the
  wiki writes "the". The lookup was exact, so a level of 9 read as absent, and
  so as 0, in the panel and in every pail badge. All three Christmas qualities
  are now compared without regard to capitals or punctuation, and the cache
  moved to v2 so that a banked wrong 0 is dropped.
- The panel's short-lived section on who to give the Gift from Mr Sacks to was
  removed again (the user's choice): Silas's event is badges only.

### 2026-12-15 — Silas's sack, and the Mr Sacks option pages (Choice Helper 1.106, loader 1.30)

- **Silas the Showman's event opened today** and is on the wiki. New feature
  `silas-sack`, from every storylet, option and card page (read at 18:50
  UTC and again, unchanged, at 18:51; the pages were hours old). There is no guide yet.
  - *Holiday Cheer with Silas the Showman* (382141), 15–22 December: pay 10
    Morelways 1872, 50 Prisoner's Honey or 100 Rats on a String (1 Echo each),
    or once, with Mr Sacks' Surplus Sack and one earlier visit, *Enquire about
    his sack* for a free visit and a Dubious Testimony.
  - *Enter the sack* moves you to *A dark place*. Twelve autofire cards
    ("TO: …") each add 1–2 to *Into the Depths of the Sack*, raise one of four
    holiday qualities by 10, lower another by 5 and give about an Echo of one
    item. At 7, *Seize a gift from the sack* returns you to Spite with a **Gift
    from Mr Sacks** (Burden: −1,000 to the main stats, +100 to the menaces).
  - *Giving the Gift of Yuletide Joy* (382580), until noon UTC on 25 December:
    Mrs Trundle (Favours: Urchins, 5 Memory of a Much Lesser Self), the
    Velocipede Squad (Favours: Constables, a Favour in High Places) or Silas
    (Favours: Bohemians, 25 Maniac's Prayer, 10 Tale of Terror!!, 10 Dubious
    Testimony). 12.50 Echoes each. Locked at 7 of that Favour.
  - World totals on the first day: gifts Magician 2,038 (17:57 UTC),
    Constables 1,889 (18:25), Orphans 1,369 (15:10); qualities at 17:26 UTC
    Soot 8,601, Chimney 8,095, Hurricane 7,535, Snow 7,400. They also fall.
    What the winners give is **unknown**.
- **The Mr Sacks days' 92 option pages** were read and compared with
  `SACKS_OPTIONS`. The badges' ToL and Masters figures all hold. Changed:
  seven Day 4 investigations give +1 Favour of their faction at once; the
  Duchess, Widow and Benthic ones need Connected 5; *Stick with what you know!*
  replays an unfinished investigation without Fate (the badge said "no
  investigation"); Day 1's honey needs Connected: The Masters 1; Day 8's *Invite
  him in* adds Magnanimous +1 CP. **Disagreement:** the page of Day 6's *Take
  these works of political philosophy* lists no ToL; the guide gives +1 (to 6).
  The guide's figure is kept and the tooltip says so.
- **Other:** Advent doors 14 (Araby Fighting-Weasel, Baptised Rattus Faber
  Corpse; +5 Venge-Rat Corpse on the day) and 15 (Lingering Goodwill, a two-week
  Boon; +25 Romantic Notion). The gloves' amounts are still missing.
- Tests: `choice-silas-sack.test.mjs`, new; one check added to
  `choice-christmas.test.mjs`.

### 2026-12-14 — sixth wiki pass (Choice Helper 1.105, loader 1.29)

- Listed every wiki change from 2026-12-07 03:11 UTC up to 2026-12-14 (324
  edits on 238 pages). The user asked for a "Hallowmas" pass; it was read as
  Christmas. The only Hallowmas edits were a new *Hallowmas (Highlight)* page
  and a link fix on the Hallowmas item comparison, nothing the code uses.
- **Mr Treats' 2026 commission:** *Place an order for a pair of sparkling
  gloves (12 FATE)* (option 280202, page 1826986) on *'MR TREATS' RATWORK
  EMPORIUM!'* (1826969). It starts a short story (*Seven Years' Bad Luck*
  = 1) that "will progress across the festive season and conclude around
  Christmas" with **Looking-Glass Gloves** (Gloves, 1826979), which raise
  Glasswork, Dangerous and Watchful; the amounts are commented out on the
  wiki. Locked once you have the story quality or the gloves. **Badged**
  `Fate 12: Looking-Glass Gloves (Gloves)`, with and without "(12 FATE)".
- **Frosted Debenture 2026 items** (1826565): *Chilly Chesterfield* (Home
  Comfort; Persuasive +2, Respectable +1, Insubstantial +1; 1826557) and
  *Parasitic Devotees* (Crew; Dangerous +1, Bizarre +1, Chthonosophy +1,
  Nightmares +1; 1826556). Added to the panel's Fate equipment.
- **The tree is settled:** the hub (*Explore the Festive Season*, 1826555)
  gained *Read a dispatch from the Gazette* (1826608), free, Advent days 1–7
  only, which sent players to "A Festive Fir" until 12:00 UTC on 8 December.
  So 2026's Parks and Game tree was *Up Close with a Festive Fir*, as
  assumed, and the user saw the `festive-fir` badges work. The dispatch is
  gone, so it is not badged. The Fir histories got their final values on
  2026-12-08.
- **Advent** (1826966): doors 7–13 recorded; each needs the door before and
  pays extra only on its own day: 7 Rat of Glory (+Mourning Candle), 8
  *Scoop up a pail of lacre* an Unusual Pail of So-Called Snow (+Aeolian
  Scream), 9 Darkdrop Coffee (+25 Inkling of Identity), 10 Devilbone Die
  (+Queer Soul), 11 Cellar of Wine (+25 Bottle of Morelways 1872), 12 Mr
  Sacks' Surplus Sack (+5 Tale of Terror!!), 13 Fragment of the Tragedy
  Procedures (+5 Dubious Testimony). Still not badged.
- **Other:** new 5-Fate cameo frames in *Mementos of London in the Snow*
  (cosmetic); new sale options for an Evergreen Bough (Unsanctioned Relicker,
  20 Secluded Addresses) and Mr Sacks' surplus sacks; *London's Season:
  Christmas* went to 3 on 2026-12-07. *Christmas (Guide)* (1826978) and *Mr
  Treats (Guide)* (1826974) added the gloves.
- **Unchanged:** the pail, Sea, Wicket, *SNOWBOUND!*, Snowballs pages and the
  Mr Sacks guide; *Balance of the Snowball Fight* has no edit since 1826446.
  No existing badge figure changed.
- **Still missing:** *Silas the Showman* (from 15 Dec), *Department of Parks
  and Game*, *The Undercrofts Ancillary*, *Advent: A Calendar of
  Encounters/2026*, and the gloves' bonus amounts.
- Code: the Mr Treats row (rows on that storylet 4 → 5), its storylet note,
  the panel's Debenture and Mr Treats lines, `XM_SEASONS[2026]` (`checked`
  2026-12-14; `unknown` now Silas, the Undercrofts and the gloves' amounts).

### 2026-12-07 — fifth wiki pass (Choice Helper 1.101, loader 1.25)

- Listed every wiki change from 2026-12-04 02:37 UTC up to the latest edit,
  2026-12-07 03:11 UTC (135 edits on 102 pages, nearly all unrelated link
  fixes after the 2026-12-04 patch notes).
- **Unchanged:** every page a badge is built from, *Christmas (Guide)*, *Up
  Close with a Festive Fir*, *Frosted Debenture*, the Mr Sacks and Mr Treats
  guides. No badge figure changed. *A Festive Fir (Guide)* only corrected
  "Whispered Secret" to "Whispered Hint" in its table (`FFIR_OPTIONS` already
  says Whispered Hint).
- **Still missing:** *Silas the Showman*, *Department of Parks and Game*,
  *The Undercrofts Ancillary*, *Advent: A Calendar of Encounters/2026*, and
  this year's two Debenture items. Nothing yet for the snowfall that starts
  today (*SNOWBOUND!* and the hub unchanged since 2023 and 2025).
- **Advent:** doors 4–6 recorded; each needs the door before it and pays a
  little extra only on its own day:
  - Door 4, *Participate in a bidding war* (280304): a Kraken Clock; 5
    Withered Tentacles on the 4th. That answers the open question: the
    **Kraken Clock** (Home Comfort, Watchful +3, Bizarre +2) is door 4's.
  - Door 5, *Tolerate your Aunt (2026)* (280282): a Plate of Scandalously
    Buttered Scones; a Vienna Opening on the 5th.
  - Door 6, *Rouse yourself to search the house* (280307): an Unearthly
    Fossil and a Crate of Expedition Supplies; 25 Nodules of Warm Amber on
    the 6th.
- **The tree:** *The Fir's Heartiness* 1,241,112 → 2,427,420 and *The Fir's
  Beauty* 954,847 → 2,148,259 (2026-12-04 02:35 → 2026-12-07 03:09 UTC). It
  closes at noon on the 8th.
- **Snowballs:** *Balance of the Snowball Fight* moved for the first time
  since June, 66,397 → 66,314 (2026-12-06 12:35 UTC). The 2026 fight is due
  29 December; what moved it is **unknown**. Nothing changed in the code.
- **Christmas cards (Fate):** the 100- and 50-Fate card options got their
  game instructions filled in (wording only; the cards clear the friend's
  menaces, raise Notability by 1 and send wine). No feature badges them.
- Code: `XM_SEASONS[2026].checked` → 2026-12-07; `@version` 1.100 → 1.101,
  loader 1.24 → 1.25.

### 2026-12-04 (later) — Festive Fir badge layout (Choice Helper 1.99, loader 1.23)

- **Seen in game** (the user, 2026-12-04): the API read of the base stats
  works; the badge loses its "<=" once the storylet has been opened.
- The badge now leads with the bonus over your base Gratitude, and with "▼"
  before it when the option uses up items, as the user asked: *Plant
  peppercaps in the root system* reads "▼ +500 Gratitude 1060
  (Heartiness/-Beauty)". Without your stats the total is "<=" 576 plus the
  bonus ("<=1076"), replacing "<=576+500".
- Which options use up their items, **verified** against the twelve item
  options' pages (re-read 2026-12-04): eight carry a {{Loss}} (Whispered
  Hint, Knob of Scintillack, Nightsoil, Phosphorescent Scarab, Hand-picked
  Peppercaps, Parabolan Orange-apple, Nodule of Warm Amber, Foxfire Candle
  Stub); the Mirrorcatch Box, the Fungal 'Tree' and both Rooftop
  Horticulture options only require theirs. `uses: true` on those eight rows.
- Fixed: the tooltip called the requirement "Also gives: Whispered Hint
  x500"; it now says "Uses up:" or "Needs:".
- Tests: `choice-festive-fir.test.mjs` 31 → 37 checks.

### 2026-12-04 — fourth wiki pass, and your own Gratitude on the Festive Fir (Choice Helper 1.96, loader 1.20)

- Listed every wiki change from 2026-12-03 12:58 UTC up to the latest edit,
  2026-12-04 02:37 UTC.
- **Advent:** *Attend a disturbance* (door 2) 1826238 → 1826298: its 25 Map
  Scraps come only while *Days of Advent* is exactly 2 (on the day); the
  "incomplete" note is gone. Door 4 is not on the wiki yet.
- **The tree:** *The Fir's Heartiness* 675,849 → 976,915 → 1,241,112 and
  *The Fir's Beauty* 474,253 → 721,625 → 954,847 (2026-12-02 21:40,
  2026-12-03 13:36, 2026-12-04 02:35 UTC). Still no 2026 storylet page; *Up
  Close with a Festive Fir* is unchanged (1762676).
- **Unchanged:** *Christmas (Guide)*, the Advent page, *A Festive Fir (Guide)*,
  the snowball balance. Silas the Showman and Department of Parks and Game are
  still missing.
- **Festive Fir badges show your own Gratitude** (`festive-fir`). The user
  pointed to a comment on *Up Close with a Festive Fir* ("Gratitude Gain",
  page 125777, 2025-12-24, from hBart's data on the Discord). With s the
  average of your four base stats rounded down, base Gratitude is 1.2s below
  100, 120 + 2.4(s−100) to 150, 240 + 3(s−150) to 190, 360 + 5.4(s−190) to
  230, rounded.
  - **Verified against** all 20 stat sets players posted under that page in
    December 2025 (pages 125644–125726): 20 of 20 match, among them 230s → 576,
    224/227/228/230 → 560, 117/98/104/105 → 134, 72/99/62/91 → 97. The average
    is rounded **down**: 228/228/230/228 got 565, the figure for 228.
    Failures pay 7/12 of it, rounded (6 of 6 reports). This is the players'
    fit, not Failbetter's, and it was checked against 2025's tree only.
  - **Verified** (a real Myself tab the user pasted, and their checks,
    2026-12-04): Myself lists the four stats as ordinary quality items with
    two numbers, "Dangerous 205/200 - Shattering", "Persuasive 207/200 -
    Legendary", "Shadowy 220/224 - Invisible", "Watchful 224/212 -
    Extraordinary". The first is the level **with gear** (the same row reads
    "Shadowy 300/224" in their Shadowy outfit), the second the stat's
    **maximum**. Their FL Small Mercies sidebar split Shadowy as 221 + 11
    from gear, maximum 224. **The base is not on Myself.**
  - So (the user's choice) the base comes from the game's API: `GET
    /api/character/myself`, the `level` of each `BasicAbility` possession
    (read-only, through `flApi`; `level` = base was verified 2026-09-26,
    see [equipment.md](equipment.md)). Asked for only while the storylet is
    open and automatic loading is on, at most once an hour, not again within
    ten minutes of a failure; banked under `fl-ux-festive-fir-base`.
  - Until then the maximums off Myself, through the shared tab reader
    (`wantTab('myself', bankFirStats)`, `fl-ux-festive-fir` v2), give an
    upper bound: the badge says "<=". For that tab: maximums 212/224/200/200
    → at most 463 Gratitude. Without either, "<=576+bonus".
  - Wrong turns, for the record: 1.96 read the first number (with gear);
    1.97 called the second the base. Neither was released.
  - Badge: "Gratitude 1060 (Heartiness/-Beauty)" = 560 + the option's 500
    bonus with the base; "Gratitude <=963" with the maximums; a challenge
    row gives its failure figure in the tooltip.
- Side note, not changed: the Law-Furnace's Actus Reus formula (`lawBase`)
  is this one divided by 1.2 at every piece, but rounds the average to the
  nearest. If both come from the same game formula, its rounding may be off.
- Code: `festive-fir` (`ffirGratitude`, `ffirFailGratitude`, `ffirBaseFromApi`,
  `ffirAskGame`, `ffirMaxFrom`, `bankFirStats`, `readFirStats`),
  `XM_SEASONS[2026].checked` → 2026-12-04; `@version` 1.95 → 1.98 (through
  1.96 and 1.97 on this branch), loader 1.19 → 1.22. Tests:
  `choice-festive-fir.test.mjs` (31 checks, was 8), `fl-tab-reading.test.mjs`
  (nine Myself readers).

### 2026-12-03 — third wiki pass (Choice Helper 1.95, loader 1.19)

- Listed every wiki change from 2026-12-02 06:00 UTC up to the latest edit,
  2026-12-03 12:58 UTC, and re-read the revision IDs in [Sources](#sources).
- **Unchanged:** every page a badge is built from, *Christmas (Guide)*, the
  Mr Sacks guide, *Up Close with a Festive Fir* and *A Festive Fir (Guide)*.
  No badge figure changed.
- **Advent:** the wiki now records doors 2 and 3 (the page lists *Sit back and
  relax*, *Grab a spare consignment of Christmas cards*, *Attend a
  disturbance*, *Catch a flying tin*):
  - Door 2, *Attend a disturbance* (ID 280309): needs *Opening the Doors*
    exactly 1; gives a Bottle of Broken Giant 1844, a Partial Map, 100
    Foxfire Candle Stubs, a Solacefruit and 25 Map Scraps. The page is marked
    incomplete: it does not say what is lost by opening it after the 2nd.
  - Door 3, *Catch a flying tin (2026)* (ID 280302): needs *Opening the Doors*
    exactly 2; gives a Tin of Murgatroyd's Jellied Mushroom Cakes, plus a
    Sworn Statement only while *Days of Advent* is exactly 3 (on the day).
  - So doors open in order, each needing the one before. Not badged: each day
    adds one door and nothing to choose between. The Advent tooltip no longer
    says the doors are missing, and the panel's "Not on the wiki yet" list
    drops them.
  - New item page *Kraken Clock* (Home Comfort, "Advent Calendar", marked
    provisional, 2026-12-02). No door recorded so far gives it; which door
    does is **unknown**.
- **The tree:** still no 2026 storylet page. *The Fir's Heartiness* rose
  162,858 → 491,351 → 675,849 and *The Fir's Beauty* 93,505 → 328,496 →
  474,253 (2026-12-01 20:14, 2026-12-02 13:29, 21:40 UTC), so players are
  working the tree. Still **assumed** to be *Up Close with a Festive Fir*; the
  panel line now says the qualities are "climbing fast".
- **Guide edits about the old Festive Fir:** *Hinterland Scrip-Making* gained a
  "Seasonal grinds" section (≈5.6 EPA, ≈10.7 Scrip per action by cashing
  Arborist's Gratitude for Nodules of Pulsating Amber; +1 EPA with the
  Mirrorcatch Box and Fungal 'Tree' at Airs 41–50, +0.5 with Rooftop
  Horticulture 2 at 51–60). *The Airs of London* lists the Fir among its
  Airs-cycling strategies. Both agree with the Airs bands in `FFIR_OPTIONS`;
  nothing to change. Neither says whether the 2026 tree differs.
- **Snowballs:** *Balance of the Snowball Fight/History* not edited since
  2026-12-01, so still 66,397.
- **Still missing:** *Silas the Showman*, *Department of Parks and Game*,
  *The Undercrofts Ancillary*, *Advent: A Calendar of Encounters/2026*.
- Code: `XM_SEASONS[2026].checked` → 2026-12-03, the Advent line removed from
  `unknown` and the tree line reworded, the Advent storylet tooltip and the
  "Not badged" comment updated; `@version` 1.94 → 1.95, loader 1.18 → 1.19.

### 2026-12-02 — second wiki pass (Choice Helper 1.94, loader 1.18)

- Re-read every page in [Sources](#sources) by revision ID and listed every
  wiki change since 2026-12-01 12:00 UTC.
- **Unchanged:** every option page and storylet the badges are built from
  (pail, Tears, SNOWBOUND!, Wicket, Sundered Sea, Snowballs, Mr Treats, the
  hub, the Mr Sacks guide). No badge figure changed.
- **Christmas (Guide)** 1786778 → 1826203 (2026-12-01 16:55): snowfall now
  "from the first Monday of December" (was "usually the second Monday or
  Tuesday"). In 2026 that is 7 December, as the announcement says. The guide
  still ends it on 6 January; the announcement says 11 January. The panel
  keeps the announcement's date.
- **The tree:** still no 2026 storylet page, but the wiki's world-quality
  histories show *A Tree in Hastings Place* at 1 since 2026-12-01 12:00, and
  *The Fir's Heartiness* and *The Fir's Beauty* tracked again from
  2026-12-01 18:00 (162,858 and 93,505 at 20:14 UTC). So 2026's tree
  **probably** reuses *Up Close with a Festive Fir* (`festive-fir`), though the
  announcement's story (a bare, dying tree) differs from 2025's (a tree "in
  rude health"), so its options may have changed. **Assumed**, not seen.
  The panel's "Not on the wiki yet" line now says so.
- **Advent:** no 2026 doors yet. *Grab a spare consignment of Christmas cards*
  got its 2026 ID (280277); its instructions say cards arrive weekly with
  Time, the Healer from 2 December until Christmas Day, which matches the
  panel.
- **New:** the announcement page *Christmas has come to Fallen London! (2026)*
  (1826181), which links the same blog post.
- **Snowballs:** *Balance of the Snowball Fight* still reads 66,397, its value
  since June: the 2026 fight has not started (it is due 29 December).
- **Still missing:** *Silas the Showman*, *Department of Parks and Game*,
  *The Undercrofts Ancillary*, *Advent: A Calendar of Encounters/2026*.
- Code: `XM_SEASONS[2026].checked` → 2026-12-02 and the tree line in
  `unknown`; `@version` 1.93 → 1.94, loader 1.17 → 1.18.

### 2026-12-01 — first version (Choice Helper 1.93, loader 1.17)

- Built on the day the 2026 festival opened, from the wiki (fetched through
  the API, see [Sources](#sources)) and Failbetter's announcement
  "Christmas in Fallen London 2026" (Chandler Groover, 1 December 2026).
- Added the `christmas` and `mr-sacks` badge features and the `christmas`
  panel, all filed under Seasonal. Pull request:
  [TiloBuechsenschuss/userscripts#30](https://github.com/TiloBuechsenschuss/userscripts/pull/30)
  (commit `70d568d`).
- Tests: `tests/choice-christmas.test.mjs` (41 checks), plus the roster
  suites and `fl-tab-reading.test.mjs` (eight features now read Myself).
- **Nothing has been seen in game yet.** Every badge and the panel are built
  from wiki pages only.
- Wiki state that day: none of the 2026-only content had a page. The Advent
  page was reset for 2026 (revision 1826130, 13:22 UTC, adding the 2026
  storylet ID 382617) but lists no 2026 doors.

## Where it lives in the code

| Piece | Name in `choice-helper.js` | Notes |
|---|---|---|
| Christmas badges | feature `christmas`, `xmasRatings` | Settings label "Christmas: pails, snowdrifts, the Wicket and the Sundered Sea" |
| Its table | `XMAS_OPTIONS` (50 rows), `XMAS_STORYLETS` (9) | Corrections go here and nowhere else |
| ToL arithmetic | `xmGainAt`, `xmTolEffect`, `xmNomanCost` | Pure; pinned in the suite |
| Badge words | `xmasBadgeText`, `xmasSpec`, `xmasColor`, `xmasStoryletSpec` | |
| Mr Sacks badges | feature `mr-sacks`, `mrSacksRatings` | Settings label "The Twelve Days of Mr Sacks" |
| Its table | `SACKS_OPTIONS` (93 rows), `SACKS_DAYS` (12), `SACKS_ALIASES` | |
| Badge words | `sacksBadgeText`, `sacksSpec`, `sacksStoryletSpec` | |
| Your qualities | `XM_QUALITIES`, `bankXmQualities`, `readXmQualities` | Cache key `fl-ux-christmas`; registered with `wantTab('myself', …)` |
| Your items | `hmHoldings()` (shared Possessions counts) | Pails, Vial of Tears |
| Panel | `renderChristmasPanel`, panel id `christmas`, icon 🎄 | Follows the `christmas` switch |
| Per-year data | `XM_SEASONS`, `xmSeason` | One entry per Christmas; January belongs to the December before |
| Pail advice | `xmPailAdvice` | The guide's ladder, by your ToL |
| Badge classes | `fl-ux-christmas`, `fl-ux-christmas-branch`, `fl-ux-mr-sacks`, `fl-ux-mr-sacks-branch` | |
| Tests | `tests/choice-christmas.test.mjs` | |

Older Christmas features, unchanged by this work: `festive-fir`
(*Up Close with a Festive Fir*, `FFIR_OPTIONS`) and `christmas-card`
(*Send a Christmas Card*, `CHRISTMAS_CARD_OPTION`).

## What the badges say

Christmas has one currency: **Putting the Pieces Together: the Taste of
Lacre** ("ToL"), earned through December and spent in January at the Sundered
Sea below Penstock's Wicket. So the `christmas` badge is the ToL change.

| Situation | Badge | Example |
|---|---|---|
| A gain, your ToL unread | most it can give, cap in words | `ToL +3? (at ≤5)`, `ToL +1 (to 5)` |
| A gain at your ToL | what it pays you now | `ToL +1` |
| A gain you have outgrown | zero, a ✗, your level | `ToL +0 ✗ (you have 6)` |
| A Luck challenge | expected value over both branches | `ToL ≈1.3 (to 5)` |
| A stat challenge | success value, `?` | `ToL +1?` |
| A spend | what it buys | `ToL −3 → Old Newgate Cellars` |
| No ToL involved | the main reward in words | `Pail +1 · 5 actions`, `Nightmares −3 · no ToL` |
| Fate | price first | `Fate 30: ToL +1 · Fur Robe` |
| Faction results | after ` · `, signed | `Pail +1 · Favours: Urchins −1` |
| Game's 50/50 pick of two factions | both named with "or" | `Pail +1 · Favours: Tomb-Colonies +1 or The Church +1` |

Colours (never the only carrier; the words say the same): teal = gains ToL,
brown = spends ToL, purple = Fate, grey = nothing at your level or no ToL.

The `mr-sacks` badge is what the gift gives of the three things the guide
tracks across the twelve days — ToL, Connected: The Masters of the Bazaar CP,
pails — then the faction tail: `ToL +1 · Masters +1 CP`,
`ToL +1 (to 7) · Pail −1`. A Day 4 investigation names its Fate price and
final reward (`Fate 12: ToL +2 · Cantigaster Venom`); a later investigating
option reads `Fate: …`. Storylet headings get a label (`Mr Sacks · Day 2`,
`Pail`, `Sea`, `Wicket`, …) whose tooltip explains the storylet.

## Coverage — what is in

### `christmas` (badged under the open storylet only)

| Storylet (as matched) | Rows | Season window | Status |
|---|---|---|---|
| *A Pail of So-Called Snow* (using an Unusual Pail) | 14 | whole season | badged; heading **assumed** |
| *Use your Tears of the Bazaar* | 1 (Warm your Tears) | any time | badged; heading **assumed** |
| *SNOWBOUND!* | 4 (3 + the 30-Fate volunteer) | weekly from 7 Dec to 11 Jan | badged |
| *Penstock's Wicket* | 4 | 5 Jan – 29 Jan | badged |
| *A Sundered Sea* | 14 | 5 Jan – 29 Jan | badged |
| *Snowballs on the Green* (Spite) | 4 | 29 Dec – 5 Jan | badged with **2025's** figures |
| *'MR TREATS' RATWORK EMPORIUM!'* | 5 (proprietor + 4 commissions, 2026's gloves included) | 13 – 25 Dec | badged |
| *Explore the Festive Season* (the hub) | 5 | 7 Dec – 29 Jan | badged |
| *Advent: A Calendar of Encounters* | 0 (heading label only) | 1 Dec – 1 Jan | doors not badged (one a day, nothing to choose) |

The pail options and their ToL, as transcribed (every one uses the pail):

| Option | ToL | Condition | Challenge | Needs |
|---|---|---|---|---|
| The Oracle of the Lintel | −1 | | | ToL 1+, not Destined, Obscurity < 6 |
| The Oracle of the Lintel: Reprise | −1 | | | Destined |
| Invite a Friend to a Private Supper | — | | | social; Free Evening, Journal of Infamy, Connoisseur 3, Hedonist 4 |
| Dip a soul in it | +1 | cap 5 | | Renown: Urchins 5, a Soul |
| Dispose of it | — | | | |
| Examine it through your Semiotic Monocle | +3 | only at ≤5 | broad Scholar of the Correspondence 6 | Semiotic Monocle |
| Mix it with an old wine | +1 / fail +1 | cap 6 / fail cap 3 | Luck 40% | Broken Giant 1844, Extraordinary Implication |
| Feed it to a Talkative Rattus-Faber | +2 / fail 0 | | Luck 10% | the rat, Ruthless 4 |
| Feed it to a Malevolent Monkey | +2 / fail 0 | | Luck 30% | the monkey, Ruthless 4 |
| Eat it | +2 / fail +1 | cap 5 / fail cap 3, fail needs ToL ≥1 | Luck 30% | |
| Scent your pillow with it | +1 / fail 0 | cap 4 | Luck 60% | 4 Memories of Distant Shores, Zeefaring |
| Dump it on the fire | +2 / fail 0 | | Luck 60% | Icarus 10, 4 Tales of Terror!!, Face-Tailor 3 |
| Write a monograph on it...in it | — | | broad Scholar 15 | Correspondent |
| Feed it to a Wild Boar | +1 | shown at ToL 5–15 | broad Dangerous 200 | Dreadful Surmise (kept) |
| Warm your Tears of the Bazaar (not a pail) | +1, one in five +2 and the Vial goes | only at ≤10 | 80/20 | ToL 1+, the Vial |

The Sundered Sea, as transcribed:

| ToL | Option | Gives |
|---|---|---|
| 4 → 15 by date | The Noman | a Noman (also 3 Sudden Insights, 3 Hard-Earned Lessons, Deep Amber) |
| 1 | Search the shore / Take the air | Luck items (Storm-Threnody 30% / Direful Reflection 50%) |
| 3 each | The Way to the Temple / the Pit / the Shell | a 3-card lodging with no City Vices cards |
| 5 | Pilfer a large, mysterious box (needs 6) | Soothe & Cooper Long-Box |
| 5 | Deliver a panoply of stories to the lacre pools | Sample of Lacreous Affection |
| 7 / 8 / 9 | The Way to an Eyrie / Privilege / an Honour | 5-card lodging upgrades (Notability 3 each) |
| 5 each | Fulfil your promise to the Duchess / Widow / Dockers | Fate-investigation final rewards |

### `mr-sacks`

All twelve pinned storylets, *Day 1: A Peevish Visit from Mr Sacks?* to
*Day 12: Mr Sacks, at its limits*, one a day from 25 December to 5 January.
Rows per day: 7, 7, 6, 13, 8, 8, 10, 5, 8, 7, 8, 6. The headings match with or
without the wiki's "Day N: " prefix.

Cross-checks against the guide's own totals (pinned in the suite):

- Uncapped ToL without Fate on Days 2, 5, 8, 11 and 12: +5 in all.
- Connected: The Masters without Fate: 10 CP at most (the best option each day).
- Eleven Day 4 investigations, Fate 8 or 12 each; the three finished at the Sea
  (Duchess, Widow, Docks) give 7 ToL on their day and the Sea takes 5: 2 net.

### The panel (`christmas`, behind ⚙ UX)

- The season's dates (2026: twelve, from the announcement).
- What you hold: Taste of Lacre, Connected: The Masters, Mr Sacks day count
  (Myself), pails and Vial of Tears (Possessions); Refresh and auto like the
  other panels.
- "Next pail, by the guide": `xmPailAdvice` at your ToL.
- Every pail option and the Tears, with ToL at your level.
- What the Sea sells, ✓ where your ToL covers it; the Noman at today's price.
- The twelve days with their dates and the options that give ToL or Masters.
- The Day 4 investigations.
- Fate equipment (Frosted Debenture, Mr Treats, Fur Robe).
- A "Not on the wiki yet" list from `XM_SEASONS[].unknown`.

## Coverage — what is not in yet

| Content | Window (2026) | Why not | What it would take |
|---|---|---|---|
| Advent doors | 1 Dec – 1 Jan | one door a day, so no choice to rank; the wiki records them as they open (doors 1–13 by 2026-12-13) | a badge naming the door's gift, if wanted |
| Silas's event: what London gets | 25 Dec | not known until Christmas Day | the reward for the winning recipient and quality |
| Looking-Glass Gloves' bonus amounts | from 25 Dec | the wiki names the three qualities, not the amounts | the amounts, for the badge tooltip |
| *The Undercrofts Ancillary* (claiming a Debenture) | from 7 Dec | no wiki page | its options |
| The Oracle of the Lintel: Reprise (25 FATE) | season | wiki records no effects | its effects, and whether its title differs from the free one |
| *Noman's Progress* card (18 options) | January | out of scope for the first version | transcribe from its option pages |
| Snowballs on the Green, 2026 figures | 29 Dec – 5 Jan | page is 2025's and marked retired | the 2026 pages or in-game figures |
| *Send Christmas Cards* / *Purchase a substantial story* / *Adorn your Profile Page with snow* (hub options) | season | no rewards to rank | nothing unless wanted |
| Buying pails from urchins (*"'Ere, you! D'you want this?"*) | season | its storylet (The Roof-Tops: Urchins) is not watched | add that storylet; the panel already mentions the option |

## Sources

Fetched through the wiki API (`action=query&prop=revisions`) on 2026-12-01
and re-checked on 2026-12-02, 2026-12-03, 2026-12-04, 2026-12-07, 2026-12-14 and 2026-12-15. The revision ID is what was last read, so a
later re-check can diff against it (`action=compare&fromrev=…&torev=…`).

| Page | Revision | Last edited |
|---|---|---|
| Christmas (Guide) | 1826978 (1826203 on 2026-12-07) | 2026-12-13 |
| 12 Days of Mr Sacks (Guide) | 1819280 | 2026-10-12 |
| Unusual Pail of So-Called Snow (the pail's option list) | 1774670 | 2026-01-05 |
| A Sundered Sea | 1774686 | 2026-01-05 |
| Holiday Cheer with Silas the Showman | 1827493 | 2026-12-15 |
| Enter the sack | 1827519 | 2026-12-15 |
| Seize a gift from the sack | 1827460 | 2026-12-15 |
| Gift from Mr Sacks | 1827442 | 2026-12-15 |
| Giving the Gift of Yuletide Joy | 1827494 | 2026-12-15 |
| Donate a gift to Mrs Trundle's Foundling House / the Velocipede Squad / Silas the Showman | 1827406 / 1827521 / 1827496 | 2026-12-15 |
| The twelve "TO: …" cards | 1827507 – 1827524 | 2026-12-15 |
| SNOWBOUND! | 1216837 | 2023-12-05 |
| Penstock's Wicket | 1787074 | 2026-01-25 |
| Snowballs on the Green | 1774822 | 2026-01-07 |
| 'MR TREATS' RATWORK EMPORIUM!' | 1763262 | 2025-12-13 |
| Explore the Festive Season | 1763018 | 2025-12-09 |
| Advent: A Calendar of Encounters | 1826966 (1826442 on 2026-12-07) | 2026-12-13 |
| Participate in a bidding war (door 4) | 1826325 | 2026-12-07 |
| Tolerate your Aunt (2026) (door 5) | 1826381 | 2026-12-07 |
| Rouse yourself to search the house (door 6) | 1826443 | 2026-12-07 |
| Balance of the Snowball Fight/History | 1826446 | 2026-12-07 |
| Attend a disturbance (door 2) | 1826298 (was 1826238) | 2026-12-04 |
| Up Close with a Festive Fir: comment "Gratitude Gain" (CommentStreams page 125777) | — | 2026-12-04 |
| Catch a flying tin (2026) (door 3) | 1826292 | 2026-12-03 |
| Kraken Clock | 1826327 (was 1826252) | 2026-12-07 |
| Hinterland Scrip-Making | 1826245 | 2026-12-02 |
| The Fir's Heartiness/History | 1826524 | 2026-12-07 |
| The Fir's Beauty/History | 1826525 | 2026-12-07 |
| Frosted Debenture | 1826565 (1762971 on 2026-12-07) | 2026-12-07 |
| Chilly Chesterfield | 1826557 | 2026-12-07 |
| Parasitic Devotees | 1826556 | 2026-12-07 |
| Mr Treats (Guide) | 1826974 (1804825 on 2026-12-07) | 2026-12-13 |
| 'MR TREATS' RATWORK EMPORIUM!' | 1826969 | 2026-12-13 |
| Place an order for a pair of sparkling gloves (12 FATE) | 1826986 | 2026-12-13 |
| Looking-Glass Gloves | 1826979 | 2026-12-13 |
| Explore the Festive Season | 1826555 | 2026-12-07 |
| Read a dispatch from the Gazette | 1826608 | 2026-12-08 |
| A Festive Fir (Guide) | 1774254 | 2025-12-29 |
| The Noman | 1401924 | 2024-11-11 |
| Eat it | 1401951 | 2024-11-11 |
| Mix it with an old wine | 1400701 | 2024-11-10 |
| Examine it through your Semiotic Monocle | 1401952 | 2024-11-11 |
| Warm your Tears of the Bazaar | 1793015 | 2026-04-26 |
| Up Close with a Festive Fir | 1762676 | 2025-12-03 |
| Grab a spare consignment of Christmas cards | 1826132 | 2026-12-01 |
| Christmas has come to Fallen London! (2026) | 1826181 | 2026-12-01 |

Also read the same day, revision not recorded: the other twelve pail option
pages, the three snowdrift options and *An unexpected volunteer (30 FATE)*
(both Airs halves), the other Sundered Sea and Wicket options, the four
Snowballs options, the Mr Treats options, the hub's Fate options, the twelve
*Day N* storylet pages (titles and option lists), *London's Season: Christmas*,
*Days of Advent*, *A Tree in Hastings Place*, *A Snowball in Spite!*,
*Incarnadine Fur Robe*, *Putting the Pieces Together: the Taste of Lacre*.

Not on the wiki on 2026-12-01, 2026-12-02, 2026-12-03, 2026-12-07 or 2026-12-14: *Silas the Showman* (his pages appeared on 2026-12-15),
*Department of Parks and Game*, *The Undercrofts Ancillary*,
*Advent: A Calendar of Encounters/2026*.

World-quality histories read on 2026-12-02 (the wiki's own records):
*A Tree in Hastings Place* 1 from 2026-12-01 12:00; *The Fir's Heartiness*
162,858 and *The Fir's Beauty* 93,505 at 2026-12-01 20:14;
*Balance of the Snowball Fight* 66,397 (unchanged since June 2026).

The 2026 dates are from Failbetter's announcement, pasted in by the user on
2026-12-01, not from the wiki.

## Where the sources disagree, and what the code follows

| Point | Option page | Guide | Code follows |
|---|---|---|---|
| Mix it with an old wine | success +1 to 6, **failure +1 to 3** | "a 40% chance of 1 level, up to 6" | the page (the guide's line kept in `guide`) |
| Pilfer a large, mysterious box | Long-Box only | also 3 Favours: The Docks and a special quality | the page; the guide's extra is in the tooltip |
| Feed it to a Wild Boar | unlocked at ToL 5–15, +1, no cap stated | "up to 16" | both agree in effect: shown at 5–15, so 16 at most |
| Last snowfall (2026) | — | guide: "through to the 6th of January" | the announcement's 11 January (the panel's dates are the announcement's) |
| Eat it, failure | +1 to 3, "only if you already have it at at least 1" | not mentioned | the page |

## Assumptions the code relies on

Each is **assumed** until someone sees it in game; the open question for
each is in [open-questions.md](open-questions.md#christmas).

- Using a pail opens a storylet headed *A Pail of So-Called Snow* (the item
  action's title on the wiki); the Tears, *Use your Tears of the Bazaar*.
- The Myself tab lists *Putting the Pieces Together: the Taste of Lacre*,
  *Connected: The Masters of the Bazaar* and
  *Experiencing Strange Times: Twelve Days of Mr Sacks* under those names.
- The Mr Sacks day headings are the wiki titles, with or without "Day N: ".
- Fate options may show "(12 FATE)" / "(30 FATE)" / "(10 FATE)" in the title
  or not; both are matched for Mr Treats and the hub. The Day 3 5-Fate diamond
  and the 25-Fate Oracle Reprise are **not** aliased, because without the
  suffix their titles equal the free options' and both would go unbadged; if
  they share a title in game, both carry the free option's badge.
- The Noman's ToL price follows the wiki's formula: 0.8 × (day of January)
  − 0.25, rounded, at most 15, changing at 09:00 UTC, the 5th's price before
  the 5th.
- The urchins' snowball fight in 2026 pays like 2025's.

## Next steps

- Read the in-game answers to the [open questions](open-questions.md#christmas)
  and fix titles or names in `XMAS_OPTIONS` / `SACKS_OPTIONS` /
  `XM_QUALITIES`.
- Re-check the wiki as the season goes: Silas (the "?" amounts; the winners on 25 Dec), the Looking-Glass
  Gloves' amounts (around 25 Dec), Snowballs 2026 (29 Dec). Record each re-check here with revision IDs.
- Possibly: Noman's Progress, the urchins' pail purchase, the Advent doors.

## Next Christmas

1. Add an entry to `XM_SEASONS` (dates, `source`, `checked`, `unknown`).
2. Re-read the pail, Sea, Wicket and Mr Sacks pages against the revision IDs
   above; changed figures go in `XMAS_OPTIONS` / `SACKS_OPTIONS`.
3. Add that year's Debenture items and Mr Treats commission to the panel.
4. Start a new status-log entry here.
