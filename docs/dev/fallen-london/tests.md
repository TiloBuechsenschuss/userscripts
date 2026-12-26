# Fallen London: test suites

What each suite pins, and when to extend it.

> Split out of [`AGENTS.md`](../../../AGENTS.md) on 2026-12-13, word for word. "Above", "below" and "this file" may
> refer to text that now sits in a neighbouring file; search `docs/dev/` for the name.

- `tests/choice-crowds-of-spite.test.mjs` — asserts `choice-helper.js`'s Crowds of Spite
  ratings against the wiki guide's table, plus the traps that would silently break the badge:
  name matching squashes punctuation (`A... pickpocket?`, `A Constable!`, `The Rat-Catcher`)
  without colliding two cards; `headingName()` ignores a `wiki-links.js` "W" already inside the
  heading *and* any `.fl-ux-badge` (so a future feature's badge needs no change there); and
  re-attaching to a container React has reused for a different card redraws the badge rather
  than leaving the old rating (or, for a card outside the area, clears it). It also pins that
  the two trophyless cards get a word rather than a `+null`, that the dagger marks exactly the
  two inferior-skill-table targets, and that two features badging one element don't clobber each
  other's flag. It also drives the **area gate** through a settable greeting: Spite in, a
  recognised elsewhere out, an unknown or unreadable area still in (the permissive direction),
  and a badge drawn in Spite actually coming off when you leave. Extend it whenever you touch
  `SPITE_CARDS`; a new feature with its own pure logic gets its own `choice-*.test.mjs` (or, for
  a UX Enhancers feature, `ux-*.test.mjs`) beside it.
- `tests/choice-zee-map-regions.test.mjs` — pins the region and peril line on the zee map: every
  destination label in the captures has the right line in both map modes, a landmark and an unknown label have none,
  the scan is idempotent, and switching the feature off removes the lines.
- `tests/choice-zailing.test.mjs` — asserts `choice-helper.js`'s Zailing feature. Two
  halves. The first is the transcription: the routes, the Zee Peril per region, the eight black
  cards, that every zee-threat names a card that actually exists, and the handful of numbers a
  voyage is planned around (Your False-Star's free -5, the Giant of the Unterzee's flat 80, the
  Snares' slow line, and A Spit of Land's -1, which is pinned *because* the guide's table says
  -2). It also pins that no name is in both `ZEE_CARDS` and `SPITE_CARDS`, which is what stops
  two features drawing in the same corner. The second half is the ranking, and it is the part to
  extend before touching `bestZeeLine`: cheapest Troubled Waters first with progress as the
  tie-break, the expected-value treatment of Luck options with its arithmetic pinned outright,
  gated and piracy lines never quoted, and a card with nothing else admitting `gated` rather than
  going quiet. Then the badge marks, the two prefix-matched bounty cards, the `strictZee` gate in
  all three greeting states, and redraw-on-reuse (React hands the next card the same container).
  The option badges: one ★ per card and it is `bestZeeLine`'s, the starred text equals the card
  badge's, gated lines never starred, the shared-title refusal (and that Lightship is the only
  card with one), and the whole `zeeCardRatings` walk against an opened card on a stub page whose
  elements implement `after()`. The wiki reader: `zeeWikiParse` on real pages' wikitext (a
  challenge, a sign-less Loss, a Fate option with a blank failure, a Luck flip whose failure sets
  a level and takes progress, "(Zailing Speed)" as full speed), and the fetch round trip against
  a stubbed `fetch` -- only the missing pages asked for, once; a disambiguation followed only to
  its zee card; and an unreachable wiki leaving the option silent.
  It also pins `ZEE_PORTS`: the nine safe docks as a list (so a tenth cannot appear by accident),
  the three-valued `safe` field with one row of each kind, the two Fate-locked destinations, the
  recorded Port Cecil / Tanah-Chook conflict, that every port names a region `ZEE_REGIONS` knows,
  and that the regions with no safe dock at all are derived rather than hard-coded.
  It also builds the whole panel, the way `ux-factions.test.mjs` does, since that is the only way
  to catch a typo in a few hundred hand-built nodes -- including that a multi-region card is
  listed under each of its regions while an everywhere card is listed once.
- `tests/choice-port-carnelian.test.mjs` — asserts `choice-helper.js`'s Port Carnelian
  feature. The transcription first, and the cross-check that makes it worth carrying twice: the
  guide's Net column against the currency changes it is the sum of, row by row. Then the rules a
  plausible tidy-up would quietly invert — that `either` is worth its figure **once** and only
  the two rows the guide marks use it; that the four Time 12 endings have a `net` of null rather
  than 0, so they cannot be ranked alongside the row that really does net nothing; that the
  Legitimacy mark is on the rows paid for out of Legitimacy and off the ones that are not; and
  that no two of the nets this table actually pays share a colour (the "adjacent steps differ"
  check would pass through a real collision — see the Fruits of the Zee palette). Then the
  two-branch storylets: the badge takes the better net, the tooltip keeps both, and each branch
  badges in its own right. Then name lookup, including the `"…: "` prefix tolerance, and the
  gate in all three greeting states with the two `strict` rows pinned by name. Then the shape of
  the screen itself, which is the bug that made this feature draw nothing at first: that
  `pcHeadingSpec` resolves a guide storylet arriving as an **option** and a guide branch arriving
  as a **storylet**, that the container *Matters of State* and the six options the guide does not
  price are left alone rather than guessed at, and — over a stub of the captured markup, run
  through the registered `port-carnelian` pass rather than its pure parts — that a real screen
  comes out badged option by option and that a `strict` row redraws when the greeting arrives
  instead of keeping its flag. It also pins that no Port Carnelian name is in `ZEE_CARDS`,
  `SPITE_CARDS` or `FOTZ_CARDS`, and builds the whole panel, which is the only way to catch a
  typo in a few hundred hand-built nodes. Then the **cash-out calculator**: `pcRound` pinned as
  bankers' rounding outright, the formula reproducing the guide's whole tier table with the one
  dissenting row (35) named rather than rounded around, a Favour worth 0 and marked, Tribute
  riding on a quality and never on the total, the Society cap paying nothing rather than
  something wasted, an unread figure coming back as a label or a dash rather than a zero, a
  stale one marked, and the background refresh booked once — only with an ending on screen, and
  not again on the next scan. It ends by banking a reading and running the pass again, which is
  the only thing that shows a badge redrawing on numbers that arrived without the page changing.
  Extend it whenever you touch `PC_OPTIONS` or `PC_CASHOUTS`.
- `tests/choice-scientific-voyages.test.mjs` — asserts `choice-helper.js`'s Voyages of
  Scientific Discovery feature. The centre of it is the **ambiguity**: that a branch name
  shared by the three islands resolves to `null` without an island and to the right row with
  one, that each island's gambles pay that island's own page type, and that an opened
  storylet named after an island answers when the greeting cannot. Then the Luck arithmetic
  pinned outright (`9.5` against `1.5`), and that the storylet badge follows it rather than
  the advertised figure. Then that a row paying no pages is **labelled** rather than scored
  and that every such row has a `headline` to show; that `orElse` never merges into the page
  counts; that each island's advertised page type is the one it pays the most of — the one
  stated-versus-derived cross-check this table supports; and that no name of its is in any of
  the four other tables. It also drives **all three** `.branch__title` features at once, which
  is the only place the sibling-run clearing is exercised three deep, and builds the panel.
- `tests/choice-university-lab.test.mjs` — asserts `choice-helper.js`'s University
  Laboratory feature. The centre of it is the **arithmetic**, since the badge is a formula: half-to-even
  rounding and the up/down exceptions, the brief-project and Unorthodox Methods S-curves, the team
  formula against all four worked examples on the option pages, `labDraft` and `labCollated`, and that
  a missing input is `null` rather than 0. Then the **cross-check**: every student tier option's
  formula at Equipment 7 against the guide's Student Table, with the nine disagreements pinned by
  name and each one proved to really disagree. Then the ranking rule on real cards — the level 5
  expert option with `▾` for the hunch, a range over the tiers with the level unread, a range over
  Equipment 1–9 with nothing read, the Luck expectation, `✦`, `▼`, `~`, PR, labels, and an expert's
  card saying only `▾` when the project is unread. Colour contrast in both directions, and that the
  text alone separates a range, PR and a label. Same-named options on one card; the gate in all
  three greeting states and the deck confirming the lab; `labRatings` end to end on an opened card
  (options badged only inside a lab card, a strict card silent until confirmed); **four** features
  on one `.branch__title`; no name in another table; the reference tables; and the whole panel.
  The 2026-11-12 block pins the focus cards (the skill curves at Kataleptic Toxicology 5 and 7, the
  Venom's offset, the Wounds lock in both directions, "skill" when the skill is unread), the
  Correspondence `perEl` formula at Equipment 9/7/4 and as a range, `unread` making an option
  `unknown` and April's card a range, the Silk-Clad `variant`s told apart by student level, the
  open-ended Experimental Object wording, every new Reflection row, and `LAB_LEFT_OUT` — the
  cards deliberately not transcribed, with the reason for each.
  It passes a `localStorage` stub with auto-refresh off, so no hidden frame or timer is started.
- `tests/choice-lab-investigations.test.mjs` — asserts `choice-helper.js`'s Begin a Scientific
  Investigation badges. The table's shape (every option has research or an explicit null, a focus
  list and a conclusion that pays an Echo figure or names its product; every item named has a price
  entry and no price is left over); the **cross-check** of the 29 projects shared with
  `LAB_PROJECTS` (research, PR, Value against `elrv`, focus against the Type column); the arithmetic
  on worked examples (the Albatross's 26 against its 12.50 valuation, the Shark's `☠`, the elastic
  limits' two-way bones as 60.10–67, challenges as ranges with `?`, the Route's `50+75`, Emetic
  Revelations as Cryptic Clues); colour bands and ink; the three same-titled pairs merged; and the
  gate end to end — only inside the storylet, cleared by another greeting, idempotent on a recycled
  heading, and no other feature badging any of the 77 titles. The seven Dream Up A New Experiment
  badges are pinned whole, with their gate at the Reflection of your Laboratory. `--dump` prints every badge.
- `tests/choice-arbor.test.mjs` — asserts `choice-helper.js`'s Arbor feature. The
  transcription row by row (challenges, flat outcomes, the six scaling rows, the options costing no
  Permission to Linger, the guide's option count per district) and the four guide disagreements
  pinned by name; the cross-checks (a trip is 1 + 7 + 1 actions, `arborCertainAt` reproducing the
  guide's Watchful 125 and 167, and the floating-point case); the badge text for every kind of
  row, including that no scaling row shows a digit; colour following the Attar direction and the
  **text alone** separating a gain from a spend; `null` against `0` Permission to Linger in the
  tooltip; the lookup (nothing off an Arbor screen, *Light your candles* only with the city known,
  the card's options only on the card); the gate in all three greeting states and the open
  storylet beating it; `arborRatings` end to end on an opened storylet, a city change redrawing the
  same heading, and the storylet list; no name in any other table; three features on one
  `.branch__title`.
- `tests/choice-myn-carousels.test.mjs` — asserts `lb-industries`,
  `menace-eradication` and `vertiginous-horticulture` and the shared carousel plumbing, in one suite
  because they share it. The plumbing: placeholder titles matching the game's filled-in titles and no
  other bracket, ranges, `broadCertainAt`, and no option found outside its own open storylet. Per
  feature, the transcription and its cross-check — the guide's Min for 100% (L. B. Industries), each
  page's example difficulty at a stated Savagery (Menace Eradication), the guide's Average Gain and
  sale figures at 150 (Horticulture) — every guide disagreement by name, the badge text of each kind
  of row, and Horticulture's Difficulty ranges per `only`. Then no name in another table or another
  carousel, the three registered passes end to end on switching open storylets, and a listed
  storylet's summary.
- `tests/choice-forgotten-quarter.test.mjs` — asserts `forgotten-quarter`. The guide's
  cross-checks (approach Watchful for 100%, Rivals per Progress, Rumours of treasure's 1.4),
  every expedition's length, Archaeologist, Fate and worst-case Supplies, badge text for each kind of
  row including menaces always raised on the badge and failure-only ones kept to the tooltip, the
  three guide disagreements by name, both alias kinds, a title shared by two storylets resolving by
  the open one, every storylet summary listing all its options, the registered pass end to end
  across three storylets, and no name in another table.
- `tests/choice-cat-and-mouse.test.mjs` — asserts `cat-and-mouse`. The guide's maximum
  Cat per case (63, 67 for the Medium) rebuilt from the table, its Echo costs, the Luck lines'
  expected Cat, the two-Mouse badges, what each case start pays, every ending storylet having a
  60+, a 50+ and a <50 option, the guide disagreements by name, titles shared by the two pursuit
  storylets resolving by the open one, the wiki-suffix aliases, the registered pass across both
  pursuit storylets, and no name in another table.
- `tests/choice-season-in-soup.test.mjs` — asserts `season-in-soup`. The S-curve against
  the guide's 240 Hints at the cap, the three ranges, the cap, half-to-even rounding, the week table
  against the guide's, the three noises, badge text, `soupWeek`, no duplicate title in any week's
  index, the registered pass redrawing Promenade when its week stops being readable, and no name in
  another table.
- `tests/choice-long-dead-god.test.mjs`, `choice-engaged-in-a-case.test.mjs`,
  `choice-sunken-embassy.test.mjs`, `choice-law-furnace.test.mjs`,
  `choice-prelapsarian-museum.test.mjs` — one per feature. Each pins its table's shape, the guide
  cross-check (38 escape payouts; the pages' Case Difficulty 10 figures; Min for 100%; `lawBase` at
  the guide's example; the museum's certain-at stats and expected menaces), badge text for each kind
  of row, the guide disagreements by name, the registered pass end to end, and no name in another
  table. The Long-Dead God suite also runs the Rain/Geology gate in all three greeting states and
  the hand-card badge; the museum suite the Assert placeholder titles; the Law-Furnace suite the
  *Persona Non Grata* alias.
- `tests/choice-on-a-heist.test.mjs`, `choice-spider-symposium.test.mjs`,
  `choice-short-stories.test.mjs`, `choice-flash-lays.test.mjs`, `choice-social-actions.test.mjs` —
  one per feature: the table's shape, the cross-check (heist expectations and the hand's Tread-first
  ranking with `▾`; the symposium's Min for 100% and Average Gain; the stories' Echo differences;
  the Flash Lay 2.5× difficulty rule and its one exception; the correspondence thresholds), badge text
  per kind of row, the guide disagreements by name, the registered pass (including a hand card for
  the heist and the Flash Lay), and no name in another table.
- `tests/choice-cave-of-the-nadir.test.mjs`, `choice-empress-court.test.mjs`,
  `choice-breeding-monsters.test.mjs` — one per feature: the leaving-penalty table, the hand ranking
  and ▾, and the strict gate in all three greeting states (Nadir); Inspired 17 / 24 as 153 / 300 CP
  and every work's 17 / 30 Echoes (Court); every beast's expected Echoes against the guide and the
  same breeding title resolving by storylet (Breeding); badge text, guide disagreements by name, the
  registered pass, and no name in another table.
- `tests/choice-mahogany-hall.test.mjs`, `choice-master-classes.test.mjs`,
  `choice-sixth-coil.test.mjs`, `choice-rat-market.test.mjs`, `choice-boxful-of-intrigue.test.mjs` —
  one per feature. Each pins the cross-check its transcription rests on: the seven days needing Tales
  8…14 in order and no show's failure costing less CP than its success (Mahogany); a lesson paying its
  own difficulty in goods, and the narrow +4 rule with its **one** stated exception (Master-Classes);
  the three saturation bands reproducing every Rat-Shilling price the guide prints, from the nominal
  value alone (Rat Market); four bands × two storylets × two options with one per side, and
  `broadCertainAt(130) = 217` (Boxful). The Sixth Coil's is the odd one: it **rebuilds every title the
  four randomiser qualities can produce** — verb × direction × passage, on all 35 rooms, over 3,000 of
  them — and asserts each resolves to exactly one row, because a wildcard collision shows up as no
  badge at all and nothing else would catch it. Then badge text, the rows that refuse to be a figure,
  the registered pass, and no name in another table.
- `tests/fl-badge-tip.test.mjs` — the tap-to-read panel, and the only suite that
  RECORDS what the script binds to `document` and `window` and fires those handlers by hand;
  nothing else reaches that code. It pins the bug it was written for — a click or a scroll from
  inside the panel must not dismiss it, or a tooltip longer than the 60vh cap cannot be read —
  alongside everything that still must dismiss (page scroll, resize, Escape, an outside click),
  the badge exemption that makes a second tap on the same badge a toggle, and `pruneTip`.
- `tests/choice-underclay.test.mjs`, `choice-hunting-bees.test.mjs`,
  `choice-featuring-tales-university.test.mjs`, `choice-term-passing.test.mjs` — one per feature.
  Underclay and Hunting Bees both pin the guides' "Min for 100%" against the difficulty × 5 ÷ 3, plus
  Underclay's Echoes-per-point banding by **total** cost and Hunting Bees' three disputed Airs windows
  and its two sides mirroring each other option for option. The Featuring suite is the odd one: it
  pins the line running in order with no gaps, that exactly two steps are marked irreversible and
  that the mark is not `▼`, and that both blanked titles are found bare and filled in — the failure
  there is silence, not an error. The Term Passing suite pins the **badge's three parts in order** —
  CP, Echoes, then any Connected the option *builds* — and specifically that no badge quotes two
  carousels any more, that the Connected on a badge is exactly what its payout string says (it is read
  out of it, never stored twice), that the parser takes a gain, skips a cost and never swallows two
  clauses into one, and that an unpriced row does not print its Connected twice. Then badge text, the
  registered pass, and no name in another table.
- `tests/choice-trade-in-reputations.test.mjs`, `choice-savage-cobbles.test.mjs`,
  `choice-publishing-newspaper.test.mjs`, `choice-war-of-assassins.test.mjs`,
  `choice-wars-of-illusion.test.mjs`, `choice-foreign-posting.test.mjs`, `choice-temple-club.test.mjs` —
  one per feature, and the first to also assert **no storylet** is in another feature's table. Trade in
  Reputations pins the Change Tables' stated figures against their curve at all twelve levels, the
  finishing cards in the guide's order, the hand's `▾`, and a product-named card title resolving through
  the alias. The three level carousels derive the guides' action counts from the CP arithmetic (14, 14,
  11/34). The Newspaper suite pins the kinds of copy per Hour against the guide's table and derives the
  guide's "104 needs late qualities, except Salacious" from the rows. The Wars of Illusion suite pins the
  exact list of rows that disagree with the guide, the shared *Enough* resolving by open storylet, and
  the hand never picking the impossible option. The Temple Club suite pins `★` on exactly four rows.
- `tests/choice-attending-party.test.mjs`, `choice-missing-woman.test.mjs`,
  `choice-wilmots-business.test.mjs` — one per feature. The party suite derives the guide's "maximum
  possible 19 CP" from the rows, checks every card label against the Times of its own options, and pins
  the hand badge as a label. The two Wilmot's End suites check that every gating level a choice can set
  leaves a storylet open at 2 and at 4, and that the shared titles (*Millicent Clathermont*, *An exchange
  of favours*) resolve only by the open storylet.
- `tests/choice-chessboard.test.mjs`, `choice-parabolan-hunting.test.mjs`,
  `choice-oneiropomp.test.mjs`, `choice-sacroboscan.test.mjs`, `choice-parabolan-war.test.mjs`,
  `choice-cubs-education.test.mjs`, `choice-parabolan-camp.test.mjs` — one per feature. The Chessboard suite recomputes the guide's score
  table from the two columns. The hunting suite pins every quarry's Ferocity, that no badge states a
  difficulty, and that any *Pursuing the …* / *Embattled with the …* heading — including a quarry no
  guide has heard of — lands on its storylet. Oneiropomp pins the three modulo tiers in order and the
  state of Parabola on every row. The Calendar suite pins the two cycles filling 1–6 exactly once and
  the seven return-visit aliases. The war suite recomputes all eighteen Ravages rates from their parts
  and pins that the trail is not badged. The Cub's suite pins the reward bands tiling without a gap. The
  Base-Camp suite pins the fertilisers and the Dome's prices against the guide, that every trade with the
  Fingerkings ends its badge with the Favours, that the four headings left alone stay unbadged,
  and the Realisation hand ranking.
- `tests/choice-church-in-the-wild.test.mjs`, `choice-law-hunting.test.mjs`,
  `choice-moulin-expeditions.test.mjs`, `choice-writing-monograph.test.mjs`,
  `choice-kitchen-artists.test.mjs` — one per feature. The church suite pins that no choice moves a
  seventh quality and that the two mirrored options really mirror across all six. Law-Hunting pins
  that every option answers to its plain title as well as the wiki's. The Moulin suite pins that every
  obstacle has a two-Supply answer and that NO option row belongs to a discardable card. The monograph
  suite derives `breaks the circle` from the ring rather than trusting the flag, and checks every
  buyer is reachable from some topic. The kitchen suite pins the four divisors and that the Helicon
  sale is not claimed twice.
- `tests/choice-alchemy-station-viii.test.mjs`, `choice-cornelius.test.mjs`,
  `choice-clay-highwayman.test.mjs` — one per feature. The Alchemy suite pins six pickups against six
  extractions with no reagent made twice, that a costed pickup always names its items and no row
  claims an Echo price, and that the one reagent with no one-time use carries a `null` rather than a
  blank. The Cornelius suite pins the ladder in order, that the vote answers to all three of its
  Bridge Troubles titles, and that it and `railway-board` share the Board storylet and no option. The
  Clay Highwayman suite pins that only the four known units appear, that every row badges something
  (an empty label is how that feature fails), that the card answers to all three of its names, and
  that it and `disappearing` share no camp storylet.
- `tests/choice-hurling.test.mjs`, `choice-chthonic-communication.test.mjs`,
  `choice-digging-hurlers.test.mjs`, `choice-marigold-station.test.mjs` — one per feature. The
  Hurling suite pins that no row carries both an absolute and a favour swing, that a favour badge
  never shows a sign, that a line which can foul says so in words, and that a gated card name is
  badged in the castle and nowhere else. The Chthonic suite pins that all three minds offer the same
  qualities at every tier and that every check is 10 but the three Steward rungs. The Digging suite
  pins the failure rate of all four Watchful sites, that the Salt Steppes line is given no rate, and
  that the difficulty is the formula with the page’s 150 explained. The Marigold suite pins one item
  line and one check line per Fate, and that *Accept a commission* is the only name shared with
  another feature.
- `tests/choice-airs-of-london.test.mjs` — pins that every window is inside 0–100 and that the
  four-way splits (Watchmaker’s Hill, Ladybones Road, the Great Game’s *Gather resources*) partition
  it exactly while Opportunism in Spite and the Widow offer something at every Airs; every item has a
  price; the arithmetic of a range, a cost, a Luck option, a rare success and a bundle by hand; that
  the six dreams are one label and never a badge each; the `(gendertitle)`, `Accept the task` and
  `(5 FATE)` title traps; the two guide-versus-page disagreements; and that no option title is in
  another feature’s table; *A cavalry officer*'s scaled Map Scraps, its `≥` badge, and that *Rob a drunk*
  gets no heading badge of ours while the drunk rat stays Someone Is Coming's; the Census's *Sift through the pages*;
  and for the guide panel: the locked "(you have N)" wording, banking and its one-minute throttle, the panel
  state (live versus last read), that every notable window agrees with the table its badge uses, that every
  `badged` names a registered feature, what the storylets offer at an Airs, and the whole panel built; the captured
  `GET /api/plan` reply read (HTML tooltips, other qualities skipped, no Airs plan), and one ask at a time; the
  Airs table's partition of 0-100, the captured outcome line read as 84-88 and banked as a range, and ● / ◐ / ○ over it.
- `tests/choice-progress-qualities.test.mjs` — the shared `pq*` helper and the two features on it:
  the gain/spend vocabulary by hand for a dozen options, that a rare success and the guide’s Echoes
  stay off the badge, every guide-versus-page disagreement by name, that Hunting Dangerous Prey offers
  something at every Airs while Duelling’s windows start at 1, that the Duelling heading’s two names are
  one storylet, that a card badges the hand and the opened heading once and its options once, and that
  no title is in another feature’s table.
- `tests/choice-casing.test.mjs` — the Casing feature: the two kinds of spend by hand (a robbery takes all,
  a fixed price takes a set number and says what a failure takes), the prelude’s actions and CP per action,
  that every larceny takes 21, 36 or 55 at level 6, 8 or 10 (the Clay Highwayman feature’s ladder), that
  the six thefts of particular character are 32 and 51, every guide-versus-page disagreement, the shared
  *Join a scouting party* title and the two storylet aliases, that a larceny card’s heading is not badged by
  this feature and its options are, and that no title is in another feature’s table.
- `tests/choice-fascinating-inspired.test.mjs` — the two features: the spend that moves a second quality
  by hand (a romance step, a rival pushed back, an arrow for an unrecorded amount), each romance as a
  ladder of the same shape, the guide’s swapped Rising Artist rows and its other disagreements by name, that
  two storylets’ “Walk away” are told apart by the open one, that Madame Shoshana’s heading has one badge
  and both features’ options inside it are badged, the cards, and that no title is in another feature’s
  table.
- `tests/choice-investigating.test.mjs` — the vocabulary by hand (a gain, a failure that adds, a range,
  a fixed price, a label), the Curate’s six bands and three-option ending, the University’s six options and
  its department placeholder, the seven guide disagreements, that Madame Shoshana’s tent, the mail and the
  Dreamer keep one heading badge and this feature badges only its own option, the ten cards (hand and
  opened heading once each), and that no title is in another feature’s table.
- `tests/choice-someone-is-coming.test.mjs` — the two shapes (a card option that raises it by 1 and names
  the profit, a payout that takes 21 CP), that all eight payouts need level 4, the drunk rat’s 6 at level 3
  with its rare 1%, that the guide’s Echoes are tooltip text only, the eighteen cards (hand and opened
  heading once each), that the zee cards and *Rob a drunk* keep no heading badge of ours while their option is
  badged, the numbered-page aliases, and that no title is in another feature’s table.
- `tests/choice-hellworm.test.mjs` — the six options on the one card: a play, a ride, the milking at 7
  that takes all of it, the three Scrip purchases as labels, the guide’s disagreements, that its Echoes stay
  in the tooltips, the card in the hand and opened badged once with its options inside, and that no title is
  in another feature’s table.
- `tests/choice-risen-burgundy.test.mjs` — the Weaver’s four deliveries times their payouts against the guide’s
  totals, that its four cards share one option title with one badge and four Visions in the tooltip, the
  hunting card matched through its `(Roof Prey)` placeholder in the hand and opened, the Saint’s Day ladder
  (four cards of two options, all +1), the payouts at 10, the Poet-Thief’s twin titles told apart by card,
  Heralds as six steps in order, the weekly cards, and that no title is in another feature’s table.
- `tests/choice-station-developments.test.mjs` — the badge form (`Curio ×5 → Scrip ×25`, `Scrip 50×(n+1) →
  Library 1`), that every formula improvement says what n is and sits in an Offices branch, the 2,750 for ten
  improvements, the eight branches with the Hurlers’ twelve matching the twelve pages, the shared-title entries,
  the curly apostrophe, the heading counting options, the opened storylet scoping, and no title in another
  feature’s table.
- `tests/choice-city-of-the-tracklayers.test.mjs` — the badge form for a payer, a cash-out and the three betrayals,
  the seven Imports and Exports costs, the guide’s 35 certain-pass values against the pages (five thirds broad,
  five above narrow), the two-page titles, the card names with brackets or placeholders, the card in the hand
  and opened and an option inside it, Officially Non-Criminal left to Investigating, and no title filed under
  the same card in another feature’s table.
- `tests/choice-station-statues.test.mjs` — the guide’s 53 statues by station and all its ratings one by one, the
  N/4 badge form, what a card option takes and gives and its tooltip, the merged Jericho Church entry, the
  sketching option through its placeholder, the Fate costs, a build option badged inside an Offices branch whose
  heading stays Station Developments’, the same title on two cards told apart, the cards in the hand and opened,
  and no title in another feature’s table.
- `tests/choice-menace-locations.test.mjs` — the badge form, the guide’s figures place by place (the Wounds red
  cards, the letters to an old flame, bribery, the lawyer, the manager, the Mirror-Marches’ cards and frames),
  Luck options worked out to the guide’s −4.9, −0.5, −1 and −1.5, colour by direction, the confirm-only hand
  badge in four greeting states, the numbered and bracketed card titles, two pages under one title, and no
  title in another feature’s table.
- `tests/choice-iron-republic.test.mjs` — the guide’s 34 table rows against the entries, door for door, the graph
  (every door lands on a real day, every day reachable from Day 1 and reaching Day 99, one door back), the badge
  form, the guide’s disagreements and bold text in the tooltips, the way out, the day headings and Day 81’s
  alias, and no title in another feature’s table.
- `tests/choice-firmament.test.mjs` — the badge form in the guide’s words, its figures part by part (the airship,
  the Gullet, Lost Naples, the feast’s seats and endings, the Calendar, the three histories), the `⚠` mark and its
  tooltip, the wiki’s *Firmament:* prefix found under the bare heading, and no title in another feature’s table.
- `tests/choice-discordant-studies.test.mjs` — Crystalline Knowledge climbing 1 to 6 and Cold Comfort 3 to 7 in the
  guide’s order, each step needing the level below it, the badge form, the numbered wiki pages found under the
  game’s titles, Deeper Discordant Studies’ tiers in order, the costs and rewards figures, and the heading.
- `tests/choice-plaster-face.test.mjs` — the guide’s table of investigation options row by row, the story as a chain
  (every level 0 to 9 has a step, endings 15 or 20), the guide’s disagreements with the pages, the Alliance, what
  Running Battle owns not being here, the four cards in the hand, and no title in another feature’s table.
- `tests/choice-painting-balmoral.test.mjs` — the painting suite pins that all three
  painting actions name both outcomes on the badge, that *Unveil your Painting* is one row pricing all
  seven compositions, that exactly one row is marked as the guide's word against an option page, and
  that *Display your own painting* is still `helicon-house`'s and not claimed twice.
- `tests/choice-disappearing.test.mjs`, `choice-cover-identities.test.mjs`,
  `choice-moonlit-woods.test.mjs` — one per feature. The Disappearing suite pins that it and
  `deciphering` share the Cabinet Noir storylet and **no option**, which is what makes two features on
  one heading safe, and that every camp action takes a Ransom level. The Cover Identities suite pins
  the Suspicion on all four earned qualities and the points-per-action of all seven Backstory
  purchases. The Moonlit suite pins that all three spotting options say they end the walk, on the
  badge and in the tooltip.
- `tests/choice-canal-cruising.test.mjs`, `choice-barristering.test.mjs`,
  `choice-magistracy-diving.test.mjs`, `choice-railway-board.test.mjs`, `choice-deciphering.test.mjs`
  — one per feature. The canal suite checks that every Esteem source states a price and pins both
  halves of every fare. The Evenlode suite resolves all eight trial headings, including a case nobody
  has written down, and pins the four options that lower Prestige. The diving suite pins that every
  depth ladder covers its range without a gap and that every scaled badge is marked as ranged. The
  board suite pins the 6/7/8/5 split of members across the three levers, which is the arithmetic the
  guide's advice rests on. The Cabinet suite pins that the cash-in warns about the lost surplus.
- `tests/choice-piracy.test.mjs`, `choice-irem.test.mjs`,
  `choice-khaganian-intrigue.test.mjs`, `choice-helicon-house.test.mjs`, `choice-jericho-library.test.mjs`
  — one per feature. The Piracy suite checks every exchange's price against the Respected it pays at
  1,250 treasure a change point, and that neither piracy card is in its table. The Irem suite pins the
  eight passages that need a smuggled warp and the three futures that need none, which is the whole
  claim the feature makes. The Khanate suite resolves all ten Airs titles and all eleven opportunity
  titles, and checks the five neighbouring "An opportunity:" options still answer for themselves. The
  Helicon suite pins that every way out leads with "ends the night", and the library suite that every
  research option states what a failure does. The last two each pin their one shared title, and that
  it belongs to a different storylet in each feature.
- `tests/choice-godfall.test.mjs`, `choice-maze-garden.test.mjs`, `choice-promenade.test.mjs`,
  `choice-port-cecil.test.mjs`, `choice-zee-beasts.test.mjs` — one per feature. Godfall pins that its
  three Echo figures agree with the ending's formula and that every Oblation is a paid option and a free
  one. The Maze-Garden recomputes every trade's rate from count × price ÷ cost, pins *Select a head from
  the pile* above every other +7, and that Perambulating shows only when it is not +4. The Promenade
  derives each payout's Echoes per action from its value over twelve actions. Port Cecil pins the flat
  +3 CP across High Tide and that no Low Tide badge states a total. The zee-beast suite pins all seven
  approach headings resolving to one storylet, the quarry wildcard, and *Take a risk* as the only action
  whose failure loses Pursuit.
- `tests/choice-hunters-keep.test.mjs`, `choice-mutton-island.test.mjs`,
  `choice-venderbight.test.mjs` — one per feature. Hunter's Keep pins that every row carries a payout
  (the badge is not the flat progress), `★` on exactly the fifteen Hunter's Insight rows, and *Talk to
  her* resolving under each of its two storylets. Mutton Island pins `reset` on exactly the lines that
  end the cycle, the two rows where the pages beat the guide, and that its gate and `inFotzArea` read
  the one captured greeting the same way. Venderbight pins the two either-or options ranked at what
  they guarantee, the Luck expectation, the hand's stat tie-break, and that *A woman of sinister
  repute* never enters the hand.
- `tests/choice-brawling-dockers.test.mjs`, `choice-assembling-skeleton.test.mjs`,
  `choice-professional-activities.test.mjs`, `choice-hearts-game.test.mjs` — one per feature. Brawling
  pins every cap against its threshold and the Brawl it is reached at, the guide's "no harder than the
  plain fight from 84", and the side read off the rewards. The skeleton suite pins Implausibility as a
  failure's only, the page-over-table rows, and that exactly the multiplying buyers exhaust, and for the Bone Market panel every payout, the weekly
  bonuses, that an unread figure is never 0, the week's lapse, and the whole panel built. Professional
  Activities pins the guide's three tiers as the shape of every job, save three named rows. Hearts' Game
  pins one no-Prep basic action per card, Counterplay on every challenge-free Progress line, that a
  formula never outranks a figure in the hand, that the 25 recruits' cards are exactly the 50 cards and
  each recruit's stat is what their cards' challenges test, and the two Evasion titles.
- `tests/ux-launcher-placement.test.mjs` — asserts `ux-enhancers.js`'s
  `launcherPlacement`, the pure half of where the "⚙ UX" button sits. It is organised around
  the three real travel controls: wide desktop (beside the sidebar button, bottoms level),
  narrower desktop (above it, because the welcome text shares its row), and mobile (above the
  whole bar, right edges level with the compass — including an explicit "the launcher clears the
  bar" check, which is the bug the rule exists for). Then the fallbacks: a *top* bar leaves no
  room above so the launcher goes below it, and with no travel control at all the corner returns
  — lifted over a bottom bar, left alone for a top one. It closes with a sweep over viewports ×
  bars × anchors × crowding asserting nothing ever lands off screen, and pins that all three
  verified selectors are still in `TRAVEL_SELECTORS`. It also covers `popoverPlacement`, the
  docked mode's rule — the popover opens into the larger of the two gaps and survives a button
  scrolled clean off either end of the page — and `dockHostFor`, which picks the container. A section of its own covers `down`,
  including the invariant behind it — the stack never opens toward the *smaller* of the two
  gaps. There is deliberately no `window` in its
  stub, which is how the impure `positionLauncher` bails and only the rule is under test.
- `tests/ux-factions.test.mjs` — asserts `ux-enhancers.js`'s Factions panel. Its stub
  DOM is rich enough to **actually build the panel** (and carries a tiny selector matcher), which
  is the only way to catch a typo in a few hundred hand-built nodes without loading the live site;
  `getElementById` really searches the tree, or the launcher's id guard would pass vacuously. It
  holds **verbatim `li.quality-item` markup from a real /myself page**, picked for the awkward
  cases — the double-spaced `Renown: Society 34/55 -  Known in the homes…` and
  `Renown: Rubbery Men 12/55 - !kathakathoti!` — so the file is the repo's record of what FL
  emits; keep them verbatim. It pins the transcribed wiki data (a typo there is invisible in-game
  until you've spent Favours on the wrong thing), that `upperRiver` and `replacesCard` stay
  disjoint, the cache round-trip (banked on load, offered as stale off-tab, discarded for another
  character), and above all the **no-fabricated-numbers** contract: absent means 0 only on an
  unfiltered list, a filtered one leaves absent unknown, and with nothing readable at all not one
  cell shows a number. Treat those checks as load-bearing. It also pins the done block:
  `factionDone()` in every unread state, the order and divider `factionRows()` builds, and that a
  done faction's capped Favours leave the banner and lose the orange badge. Note the capture won't re-scrape an
  unchanged list, so the cache assertions ride on the IIFE's own first scan rather than calling
  it again. It also holds **verbatim `/possessions` markup** for all three owned-item shapes
  (inventory with a `× 2` quantity, the equip drawer, and the worn slot) and pins that all three
  count. `itemStatus` is covered state by state, including both ways of not knowing; note the
  `readyItems` case builds its own state rather than using the capture, because the captured
  character happens to have nothing collectable and the check would pass while proving nothing.
  The "use" path is exercised end to end: clicked directly when already on Possessions, parked
  and routed via the nav link otherwise, replayed exactly once when the page arrives, abandoned
  (not retried forever) for an item that isn't there, and dropped when stale. Update it when you
  touch `FACTIONS` or either scrape.
- `tests/ux-equipment-helper.test.mjs` — asserts `ux-enhancers.js`'s equipment
  helper, over a stub Possessions page built from **verbatim labels** out of a real capture (keep
  them verbatim). Label parsing (flavour and "Commonplace" fall out, a negative stays negative, an
  advanced skill reads like any stat, and the menace lines scored 1/2/4 with a reduction positive
  and an increase negative, a multi-word menace such as Troubled Waters included); per slot, a tie starring
  every tied item and a slot of zeroes and minuses starring none; BDR scoring an item on the three
  **added together** — the reported case, Mary Lloyd's Bizarre +3 over the Respectable Landau's
  +2, with an item carrying two of the three landing in between — and none of the three meaning no
  star. On
  the page: the Burden afflictions never starred, a second pass adding nothing, a changed stat
  moving stars *and* outlines, All clearing everything. Then the fake BDR option, over menu
  options stubbed in react-select's id scheme (the unverified assumption, named as such): added
  once, after Bizarre, only while the menu is open, wearing the option's class but not its
  `aria-selected`; picking it clicking the real All and recording BDR; the control reading BDR
  over a hidden value; the stars and summary for the combined score; and BDR cancelled both
  by a clicked real option and by a value changed without a click.
- `tests/ux-launcher-docking.test.mjs` — asserts `ux-enhancers.js`'s launcher
  **docking**, which is the half `ux-launcher-placement.test.mjs` can't reach: that one covers
  the two placement rules, which are pure, and this one covers moving a button in and out of
  FL's own chrome, which is not. Its stub is a small but real DOM — parent links, `contains`,
  `closest`, a selector matcher, `getBoundingClientRect`, a **live** `isConnected` — with two
  fake FL layouts built from the markup the script quotes as verified. It pins that the button
  docks into the right container in both shapes (a wrapper beside the sidebar's Travel button,
  its own `li` in the banner's row), that a second `mountLauncher` adds nothing (it runs on
  every debounced DOM change, so a duplicate would multiply), that a React re-render dropping
  the button is repaired by the next scan **without** building a second launcher, that a whole
  layout swap re-docks it, that the float toggle takes the wrapper back out of FL's chrome, and
  that `findTravelAnchor` refuses our own button even when it is the only thing the selector can
  still find. A real latent bug fell out of writing it: a rebuilt launcher reused the previous
  run's dock wrapper and re-attached the dead button with it.
  It also covers the **Fruits of the Zee depth control** (2026-09-04), which since the split is
  `choice-helper.js`'s — so the suite loads **both scripts into the one stub page**, sharing its
  `window` and its storage, and merges the control's internals into `api`. The control is the
  second thing to want the one spot after the travel control: that it finds the launcher button
  by id and queues up behind it rather than fighting it for that place, that it is as idempotent as the
  launcher is — it is redrawn by the scan its own writes trigger, so a rebuild every pass would
  be an infinite loop, not just a stray node — that both copies (docked, and above the hand)
  repair themselves, that the banner gets one cycling button instead of a row of six, and that
  surfacing removes both.
  And the **panel header's fullscreen toggle** (2026-09-06), which needs a launcher that has
  actually been mounted: it pushes a stub panel onto `PANELS` before the rebuild so what is under
  test is the header rather than any real panel's render, then presses the button and checks the
  panel goes fixed and full-bleed, that a placement pass leaves it alone, that the preference
  survives a close and the next panel opens fullscreen already, and that pressing it again
  restores the popover's own size. Plus the key-coverage check on the two style patches. Its stub
  records event listeners for this; it used to drop them.
  And **panels from the other script** (2026-09-13): Choice Helper's four registered on
  `window.__flUxPanels` in order and listed after Factions, a panel registered after the menu was
  built turning up the next time it opens, and an id the menu already has — or an entry with no
  `render` — left out.
- `tests/choice-fruits-of-the-zee.test.mjs` — asserts `choice-helper.js`'s Fruits of the
  Zee feature. Its stub DOM builds both the qualities and the possessions markup and is rich
  enough to **actually build the panel**, in both the mid-festival and the nothing-ever-read
  states. The bulk of it is the **per-depth Favour table**, walked depth by depth for all eleven
  cards, plus the invariant that makes the badge possible at all: at a known depth a card offers
  *exactly one* claim. Then the three ownership marks as three distinct states (a dash is not a
  tick), the range-not-a-guess rule and that a proven floor trims the range without collapsing it,
  the Sights → variant mapping and that the bands tile 1..100, the Fruit Market prices (with the
  invariant that buying at the stalls always costs less than trading a spare back pays), that
  counts are a max rather than a sum (and that **equipment states its count in a
  `.js-item-value` span and not in its label**, so four Scrimshander Carving Knives really
  are three spares in the ledger), that an **Accomplishment with no level at all** still
  reads — the Bride, off a real `/myself` capture — and drops the bottom of the trench out
  of what is left to dive for, that a **coral you are already carrying** is likewise not
  still down there, and the collection arithmetic — what counts towards the
  headline and what deliberately does not. It also holds the cross-feature check that no card name
  appears in two of `SPITE_CARDS`, `ZEE_CARDS` and `FOTZ_CARDS`. It also pins the **dive plan**
  (each stage's items really are claimable at that stage's depth, the four stages cover all six
  dive-only items once each, and a coral already in hand is not one to dive for) and the
  **tap-to-read** half of the badges (the tap is swallowed both ways, a second tap closes, and a
  panel whose badge was re-rendered away is pruned) — for which its stub records event listeners
  rather than dropping them. It also pins the **four depth sources and the order between them**
  (a live read beats a hand-set depth, a hand-set depth beats a banked Myself read, and a banked
  read past `FOTZ_READ_FRESH_MS` is dropped rather than shown stale — that expiry is the half
  most worth having a test for), that a banked `Full Fathom Five` of 0 is "not diving" rather
  than a depth, `depthSourceText`'s wording per source, and the in-page control's gate and its
  one-button cycle. Update it when you touch any of the `FOTZ_*` tables.
- `tests/choice-ecdysis.test.mjs` — every Preparing for Ecdysis tier's success/failure CP and
  menace, that "Root yourself in place" is merged into one row (it is offered under the same name
  at two different tiers, which `carouselLookup` cannot tell apart), that the table does not
  extend past tier 4-5, the safe option's lower CP and its tooltip wording, and no title in
  another feature's table.
- `tests/choice-midnight-trade.test.mjs` — every option's challenge/failure-menace pair, the two
  checkless companion options and their stated requirement, the 200-difficulty tooltip warning,
  that every option's tooltip states the shared Peligin Work progress, and no title in another
  feature's table.
- `tests/choice-high-sancta.test.mjs` — the 28-card tiered hand (10+9+9) with the guide's `~`
  estimate on 27 cards and the one exact figure (Unsigned in Triplicate), that none of the eight
  Sound of Wings burden cards are in this table, and the Lost in the Black reference badge's
  static risk-table content rather than a fabricated live number.
- `tests/choice-moon-miser-herding.test.mjs` — the two risky High-Urgency branches (their tooltip
  states in capitals that failure REMOVES an already-held quality), that a risky option only
  matches while its own card is open, the three gold cards' guide-verified EPA (5 / 5.01 / 5.67),
  and no title in another feature's table.
- `tests/choice-sous-catacombs.test.mjs` — the guide's Total Value for all 40 bones across five
  categories, that Panoptical Skull and Ivory Femur are flagged as paying less than their raw
  skeleton value, that Forgo the donation always reads worst, that A Labyrinth of Roof and Bone is
  never badged, and that an unrelated page attaches nothing and throws nothing (the real donation
  heading is still unconfirmed, so this feature matches by option name, not by heading).
- `tests/choice-red-stage.test.mjs` — the 28 main-table and 12 finale rows, that every badge shows
  the success value marked `?` rather than a fabricated expected value, that the Finale's
  success/failure menace are NOT mirrored (verified both directions on the King rows), that the
  ten Hazard cards never receive a computed ranking, and that generic option names only badge
  under their own storylet heading.
- `tests/choice-to-make-a-moth.test.mjs` — that none of `risen-burgundy`'s nine storylet names or
  their branch text appear in this feature's table (checked directly against the live
  `RBG_OPTIONS`, with a sanity check on the exclusion list itself), the 14-row Autolepidopterist
  table, and tiers 14 and 20's tooltips spelling out their non-comparable currencies.
- `tests/choice-scaling-quartz.test.mjs` — the 11 climbing actions against the guide and a
  spot-checked option page, that the badge shows the base value marked `?` rather than a
  live-quality-dependent number this script cannot read, the growth mark and compounding-value
  note on Accelerate and Stretch yourself beyond your limits, and that a page matching none of the
  three guessed storylet titles attaches nothing and throws nothing.
- `tests/choice-economy.test.mjs` — the panel built whole (a few hundred nodes, ten tables), the price matrix and the three ratios the
  conversion rests on (each confirmed against the guide's own second figure), that a converted figure says "≈" and keeps its source, the
  guides' arithmetic (Ecdysis 5.4, the Stacks 116, the Sous 41.67), the one place the printed steel totals do not add up, the statue table
  derived from `ST_OPTIONS`, and the filter (a section hides once its rows all went).
- `tests/choice-the-marrow.test.mjs` — 61 rows; the Tempestuous Tale figure computed through the page's formula and the formula's weights
  against the guide's conversion table (Dendritic Spark the one exception); the two page-over-guide figures; a story step never a
  number; the wiring keyed by the open card with the two wiki-only "(The Empty Corpse)" headings and both form storylet headings;
  *Consume what is not there* left to the Firmament feature; and the two ordinary phrases and the one shared card as the only names
  another table also carries.
- `tests/choice-spending-secrets.test.mjs` — 46 rows (37 earning, 9 rewards), none listed twice; the bands and the page-over-guide
  facts (six options locked at CtD 6, two Luck 50 options, the Chancing a Mark reset); the star rule per band and that it is among
  options that pay CtD; the `?` / `~` marks; the actions-to-go range; affordability in yes / no / unread; that a reward's badge
  ends with its Favours; the state reader (live, stale, by hand, nothing) and that its signature carries no time; the wiring keyed by
  the open card (an ordinary phrase is badged under it and not elsewhere); the panel, its filter and its registration; and that no
  option name is quoted in another table.
- `tests/choice-philosofruits.test.mjs` — 13 cards, 24 options; the guide's rules against the table (18 options raise one quality
  by one, three raise none, each conversion card drawn at 3 of what it spends); the stated broad default against `broadCertainAt`;
  the picture key for a game URL and a wiki file name; the badge texts and that the letter alone carries the claim; the gate in all
  three greeting states and that leaving clears; the opened card, a storylet sharing its picture but not its options, and a picture
  shared by two cards; and a filled-in title winning over the picture.
- `tests/choice-whisker-ways.test.mjs` — the payout rule against the guide's printed rows, what finishing now pays and lacks, the
  whole panel built; the captured Generate and Refine steps badged with no greeting; 14 Generate and 9 Refine rows, keys unique and each the plan's picture; the +25 rows
  two challenges with no Airs range; Generate Echoes and the Refine nets against the plan's columns; the three titles read off the
  game, matched by title alone; the badge texts and that the word alone carries the quality; tooltip certain levels, odds, caps,
  net; the gate in all greeting states, by the captured storylet heading with no greeting, one match not enough, an unlisted option
  no veto, leaving clears; and the Wisp-Ways / Whisker-Ways separation from Philosofruits on the shared crowd2.
- `tests/choice-flute-street.test.mjs` — 5 / 6 / 12 options by TP stage, no picture pair twice; every badge text; `?` exactly on the
  challenges; the three failure claims; the Reflection's two Secrets needed and one taken; the gate in all three greeting states;
  one option picture on two storylets giving two rows; and a filled-in title winning over the pictures. EPA: every item has a
  price entry making exactly one claim; the skull's 125 Scrip against the wiki's stated 62.5 Echoes; Bazaar prices agree with
  `AOL_PRICE` and `LAB_INV_PRICES`; an EPA on exactly the rows giving only priced items, before the Favour; `≈` and `≤` on
  exactly the right rows; the tooltip's breakdown and its reason where there is no EPA.
- `tests/choice-christmas.test.mjs` — `christmas` and `mr-sacks`: rows per storylet and per day; every pail option uses the pail;
  no two rows in one storylet share a title once punctuation is gone (aliases included); the ToL arithmetic (caps, the Monocle's
  "only at 5 or below", Eat it's expected value at three levels, Mix it's failure branch, the Boar's window, the Tears' one in five,
  the Noman's price by date and 09:00 UTC); the badge words, that the text alone tells a gain, an outgrown option and a spend apart,
  and the colours that follow; the 50/50 faction tail; the Mr Sacks badges and the guide's totals (uncapped ToL days, 10 Masters
  CP, 11 investigations, 7 − 5 net); a row looked up under its open storylet only; banked ToL reaching the badge; a filtered Myself
  tab banking nothing; a Day heading with and without "Day N: "; the registration under Seasonal; the season by date, the guide's
  pail ladder; and the whole panel built for 2026 and a 2027 with no entry.
- `tests/fl-name-matching.test.mjs` — names are matched whatever their capitals: `qualityIn` and every `…FromQualities` reader
  on a scan whose names are upper case, the four card and option lookups that used to compare exactly, the base stats off the
  API, and a source check that no quality is read off a scan with `values.get` outside `qualityIn`.
- `tests/choice-silas-sack.test.mjs` — `silas-sack`: 10 options over four storylets, none shared with `christmas` or `mr-sacks`; twelve
  cards covering every raise/lower pair of the four holiday qualities once; each recipient's items adding up to the stated 12.50
  Echoes; the badge words, the Favour last; the curse in every tooltip that needs it; options scoped to their storylet, cards in
  the hand, a reused node cleared.
- `tests/choice-hallowmas-masques.test.mjs` — 35 options across four Masques, one Leave each, every row's mask and Menace agreeing with its Masque;
  the badge (Menace CP, `▼` exactly when an item is spent, the mask as a trailing word, the exchange and Leave texts); the Spirit rewards' stated
  Echoes against their stated Echoes per Spirit; the guide's upgrade list against its tick-grid; the exchanges filed where the option pages put them;
  a row looked up under the open storylet only; that no name is in another table; the registration under Seasonal; the seasons (one per year,
  three Masques each, 2025 resting the Sacristy and 2026 the Wreck, `hmSeason`'s fallback either side, each year's upgrades and grid where
  printed); and the whole panel built for 2025, 2026 and a 2027 with no entry; what you hold (dashes when never read, banked counts read
  through `itemKey`, a gilded mask ticked as `✓ gilded`, every `hmUpgradeStatus` state, the auto-refresh booked on open and not with auto off); banked Spirit and the rewards
  it ticks; the Confession routes for 2026 and 2025 (each a breadth-first shortest count, the 2026 dead ends, one-Masque runs) and the
  make-it hint never spending a Confession the upgrade needs.
- `tests/choice-the-stacks.test.mjs` — 56 card options, 8 books, 8 finale options; every progress figure one of 5, 10 or 15; the
  eight options that add Noises +6 on a failure say so in the badge and take the risk colour; the book totals against the
  totals their finale option carries; the wiring keyed by the open card (an ordinary phrase is badged under its own card only,
  the Seven of Loins' *Take a moment to regroup* is not); both wiki titles of the Chained Volume; and that no card title is a
  quoted string anywhere else in the file.
- `tests/choice-relickers.test.mjs` — 49 rows over four cards, the guide's ladder and its Echoes-per-scrap column against its own
  sell values (Whisper-Satin's 70 against 75 the one exception), the marks (`≈` on the four Luck tiers, `▾` on exactly the seven
  Airs-gated options), the two shared option names resolving by CARD in the wiring, both apostrophes and the "certifiable"
  spelling, and that no name of the feature is a quoted string anywhere else in the file.
- The **Airs of London storylet suites** (2026-09-28), one per feature, all with the same shape --
  the row count, what each badge shows, that the open storylet gates the wiring (`roots` and
  `branches` stubbed), that no option name is in another feature's table, and that the feature is
  registered -- and each pinning what is particular to its own storylet:
  - `tests/choice-rattus-faber.test.mjs` — 26 rows over 3 storylets.
  - `tests/choice-tower-of-eyes.test.mjs` — 27 rows (5 top-level, 12 Salon, 10 Orphanage); the
    research doc's own summary counted 26 and 11, the table is followed.
  - `tests/choice-feast-of-the-rose.test.mjs` — the 16 redirects and their leaf rows.
  - `tests/choice-festive-fir.test.mjs` — 16 rows, the shared server-wide tree, and the four rows
    with the 7/12 real-failure fraction (the guide's prose said three). Since 1.96: the players' Gratitude
    formula (`ffirGratitude`) against all 20 stat sets posted under the storylet's wiki page and the 7/12
    failure figures. Since 1.98: the maximums off a real Myself tab (never the first number, which has
    gear in it), the base levels off an `/api/character/myself` reply, one ask when the storylet opens and
    none with automatic loading off or within the hour, the base ahead of the maximums, and the badge
    exact, "<=", or bounded by 576. Since 1.99: the eight `uses` rows, ▼ and the bonus leading the
    badge, and "Uses up:" / "Needs:" in the tooltip.
  - `tests/choice-cheery-man-constable.test.mjs` — 18 rows, one per DISPLAY text: the wiki's numbered page
    titles ("Just chat 1/2", "She's not alone 1-3", ...) are merged into variants with the numbered titles
    as aliases, since `carouselLookup` cannot tell two same-named rows apart.
  - `tests/choice-time-in-bed.test.mjs` — 13 rows, the four Acquaintance-gated always-succeed rows
    (the guide's prose said three), Fate cost stored as its number.
  - `tests/choice-burning-city.test.mjs`, `tests/choice-university-creatures.test.mjs`,
    `tests/choice-clay-quarters.test.mjs`, `tests/choice-mutually-agreed-divorce.test.mjs` (both
    contest rows are a Winner/Loser split, the inverted lock is in words) and
    `tests/choice-hallowmas-visitor.test.mjs` (two overlapping windows, each row live on its own).
  - `tests/choice-clathermont-tattoo.test.mjs` — the two same-window pairs, and the item count
    equal to the Watchful difficulty on five rows.
  - `tests/choice-shifting-streets.test.mjs` — the base reward per row, the tier-4/8 bonus stated
    as not computed, the shared Pedestrian Peregrinations line only in the storylet tooltip.
  - `tests/choice-candlefinder-canvassing.test.mjs` — all 21 options across the Clay Men, the Servants
    and the Dockers, the closers as payouts (→ 60 and +10), *Put the pieces together* resolved by its own
    storylet, the may-differ-by-case note on every challenge row.
  - `tests/choice-candlefinder-flit.test.mjs` — six picture rows, the Flit greeting as captured, 2 pictures
    badge and 1 does not, an unlisted option does not veto, no picture shared with Philosofruits or the
    Whisker-Ways.
  - `tests/choice-on-the-trail.test.mjs` — both case-stage windows shown, both Goat-Demon
    outcomes, and zero shared names with `clay-highwayman`.
  - `tests/choice-christmas-card.test.mjs` — one merged informational row listing all four gains.
  - `tests/choice-watchmakers-hill-airs.test.mjs` — six storylet headings with their windows, four
    ranked rows (Jade count is NOT always the difficulty: 45 at 48), no fabricated ranking on the
    informational four, and no clash with the Department of Menace Eradication.
  - `tests/choice-opportunity-for-profit.test.mjs` — the "<=24" ceiling, the faction result after
    the badge text, and the pipe-trick "Eavesdrop" alias.
  - `tests/choice-alleys-of-spite.test.mjs` — the inverted "Locked with A Name Whispered in
    Darkness" said in words rather than as a requirement.
  - `tests/choice-flit-and-its-king.test.mjs` — the redirect/leaf layers, the moves to Spite and
    Watchmaker's Hill, and both spellings of "Race across the Flit" gating.
  - `tests/choice-bones-in-river.test.mjs`, `tests/choice-chandleress-complaint.test.mjs` (the
    narrow 96-100 window is exact, the exit row names the Department).
  - Extended, not new: `tests/choice-spider-symposium.test.mjs` (the five Literary Ambitions
    rows, the two HOJOTOHO!-gated) and `tests/choice-someone-is-coming.test.mjs` (the eight visiting
    rows, storylet scoping between the four identical pairs).
- `tests/fl-agents-tab.test.mjs` — `readAgents` run against a trimmed copy of the real `/agents` capture
  through a small HTML parser in the suite (so the selectors meet the game's own shape): a working and a free
  agent, the plot and its progress, the wiki-links "W" kept out of the plot name, the filter making the list
  incomplete, an undrawn list and another tab reading as null; the banking (live, cached, stale after an hour,
  a failure kept beside the good reading and retried after an hour); and the Hallowmas Infiltrator row against it.
- `tests/fl-tab-reading.test.mjs` — the tab reader, with both IIFEs loaded into one stub page whose
  hidden frames draw whatever the test says: one refresh started from one panel banks every feature's
  figures (all nine Myself readers and the item counts) off one boot per tab, an Agents tab that never
  draws is banked as a failure, an automatic refresh a moment later loads nothing and a Refresh press
  loads everything; walking onto Myself or Possessions banks it and redraws the open panel once (again
  on a search-box change and on walking off), with no frame booted; every panel that shows a tab
  figure is redrawn that way; and across the two scripts a frame Choice Helper loads is banked and
  redrawn by UX Enhancers' Factions panel, and is not due again for the other. Since 1.88: with a slow
  Agents tab, Myself and Possessions are banked and the panel redrawn first, a Myself-only panel (built
  for real, its button read) offers Refresh while Hallowmas still says Refreshing…, and a Refresh pressed
  meanwhile is queued into the same run; walking onto Myself while its frame loads removes the frame at
  once and the run moves on without waiting out the timeout; and a queued tab walked onto is never
  loaded.
- `tests/fl-shared-helpers.test.mjs` — asserts what `ux-enhancers.js` and
  `choice-helper.js` share now that they are two files, which no other suite can see because
  every other suite loads one of the two. First the **copies**: every top-level declaration the
  two files have in common must be byte-identical, bar a short list (`SCRIPT_ID`, `FEATURES`,
  `PANELS`, `UI_SCRIPT`, `scan`) that differs on purpose — and that list must really
  differ, so it cannot go stale — and a named list of the shared helpers must be declared in
  both, so a rename in one file reads as a missing copy. Then the **contract**, with both IIFEs
  loaded into one stub page: the menu holds Factions and then Choice Helper's four panels in
  either load order, registering twice adds nothing, and with no `window` at all UX Enhancers
  offers its own panel and nothing throws. And the **shared frame**, both directions: a Myself
  page one script loaded is banked by the other (festival and purse one way, Renown the other)
  and not by the script that sent it, a Possessions page likewise (owned items one way, counts
  the other), and a Myself page without a faction quality or a Possessions page of 20 items or
  fewer does not count as loaded. Update it when you add a helper to both files.
- `tests/fl-wiki-links.test.mjs` — `wiki-links.js` on nodes React reuses: an opened storylet's heading
  rewritten in place gets its "W" back with the new title, a heading or card container that kept an old
  "W" has it replaced, one that lost its name loses the "W", and a repeated pass changes nothing.
