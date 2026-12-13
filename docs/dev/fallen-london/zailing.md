# Choice Helper: Zailing features

Feature notes for the Zailing group: zee cards, the zee map, ports and islands.

> Split out of [`AGENTS.md`](../../../AGENTS.md) on 2026-12-13, word for word. "Above", "below" and "this file" may
> refer to text that now sits in a neighbouring file; search `docs/dev/` for the name.

  `zee-card-ratings` does the same job for **Zailing the Unterzee**, and it is the bigger of
  the two: `ZEE_CARDS` transcribes every card in *Category:Cards - Zailing the Unterzee* (81
  entries, ~220 options) from the individual card and option pages rather than from the guide's
  summary, because that summary is a "cards that don't raise Troubled Waters" table and goes
  stale against the pages. Where the two disagreed the page won -- the guide says A Spit of
  Land's island stop is Troubled Waters -2, its own option page says -1, and -1 is what is in the
  table. Corrections go in `ZEE_CARDS` and nowhere else.
  **The thing to understand before touching `bestZeeLine` is why it ranks the way it does.**
  Cheapest Troubled Waters first, more progress only as the tie-break. That is not the obvious
  order (you are out there to arrive) and the first cut had it the other way round; the case that
  settled it is `Navigating the Snares`, where progress-first recommends "You have places to be"
  -- half an action saved for six change points, at Zee Peril 250. Almost every line at zee makes
  full progress anyway, so the number that actually separates the cards in your hand is what they
  cost, and the thing that ends a voyage badly is Troubled Waters reaching 8. When the cheapest
  line is the slow one the badge admits it with a speed mark rather than hiding it.
  **The badge text** (since 1.89) is `zeeLineText`: `TW <change> · <progress>` plus `?` for a
  challenge, e.g. `TW -2 · full speed`, `TW 0 · ½ speed?`, `TW +5 · +80 flat?`. Progress is a
  *share* of Zailing Speed, in words, because the script does not read your ship; a level the wiki
  records ("set to 5") prints as `=5` and a bare direction as an arrow, never as a number.
  **Option badges** (1.89): with a zee card open, every `.branch__title` whose title is one of that
  card's options gets the same text (class `fl-ux-zee-option`, flag `flUxZeeOption`, drawn by
  `zee-card-ratings` itself, so its switch covers both), ★ on `bestZeeLine`'s choice. Gated and
  piracy options are badged but never starred. Titles match through `carouselMatcher`; every
  option title in `ZEE_CARDS` was checked against its card page's Option list on 2026-11-24.
  Passing a Lightship's two "Stop and exchange news" options share a title with different
  numbers, so that title gets no badge -- `zeeOptionFor` refuses an ambiguous match.
  **Options the table lacks are read off the wiki at runtime** (1.89, `zeeWikiLoad` /
  `zeeWikiParse`). A branch title on an open zee card that matches *no* table option makes the
  browser fetch the card's page (following a `{{Disambig}}` only to embedded pages whose
  `location` is the Unterzee), take its `OptionN` list, and fetch the pages of just the options
  the table does not carry, through the same `api.php?...&origin=*` route as `resolveWikiLinks`.
  Each page is parsed for its challenge, gates, and per-section (success / rare / alternative /
  failure) Troubled Waters and progress; the result is cached per card in `sessionStorage`
  (`fl-zee-wiki-options`) and badged `wiki TW … · …`, never starred, its tooltip naming the page
  and saying it was not checked by hand. The parser was run over all 236 zee option pages on
  2026-11-24: of the 228 comparisons with `ZEE_CARDS` 223 agree; the rest are the Lightship
  shared title (an artefact of comparing both rows), the diving-bell (wiki: progress wiped; table:
  none), two retired options, and **A Giant Angler Crab's "Pursue it to its spawning grounds"**,
  whose page lists no Troubled Waters on a success where the table has +2 -- left as it is, to be
  settled in-game. The table always wins where it has the option; the wiki only fills gaps.
  Inside that rule sits one exception, and it is there to avoid *understating* a cost, never to
  invent one: a **Luck** option is ranked on its expected value, because that is the only case
  where the wiki gives both outcomes and the odds. A Spit of Land's island stop buys a point on a
  success and costs eight on a failure; ranked on the -1 it advertises, the badge talks you into
  the worse half of the card. A stat challenge gets no such treatment -- the difficulty depends on
  your stats, which this script does not read -- so it keeps its success value, and the badge's
  `?` is what says so. `twFail` exists only on the thirteen Luck options that have a numeric
  failure; don't spread it.
  Two more rules are load-bearing. `bestZeeLine` **ignores every option behind a `need` or behind
  piracy**, because a badge quoting a line you cannot take is worse than no badge; a card with
  nothing else falls back to the best gated line and returns `gated: true` so the caller can say
  so. And `zeeHasBetterGated` is the complement -- the marker means "there is something cheaper
  here that I refused to promise you", which is the whole story of The Killing Wind (a bad coin
  flip, unless you have a Zubmarine).
  The Fruits of the Zee gate is now the **fully tightened** kind, both halves captured
  verbatim in-game (2026-09-03):

  > on the island — *"It's ‹name›! Welcome to Mutton Island, delicious friend!"*
  > mid-dive — *"It's ‹name›! Welcome to the Royal Approach, delicious friend!"*

  Note the game writes the second with a lower-case "the" where the wiki writes
  `location = The Royal Approach`; `normalizeName` is what makes those the same string. With
  both known, `fotzWhere()` returns **three** answers rather than two — `'yes'`, `'no'`,
  `'unknown'` — and `'no'` is what the captures bought. Until then the gate could only ever
  confirm, because refusing on an unverified list risks blacking the feature out in the very
  place it exists for; now a greeting that names somewhere else clears every badge, exactly as
  `SPITE_AREAS` does. `'unknown'` (no greeting readable at all) still falls back to the card
  table as the only scope, with `Old Wounds` and `Easy Pickings` sitting that case out. One
  escape hatch survives inside `'no'`: an unmistakable dive hand outranks the list, so an area
  nobody has visited yet cannot black the feature out either.
  The second capture bought something else, and it is not a gate at all. A depth you set by
  hand lives in `sessionStorage` for the whole tab, so the moment you surface it is not stale
  but **wrong** — the next dive starts at 1. `forgetStaleDepth()` throws it away on leaving the
  Royal Approach, which is a thing that could not be detected before, and the badges go back to
  showing the range. It acts only on a greeting it can read: an unreadable one means "no idea
  where you are", which is not grounds for discarding anything.

  The zee **area gate is deliberately weaker than the Spite one**: `SPITE_AREAS` rests on a
  greeting captured verbatim in-game, while `ZEE_AREAS` is a *guess* at what the same greeting says at zee,
  assembled from the wiki's region names. So `inZee()` only ever confirms -- it never returns
  "definitely not at zee" -- and exactly one card leans on it: `strictZee` on **The Sound of
  Wings**, which is the one name Fallen London deals in eight other places. Everything else is
  scoped by the card table, the way `spite-card-ratings` started out. Capture a greeting from a
  real voyage and this can be tightened the way `SPITE_AREAS` was.
  The `zailing` panel is the reference half: routes and what they cost in actions per ship, Zee
  Peril per region, the Troubled Waters ladder and the six zee-threat/black-card pairs, the
  **ports** table, the three winds, your current hand ranked, and the whole card table with a live
  text filter.
  `zee-map-regions` is the map half, and it draws no badge. Each destination label on the Unterzee
  map gets a line such as `Stormbones · 110` under its name; there is no panel of its own, since
  the Zailing panel already holds these numbers. Labels are found by
  `.leaflet-container--unterzee .leaflet-tooltip--fbg__name > div`, captured at both minimum and
  zoomed-in levels with identical label names, and the unterzee class is what keeps the London
  map out. **The map has two modes and only the classes hold in both.** Setting a course at zee,
  destinations have `cursor: pointer`; opened anywhere else just to look, every label has
  `cursor: grab` and `--landmark`. A destination is a label with `--destination` or `--district`.
  The Cumaean Canal and Station III have neither, and `visitable-island` is no use: the Canal has
  it and locked Irem does not.
  The regions are only in the map's canvas, so `ZEE_MAP_DISTRICTS` carries the six labels that are
  not a `ZEE_PORTS` display name, read off the wiki's region wheel, and every other label is looked
  up in `ZEE_PORTS`. Abbey Rock's label has not been captured, because its unlock was unmet; its
  name is the one `ZEE_PORTS` uses. A multi-region port (the Lifeberg grounds) gets no line.
  Tested in-game in 1.80 (2026-11-02): a line shows below each destination.
  Since 1.81 a **safe port** gets an anchor after the peril (`Home Waters · 100 · ⚓︎`), drawn
  exactly where the label's `ZEE_PORTS` row has `safe: true`: an unsafe dock (`false`), a hunting
  ground (`null`) and an unknown label all go without, so a missing anchor claims nothing. The
  anchor is a shape, not a colour, and carries U+FE0E so phones draw the text glyph rather than a
  blue emoji. A district label reaches its dock through `ZEE_MAP_DISTRICT_DOCKS`, which lists only
  districts that stand for one dock. The two that do not are given a `safe` outright in
  `ZEE_MAP_DISTRICT_SAFE`, on the player's call (2026-11-05), not the wiki's: The Elder Continent
  safe (most of its docks are), Void's Approach not (true most of the time).
  **Not verified in-game:** whether Abbey Rock's label really reads that, since its unlock was unmet;
  and whether the anchor renders as a plain glyph (not a coloured emoji) on mobile.
  `ZEE_PORTS` replaced the old `ZEE_SAFE_DOCKS` list, and the reason is the `safe` field: it is
  **three-valued on purpose**. `true` is a dock that wipes Troubled Waters and every zee-threat;
  `false` is a real dock that resets nothing (Port Cecil, Godfall, Irem, Gaider's Mourn,
  Tanah-Chook); `null` is one of the four hunting grounds, which are not docks at all. Fold the
  last two into one boolean -- or leave the cell blank for either -- and the table starts selling
  a crocodile hunt as a harbour. Rows also carry `unlock` (what has to be true before the
  destination shows on the map, `null` for the three that need nothing), `how` (how that quality
  is come by, from the guide's *Discovering locations* prose), `fate`, `once` for the one-time
  storyline destinations, and `regions` as an array, because the lifeberg grounds drift through
  three of them and are listed under each -- the same thing the card table does with a card drawn
  in several regions. One conflict in the source is recorded rather than resolved: the guide's
  table shows Port Cecil and Tanah-Chook with an unsafe cross while the hidden sort key on those
  two cells reads `safe`. The cross is what is in the table and the note on both rows says so;
  a player who docks at either should report which it actually was. The filter matches
  `row.dataset.zeeSearch` rather than `textContent`, so a term can hit an option the collapsed row
  does not show, and it hides a region heading whose rows have all gone.
  Note the three badge features can never collide on one card -- no name is in more than one
  table, and a test asserts it -- which is what lets all of them take the card container's
  top-left corner.

  `port-carnelian` is the fourth badge feature, and the first that badges **no cards at all**:
  *Port Carnelian (Guide)* states outright that the governorship deals none. So it walks
  `.storylet__heading, .storylet-root__heading` (the storylet in the list and the one you have
  opened, the same two selectors `wiki-links.js` uses) and `.branch__title` (the options inside
  it, the selector `fotz-supplication` already walks).
  **The guide's shape is not the game's shape**, and getting that wrong made the feature draw
  nothing whatever on its first outing (fixed 2026-09-10, from a capture of a real term). The
  port has a **single** storylet -- *Matters of State*, wiki ID 194331, location Heartscross
  House -- and every row of the guide's table is an **option inside it**. So the names the guide
  calls storylets arrive on `.branch__title`, while the guide's own branch names appear only
  once one of the two split storylets has been opened, by which point *that* is the
  `.storylet-root__heading`. Either kind of name can therefore turn up under either selector.
  `pcHeadingSpec(name, here)` is the answer: it tries `lookupPcStorylet` then `lookupPcBranch`,
  and both selectors run through it. No name is in both tables, so which lookup wins is never a
  judgement call. It is pure -- name and gate in, badge description out -- and the gate is
  passed in rather than read, so the whole thing can be asserted on without a DOM. `pcRatings`'s
  `attachBadge` value carries `@here` / `@?` alongside the name for the usual reason: the gate
  is an input to the spec, so a `strict` row suppressed while the greeting was unreadable would
  otherwise keep its flag and never redraw once the greeting turned up.
  Six options of *Matters of State* are **not** in the guide's table and so are deliberately
  unbadged -- Make for your ship while the citizenry sleeps, The sword falls, Accept a visitor,
  Take a break from governorship to hunt for treasure, Inspect the records for mentions of the
  Sixth Coil, and the Ambition Nemesis one. The guide prices none of them; badging them would
  mean inventing figures.
  It owns a **second** class/flag pair,
  `PC_BRANCH_CLASS` / `PC_BRANCH_FLAG`, precisely so the two branch features can decorate one
  heading without either clearing the other's badge — `attachBadge`'s flag is per-feature, and
  this is the first time two features have actually shared a selector.
  `PC_OPTIONS` is one entry per **row of the guide's option table**, 29 of them, and it is the
  only place corrections go. Each carries the guide's `net` **and** the three currency changes it
  is made of (`sd`/`sh`/`il`), which looks like duplication and is not: a test checks the two
  against each other, and a transcription typo in either is invisible in game until a whole
  26-action term has been spent on it.
  **`either` is the field that matters most.** Two rows — A stroll through the Blue Bazaar and
  Inconvenienced — pay 10 or 15 of *one* of the two currencies, the game's choice rather than
  yours. Folded into `sd` and `sh` they would read as that much of *each*, which would make them
  the two best rows in the table by a distance. So they are held apart, `pcNet` counts them once,
  and `pcChangeWords` says "Striped Delights OR Silver Horseheads" in words.
  **Imperial Legitimacy is this activity's Troubled Waters**, and the badge is built around that.
  Nine of the rows are worth exactly +5, so the net alone separates almost nothing; what does
  separate them is whether that +5 was paid for out of the number that, at 0, ends the term at
  once with no rewards and a trip back to the Foreign Office. So every badge says what the
  option does to Legitimacy **twice** — once as a mark and once as a colour — and the mark is
  the one that has to carry it (see the colour rule under *Conventions*). `pcLegitMark` gives
  `PC_LEGIT_SPEND_MARK` (`▼`) to a row with `il < 0`, `PC_LEGIT_GAIN_MARK` (`▲`) to one with
  `il > 0`, and nothing at all to a row that leaves Legitimacy alone; the two are told apart by
  **shape**, so a badge is complete with every colour stripped off it.
  The four Time 12 endings gain nothing and *spend* a currency, so they carry
  `reset` and a `net` of **null** rather than 0 — collapsing them onto 0 would rank them
  alongside A summons from the Smouldering Herald, which genuinely nets nothing — and they are
  labelled `cash out` instead of scored, the way the trophyless Spite cards are.
  `pcPaint` is **not a ladder** — and it used to be one, running up the tail of the Spite ramp
  by net, which was the wrong call twice over. It spent the badge's one colour channel on the
  number that varies *least* (nine identical +5s given nine shades reads as a ranking that is
  not there), and it made a distinction the reader must name out of hue alone. It now returns
  the colour **and the ink** for what the option does to Legitimacy: `PC_COLOR_LEGIT_SPEND` a
  warm brick red, `PC_COLOR_LEGIT_GAIN` a teal-leaning green (the blue-yellow separation the
  colour rule asks for), `PC_COLOR_NEUTRAL` a light blue for the rows that leave Legitimacy
  alone, and `PC_COLOR_END` a deep slate for the four endings, which are Legitimacy-*irrelevant*
  rather than neutral and read `cash out` rather than a number. The light blue is a **light**
  background, so it ships `PC_INK_NEUTRAL` with it — white on it is not legible, the same lesson
  as `DEPTH_INK` — and the dark three leave `ink` undefined so `makeBadge`'s white stands.
  The palette test is in two halves: that every Legitimacy row still says which way it went with
  the colour ignored entirely, and that each colour clears 4.5:1 against the ink it is actually
  given, in both directions.
  A storylet the guide splits in two (Within their rights, A plea for pardon) is badged with the
  **better** net by `bestPcOption` and keeps **both** branches in its tooltip, because the losing
  branch is not a trap — it is how Imperial Legitimacy is bought back, and it is the right move
  when Legitimacy is low. Open the storylet and each branch is badged in its own right.
  The gate, `PC_AREAS`, stays the **weak** kind, like `ZEE_AREAS` and unlike `SPITE_AREAS`:
  `inPortCarnelian()` only ever confirms, and the option table stays the real scope. The
  greeting itself is now captured, though (2026-09-10): it reads *"Welcome to Heartscross House,
  delicious friend!"* -- the governor's **seat**, not the port. `PC_AREAS` originally listed only
  "Port Carnelian", which is what the **zee map** calls the destination and what the greeting
  never says -- the very split `ZEE_PORTS` already records with `as` -- so the gate could not
  fire and both `strict` rows stayed dark for a whole term. Both names are listed now, since the
  capture is from the seat screen and nothing promises every screen of a term greets you the
  same way. Exactly two rows are `strict` and wait for that confirmation — **His Amused
  Lordship**, which the wiki files as `His Amused Lordship - 2` and so is proof something else
  owns the plain name, and **Inconvenienced**, one ordinary English word.
  `pcKeys` tolerates a leading `"…: "` on a heading, because FL prefixes a storylet inside a
  named activity ("Fruits of the Zee: Supplication on the Shore") and nothing has confirmed
  whether it does the same here. It can only ever *tolerate* a prefix — the remainder still has
  to match exactly — so it cannot widen what matches.
  **The endings are a calculator, not a label** (added 2026-09-10). `cash out` said what the
  four Time 12 rows *do* and nothing about which one to take, and the whole term is played for
  that choice. So each now carries what cashing out would pay you **right now**, in Echoes,
  off your own Striped Delights and Silver Horseheads. `PC_CASHOUTS` is one entry per ending,
  transcribed from the four **ending pages** rather than the guide's table, and `pcCashout`
  is the usual pure function: a row and a purse in, a payout out.
  Three rules hold it up. **Bankers' rounding** — `pcRound` takes a half to the nearest *even*
  number, which is the wiki's stated mechanic and is what makes 105 and 176 the figures to aim
  at. The cross-check is `PC_TIERS`: the guide's tier table was written from the same mechanic
  by somebody else, and every row of it comes back out of the formula except **35**, where
  35/70 is exactly a half and bankers' rounding pays the dear item only from 36. Three rows of
  that same table (176, 316, 385) are reachable *only* under bankers', so the calculator rounds
  bankers' and the dissenting row is named in the comment and in the test rather than rounded
  around quietly.
  **A faction Favour is worth 0 Echoes and carries `PC_FAVOUR_MARK` (`❖`) instead**, and is named after
  the badge like every faction result (`25E ❖ · Favours: Society +1`).
  `Favours: Society` and its siblings are story qualities capped at 7, not items: nothing buys
  one, and the wiki's occasional ~4 Echo figure is notional. Pricing them would let a fixed
  reward out-rank a real cash-out on a number nobody acts on. Tribute gets the same treatment
  for the same reason — a story quality with no market price — listed, with the guide's "about
  12.5 Echoes" quoted as the estimate it is, and left out of the total. Both are marks and
  words, never colour.
  **A Favour in High Places is not one of those**, despite the name: it is an ordinary
  Influence item the Bazaar buys at 12.5, so it is priced like any other item and carries no
  mark. The `favour` field means the capped story quality and nothing else. The first cut of
  `PC_CASHOUTS` had this backwards and priced the item at 0, which took Honoured with a State
  Dinner from 25 Echoes to 0 — the kind of error a badge states confidently and a term pays
  for.
  **A figure nobody has read is not a zero.** With no reading the two currency endings keep the
  old `cash out` label, while the two that pay a fixed reward are still priced (a Cellar of
  Wine is 12.5 Echoes whatever your purse holds); a reading over `PC_FRESH_MS` old is marked
  `PC_STALE_MARK` (`?`) rather than hidden or used silently, because every action of a term
  moves both currencies; and at the Society cap of 7, Honoured with a State Dinner pays **no**
  Society favour, which the ending page states and which is a different claim from paying one
  you cannot hold.
  The plumbing is the festival's, reused rather than rebuilt: `PC_QUALITIES` off the Myself tab
  into `PC_CACHE_KEY` by `bankPcQualities`, which asks the tab reader for the Myself tab
  (`wantTab('myself', bankPcQualities)`), and `pcPurse()` memoised on a `pcGen` counter with
  the age **bucketed** into the key — a raw timestamp there would rebuild every badge on every
  mutation for ever. The purse is in `attachBadge`'s `value` for the same reason the gate is:
  an ending's badge *is* your Delights, so a badge drawn before the reading landed has to
  redraw when it does; the tab reader's `tabsChanged` rescans after anything is banked, since
  banking mutates nothing in the page. `pcMaybeRefresh` asks for an automatic refresh only when an
  ending is actually on screen (`spec.cash` says so), only when the reading is stale, at most one a
  minute (`tabDue`), and never when the auto-refresh toggle is off.
  The `port-carnelian` panel opens on that calculator — the purse, the four endings priced with
  the best one marked **in words** as well as in the accent, and the next rounding step — over
  the same Refresh / auto controls the other two panels carry. Then the reference half: how to
  unlock and reach the posting, the rules a term is played by, every option grouped by the Time
  Passing window with the same live text filter the Zailing panel has (on
  `row.dataset.pcSearch`, so a term can hit a requirement the collapsed row does not show),
  what each currency cashes in for, `PC_TIERS` with the two rounding steps worth aiming at (105
  and 176) picked out in the accent and a **D** / **H** letter against the step each of your
  two currencies is standing on, and the strategy. It has **no "your hand, ranked" block** —
  there is no hand here; the storylet list is the hand, and it is already badged.

  `scientific-voyages` is the fifth, for the Dilmun Club's **Voyages of Scientific
  Discovery**, and it is the first that has to work out **which of three places** a heading
  belongs to before it can say anything. `VSD_OPTIONS` is one entry per row of three
  different sources: the guide's Preparatory Research and Organise your Research tables, and
  the *Expedition Progress* table on each of **Bullbone Island**, **Corpsecage Island** and
  **Grunting Fen** — the guide transcludes those three rather than restating them, so the
  island page is the source either way.
  **The badge is pages, coloured by kind** (AN / CN / TN), because that is the only question
  these screens ask: you sail to one island for one kind, and at every Orthos band you are
  choosing between the action that pays it and one that pays goods. Those two **cannot be
  ranked against each other** — it would need an exchange rate between pages and Echoes that
  nothing supports — so a goods action is **labelled** with its `headline` rather than
  scored. `vsdPages` returns **null**, not zero, for such a row: "pays no pages" and "pays
  zero pages" are different claims, and a `+0` on the action that hands you 860 Shards of
  Glim reads as the second. On the Organise screen the problem does not arise, since
  everything there is priced, so those rows carry the guide's pence per page and
  `VSD_BEST_PER_NOTE` is **derived** from the table rather than asserted.
  **The Luck rule is `zeeTwScore`'s, and it matters more here.** The three end-of-visit
  gambles state both outcomes and the odds, so they are ranked on expected value: *Cut it
  fine* advertises twice the pages of *Tarry a little* and is worth `1.5` against `9.5` once
  the 70% chance of losing five of every type is counted. Ranked on the advertised half the
  badge would talk you into the worse action at the one moment a voyage is over. The `≈` and
  the `?` on the badge are what say the number is arithmetic rather than a promise.
  **The disambiguation is this feature's real work.** *Time to go*, *Tarry a little* and *Cut
  it fine* are on all three islands and pay a different page on each; so are the storylets
  named after their islands, which are also **area** names. `vsdDisambiguate` therefore
  returns **null rather than a guess** — a badge naming the wrong island's currency a third
  of the time is worse than no badge — and `vsdIslandHere` has two ways to answer: the
  greeting, and failing that the `.storylet-root__heading` on screen, which is on the very
  page the branches are and names its island. The badge's `attachBadge` value carries the
  island as well as the name, so the same heading on two islands is two different badges.
  `VSD_AREAS` is the usual confirm-only guess. **`strict` is kept narrow here on purpose**,
  and the first cut had it wrong: it was on 22 of the 47 island rows, including the
  distinctive ones, which would have blacked the feature out on the storylet **list** — where
  nothing is open to resolve the island and the greeting is an unverified guess, and where
  the badges are most use. It is now the ten ordinary English phrases only (`Time to go`,
  `Tarry a little`, `Cut it fine`, `Looking up`, `Making money`, `Search the island`, `Do a
  survey`, `Catch some`, `Go searching`, `See what you can dig up`), pinned **by name** in
  the test. Storylet headings get a list of their own, `VSD_STRICT_STORYLETS` — the three
  named after their island plus `Up the Hill` — rather than "any branch of mine is strict",
  which would have gated `Sparkling around the Copse` on the one ordinary option inside it.
  This is now the **third** feature on `.branch__title`, which is what the sibling-run
  clearing in `attachBadge` was written for; `choice-scientific-voyages.test.mjs` drives all
  three at once.
  The `scientific-voyages` panel is the reference half: what the Dilmun Club wants before it
  will sponsor you, a per-island table of pages/region/EPA with each island's own kind picked
  out in its colour, every action grouped by phase and island with the usual
  `dataset.vsdSearch` filter, and the guide's three "most preparatory research" plans. **The
  Fleet of Truth deliberately is not in `VSD_OPTIONS`** — the voyage adds it to your zee deck,
  it is already in `ZEE_CARDS`, and no name may be in two tables.

  Three more, added 2026-09-17, card-and-storylet markup with **no panel**, and the first features
  filed under a zee port rather than London. **Time Passing at Hunter's Keep** (`hunters-keep`,
  `HK_OPTIONS`, `HK_WINDOWS`) and **Time Passing on Mutton Island** (`mutton-island`, `MI_OPTIONS`,
  `MI_WINDOWS`) are two carousels on ONE progress quality, *Time Passing in the Southern
  Archipelago*, and they share no storylet, so each answers only for its own. On both, progress is
  the one thing that does NOT vary — every option is +2 CP on a success and +1 on a failure — so the
  badge is the option's **payout**, `?` for the challenge in the way and the menace a failure costs,
  and the flat progress is stated once in the rules line. Hunter's Keep marks with `★` the fifteen
  options that need *Hunter's Insight*, which only a finished cycle gives; Mutton Island says
  `reset` in words on the seven lines that end the cycle, since Time Passing is the island's whole
  clock. A storylet heading carries the window it opens in (`Time Passing 7–9`). Both tables came
  from the guides with every storylet and option page parsed as the cross-check, and the pages win
  where they disagree: the guide files *The voice of the wind* as a storylet and its page makes it an
  option of *The Mutton Island Wind*, and *Follow the Ecstatic Venge-Rat* is on the storylet page and
  in no guide table at all — both carry `guide`. The plain *Prepare yourself* is Hearts' Game's, so
  Hunter's Keep files its own under the wiki's *Prepare yourself 1* with the plain title an alias.
  **Venderbight** (`venderbight`, `VB_OPTIONS`, `VB_WINDOWS`) badges the tomb-colony's own deck at
  *Ambition: Nemesis* 11–14 — the hand, the opened card and its options — with the Nemesis change
  points a success pays, the hand ranked by that and then by the stat CP a progress-free line gives
  (the whole difference between *Not quite silence*'s two options). The two options that pay one of
  two things at the game's choice with no odds stated (*Carouse with the dead*, *Snatch a bat out of
  the air!*) are written out as that choice and ranked at what they **guarantee**, never at the
  better half. *A woman of sinister repute* is a storylet, not a card, so it is badged where it
  stands and kept out of the hand; *Far from home*, the autofire card that replaces the deck at
  Nemesis 15, is left out. Each of the three gates the handful of its names that are ordinary
  English (`HK_STRICT`, `MI_STRICT`, `VB_STRICT`) on its own area's greeting, confirm-only — and
  Mutton Island's is the one greeting of the three already captured in game, the same string
  `FOTZ_AREAS` rests on, which a suite pins.

  Five more, added 2026-09-17, the Mid Zailing shelf, card-and-storylet markup with **no panel**.
  **Pilgrimages in Godfall** (`godfall`, `GF_OPTIONS`, `GF_PROGRESS`): the 16-action pilgrimage through
  the Shattered Citadel. One currency runs it, St Stalactite's Favour, so a Pilgrim's Path option shows
  the Favour a success pays and an Oblation shows the goods AND whether they are bought with Favour or
  taken free — the pair on each Oblation is worth the same by the guide's own finding, so the badge's
  job there is to say which side of the trade you are on. `▼` is what is spent, `▾` what is only
  required (the bats and the bagpipes come home). The ending's arithmetic lives in four constants
  (`GF_FAVOUR_ECHOES` 3.5, `GF_OBLATION_ECHOES` 2, `GF_ABSINTHE_ECHOES` 0.5, `GF_TITHE_BOTTLES` 28) and
  the suite pins that they agree: 7 bottles a Favour, 4 an Oblation, and the 28 held back are the
  guide's "tithe of 14 Echoes". The Evolution option on each Oblation is left out.
  **The Maze-Garden** (`maze-garden`, `MZ_OPTIONS`): the labyrinth deals its own undiscardable deck, so
  this badges the hand too. Two qualities at once: Awakening..., which is the pay, and Perambulating...,
  which is the clock — and the badge carries the Perambulating **only when it is not the usual +4**
  (`MZ_PER_DEFAULT`), because the exceptions are the whole point. The hand ranks by Awakening, then by
  the least Perambulating, which puts DISCERN's *Select a head from the pile* (+7 for +2 of the clock)
  above every other +7, as the guide says it should be. The six trades at the end carry cost, count,
  the item's own price and the Echoes per change point, and the suite recomputes the rate from the parts.
  `(garment)` is a new `CAROUSEL_PLACEHOLDER` entry. PARTAKE's *Allow your (garment) to join in* is
  **one row labelled with both readings**, because two different options share that title and only
  Awakening tells them apart; HARVEST's Fate option and TRANSFIGURE's ushabtiu line are labelled
  `unrecorded` rather than scored.
  **Polythremic Promenade** (`promenade`, `PP_OPTIONS`): the Polythreme Streets deck plus its storylets.
  Every badge carries BOTH ALLURE and COGNISANCE, since nearly every card raises one and lowers the
  other and a lone `+12` reads as twice the progress it is; the hand is ranked on the two added
  together. Payouts carry the guide's value and Echoes per action, and the suite pins that the second is
  the first over the promenade's twelve actions. The two exchanges pay 22 **or** 12 on a Sartorial
  Cooperation check, so both halves are written out. One row follows the guide over the page and says so
  (`So that's who he is`, whose page lists only the +12); the storyline conclusions are left out.
  **Port Cecil** (`port-cecil`, `PC2_OPTIONS`, `PC2_WINDOWS`): the 14-action tide carousel. High Tide's
  six options all give a flat +3 CP to their faction, so the badge prices the goods at the guide's three
  tiers (2.00 / 3.00 / 3.20) instead. Low Tide is left as a **formula** — `Miners +1+Prep`, `Cats
  +Recep` — because your Receptivity and Preparations are on no page this script reads, and the tooltip
  says so. The four Perigee endings are labelled by the standing they need, never ranked: all four pay
  one item worth 12.50 and three worth 2.50. *Check the lay of the land*, a free action the guide's
  table has not got, comes off the storylet page and carries `guide`.
  **Hunting the Beasts of the Zee** (`zee-beasts`, `ZB_OPTIONS`, `ZB_APPROACH_NAMES`): the first feature
  whose STORYLET is named for the quarry, so the seven headings the game can show (plus the wiki's
  placeholder title) are aliased onto one canonical `Approaching the Zee-Beast` through
  `ZB_STORYLET_ALIASES`, and `(Zee-Beast)` and `(Zee-Beast Location)` join `CAROUSEL_PLACEHOLDER` — the
  only two entries there with capitals, which the pattern needs. A hunting action shows the Pursuit a
  success and a failure make (*Take a risk* is the only one that goes backwards); the two Elusiveness
  lines show what they take off and why that is worth an action. **No difficulty is ever claimed**: the
  checks scale with Elusiveness of your Quarry and Zee Peril, neither of which is readable, so the
  tooltip gives the rule (Zee Peril, Zee Peril + 75, or the guide's logistic 4-to-14) and the badge a
  plain `?`. The Lifeberg's three regions are one hunt row and one kill row naming all three.

  **Piracy** (`piracy`, `PIR_OPTIONS`, `PIR_REGIONS`, `PIR_STASH_PORTS`): the two storylets that are
  piracy's own — *Matters Piratical*, the flag and the bounty desk, and *The Citadel within the
  Citadel* at Gaider's Mourn, which is the shop. An exchange badges its price in Stashed Treasure and
  the Respected by the Corsairs it pays (`Candles ×5 · −1,250 · Respected +1`), and the suite checks
  the two agree at 1,250 treasure a change point. Everything on Matters Piratical is a switch rather
  than a payout, so those badges say what the switch does — and that **lowering the colours costs three
  actions** against the one it took to raise them, which is the only number there that can surprise
  you. **It deliberately owns no card name**: *A Message in a Bottle* and *Cornering the (Bounty) at
  Last* are `zee-card-ratings`'s, and the regional plunder, chasing and bounty tables hang off the
  Matters Piratical heading's tooltip instead. `(Bounty)` is in `CAROUSEL_PLACEHOLDER`, because the
  game puts the quarry's name there. The guide's treasure-port table disagrees with the *Directions to
  a Hidden Stash* quality page, and the page wins — `PIR_STASH_PORTS` is its eight levels.

  **Irem** (`irem`, `IRM_OPTIONS`, `IRM_FUTURES`): the Loom, ten futures and the thirty passages
  between them. A passage badges **where it goes and what it spends** (`A Silvered Future · Sinewy
  ×2`), and taking one resets all three Warps. The claim the feature exists for is the derived one: a
  future's own three cards pay only some of the three warps, so eight of the thirty passages can only
  be opened with a card **carried in from elsewhere**, and those are marked `▾ smuggle` while the
  storylet heading counts them (`Bombazine here · 2 of 3 exits need a smuggled warp ▾`). That is
  cross-checked against the guide's suggested roads, which name the same legs in words. *A collapsed
  passageway* is badged `never opens`, because its page says it is ruined for everybody — the guide's
  map leaves it out rather than saying so. One disagreement went the page's way: *Walk around the
  block* is Silken ×1, not the guide's ×2.

  **Khaganian Intrigue** (`khaganian-intrigue`, `KH_OPTIONS`, `KH_AGENTS`, `KH_OPPORTUNITIES`): Khan's
  Heart, its seven quarters, *False-Dawn* and *Begin an intrigue*. A progress option badges the
  Infiltrating a success pays **and the hours it is offered in** (`Infiltrating +10? · Time 1–4`),
  because Current Time in the Khanate is a 12-action clock that moves under you; an intrigue start
  badges the Infiltrating the scheme will need and what it finally pays. Two titles are rewritten by a
  quality and are carried as **aliases, not wildcards**: *Expand your network: Recruit (Agent)* has ten
  (Airs of the Khanate) and *An opportunity: (Opportunity)* eleven (An Opportunity in the Khanate) —
  wildcarding either would let it answer for one of the five other options that begin "An
  opportunity:". Two pages beat the guide: *Direct your network* pays Infiltrating 5 and ten
  Well-Placed Pawns, not the usual ten, and the Crackling Device costs 60 coinage and 3,000 slivers,
  which the guide does not price. Both tooltips also carry the guide's higher A Player of Chess
  recommendations (13 and 12) beside the pages' certainties (12 and 11). *Explore the canals in a
  water-taxi* is two options under one title and is one row that names both.
