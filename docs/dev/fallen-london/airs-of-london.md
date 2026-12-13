# Choice Helper: Airs of London features

Feature notes for the Airs of London group, and the `pq*` progress-quality helper.

> Split out of [`AGENTS.md`](../../../AGENTS.md) on 2026-12-13, word for word. "Above", "below" and "this file" may
> refer to text that now sits in a neighbouring file; search `docs/dev/` for the name.

  **The Airs of London** (`airs-of-london`, `AOL_OPTIONS`, `AOL_DREAMS`, `AOL_PRICE`): six London
  storylets whose options are gated on a randomiser the Myself tab never shows — Opportunism in
  Spite, Life on Ladybones Road, Business on Watchmaker’s Hill, Dabble in the Great Game, Working for
  the Widow and the Honey-Dens. **It is two layers.** Twelve of the gated options are *redirects*:
  they cost no action and open a storylet of their own (*Confound the Constables*, *Lady seeks
  bodyguard*, …), and the options that do the work are in there. Both layers are in one table, the
  inner ones with `airs: null` and filed under the storylet they open; the redirect shows its best
  line inside, worded “best”, and only where that line is priced. The badge is Echoes per action at
  the item pages’ **sell** price of what a success gives less what it spends, then any quality it
  moves, then every faction result (`0.36 E? · Connected: The Widow +10`). A range pays its middle;
  the one Luck option (*Sneak a sip of the brandy*, `LuckChallenge 30`, read as 30%) is its expected
  value, marked `≈`; a rare success is in the tooltip and **not** in the number, since no page gives
  its odds; a random bundle (the ring fight, the Fisher-Kings) is marked, not priced. **The trap:**
  the Honey-Dens’ six dreams are six options under ONE title, told apart only by the Airs window, so
  they carry one label and the tooltip lists all six — with the gross per action, since the honey
  they cost scales with your Connoisseur level. Memory of Light and Vision of the Surface are
  Cross-economy and left unpriced. `(gendertitle)` joined `CAROUSEL_PLACEHOLDER`. Deferred, each a
  carousel of its own: Unfinished Business ×4 (Duelling the Black Ribbon and Hunting Dangerous Prey
  went to `running-battle` and `the-hunt-is-on`, below); and the options that only *re-roll* Airs
  without being gated on it (*Sample prisoner’s honey*).
  **Sift through the pages (2026-10-25).** Using the item Censored Census of 1862 (no article in game; the wiki page is The Censored Census of 1862) opens *Perusal of Forgotten Pages* (captured
  in game, branch 247042); its one option is not Airs-gated, re-rolls the Airs at any Airs, and is filed under
  `AOL_ELSEWHERE` with the window `0–100`. The page's Variant tables retitle the result text by Airs, not the option.
  **A cavalry officer (2026-10-25).** An Airs-gated option kept from outside the six: an option of the Spite card
  *Rob a drunk* (captured in game: branch 57934, "You unlocked this with The Airs of London 84 (you needed 50)"),
  filed under `AOL_ELSEWHERE`, whose storylets get no heading badge of ours (the drunk rat beside it is Someone Is
  Coming's). Its Map Scraps are `floor(0.03 × Shadowy + 3.49)`; the `scale` field prices them at the Shadowy where
  the challenge is certain (50, so 4), the least a sure success pays, and the badge says `≥0.44 E?`.
  **Reading the current Airs (2026-09-30).** Fallen London prints it as the aria-label of the requirement icon of any Airs-gated
  option on offer (`.quality-requirement [aria-label]`: "You unlocked this with The Airs of London 88 (you needed 76)"); an option
  outside its window is not drawn. `aolCurrentAirs` reads it, the storylet heading says `Airs 88` and its tooltip marks each option
  ● offered now or ○ not, and an option's tooltip says whether the Airs is inside its window; the value of every Airs badge carries
  the Airs, so a re-roll redraws it. With no Airs-gated option on screen nothing is read and nothing changes.
  **The guide panel (2026-10-25, a skeleton; plan in `docs/superpowers/plans/2026-10-25-airs-of-london-guide.md`).**
  Every reading is banked (`aolBank`, `fl-ux-aol-airs`, `{ v: 1, at, character, value, source }`) with where it was taken:
  `storylet`, `plans` (the path is `/plans`) or `manual`. An unchanged reading is not re-written within a minute; the
  feature's `keep` banks even with the badges switched off. `aolAirsFrom` now takes a locked requirement's "(you have N)"
  and returns null for a locked one without it, because the number after the name is then the level NEEDED -- the
  Plans tab shows locked requirements: "You can't do this when you have The Airs of London higher than 25 (you have 84)"
  (captured 2026-10-25, `okf/fallen-london/plans-tab.md`); a "can't" or "need" text without "(you have N)" reads as nothing.
  The panel (`airs-of-london`, `renderAolPanel`) holds your Airs (live, last read with its age, or set by hand), what the
  six storylets offer at it (`aolOfferedAt`, best Echoes first), the guide's notable ranges (`AOL_NOTABLE`) marked
  ● / ○ against it, and every way to change the Airs (`AOL_CHANGERS`), each saying which feature badges it.
  The Plans tab draws the same `.quality-requirement [aria-label]` icons (captured 2026-10-25).
  **Asking the game (2026-10-25).** The panel's Refresh calls `GET /api/plan` (`aolAskGame`, through `flApi`, which
  Choice Helper now carries byte-identical to UX Enhancers': `FL_API`, `flToken`, `flFail`, `flApi`) and reads the Airs
  off every plan's Airs requirement (`aolAirsFromPlanJson`: `qualityId` 9070, the tooltip's tags stripped). Banked as
  source `api`. With auto-refresh on, the panel asks by itself when it opens on an Airs that is not live; one ask at a
  time, never on a timer, not again within a minute. A reply with no Airs-gated plan says which to bookmark.
  **The Airs off an outcome (2026-10-25).** A re-roll prints no number, only a flavour line in a `.quality-update`
  whose icon is `aria-label="The Airs of London"` (`okf/fallen-london/outcome-page.md`). `aolOutcomes` matches it against
  `AOL_AIRS_TEXT` (the wiki's Airs table, 38 rows covering 0-100 once each; matched on words alone, case and
  punctuation dropped, by `aolLineKey`: the game wrote "A Jack!" where the wiki has "a Jack!"), badges the line `Airs 84–88` (`fl-ux-aol-outcome`, `Airs ?` for a line the table lacks) and banks the
  range: `aolBank(lo, 'outcome', now, true, hi)`, the record carrying `hi`. The panel shows the range, marks a window ●
  when all of it is inside, ◐ when part is (`aolCover`), ○ when none, and lists what the six storylets offer anywhere
  in it. **Not built:** marking a banked Airs "you have acted since" when an outcome does not mention it.
  **Using the Census (2026-10-25).** A row with `use` (the Census's two) gets a "use" button that opens the item on
  Possessions, as the Factions panel's does. Choice Helper carries the request side byte-identical to UX Enhancers'
  (`PENDING_KEY`, `writePending`, `clearPending`, `findItemNode`, `clickItem`, `openItem`); `runPendingItem`, which
  finishes a request parked across a navigation, stays in UX Enhancers alone -- two finishers would click the item twice.

  **Progress qualities: The Hunt is On! and Running Battle** (`the-hunt-is-on`, `THIO_OPTIONS`,
  `running-battle`, `RUNB_OPTIONS`, both on the shared `pq*` helper): the first two features from the
  TODO's Reference guides. A progress quality is raised on some options and spent on others, in
  different storylines and areas, and every source is interchangeable, so both features use ONE
  vocabulary that later ones (Casing, Fascinating, Investigating) reuse: a gain reads
  `THiO +3? −1` (the quality a success makes, the one a failure takes back), a spend
  `THiO 5 ▼ → Jade 938? −5` (the level it needs, ▼ for “uses it up”, what it pays), then any other
  quality it moves (`APoSB +3`, `FD +4`). The guide’s Echoes per action are in the tooltip and never on the
  badge: they are the guide’s arithmetic on its own figures, and where the option pages have moved
  on they no longer agree with it. Every spend is a **narrow** challenge on the level you hold,
  certain four above its difficulty, and a success takes all of the quality back to 0. **The guide for
  Running Battle is marked Outdated** (the March 2024 MYN rework), so the option pages are followed and
  each disagreement is carried as `guide` (Feducci, Vendrick’s failure, the Big Rat’s ambush); THiO
  carries four (the safari’s Jade, the brigands’ Shriek and level, the kidnap’s Shriek, the live
  goat-demon’s Procurer). *Hunting Dangerous Prey* and *Duelling the Black Ribbon* are the two Airs
  storylets the Airs feature deferred: their windows are in the tooltips and neither lists re-rolling
  Airs except the duelling gains. Duelling is headed *Making your Name: Duelling the Black Ribbon*
  until A Name Scrawled in Blood 5 and the two headings are one storylet through `aliases`. Its
  windows start at 1, so Airs 0 offers only *Practise quietly*. The cards (*The tomb-colonist’s dogs*,
  *Cutthroats and Canalmen*) badge the hand and the opened heading once, through `eachCardName`, and
  their options through the same pass as a storylet’s. Left out: Breeding Monsters, the later coils,
  the Firmament card’s two THiO-less options, the Big Rat’s other story (its own guide, *Seeking the
  Meaning of the Plaster Face*, is in the TODO) and *Purchase some assistance with Casing...*.

  **Casing** (`casing`, `CASING_OPTIONS`, on the same `pq*` helper): Casing... is raised in Spite
  (area-diving), on the Topsy King's paintings and in the Big Score prelude in the Flit, and by scouting
  parties on the Clay Highwayman's larceny cards, and spent on the robberies. Two kinds of spend, kept
  apart in the badge: a **robbery** is a narrow challenge on the level you hold and takes all of it
  (`Casing 5 ▼ → Glim, Jade, Pearls, Rostygold ×100? −5 · MT +2`), and a **fixed-price** spend takes a set
  number of CP and leaves the rest (`Casing −6 ▼ → Pearls ×260`; the thefts of particular character
  `Casing −32 ▼ → Tale of Terror ×25? · fail −51`, which pays even on a failure). The prelude's gains cost
  three actions (five for the three that pay 16–18), which the badge says (`Casing +9? · 3 actions`);
  the guide’s 3, 3.2 and 3.6 CP per action are the win over the actions, and the tooltip gives them. **The guide is
  marked as needing work** (the 2024 MYN rework), so the pages are followed and six disagreements carried
  (three failure Suspicions in the prelude, two Master Thief figures, and Bringing Revolution!’s extra
  requirement); the guide’s Echoes for each robbery are tooltip text, never a figure on a badge. **The
  five larceny cards are shared with `clay-highwayman`**: that feature badges the card’s heading and this one
  the options inside (its tooltip used to say nothing inside was badged, because the guide named no
  options; the pages do), and *Join a scouting party* is one title on four cards, told apart by the open
  card. A scouting party’s difficulty is Shadowy 300 *at Darkness 0* and eases as the area darkens, so the
  tooltip says that rather than a certain point. Left out: the Grand Larceny rewards (Cover Identities),
  the prelude’s heist options (On a Heist), Risen Burgundy’s two cards, Parabola’s
  *Find the weakness in an opponent’s defences*, and the Big Rat’s purchase of Casing.

  **Fascinating... and Inspired...** (`fascinating`, `FAS_OPTIONS`, `inspired`, `INSP_OPTIONS`, both on
  the `pq*` helper): the two Persuasive progress qualities. Fascinating is raised at court (*Attend to
  Matters of Allure*) and on the Name Signed with a Flourish seductions, and spent on the seductions’
  resolutions, the three **court romances** and the Tattooed Courier’s secrets; Inspired on the
  commissions (fungus verse, prisoner’s honey, Jack-of-Smiles, the Royal Portrait) and a few one-offs.
  **A court romance is a ladder, not one option**: each of Barbed Wit, Acclaimed Beauty and Unattainable
  Fashion-Flies has a way in, a storylet for each of levels 1 to 5 (two or three options each) and an
  ending, and every step is a narrow challenge on Fascinating 6 that takes all of it, raises “Seen with”
  that romance and sometimes pushes a rival back: `Fasc 6 ▼ → Wit +2? −6 · Beauty −1`. The three
  “Seen with” qualities are `Wit`, `Beauty` and `Flies`; an amount the page does not give is `↑`. **The
  guide files the Rising Artist’s and the Rising Artist’s Model’s last two options under each other**: the
  pages, which say which quality each loses, are followed and the guide’s row is carried. Six more
  disagreements are carried as `guide` (three narrow difficulties, two levels, one gain), and four options
  are the guide’s alone because their pages are empty. The servantry is a fixed price on a wider challenge
  (`Fasc −6 ▼ → …`), the Ambassador’s Ball’s two options are what the card page says rather than the
  guide’s “Commission a painting”. **Madame Shoshana’s tent is shared**: it holds a Fascinating option, an
  Inspired one and (later) an Investigating one, and the heading badge is Fascinating’s alone (`noHeading`).
  Left out: the seductions’ mid-affair steps (the guide lists none), Helicon House and the Clay Highwayman, Seduce
  an Alluring Masquer, A Visit’s Commission a painting (its page names no card), the empress court’s
  writing, and Oneiropomp’s inspiration.

  **Investigating...** (`investigating`, `INV_OPTIONS`, `INV_CARDS`, on the `pq*` helper): raised by the
  Melancholy Curate’s storyline (six gain storylets that each show only at a band of the quality — below 7,
  3–8, 7–20, 8–14, 10–20, 14 — and an ending of three narrow spends of 18), the University’s six
  investigations (Watchful 98 to 108, rising by two; the department one is the `(department)`
  placeholder), ten opportunity cards in London and the Upper River, and a few one-offs; spent on the
  Curate’s ending, the Correspondence Stones, the Scheme of a Phoenix, the Helicon House tour and the
  Tracklayers’ crime card. A spend is either a narrow challenge that takes all of it or a **fixed price**
  (`Inv −15 ▼ → …`). **Belongs elsewhere and not repeated here:** the Heights of Chicanery
  (`wars-of-illusion`), Cornelius, Helicon House’s doors, the Clay Highwayman’s trail and camp cards
  (`clay-highwayman`, `disappearing`), the University’s Featuring steps, and the pre-July Porters trade.
  **Shared storylets:** Madame Shoshana’s tent, *Read incoming mail* and *Attend to the Dreamer* are each
  headed by another feature (Fascinating, nobody, Oneiropomp) and this one badges only its own option
  inside (`noHeading`). Seven disagreements with the guide are carried (Up the back stairs’ challenge,
  the three Curate endings’ difficulties, the forensic failure, the Tracklayers’ Prosperity, the
  Shoshana gain). The Phoenix option whose cost depends on a Twilit Smuggler is one label saying both, since the game shows
  both pages under one title. The card *A new piece in the Game* also raises Seeking..., which is its
  `x`, so the Seeking guide’s one open item is done here. Not done for Seeking: *Making Your Name: Find a
  Tattooed Courier’s contact*.

  **Someone Is Coming** (`someone-is-coming`, `SIC_OPTIONS`, `SIC_CARDS`, on the `pq*` helper): a counter
  that a great many opportunity cards raise by **exactly 1 CP**, and that *A Gift from the Capering
  Relicker* cashes in. So the figure that varies is the **profit**, and the badge names it:
  `SiC +1? · Brass ×180 · Secret ×2`; a card in the hand says just `SiC +1`. **The payouts are fixed
  prices**, not resets: the card is dealt at once at level 4 and each of its eight payouts takes 21 CP
  (`SiC −21 ▼ → Shriek ×275`), the guide’s Echoes per action (0.50 up to 2.00 for the Bone Fragments) in the
  tooltip; the drunk rat in *Rob a drunk* is the cheap cash-out at 6 CP, level 3. The guide lists only the profit
  per card, not which option pays it: every option here is one whose own page says
  “GAIN Someone Is Coming +1 CP”. **Traps:** a failure often still gives the quirks and the profit but not the
  counter (Attend the ceremony, the Old Friend cards), and a few Luck options raise it either way
  (the weasel tournament, `fail +1`); the two zee cards (*A Huge Terrible Beast of the Unterzee!*, *Creaking
  from Above*) keep the Zailing feature’s heading badge and only their option is badged here (`noHeading`), as do
  *Rob a drunk* and the oracle. Left out: the thirteen Conflict Cards (each wants two Favours; the guide gives
  only a rate), cards that raise it but are not in the guide’s table, and the other options of these cards.

  **Candlefinder Canvassing** (`candlefinder-canvassing`, `CANDLEFINDER_CANVASSING_OPTIONS`, and `candlefinder-flit`,
  `CANDLEFINDER_FLIT_OPTIONS`; replaced `candlefinder-clay-men` on 2026-11-24; both filed under Airs of London; no panel, by the
  user's decision). Canvassing is the step a Candlefinder case sends you to between scenes: raise Detecting... to 8, then the closer
  moves the case on. **`candlefinder-canvassing`** carries all three storylets the wiki documents in one table, matched by title
  within the open storylet: *the Clay Men* (7 options), *the Servants* (Shuttered Palace, 7) and *the Dockers* (Wolfstack Docks, 7).
  **The badge** is `Detecting... +N`, `?` on a challenge, `unconfirmed` (a word, not `?`, which already means a challenge) where the
  wiki writes the number with a `?`; a closer reads `Case progress +10` (Servants, Dockers) or `Case progress → 60` (Clay Men, which
  sets it), in the payout colour. Every option is badged, Airs-gated or not: the first Clay Men version left out *Eavesdrop on private
  conversations* and *Concrete evidence* because they carry no Airs window. **Difficulty**: each case sets a hidden *Candlefinder:
  Attribute Difficulty Scaler* (70 / 150 / 200 on the three Fate cases) and the guide warns Canvassing may follow it; the Dockers
  pages all say 200 and the Servants 56–100, which looks like one case's numbers each. So the tooltip gives the wiki's difficulty and
  says it may differ by case, and the badge never shows one. The game shows only a chance (60% × stat ÷ difficulty), which is how
  Patch up's 150 was confirmed (Dangerous 217 → 86%, 2026-11-24). **Locked options are hidden, not greyed** (the Clay Men capture
  showed 2 of 7 at Airs 100 and Detecting... 0). **Traps:** *Put the pieces together* is on both Servants and Dockers (the open
  storylet tells them apart); *Put the pieces together (Candlefinder)* and *Recognise a familiar face (Candlefinder)* are wiki
  disambiguations of bare game titles; every `{{Variant table}}` on these pages is in the Success block (result text, not title);
  two Dockers pages share an ID with another (a wiki copy error).
  **`candlefinder-flit`** is the fourth variant, in The Flit, used only by the Fate-locked Glasshouse War and Chandler's Mask. The
  wiki has no pages for it; *The Candlefinder Society (Guide)* gives its six options as pictures only, so it is matched by picture
  like Philosofruits and the Whisker-Ways (`phfBranches`, `phfImageKey`), a titled row by title once someone fills one in. **The
  gate**: the greeting is The Flit (captured verbatim 2026-11-24, confirm-only) **and** at least `CF_FLIT_MIN_MATCHES` = 2 of its
  pictures are on screen; an unlisted option does not veto (the guide lists no closer). The plan said 3; it is 2 because locked
  options are hidden, so below Airs 70 without the orphan only the two ungated urchins are drawn. The guide records no difficulties
  and the tooltip says so. Plan: `docs/superpowers/plans/2026-11-24-candlefinder-canvassing.md`.

  **Hellworm** (`hellworm`, `HW_OPTIONS`, on the `pq*` helper; WP-7, the first of the carousels filed as
  reference): one card, *Your Very Own Hellworm*, in the Upper River deck once a Miniature Hellworm is equipped.
  Its options raise The Disposition of your Hellworm (`Disp +1 · Nightmares −1–8` playing, `Disp +1–2 · Scandal
  +1 · Aeolian Scream ×2` riding, which needs the saddle) and *Milk your hellworm* takes all 7 back for one of 33
  rewards (`Disp 7 ▼ → one of 33 rewards`); three Scrip purchases (saddle, boots, a polish that does nothing) are
  labels with the price. **No panel, by decision**: the guide’s 33-row milking table and its cash-out paths are
  not carried, only the 10.03 and 15.54 Echoes per action and the 80.26 average in the tooltips. The guide gives
  Nightmares −1 to −7 where the page says −1 to −8, and omits the Kataleptic Toxicology 5 that milking needs;
  both are carried.

  **Risen Burgundy** (`risen-burgundy`, `RBG_OPTIONS`, `RBG_CARDS`, on the `pq*` helper; WP-7, no panel by
  decision): the Firmament city, played through the opportunity deck alone, so every carousel is a set of
  **cards** — 25 badged, about 75 options. Covered: the hunt (*Whoso List to Hunt*, *Hunting the (Roof Prey)*,
  *Attend the revels*), a Saint’s Day (the start, four progress cards of two options, two conflict cards, two
  payouts), the Gall-Eyed Weaver, the Poet-Thief pair (a sack or a hat, and the two autoplay cards each summons),
  *Heralds from Elsewhere* (a six-step ladder), the two payout cards at 10 of Burgundian Beneficence or Against
  Time and Kings, the Casing and Fascinating spends the earlier packages left for here (*Case a lesser keep*,
  *Steal from the Gravensteen itself*, *Seduce an Alluring Masquer*), and the weekly and monthly cards. **Each
  option names its own quality** (`q` on the entry, added to the shared helper) because a card game moves
  several: `Saint +1? · fail +1`, `BB −10 ▼ → Captivating Ballad`, `Casing −36 ▼ → Venom-Ruby ×10 · …`. **Traps:**
  the Weaver’s four cards share ONE option title, so it is one entry whose tooltip lists all four Visions (the
  guide’s totals check exactly against the pages: 5 × 4, 1 × 3, 2 × 4, 27 × 2); *Conclude your business* and *Make a
  run for it* are options of two cards each; the hunting card is named after its quarry, so `(Roof Prey)` joined
  `CAROUSEL_PLACEHOLDER` and card names now match through `carouselMatcher`. **Left out:** the eighteen steeds on
  *Whoso List to Hunt* (the guide says the prey is narrative and the challenges do not depend on the steed), the
  Weaver’s investments and shop, the Ducal Mint (its card has no page). Almost every option re-rolls the Airs of
  Burgundy, said in the tooltip.

  **The rest of the Risen Burgundy deck** (added 2026-09-27, `RBG_MORE`, `RBG_MORE_CARDS`, same feature): 36 more
  cards and 109 options, the ones the guide only points at: the seven dreams (autoplay: `Nightmares +3 · Having
  Recurring Dreams: Pale for Weariness (set)`), the Ducal-court and Firmament-story cards, and the cards that raise
  Beneficence or Against Time and Kings by 1. They are badged the way the menace places are: what the option does,
  the counters first (`BB +1`, `ATK +1`), then what else it moves, what it costs (`−ATK ×2`) and what a failure does,
  and a card in the hand says which counters it can raise (`BB/ATK +1`) or how many options it has. A trade of one
  counter for the other (*A Disturbance at the Market*) reads `Scandal +3 · BB +1 · −ATK ×2`. **Traps:** the wiki’s
  three variants of *Attend the Gravensteen gracefully* are one option; *Firmament: To be Feasted* is found under its
  bare title; *The Honours of the Court* is Fascinating’s card (it keeps that badge, only its other three options are
  here) and *Cutthroats and Canalmen* The Hunt Is On!’s (its other two options are here). **Left out:** the
  eighteen steeds, the Weaver’s investments and shop, the Ducal Mint, and *The Sound of Wings (Burgundy)*, whose
  title Zailing’s card shares.

  **Menace Locations** (`menace-locations`, `ML_OPTIONS`, `ML_CARD_LIST`, on the `pq*` helper; WP-9, no panel by
  decision): the five places you are sent to when Wounds, Scandal, Suspicion or Nightmares reaches 8 (a slow boat
  passing a dark beach on a silent river, the Tomb-Colonies in disgrace, New Newgate Prison again, a state of some
  confusion and the Mirror-Marches; Nightmares has two). 242 options, 118 cards (49 of them red cards that play
  for no action). **The badge** is the change to the location's menace, first and signed, lower being better,
  then what else the option moves and what a failure does: `Scandal −2 · Austere +3 · Hedonist −3`, `Nightmares
  −1? · Watchful −4 · fail Nightmares −3`. A Luck option is worked out from its two outcomes and marked `≈`
  (`Suspicion ≈−0.5`, `Scandal ≈−4.9`, the figures the guide gives); one whose failure the page does not give
  shows its odds. Teal cuts the menace, brick raises it, grey does neither, and the sign says the same without
  the colour. A red card in the hand shows its one effect, a white one `best Scandal −6`, and a storylet's heading
  the same. The guide's remarks (a challenge you want to FAIL, the 63% rule for chess, the cards to avoid) are in
  the tooltips. **The card badge is confirm-only:** the decks are full of ordinary names (*The Governor*,
  *Remnants*), so a card in the hand is badged only while the greeting (`currentArea`) names its place; the
  options inside an open card are scoped by that card and need no greeting. **Traps:** the wiki numbers pages
  that the game shows under one title (*A white cat! 1* and *2*, *The view from your room 1* to *3*), so a
  trailing numeral is dropped and two pages that share a title AND an option are one entry with `alt` (the badge
  gives both); *Play Chess with the Boatman* is eight options of different levels of The Boatman's Opponent, and
  each is its own entry; the shared helper gained an optional `color` on an entry and on a card, because the
  colour here depends on the direction, not the kind. **Left out:** the ambition-story storylets that only happen to be set in
  these places. *Offer the Boatman a sacrifice* was added 2026-09-30 (its page has grown three options, and a fourth is filed under
  the Coilheart Games): 246 options now. The *Conflagration* storylet (Parabola's own way out of Nightmares) is not this feature's:
  the `parabola` feature already badges its *Cry to the storm-bird*.
