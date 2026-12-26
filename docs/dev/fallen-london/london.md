# Choice Helper: London features

Feature notes for the London group, plus the Economy panel.

> Split out of [`AGENTS.md`](../../../AGENTS.md) on 2026-12-13, word for word. "Above", "below" and "this file" may
> refer to text that now sits in a neighbouring file; search `docs/dev/` for the name.

`lb-industries`, `menace-eradication` and `vertiginous-horticulture` are introduced in
[`architecture.md`](architecture.md), with the `carouselRatings` plumbing they brought; their tables are described below.

  `spite-card-ratings` rates the opportunity cards of The Crowds of Spite from a `SPITE_CARDS`
  table transcribed from *The Crowds of Spite (Guide)* on the wiki. New or corrected cards go in
  `SPITE_CARDS` and nowhere else. Its **area gate** reads `currentArea()`, which now has **two** verified
  sources. The primary is the screen-reader greeting (`#accessible-sidebar .welcome`), which is
  on every page including /myself and /possessions, and which states the area inside a sentence
  — hence the regex. The backstop is the wide layout's **visible** greeting in the sidebar's
  `div.travel` (captured 2026-09-03), where FL splits that same sentence across three
  paragraphs and gives the area an element of its own,
  `p.welcome__current-area` → `"Mutton Island,"`. Nothing to parse there but a trailing comma,
  and it is exactly where the regex cannot reach, so the two complement each other. It is the
  backstop rather than the primary only because it belongs to the wide sidebar and nobody has
  confirmed it exists in the narrow layout. During a promenade it reads, verbatim and **confirmed in-game**:
  *"It's ‹name›! Welcome to The Crowds of Spite, delicious friend!"*
  That is what let the gate become an **exact list** (`SPITE_AREAS` = the promenade plus its
  parent area "Spite"). It started permissive — carrying the four route names as guesses plus a
  `LONDON_ELSEWHERE` deny-list — and both are now gone, on evidence from the same capture: FL's
  accessible map (`#accessible-sidebar .accessible-map-menu`) lists every area you can reach, and
  it holds "Spite", "The Crowds of Spite" and "Area-Diving in Spite" but **none** of the four
  route names — so the routes are storylets inside the area, not areas, and the greeting never
  names one. That menu is also the place to get any area's exact spelling if you need one.
  Matching is against the whole normalised name, never a substring: "Area-Diving in Spite" is a
  real and different area. One fail-open remains — a greeting that can't be read at all still
  gets badges, since the card table scopes them and losing the feature outright is worse.
  Note the gate is why `attachBadge`'s flag records **`'+'`/`'-'` plus the value** rather than the
  value alone: clearing a badge from a host already flagged with that same name would otherwise
  be a no-op, and walking out of Spite mid-hand would leave the ratings behind.

  `university-laboratory` is the sixth, for your own **University Laboratory**, and the first
  whose badge is a **formula** rather than a transcribed number: nearly every option pays
  `k + a × Equipment`, an S-curve on Equipment or an advanced skill, or `(2 + t × Equipment) ×
  √Workers × highest worker level`. `LAB_CARDS` is one entry per card with its options, taken from
  the **individual card and option pages** (~160 of them, fetched through the API) rather than
  *University Laboratory (Guide)/Cards* or */Tables*, which carry a GuideNeedsWork banner and
  disagree with the pages in nine student figures. The guide's Student Table states each student
  option at Equipment 7, so every tier option carries that as `guide7`, and `guideOff` names the
  outcomes where the page disagrees — the stated-versus-derived cross-check, pinned by name in the
  test and quoted in the tooltip. The inputs (Equipment, workers, Experimental Object, research
  done and required, Disgruntlement, Prestige, Glass Studies, the four advanced skills, the five
  student and five staff qualities) are banked off Myself by `bankLabQualities` alongside the
  festival and Port Carnelian scrapes; Unwise Ideas and Unexpected Results come off the
  Possessions counts cache. **The badge is the best success figure among options you can take
  with nothing special in hand** — the Zailing rule. An option with a `gate` (an Epiphany, an
  Unexpected Result, a Searing Enigma, an item or quality not read) is left out and marked `▾`
  when it would pay more; `✦` marks an option handing you an Unavoidable Epiphany and `▼` one that
  uses something up. **No research value is put on an Epiphany, an Idea or a Connection** — the
  wiki gives what each is spent for, not what it is worth, and a guessed exchange rate would make
  every ranking wrong together. Luck options are expected values (`≈`), Watchful ones keep the
  success figure (`?`). **An unread input is a range, never a guess**: Equipment unread spans
  Equipment 1–9 (every formula grows with it), a student's level unread spans the three tiers,
  and a range is grey because a ramp colour would claim a figure. `labStatus` returns
  `open`/`shut`/`unknown`/`gated` and an unread Experimental Object gates an expert's
  project-specific options rather than guessing the project. Rounding is half to even unless a
  page says up or down, which is what the wiki's SCurve module does; one exception is recorded:
  the Shifty expert failure's `4/3 × Equipment` is taken as rounding **up** because the page is
  silent and the guide's 10 at Equipment 7 is 9⅓ rounded up. "Highest worker level" is 5 whenever
  anyone not a student works in the lab (the pages' worked examples all say "at least 1 Expert or
  Expert Student"); whether the Artist or the Urchin count is unknown. **The gate**: the lab's
  greeting was captured in-game on 2026-09-14 — *"Welcome to The University, delicious friend!"*
  — so `LAB_AREAS` is an **exact** list, and `labWhere` is three-state: a greeting naming anywhere
  else clears every lab badge. "The University" cannot say *yes* on its own, since it is also the
  ordinary London area the lab is a setting of; it is trusted only to confirm the `strict` names,
  which nothing at the University outside the lab is known to share. The better evidence is the
  deck — a lab card is only ever in a lab hand — so `labConfirmed` also says yes when any
  non-`strict` lab card is on screen and the greeting cannot be read. `strict` is on the
  thirteen ordinary-English card names (*Eureka!*, *Washing Up*, *Directing your Team*, *Student
  Complaints*…). **Options are badged only inside an opened lab card**, resolved within that card
  (`labBranchRows` / `labDisambiguate`), never by name alone: *Take a break* and *No more of this!*
  are on two cards each and could be anywhere in London. Same-named options on one card
  (*Coordinate a plan of research*, the Numismatrix's three *special expertise* options) are told
  apart by Disgruntlement or Experimental Object, and answer only if every candidate would say the
  same thing. This is the **fourth** feature on `.branch__title`. A figure resting on items or
  research done that is over a minute old is marked `~`; one on a **skill** (the S-curves) is stale after
  ten minutes or once Possessions has been on screen since the reading, because Myself gives a skill WITH
  gear (`labWatchGear`, `skillsStale`; up to 1.107 a skill was never stale, and badges quoted the old
  outfit's level -- reported 2026-12-15; the curves themselves match the option pages and players' reports).
  A lab card on screen with no reading
  or a stale one books a throttled background refresh, off with the auto toggle.
  **Scope**: the core deck, all five students, the Numismatrix, Lettice, Gebrandt, the Urchin, the
  Struggling Artist and The Reflection of Research for those staff. **Extended 2026-11-12**, after a
  player reported *Draw on your Knowledge of Poisons* unbadged: a diff of the wiki's
  *Category:Cards - University Laboratory (Place)* against `LAB_CARDS` found 26 cards missing. The
  earlier reason for leaving them out ("(see page)" logistic formulas) did not hold up — the
  option pages carry the S-curve parameters, and the experts' figures are the same linear
  Equipment formulas as the staff already covered. Added: the five **project focus** cards
  (`focus` group — Poisons, Red Science, Shapeling Arts, Monsters, nautical knowledge), the
  **ambition and Fate staff** (April, the Mother Superior, *Papers in the Night*, Cora Bagley,
  Hephaesta, the Esurient Smith, Mr Spices), their rows on The Reflection of Research plus the
  Silk-clad Expert, Percipient Cricketer, Eldest Daughter, Protester, Classicist, Ushabti and
  Priests rows, the two Fate student options (*Pair her with the Silk-Clad Expert*, two versions
  by student level told apart by `variant`; *Encourage your student to work with the Percipient
  Cricketer*), the one-project cards *Realisation*, *Interference* and *Sleep* (`project`), the
  Correspondence / Secret College / Long-Dead Priests cards (`outside`), and *Think up a new
  experiment* and the two labcoat cards (`misc`). Three mechanisms came with them: `LAB_SKILLS`
  grew by **Zeefaring, Monstrous Anatomy and A Scholar of the Correspondence**; a curve can carry
  `perEl` (the Correspondence options' "Equipment ÷ 9 × curve", rounded half to even because the
  pages do not say); and an option can carry **`unread`** — a requirement this helper cannot read,
  above all *which focus the project has* (April's and Hephaesta's ordinary options are locked by a
  focus their specialist option needs). `unread` makes the option `unknown`, so the badge is a
  range across both rather than a claim about either; focus qualities are never read, because
  whether Myself shows them is unknown and a missing one would read as 0. `LAB_Q` also reads
  **Wounds** and **Nightmares** now, for the menace-gated options. **Still left out**, and pinned by
  name in the test (`LAB_LEFT_OUT`): *Direct Your Own Research* and *Draw on your Knowledge of the
  Correspondence* (retired), *Consider your Aquaria* and *Search your Terraria* (they pay Piscine /
  Amphibian Research, a separate currency, and every option needs a specific creature), and *The
  Sound of Wings (Laboratory)* (its in-game title is already in the zee, Nadir and Tracklayers'
  tables, and one name may sit in one table). The same pass found the 16 October 2026 patch had
  dropped the leading article from several item names (*Robe of Mr Cards*, *Kitten-Sized Diamond…*,
  *Vast Network of Connections…*, *Palatial Holiday Home…*); the lab's `gate` words were updated,
  other features' tooltips still quote the old names.
  The `university-laboratory` panel opens on your lab (Equipment, workers, top worker level,
  project, research, students, staff, items), what *Circulate a draft of your findings* would pay
  now (`labDraft`) and what your leftovers would collate into (`labCollated`), then the lab cards
  on screen, every card's options with the usual `dataset.labSearch` filter, advice, and the
  guide's repeatable projects (`LAB_PROJECTS`), equipment ladder (`LAB_EQUIPMENT`) and expertise
  table (`LAB_EXPERTS`).

  `lab-investigations` badges the options of the lab storylet **Begin a Scientific Investigation**
  (added 2026-11-23, badges only — no panel, by request), so a player choosing a project sees at a
  glance what it costs and pays: `▼ 550 LR +15 PR · 62.50 E · Toxicological` — the Total Lab Research
  Required (and Parabolan Research), the **Echo value of the finished product**, and the **focus**
  the start page sets, with any faction result after it. `LAB_INV` is one entry per option (70, from
  the thirteen section subpages), transcribed from the option pages, the conclusion pages each one
  links to, and the item pages for `LAB_INV_PRICES`. **The Echo figure is the London Bazaar's sale
  price** of what the first conclusion hands over; an Osteology item has no Bazaar price and is
  valued at its **Bone Value** (pence ÷ 100) and marked `☠`, because it only becomes Echoes in a
  sold skeleton. Every item named anywhere must have a `LAB_INV_PRICES` entry — `{ e }`, `{ bone }`
  or `{ none: 'why' }` — so an unpriced item is a looked-up claim, not a gap (Tempestuous Tales and
  Roof-Charts sell only in the Roof's markets; Hinterland Scrip and Surveys only for Scrip). A
  product with no Echo price is named instead (`Watchful Gains 21`, `Formula for Railway Steel`). A
  challenge or random pick on the conclusion is the **range across its outcomes** with `?`; a
  project that can be extended (the Albatross, Shark, False-Snake, rifle) is marked `»`; one whose
  start uses something up `▼`, with the costs priced in the tooltip but **not netted on the badge**.
  The hidden **Expected Lab Reward Value** the start pages set is the game's own valuation, and two
  conclusions pay in proportion to it, but on most projects it is not what the product sells for
  (the Albatross's is 12.50; its two Wings sell for 25), so it is quoted in the tooltip and kept as
  `elrv` for the cross-check, never put on the badge. **Cross-check**: 27 projects are also in the
  guide's Repeatable Research table (`LAB_PROJECTS`); research, Parabolan research, Value (= `elrv`)
  and the focus named in its Type column must all agree, and do. One disagreement is recorded rather
  than changed: the guide says the Starved citadel study costs one Starved Expression, the page five.
  Three titles are two options each (the two egg-hatching projects, the two locomotives, the two
  monstrosity studies) and nothing on screen tells them apart, so the badge says what is true of both
  (`no focus / Red Science`) and the tooltip carries both. **The gate** is the opened storylet's own
  heading, which is distinctive; a greeting read verbatim as somewhere other than the University
  (`labWhere`) still clears. Its own class/flag pair on `.branch__title`; the test runs every feature
  with all the titles open and asserts none but this one badges them.
  **Extended 2026-12-26** with the seven experiments of **Dream Up A New Experiment**, the storylet in
  the **Reflection of your Laboratory**: same table (section `LAB_INV_DREAM`), same badge, so
  `LAB_INV` is 77 options and the guide cross-check covers 29. That storylet has its own area
  (`LAB_INV_DREAM_AREA`, from the greeting the user captured), checked in `labInvOpen`; it is
  deliberately not in `LAB_AREAS`, because the laboratory deck is not dealt there. *Remember an image
  that has been nagging at you* pays Artisan CP or, at base 7, a Searing Enigma: the badge words both
  rather than show a `?` range, because it is not a chance.

  `arbor` is the seventh, for **Arbor, of the Roses**, and has **no panel** (the user asked for
  badges only, 2026-09-14). Arbor deals no opportunity cards, so it badges three things: the
  London card **A Dream of Roses** (`ARBOR_CARD_CLASS`: "9 actions", and in the tooltip whether the
  dream opens on Near or Far Arbor, from the Possessions counts cache's Attar and its age), the two
  storylets a stay happens in, **Near Arbor** and **Far Arbor** (`ARBOR_CLASS`: a "Near map" /
  "Far map" label whose tooltip lists each district's options and the guide's four grinds), and
  every option inside them (`ARBOR_BRANCH_CLASS`). `ARBOR_OPTIONS` is taken from the **individual
  option pages** with the guide's Table of Choices as cross-check; the four rows where they disagree
  (Witness a trial's Watchful 115 vs 100, Surrender some of your Attar's Persuasive 100 vs 79,
  Leave Arbor early's Attar +Linger/2 vs +2, and what Light your candles in Far Arbor costs) follow
  the page and keep the guide's figure as `guide`, quoted in the tooltip. **The badge is what an
  option changes** ("Attar +2", "Attar −3 EI +3"), not a ranking: Attar is built to be spent, and
  what it buys is worth what the player's chosen grind says, so an Echo price would be the badge
  choosing the grind. The **sign** carries the Attar direction and the colour only repeats it
  (teal-leaning gain, brick spend, slate item trades, grey movement). `?` is a stat challenge's
  success outcome (the tooltip has the failure and `arborCertainAt`, which reproduces the guide's
  own Watchful 125 and 167 and is written `× 5 / 3` because `75 / 0.6` is not 125 in floating
  point), `⏏` spends all Permission to Linger, `★` the tribute's rare all-Attar success, `≈` the one
  even-odds option (While away your time, whose 50% is the guide's — the page gives no odds). The
  six options that scale with Permission to Linger or Attar say so in words ("Attar +Linger"),
  never a number, and `linger: null` ("the page does not say") is kept apart from `linger: 0`.
  **The gate is the open storylet**: options are looked up only when a `.storylet-root__heading`
  reads Near Arbor, Far Arbor or A Dream of Roses, since *Walk North* and *Witness a trial* could be
  anywhere; failing that, a greeting in `ARBOR_AREAS` (confirm-only, a guess — no greeting has been
  captured) allows the names that are unambiguous. *Light your candles* is in both cities and does
  different things, so it needs the storylet. This is the **fifth** feature on `.branch__title`.
  Left out: Visit the Queen of Roses, the ambition options and the Coilheart Games petition, which
  are steps in other storylines rather than rows of the guide.

  **L. B. Industries** (`LBI_OPTIONS`): a work option shows the Foreman's Favour its success pays
  (`FF +15? −19`); a payout its cost and item (`110 → Reliquary`), with the 10 Bone Fragments per
  surplus Favour in the tooltip. Rare odds are carried only where the page states them (two rows);
  the rest say the page gives none. Cross-check: the guide's "Min for 100%" is `broadCertainAt` on
  all seven. Leaving the shift (*Bid farewell to …*) takes the remaining Favour and the Work Team.
  **Department of Menace Eradication** (`DME_OPTIONS`, `DME_CONTRACTS`): a hunting option shows what a
  success does to Hiding, Wariness or Savagery (`Hiding −5–7? +1`); nearly every challenge is
  `per × Savagery + plus`, which the page cannot show, so the tooltip works it out at both contracts'
  starting Savagery (Rat 15, Ushabti 30). Cross-check: the formulas reproduce each page's example
  difficulty. *Approach it very casually* and *Explore its lair* give only an example, so they say so
  instead of carrying a guessed multiplier. *Lay poisoned bait* is a Luck challenge at 60% and is its
  expected value. Confrontations and bounties name what they pay, contracts what they set, and the
  rat bounty says it costs 5 actions. Page-versus-guide disagreements (Stalk silently's stat, Shoot
  it's failure, Capture it alive!'s CP) follow the page with `guide` quoted; *Expose yourself as
  bait*'s success and *Search for traces*' rare success are the guide's alone because their pages
  record none. The Fate-locked Miniature Menace is left out: the wiki does not carry its options.
  **Vertiginous Horticulture** (`VH_OPTIONS`, `VH_GROWS`): every figure is `k + d × Difficulty` of the
  growth, which is not read, so a nurturing option shows the **range over the Difficulties of the
  plants it can be used on** (`vhDifficulties`: a Shade-only option only meets Difficulty 2 and shows
  one figure). Cross-checks: the guide's Average Gain equals the pages' success, rare success and rare
  odds combined on every row (which is what confirms the 30% on the four class options), and the
  scaling sale reward reproduces the guide's 22 / 37 / 225 at Nurturing 150 with `Math.floor`. The
  guide's challenge column disagrees with eight pages; each is kept as `guide.ch`. The pages write a
  lost failure as "Loss of (1 − Difficulty)", read as the guide reads it: losing Difficulty − 1.
  **Forgotten Quarter Expeditions** (`forgotten-quarter`, `FQ_OPTIONS`, 2026-09-14, no panel) is the
  fourth on the plumbing and the first with four storylets, each badge answering its own screen:
  *Prepare for an Expedition* the Supplies an option gives (`Sup +3 ▼`, the guide's Echoes per
  Supply in the tooltip), *Begin an Expedition in the Forgotten Quarter* an expedition's length and
  Archaeologist or Fate (`30 sup · Arch 3`, with pay, rivals and the guide's worst-case Supplies),
  *Pursuing an Archaeological Expedition* the Progress an approach makes (`Prog +3? ▼`), the Rivals'
  Progress a hindrance removes and what a conclusion pays, and *A Confrontation with a Rival* the
  Progress a confrontation makes. **A menace an option always raises goes on the badge** (`+Wounds`,
  `+Nightmares`); one only a failure raises stays in the tooltip. It added two aliases to the
  plumbing, both backwards-compatible: an entry's **`aliases`** (the game lists *An afternoon off*
  for the page *An afternoon off (1 FATE)*; whether it drops "(7 FATE)" from an expedition is
  unknown, so both are matched), and `carouselRatings`' **`aliases`** map for a storylet (the
  option pages file preparation under *Prepare for an Expedition in the Forgotten Quarter*, the
  storylet page is titled without it). Titles shared by two storylets (*The Chalcocite Pagoda*
  begins and ends an expedition) resolve by the open storylet. Cross-checks: `broadCertainAt`
  gives the guide's 84 / 167 / 267 for the approaches, `rivalOdds ÷ Progress` its 0.25 / 0.25 /
  0.17, and Rumours of treasure's expectation its 1.4. Disagreements (page followed, `guide`
  quoted): the porter also takes 50 Rostygold, the Pagoda's ending is Watchful 40 not 60, and the
  buccaneering approach's rival chance is only "+0–1" on the page — the 50% is from the guide's
  table. Rumours of treasure's odds and the Temple and Gallery conclusions are the guide's alone.
  Left out: the Broken Granary's conclusion (no wiki page), and the Observer, Khan's Workshop,
  Granite Gallery, Wolf's Reflection and Ophidian Gentleman storylines.
  **Cat and Mouse** (`cat-and-mouse`, `CM_OPTIONS`, 2026-09-15, no panel) covers all six cases:
  the Business Card's *A meeting with the Implacable Detective* and *Finding the Screaming Map:
  beginning the search* (what a case pays and the guide's EPA, `Plaques · 1.19 EPA ▼`), the two
  pursuit storylets *Cat and Mouse: an Elusive Target* and *Cat and Mouse: the Screaming Map*, the
  Medium's *Look at the ivory frame* in *The mirror-frames*, and the six ending storylets (`60+
  Journals + Jade`). **A pursuit badge is the Cat an option makes**, because nearly every option
  spends exactly one Mouse — the clock — so Cat is what varies; the four options spending two
  Mouse name it (`Cat +10 Mouse −2 ▼`), and the 70% Luck lines carry `≈` and their expected Cat,
  since a failure spends the Mouse too. The two pursuit storylets share most titles (resolved by
  the open storylet); the wiki's disambiguating " 1" / " 2" suffixes are aliases. Cross-checks: the
  guide's maximum Cat of 63 (67 for the Medium) is rebuilt from the table band by band, and its
  Echo cost per item column is carried as `echoes`. Disagreements (page followed, `guide` quoted):
  *Time is passing: play it safe* costs 2 actions in the guide and 1 on both pages; the three
  map-half searches are one narrow difficulty higher in the guide; the ivory frame is Luck 90% on
  the page and certain in the guide's plan. *Take the fee* is on the page only.
  **The Season in Soup** (`season-in-soup`, `SOUP_OPTIONS`, `SOUP_ITEMS`, 2026-09-15, no panel)
  badges *Mrs Chapman's Boarding House…*, *An Array of Soups* and *Horatia's Parlour*. Every item
  option pays `y_offset + height / (1 + e^(−0.037 (Persuasive − 150)))` on base Persuasive capped
  at 230, rounded half to even (`Module:SCurve`), on one of three curves by the item's price; base
  Persuasive is **not read**, so the badge is the range 0–230 (`Zee-Ztory ×1–5`) and the tooltip the
  figure at each fifty. The value barely differs between options, so the item is the badge; **★**
  marks the three noise-in-the-walls options. Cross-check: the curve gives the guide's 240 Hints at
  the cap, and the per-week table matches the guide's. **Promenade is one title in all four
  weeks**, so `soupWeek` reads the week off the week-unique options on screen and `SOUP_INDEX[week]`
  picks that week's row; with no week, a generic row says only `item ×1–5`. The week is passed to
  `carouselRatings` as its new, optional `salt`, so a Promenade badge redraws when the week becomes
  readable on the same heading node.
  Five more on the plumbing, 2026-09-15, no panels, each transcribed from its option and storylet
  pages with the guide as the cross-check, and two small shared helpers (`carouselTooltip`,
  `carouselSummary`) for their tooltips. **The Mind of a Long-Dead God** (`long-dead-god`,
  `MIND_OPTIONS`): every payout is Stormy-Eyed −5 CP plus one reward, and a challenge pays **only on
  a failure**, so the badge is the reward with **✗** for "a failed challenge pays it" (`Shadowy +10
  ✗`); Stormy-Eyed is not read, so the tooltip gives `mindFailChance` around the difficulty (narrow:
  60% success at the difficulty, 10 points a level, 10%–100%). Pages that state odds instead of a
  difficulty are read as difficulty = their 50% level + 1, as the pages stating both have it. It is
  the only carousel that also badges **cards in the hand** (`MIND_CARD_CLASS`, skipping the opened
  card's `.storylet-root__heading`, which the plumbing already summarises), and *Rain* and
  *Geology* are **confirm-only strict**: badged only while `currentArea()` reads *The Mind of a
  Long-Dead God*, a greeting nobody has captured. Cross-check: Stormy-Eyed 19 is 190 CP, 38
  payouts, the guide's 380 CP or 38 Screams. **Engaged in a Case** (`engaged-in-a-case`,
  `CASE_OPTIONS`): Detective's Progress on success/failure, actions over one, ▼, and ≈ expectation
  for Luck; faction-card headings are not summarised. The Pursue pages state difficulties at Case
  Difficulty 10 and the guide's formulas reproduce all but *Seek truth in gossip* (35 vs 45; the
  guide's formula is kept, the page quoted). Other disagreements: *Follow a lead*'s actions, the
  Docks' and Criminals' Luck (60% page, 70% guide), the Bohemians' failure Watchful. **The Sunken
  Embassy** (`sunken-embassy`, `EMB_OPTIONS`): Fragments on success/failure and each reward's cost;
  the guide's Min for 100% is `broadCertainAt` of every broad difficulty, and *Peel fact from
  falsehood* is narrow 5, certain at 9, where the guide says 10. **Law-Furnace** (`law-furnace`,
  `LAW_OPTIONS`, `lawBase`): base Actus Reus is the guide's piecewise formula on the rounded stat
  average (continuous at 100/150/190, 480 at 230 as its example says); the advanced-skill checks are
  narrow 4 on the pages and 8 in the guide; *Persona Non Grata* is aliased to *Pro Rata*. **The
  Prelapsarian Museum** (`prelapsarian-museum`, `MUS_OPTIONS`): `CAROUSEL_PLACEHOLDER` gained
  `(first option)` / `(second option)` so the Assert titles, which name a taxon in the game, match;
  the Toxicology Exhibit's 2.4 CP Wounds and the Neathoscope's 1.57 CP Nightmares are the pages' odds
  worked out, as the guide has them; a failed *Request help* gives Scandal and no Identifying... on
  the page, +1 in the guide.
  Five more, 2026-09-15, no panels, with three new shared helpers: `carouselChallenge` (the
  challenge line, narrow certain at difficulty + 4), `carouselEv` (an expectation to one decimal) and
  **`carouselHandRatings`** for a carousel that deals its **own undiscardable deck**: a card in the
  hand is badged with its best option needing nothing special (no `needs`, no `uses`) by the
  feature's `rank` array, and `▾` (`CAROUSEL_MARK_HIDDEN`) when a gated option ranks higher; it skips
  the opened card's `.storylet-root__heading`. `CAROUSEL_COLOR_RISK` (warm brick) is new, for a line
  whose text already names the risk. **On a Heist** (`on-a-heist`, `HEIST_OPTIONS`): Progress and
  Cat-Like Tread; Luck options at their expectation, stat checks at success with the failure's Tread
  (`Prog +1? fail Tread −1`); the hand ranks **Tread before Progress**, because three Tread is the
  whole margin and nearly every card has a safe Progress line. Outcomes the game picks with no odds
  (*Poke through the possibilities*, *Speak to her*, *Abstract the papers*) are labels. Prizes carry
  the guide's Echo values. The Countess's and Envoy's prize storylets were not read. Disagreements:
  the three narrow checks are certain at difficulty + 4 on the pages and one more in the guide.
  **The Spider Symposium** (`spider-symposium`, `SPIDER_OPTIONS`): Applause on success/failure;
  cross-checks are the guide's Min for 100% and its Average Gain at a 25% rare success; no
  disagreements. **Short Stories** (`short-stories`, `STORY_OPTIONS`): pages and actions while
  writing, Potential and cap while reworking, Echoes on success/failure when publishing; the guide's
  Echo-difference column is each tier's success less failure. Disagreements: A Cautious Edit's cap,
  A Daring Edit's difficulty, and Add a touch of darkness's cap of 62 against its own instructions'
  70. **Flash Lays** (`flash-lays`, `FLASH_OPTIONS`) is the **one transcribed from a guide
  subpage** (*Flash Lays (Guide)/Cards*) rather than option pages, and says so; the case and Make your
  Move pages were read. Both marks' difficulties are carried (`{ lo, hi }`); the Auditor's is 2.5×
  the Spirifer's on every row but *If you can't trade on your reputation...*. Two same-titled options
  on one card are one labelled row. It also badges the hand. **Social Actions** (`social-actions`,
  `SOCIAL_OPTIONS`): letters, sends, correspondence rewards and the four assassin cards (☠ on the
  deadly option, one row per title covering both Horsehead Amulet versions); the recipient effects
  are the guide's table; cross-check: the reward thresholds 4 / 5 / 9 are the 10 / 15 / 45 CP spent.
  Three more, 2026-09-15, no panels. `carouselHandRatings` gained two optional, backwards-compatible
  fields: `allowed(storylet)`, a gate for card names too ordinary to badge anywhere, and `salt()`,
  what that gate depends on (so a hand badge redraws when the greeting changes). **Cave of the
  Nadir** (`cave-of-the-nadir`, `NADIR_OPTIONS`) is transcribed from *Cave of the Nadir
  (Guide)/Cards* and the guide's value analysis — the card option pages were not read — plus *Enter
  the Cave of the Nadir*'s pages. Badge: what it gives, the guide's Echo value, the Irrigo
  (`Enigma · 62.5 · Irrigo +2 ▼`); the hand ranks by value then least Irrigo. Ten ordinary card
  names (*Losing*, *The Web*, *Old Bones*…) are **confirm-only strict** on the greeting *Cave of the
  Nadir*, never captured. *The Sound of Wings* is also in `ZEE_CARDS` — the one card name two tables
  share — and is safe only because the zee gate and the Cave gate need different greetings; the
  Nadir suite pins that. Cross-check: `nadirLeaveLoss` reproduces the guide's penalty table.
  Disagreements (table followed): the Rubbery Man's Irrigo, the black ribbon casket's 312.5 vs
  312.65, and the Radical Factotum's missing Favour. Same-titled options on one card are one row; the
  option titled "-" is left out (no letters to match). **Artistry in the Empress' Court**
  (`empress-court`, `COURT_OPTIONS`): Inspired... on success/failure while working, a finished
  work's goods (every minor 17 Echoes, every major 30, which the tests pin, so the item is the
  choice); cross-check 153 / 300 CP = Inspired 17 / 24. Disagreements: the organ recital's narrow
  Austere 6 vs 7, and eleven works' Making Waves or menaces. *Seek out the music of stars* is not in
  the guide's tables. **Breeding Monsters** (`breeding-monsters`, `BREED_TABLE`, `BREED_OPTIONS`):
  the three progress storylets (CP a success makes) and the seven breeding storylets, each with the
  same four `Breed the …` titles resolved by the open storylet; badge both payouts and the expected
  Echoes; cross-check: every guide expectation is 70% / 30% of its two Echo values, and 21 CP at +3
  is the guide's seven actions.

  Five more, added 2026-09-16, all storylet-and-option markup with **no panel** (asked for that way).
  **Tales of Mahogany Hall** (`mahogany-hall`, `MH_BUILD`, `MH_SHOWS`, `MH_ODD`, `MH_DAYS`): the CP is
  the badge's number in both directions — a building option's Tales gain (`Tales +2? · Brass ×102`), a
  show option's Tales cost (`−8 CP? · Jade ×200`), and a day on *The weekly variety bill!* with the
  Tales it needs and the show's own reward, which is paid whichever option you take there and so sits
  on the day and the storylet rather than on a branch. Cross-checks: the seven days need Tales 8…14 in
  order, and no show's failure costs less CP than its success. The storylet pages supplied the names
  the guide's table hides behind day links — Friday's show is *Fallen London's Best-loved
  Entertainers* — and *Assist a hypnotist* and *Watch from the audience* each sit on two storylets and
  resolve by the open one. Four rows that raise four or five menaces whatever happens carry words
  rather than a figure. Disagreement (carried both ways in the tooltip): the guide prints *Smoke and
  mirrors* twice, at Moon-Pearl ×226 and ×113. **Master-Classes in Etiquette** (`master-classes`,
  `MC_PUPILS`, `MC_LESSONS`, `MC_TRIALS`): Pygmalion CP and the pay (`Pyg +2? · Brass ×97`), the
  graduation as a reset plus a lump, and a pupil as the whole course's pay and the guide's EPA — the
  only choice that changes the rate. `▼ Pyg −2` marks the Pygmalion challenges, whose failures push
  you back. Two cross-checks: a basic lesson pays its own difficulty in goods (97 at Persuasive 97),
  and a narrow Pygmalion challenge is certain 4 levels above where it starts — twelve of the thirteen
  rows agree, and the Scullery's *Take supper with him* (9, "100% at 14") is the one that does not, so
  its tooltip prints both. The two Fate pupils' lessons are **left out**: the guide records their
  titles only as "Choice 1" / "Storylet 2", and there is nothing to match on; their rows on *Provide
  Master-Classes in Etiquette* are badged, since those titles are known. `MC_ALIASES` points the
  wiki's disambiguated *Educating Lyme 1* at the game's *Educating Lyme*. **Patrolling the Sixth
  Coil** (`sixth-coil`, `SIXTH_FLOORS`, `SIXTH_ROOM_OPTIONS`): the first feature whose **storylet
  headings are randomised too**. Four qualities rewrite the room name (Locales), the option's verb
  (Verbs), the way out (Passages) and the direction (Directions), so the table carries all **35** room
  names across the four floors and enumerates each option's VERBS as aliases, wildcarding only the
  direction and the passage — nine new `CAROUSEL_PLACEHOLDER` entries cover the rest. Enumerating the
  verbs is load-bearing: a wildcard verb makes "Sneak north through a bent trail" and "Slip through a
  cracked mirror" the same pattern, `carouselLookup` answers nothing for both, and neither is badged.
  Badge: what the action does to the two progress qualities and the stat it is checked on (`Patrol +1
  Coil +1 · Watchful 250?`), since the guide's rule is to leave at Patrolling + Coiling = 39, which is
  what makes *Examine a sealed door* — `Patrol +2`, no Coiling, no challenge — worth two of anything
  else. A Burden shows its three levels of Unburdened (60 points of every attribute); the exit
  payouts show what each pays per point of Patrolling, with the figure at the cap of 40 in the
  tooltip. Disagreement: the guide calls the payout quality *Patrolling the Labyrinth* and the option
  pages call it *Mapping the Labyrinth* in seven places; treated as one quality, badged with the
  guide's name. **The Rat Market** (`rat-market`, `RM_SELLS`, `RM_BANDS`): a shop, not a carousel.
  Entry costs 3 actions once a weekend and 0 after; selling costs none. A sale badges what it is worth
  in **Echoes as a range** — fresh market to saturated — because Rat Market Saturation is stated
  nowhere this script can read, and every price is **derived** from the one figure each option page
  gives, the item's Nominal Sale Value: nominal × 1.32 / 1.12 / 1.00, ÷ 10 pence a shilling. That
  reproduces every Rat-Shilling price the guide prints (165/140/125, 660/560/500, 825/700/625,
  4125/3500/3125), which the suite pins. What the market **sells** is deliberately not priced — the
  stock turns with the Rat-Wind, the Rat-Moon and two seasons — and the Maundering Rat's Stall and the
  Tatterdemalion Tent say so instead. **A Boxful of Intrigue** (`boxful-of-intrigue`, `BOX_ROUNDS`,
  `BOX_REWARDS`): the badge's one claim is the **side**, in words (`Conscience · Box +1?`), because
  every round is the same broad Shadowy 130 for the same one point and what separates them is which
  power they serve — serving the wrong one is not a smaller reward but A Turncoat. Colour follows the
  side only after the words have, teal against warm brick rather than red against green. The two Salon
  options suit either side and pay no Kingmaker, and say so. Correction from the option pages: the
  guide's rewards table prints Correspondence Plaque ×6 against all six payouts and the payout pages
  give none — the six come from three plays of *Intercept the messages*, so they are off the payout
  rows and named in every payout's tooltip instead.

  Four more, added 2026-09-16, again storylet-and-option markup with **no panel**. **Underclay**
  (`underclay`, `UC_PROGRESS`, `UC_REWARDS`): two progress qualities rather than one, each on its own
  storylet, spent on the hub *Escape from Underclay* — badge is the points a success makes and what a
  failure takes BACK (`Confessions +30? −13`), and for a reward its cost, its pay and the guide's
  Echoes **per point** (`Fal 50 → Labour ×3 · 0.15/pt`), which runs the opposite way to intuition:
  the cheap rewards are the efficient ones. A failure that only raises a menace stays in the tooltip,
  as everywhere else. Two cross-checks: every broad "Min for 100%" is the difficulty × 5 ÷ 3, and the
  Echoes per point fall into three bands by the **total** points a reward costs, which is what checks
  the three two-currency rows against the six single-currency ones. The option pages add a tenth
  reward the guide's table has not got (*…fight for the Admiralty*). Note: this guide puts a narrow
  challenge's 100% five levels above its difficulty where the Master-Classes guide uses four; both are
  carried as stated. **Hunting Bees in Old Newgate** (`hunting-bees`, `HB_OPTIONS_RAW`, `HB_REWARDS`):
  the badge names the **attribute** (`Bees +25? −6 · Watchful 88`) because *Dagger or Flint* decides
  whether the checks are Watchful or Dangerous and almost every option shifts it by a random ±10, so
  the same option is not the same option two actions later. Airs rows carry their window. Three of
  those windows differ between the guide and the option pages by a point; the **pages** are followed
  and each says so. The way out is titled plainly *Escape*, which `HEIST_OPTIONS` already owns, so the
  row is filed under the wiki's *Escape (Flint or Dagger)* with the plain title as an alias — the
  first time a name collision has been resolved that way rather than by dropping a row. **Featuring in
  the Tales of the University** (`featuring-tales-university`, `FTU_STEPS`): the only feature in the
  file that badges storylet **headings and nothing else**, because the guide records no option tables
  for the storyline. Badge is the level and what the step does (`FTU 6 · locks the first carousel ⏏`);
  `⏏` marks the two irreversible steps and is deliberately NOT the `▼` used for "uses something up",
  since nothing is consumed — a door closes. It quotes no figures at all: the guide gives none, and
  the storylets you play alongside these belong to the first two Term Passing... carousels, which are
  not badged either. Two titles end in a blank the game fills in, so each matches bare and wildcarded
  (a new `(department)` entry in `CAROUSEL_PLACEHOLDER`). **Term Passing...** (`term-passing`,
  `TP_ROWS`): the guide covers three carousels of the same shape, never open at once, picked by
  Featuring in the Tales of the University — and **only the last, *A Respectable Academic* (FTU 30+),
  is carried** (by request, 2026-09-16). It is the only one still open once the story is done; the
  first two lock behind you. The badge has three parts in this order: the Term Passing... CP, the
  guide's Echoes, and **last any Connected the option builds** (`TP +4? · 1.24 E · Benthic +12`). The
  Connected is last because it is the reason to run the carousel rather than the reason to pick one
  option over another — the Echoes rank the options, the Colleges are what you are there for. Only
  **gains** show; a Connected an option spends is written with a minus sign and stays in the tooltip,
  the way a menace on a failure does everywhere else. `tpConnected` **reads those figures out of the
  row's payout** rather than storing them a second time beside it, so the badge and the tooltip cannot
  come to disagree; the name is cut at a comma so a run of clauses can never be swallowed into one.
  Three rows the guide does not price fall back to the first clause of the payout, **skipping a
  Connected clause** — it is already the last thing on the badge, and twice reads as two payments.
  *Historical:* while all three carousels were carried, the badges had to quote two readings at once
  (`1st … | 3rd …`), because the third renames the first's storylets into Title Case (*Off to the
  Library* against *Off to the library*), `normalizeName` folds case away, and `carouselLookup`
  answers nothing when two rows match — which would have left three dozen options silently unbadged.
  Dropping the other two carousels dropped that whole mechanism (`tpMerge`, `TP_SHARED`,
  `TP_ORDINALS`, the bespoke `tpSummary`) with it. If they are ever restored, restore the merge too.

  Seven more, added 2026-09-17 from the Early PoSI shelf of the guides, storylet-and-card markup with
  **no panel** (by request). Six of them share **`posiSpec`**, a small reading of one row shape
  (`win`/`lose` as `[tag, n]` change points, `sets` for a quality SET to a value, `luck`, `pays`
  with the guide's Echoes, `label` for a fixed badge) so that none of them re-derives the badge text:
  progress first, then the failure's after a slash, bare signs when it moves only what the success moved
  (`Posting +2 CP? / +1`), named when it moves something else (`Clues ×270? / Inv −5 CP`); a Luck line
  at its expected value (`≈War +0.5 CP`); a payout with the guide's success and failure Echoes
  (`Rifles · 17.5? / 7.5`). A tuple's third element overrides the " CP" unit — the Newspaper's copy is an
  item count. A label takes no `▼` of its own (it is written to say what it costs) and is coloured as a
  payout when it uses something up, as an exchange is. **A Trade in Reputations**
  (`trade-in-reputations`, `TIR_OPTIONS`, `TIR_STATED`) has its own spec because every figure depends
  on Advertising Profile: Enterprise, which is not readable mid-campaign: the badge quotes **Enterprise
  25** — the free maximum the guide raises it to at once — and says so in the rules, with 0/10/15/20
  in the tooltip (`NR +312/411? −156`: Standard, Rare, and the Standard loss). The Change Tables page
  states the three tables at twelve Enterprise levels AND the logistic curve behind them; both are
  carried and the suite pins one against the other. It badges the campaign deck in the hand (`▾` for a
  line behind a spokesperson, a hireling or an item) and every option. The card *Have (Campaign Focus)
  Reviewed* is titled after the product in game, so four expansions are aliased — **not captured** —
  and `carouselHandRatings` now honours `def.aliases` so the hand finds it too; `(campaign focus)` is
  a new `CAROUSEL_PLACEHOLDER` for the two hireling options. The four *Complete the paperwork* options
  share one title and are one row. **Riding the Savage Cobbles** (`savage-cobbles`, `RSC_OPTIONS`),
  **Working toward a Foreign Posting** (`foreign-posting`, `FP_OPTIONS`) and **Fighting a War of
  Assassins** (`war-of-assassins`, `WOA_OPTIONS`) are ordinary level carousels; each storylet heading
  says its tier (`Cobbles 5–6`, `Posting 7 · cash in`, `War 4 → Tension`), and the suites derive the
  guides' action counts (14, 14, 11 a round and 34 a prize) from the CP arithmetic. The Foreign Posting
  guide labels its tiers 0–5 and 5–7; the pages lock at 5 and are followed. **Publishing a Newspaper**
  (`publishing-newspaper`, `NP_OPTIONS`, `NP_HOURS`): one storylet per Hour, the badge is the copy a
  line writes (`Sal +12?`), a failure takes copy back only at Hour 2 (`/ −6`), and an edition shows
  what it needs and the guide's Echo range (`Merit 60 → Journals · 34–62`). The guide lists no
  challenges; the pages have Shadowy 115–130 on nearly every line, which is followed. **Embroiled in
  the Wars of Illusion** (`wars-of-illusion`, `WOI_OPTIONS`, `WOI_CARDS`): the Investigating/Seeking
  carousel, the Bats/Cats one and the Theosophistical cards (also in the hand, ranked by the Seeking
  they make; the option the wiki files as impossible is a label so it is never the pick). Ten rows
  disagree with the guide and each carries a `guide` field the tooltip prints — the suite pins the list.
  Several storylets share an *Enough* and a *Done for now*; they are one row per storylet, resolved by
  the open storylet. The Mahogany Hall levels (15+) are story steps without figures and left out.
  **The Temple Club** (`temple-club`, `TC_OPTIONS`): exchanges, not a carousel — every badge says what
  it takes and what it gives (`Rostygold ×300 → Scintillack`), `★` on exactly the guide's four reasons
  to come, the guide's verdict in the tooltip.

  Three more, added 2026-09-17, again storylet-and-card markup with **no panel**. **Attending a Party**
  (`attending-party`, `PARTY_OPTIONS`): the badge is Talk of the Town CP (`posiBadgeCore`), then a Time
  cost other than 1 (`Time −2`, `fail Time −2`), Making Waves, and the Favours (`partyBadgeText`). A
  party card offers a **different option at each Time Remaining**, and Time Remaining is not read, so
  the hand badge is a **label** (`party card · Time 5, 4 and 3`), never one option's figure; the opened
  card's option is badged normally. Five rows disagree with the guide and carry `guide`. **Searching
  out a Missing Woman** (`missing-woman`, `MWS_OPTIONS`) and **Doing Business in Wilmot's End**
  (`wilmots-business`, `DBW_OPTIONS`): two carousels of one shape — an opening choice that SETS the
  progress and a gating quality (`Search → 2 Looking → 2`), steps at 2 and 4, a choice at 3, payouts at
  5 — with the gating range on each storylet heading (`Search 4 · Looking 2–3`) and the two Luck cards
  in the hand ranked by expected CP (`posiSearchRank`). Both share Dramatic Tension with War of
  Assassins. The payout titled *An exchange of favours* is filed as `An exchange of favours 2` with the
  plain title an alias, because `FP_OPTIONS` owns it — the Hunting Bees precedent.

  Four more, added 2026-09-17, card-and-storylet markup with **no panel**. **Brawling with Dockers**
  (`brawling-dockers`, `BRAWL_FIGHTS`, `BRAWL_REWARDS`): one storylet whose fighting options are titled
  the same for a group and a lone fighter but pay differently, so `brawlSide` reads the side off the
  REWARD titles on screen ("Accept a share of …" is a group, "Claim …" alone) and the badge shows both,
  group first, until one is there; the side is in the `salt`. Each variable reward carries its stated cap
  and the Brawl it is reached at, and the suite pins cap = 25 × (that − the threshold). **Assembling a
  Skeleton** (`assembling-skeleton`, `SKEL_BONES`, `SKEL_BUYERS`): bones on *Assemble a Skeleton* show
  pennies and attributes as [failure, success] ranges — Implausibility is only ever a failure's — and
  buyers on *Seeking Buyers* their primary and secondary pay and `exhausts`; the declarations and the
  Draconic Spine are left out. The buyers of some weeks only are `SKEL_OCCASIONAL`. **The Bone Market panel**
  (`bone-market`, 2026-12-20) prices the skeleton in progress, as Myself has it, with every buyer: `skelSale` is
  the pure calculation, `SKEL_PAY` each buyer's terms off the option pages, `SKEL_PRICES` the Echoes. A lack in
  the skeleton takes a buyer out of the ranking; a lack in your own Respectable, Dreaded, Bizarre or Suspicion
  only marks them, since an outfit or a busker mends it. The three world qualities are on no tab: the player
  sets them in dropdowns, kept until Tuesday 11:00 UTC. The Zoological Mania Bonus is hidden in the game, so it
  is derived from the declared type. Option titles end in the skeleton's
  description, a new `(skeleton type)` entry in `CAROUSEL_PLACEHOLDER`. The bones came from the guide's
  /Bones table, with every option page parsed for the pennies as the cross-check; four rows follow the
  page. **Professional Activities** (`professional-activities`, `PROF_JOBS`, `PROF_PAYMENTS`): 66 jobs
  GENERATED from the six *The Business of a …* storylets and their option pages, checked against the
  guide's per-profession tables; the fourteen disagreements carry `guide`. A job's badge also names the
  menace a failure adds (`· fail Scandal +2`, from `failTag`, the row's `failGives` cut at " CP"),
  between the pay and the Services; the 23 failure menaces were re-checked against every job page on
  2026-12-09 and *Deal with Peach Brandy pirates* gained its Suspicion +2 (the page writes "+2?").
  **Hearts' Game**
  (`hearts-game`, `HG_ACTIONS`, `HG_REWARDS`): the 50 accomplice cards' basic and advanced actions
  (Progress, Prep gained, Prep needed, Counterplay, the Tolerance rule) from the option pages, the hand
  ranked by Progress with a formula counting as nothing; the Page of Quills rewards with the guide's
  values. *Set an ambush* is filed under the wiki's *Set an ambush (Page of Inversions)* with the plain
  title an alias, because Hunting Bees owns it. Since 2026-12-05 also `HG_RECRUITS` (the 25 draft cards
  in Hearts' Parlour, titled in capitals, badged with class, stat and the most Progress their cards make,
  in the hand through a `spec` override on `carouselHandRatings`), `HG_COUNTERPLAY` (the five autofire
  cards; Evasion 1 and 2 share a title and are one row, the numbered titles aliased) and the five
  one-time capstone rewards. The storylets around a round were left out by the player's choice.

  **The Relickers** (`relickers`, `RELICKER_OPTIONS`, `RELICKER_TIERS`, on `carouselRatings`; no panel by decision): four
  opportunity cards, each unlocked by one stat at 25, on which a rag-and-bone man trades Certifiable Scrap for goods --
  the Capering (Persuasive), Coquettish (Dangerous), Curt (Shadowy) and Shivering Relicker (Watchful). Each has the same
  eight trades (25 to 200 of its stat, 5 to 3200 scraps), three recertify gambles and one or two extras, 49 options in all.
  **The badge is the ware and the quantity, by decision** (`Soul ×62.5≈`, `Brass Ring ×3`): tiers 1-4 are a 50% Luck
  challenge whose failure pays a quarter, so the expected quantity is quoted with `≈` and the rare success stays in the
  tooltip (its odds are not on the page); a trade the Airs of London hides carries `▾`. A recertify gamble says
  `Scrap +5 / −4 ≈ +0.5`, never the advertised gain alone. The guide’s Echoes per scrap are in the trade tooltips as the
  guide’s estimate, not on the badge. **Traps:** *Recertify an armful of scraps* and *Recertify a double-armful of scraps*
  are on two cards (the wiki disambiguates them `1`/`2`), so the lookup is keyed by the OPENED CARD, and the two entries
  differ (the Capering double-armful also pays Walking the Falling Cities +10 CP); no option is retitled by the Airs (three
  variant tables on these pages retitle result text only). Whisper-Satin asks Dangerous 70 on its page and 75 in the
  guide; the page is followed. Research: `docs/superpowers/research/2026-09-29-relickers.md`.

  **The Stacks** (`the-stacks`, `STACKS_OPTIONS`, `STACKS_BOOKS`, `STACKS_FINALES`, on `carouselRatings`; no panel by decision): the
  Firmament's library, played from the OPPORTUNITY DECK: choose a book on *A Card Catalogue*, play cards to 40 progress, *Claim
  the book*, play cards to 40 again, *The Reading Room*, read the book (a finale storylet), thread back out. 56 card options over
  the standard and violet cards, the eight-book chooser and eight finale options. Nearly every option pays 5 progress, so the
  figure that varies is what an option **costs and risks**: `P +5? · fail N +6`. The badge is the progress (or what the option pays
  instead), a `▼` for a resource spent, `?` for a stat check (the success value is quoted) or `≈` for a Luck challenge (the
  expected progress), what it always adds, then the failure's menace **in the headline**: Noises in the Library fires *WE WILL HAVE
  SILENCE* at 8 (Wounds 8, the Boatman) and eight options add 6 on a failure, so those take `CAROUSEL_COLOR_RISK`. The script
  cannot read Noises: it states the risk and never gates on the level. **No EPA anywhere** (the guide gives 5.27, 9.94 and 6.2-6.3).
  A book and a finale carry the guide's Echo and Stuiver totals, labelled its estimate (the Anticandles need the Mausoleum Stalls,
  the Ratwork Mechanisms Risen Burgundy). **Traps:** every option is keyed by the OPEN CARD, because *Take the opposite door*, *Move
  on quickly*, *Keep going*, *Climb*, *Use a key*, *Go up* and *Go down* are ordinary phrases and *Take a moment to regroup* is already
  a row of the Seven of Loins feature; the wiki disambiguates five titles with a parenthesis (`Climb (A Discarded Ladder)`), the game
  shows the plain text; the Chained Volume has two wiki titles and one game heading (`STACKS_ALIASES`); `Course correct`, the whole
  *An Index* card and four more options are stage-only. Left out: the two Clamorous Cartographer cards (pictures only on the wiki),
  the exit storylets, *Within the Hollow* (its page records no option) and the Codex's finale. Research:
  `docs/superpowers/research/2026-09-29-the-stacks.md`.

  **The Marrow Behind** (`the-marrow`, `MARROW_OPTIONS`, `MARROW_TALE`, on `carouselRatings`; no panel by decision): the Late-Firmament
  activity in Procession. A trip is three moves: on *The Skeleton of the Sky* pick one of ten forms (each strains one of four aspects,
  and the aspect just strained is locked for the next move), each form deals a hand of three from its corpse's cards, and *Return to
  your mooring* (no action) turns the currencies into Tempestuous Tales by a formula printed on its page. **The badge is that figure**,
  computed from the option page's quantities through the formula (`TT 10`, `TT 10–14`), so every card sits on one axis; a range the
  page itself marks unsure carries `?` in front (`TT ?5.2–8.6`), a stat check `?` after. What does not convert (Moonlit, Moon-Pearl,
  Amber, Memory of Light) is named after it. The guide's half-Echo per Tale is in the tooltip as the guide's figure. **No EPA.** A
  **story step** (the scars, the sights, the location unlocks) pays a quality, so it is a label with its requirement and never a
  number; a **form** is a label naming the corpse and the aspect it strains. 61 rows: 33 that pay currencies, 2 items, 15 story steps,
  11 forms. **Traps:** *Decipher the message* pays Mote 1 and Spark 5-9, 10-14 Tales, above the guide's "best card" (*Dare to look upon
  him*, 10) -- the badge follows the page and the tooltip says the guide disagrees; *Crush them* pays Scrap 35-56 on the page, the
  guide's Stuivers imply 40-56; the guide lists Dendritic Spark at 0 Echoes while the formula gives it a Tale; two cards go by another
  heading in the game than on the wiki (*The Hunger*, *The Oath*: the wiki adds "(The Empty Corpse)"; `MARROW_ALIASES`), and the forms
  sit on two storylet headings; every option is keyed by the open card because *Forget*, *Escape*, *Follow her*, *Negotiate* and
  *Defy* are ordinary phrases; *Consume what is not there* is a row of the Firmament guide feature and is left to it. Left out: the
  three "White as ..." cards, the exit, the shop and the airship upgrades. Research:
  `docs/superpowers/research/2026-09-29-the-marrow-behind.md`.

  **Spending Secrets and Counting the Days** (`spending-secrets`, `CTD_OPTIONS`, on `carouselRatings`; panel `spending-secrets`,
  `renderCtdPanel`, the seventh behind the ⚙ UX launcher -- the panel was the user's decision, 2026-10-03): once *Spending Secrets*
  is 4, a dozen unrelated cards and storylets each grow ONE option paying 5 CP of Counting the Days (CtD) and usually some A
  Pocketful of Loose Change (PLC); CtD 14 opens *Secrets and Spending*, every reward on which resets CtD. There is **no area gate**: it
  lives on cards and storylets, and an option is badged only while its own card is OPEN (`In passing` and `Loaded down` are ordinary
  phrases). 46 rows: 37 earning (the eleven faction cards, two at any level, six under CtD 6, 5 / 6 / 5 in the later bands) and 9
  rewards. **The badge** is `+5 CtD · +2 PLC`; `≈` where the PLC rests on a Luck challenge (the expected figure; odds in the tooltip),
  `▼` where it uses something up, `★` on the options that pay the most expected PLC among those that also pay CtD for your band, `?`
  in place of the star on an option that is ever starred when CtD has never been read, `~` after it when the reading is over a minute
  old. A reward is `1 Mark → Bottle of Morelways 1872 ×120 ✓ · Favours: Constables +1 …`: cost, what it buys, ✓ / ✗ / ? for PLC and
  Marks (Marks come from the Possessions reading), then every Favours, signed. Colour is a category (teal earns, gold rewards, grey
  cannot afford) and never carries a claim alone. **State:** CtD and PLC are banked off the Myself tab (`bankCtdQualities`, key
  `fl-ux-ctd-reading`) and may be set by hand in the panel (`fl-ux-ctd-manual`), a hand-set figure used only where nothing is read.
  `ctdActionsToGo` gives a RANGE, since the Myself tab names a CtD level and a level is a range of change points. **Traps (pages over
  guide):** the page locks *Dicing*, *Listen to them*, *Take him to the theatre*, *Read a calming book*, *Take some honey* and *Unleash
  Baseborn* at CtD 6 (that is the guide's "under 6" band) and *Look at those coins* at 10; *Look at those coins* and *Ask someone else
  what they saw* are **Luck 50** challenges the guide does not mention; *Chancing a Mark* resets PLC to 0 on a win; *Quite a moral
  afternoon* also asks Subtle 4; *Go with her to a gambling-house* says CtD "10" with no upper end. Left out: the Lodgings Gossip's
  second Safe-Conduct option (its storylet is a generic title), *Choosing a Side*, and the *Numismatrix* intro. Research: the option
  and card pages, fetched through the API on 2026-10-03.

  **Philosofruits** (`philosofruits`, `PHF_CARDS`; panel `philosofruits` added 2026-10-08: growing qualities, held items (the harvested Ascetic/Curious/Frivolous/Blackened Philosofruit, Sustenance on Possessions, captured 2026-10-08), recipe tables): the Fate-locked activity in the
  Wisp-Ways behind the Mangrove College (*The Mushroom's Dream*, 25 Fate), played from its own deck. **The first feature matched by
  PICTURE**: the wiki records no card or option text of Fate content, so Philosofruits (Guide) names every card and option by its
  file (`Treeblue.png`, `treesmall.png`). Each row carries that picture and a `title: null`; a filled-in title wins over the
  picture, and a titled card is no longer matched by its picture at all. An untitled row's tooltip quotes the name the game shows,
  so filling titles in is copying them from the tooltips into `PHF_CARDS`. Three card titles are in (a phone screenshot of the
  hand, 2026-10-07, tied to rows by the card art): *A Philosophy Close to Home* (passerby), *A Meeting of Minds* (argument), *The
  Deeper Wisp-Ways* (jungle); no option title yet. `phfImageKey` compares lower case, no folder, no
  extension, no trailing `small`. **Where the picture is read** is unverified apart from `.hand__image`: the first `<img>` in
  `.branch__left` (an option), under `.media--root` outside a branch (the opened card), under `.small-card-container` (compact
  hand). **The gate is the greeting, for every row** -- `PHF_AREAS`, *The Wisp-Ways*, taken from the story page, not captured --
  because the pictures are reused all over the game; a wrong guess badges nothing. An opened card matched by picture must also show
  only its own options, or neither it nor they are badged. **The badge** is what a success does to Yield / Asceticism / Curiosity /
  Frivolity / Rot by letter (`+A?`, `+3Y −3C`, `+Y · Nightmares +2`), `?` on a stat challenge, `clears hand` on the one option that
  does; a hand card joins its options with ` / `. No ranking (the letter you want depends on the recipe; the tooltip has the
  Harvest rules and the guide's best recipe). 13 cards, 24 options. **Traps:** `salon3small` is Frivolity on one card and Yield on
  another, and `blacksmall` is on two cards, so options are matched within the open card; the guide's "Shapeling Arts 2" is read
  as difficulty 2 and the tooltip says so; a "-" failure is "nothing the guide records". Left out: the Harvest and Philosophy
  storylets (the guide gives neither titles nor pictures for their options). Research:
  `docs/superpowers/research/2026-09-29-fate-locked-guides.md` §7.

  **Flute Street** (`flute-street`, `FS_OPTIONS`, added 2026-12-13; filed under London; badges only, no panel). The Fate-locked
  Rubbery quarter: Time Passing in Flute Street (TP) rises by 2 CP a success and 1 CP a failure; options at TP 0–6 do nothing else,
  at 7–8 they also pay, at 9 one pays and resets TP. **The badge** is what a success gives, in short words (`FS_SHORT`): `+2 TP?`
  at 0–6, then the payout (`Rubbery Skull ×1? · Secret ×5 · Clue ×35 · Shapeling Arts +1 CP`), then what it spends as `−` parts,
  then the **EPA** (added 2026-12-14, `FS_PRICE`, `fsEpa`), a Favour last. The EPA is what that one action's items fetch, success
  only -- every option at a stage advances TP alike, so it compares like with like; it is not the activity's EPA (the guide's Raw
  2.45, in the tooltip). Prices are the item pages' Bazaar sale, else Scrip (Thighbone, and the Rubbery Skull via 125 Nightsoil from
  the Tentacled Servant, a second action) or Stuivers (Warm Amber) at the Economy panel's ratio, marked `≈`; `≤` where an unpriced
  item is spent (the Reflection's Sudden Insight); a range for the guide's "up to 1" fossil (`upTo`); none where an item gained
  has no price (Hound, organ). No ranking. The +2 TP of the 7–8 options is in the tooltip only. **Matching** reuses
  `phfCardImage` / `phfBranches`: an untitled row needs the open storylet's picture AND the option's, because option pictures repeat
  inside Flute Street (`whispered_secret`, `magnifyingglass`); a titled row goes by title alone. **The gate** is the greeting,
  `FS_AREAS` = *Flute Street*, the wiki's name, **confirmed in game 2026-12-14**. **Traps:** a failure is three claims (a menace, +1 TP alone, or
  the guide's `?`, `failUnknown`); the Direful Reflection needs two Appalling Secrets and takes one; the Underground Organ takes
  all Rubbery Favours (7, the cap) and is the one TP 9 option that does not reset TP. Left out: the trip in and out, and the
  historical Horticultural Show option. 23 options. Research: `docs/superpowers/research/2026-09-29-fate-locked-guides.md` §8.

  **Economy** (panel `economy`, `ECON_*`, `renderEconomyPanel`; the sixth behind the ⚙ UX launcher): Roof Economy (Guide) and Stuiver
  Grinding (Guide) are prices, shops and Stuiver-only items with **no storylet options**, so this is a panel and no badge. Ten
  filterable tables: the Roof shops' buy / sell matrix (16 items × five markets), the Zenith and Risen Burgundy trading posts, what only
  Stuivers buy (14 items, by price), the Stuiver grinds (StPA, EPA, all in), the Bone Market skeletons, Railway Steel per station,
  Making Steel, where Bessemer Steel Ingots come from (12 sources), Hinterland Scrip an action and the station statues. **Everything
  in Stuivers, by decision:** a figure the source gives in another unit is converted only through a ratio the guides state (1 Echo =
  20 s, from Tantalising Possibility s2 or E0.10; 1 Tempestuous Tale = 10 s; 1 Scrip ≈ 0.5 E = 10 s), shown "≈ s…" with the source in
  the tooltip; an item priced in another item with no printed equivalent stays as the item, and a "-" cell is "not traded", not zero.
  **The panel checks itself:** the Echo ratio is confirmed three times (Tantalising Possibility, Fifth City Relic, Glimpse of Anathema),
  the Tale ratio at the Sous, Ecdysis's "5.4 EPA if converted" is 3.8 + 32 ÷ 20, the Sous's 41.67 is 500 ÷ 12. **Where a guide is
  wrong:** Roof Economy files the Burgundian Doublet and Gown as Hats (the item pages and Stuiver Grinding say Clothing), and the Steel
  table's printed floors (94 Steel, 2115 BSI) are below what its rows add up to (96, 2163) while the ceilings agree, so the panel shows
  both totals. The statue table is DERIVED from `ST_OPTIONS`, not transcribed again. Both Firmament guides carry a "needs work" banner
  (no trading posts for the Sous, Queeneater's and Stonegift). Research: `docs/superpowers/research/2026-09-30-economy.md`.
