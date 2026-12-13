# Choice Helper: Railway & beyond features

Feature notes for the Railway & beyond group.

> Split out of [`AGENTS.md`](../../../AGENTS.md) on 2026-12-13, word for word. "Above", "below" and "this file" may
> refer to text that now sits in a neighbouring file; search `docs/dev/` for the name.

  **Helicon House** (`helicon-house`, `HH_OPTIONS`, `HH_COMPANIONS`): the evening in Ealing Gardens.
  A badge carries Fitting in at Helicon House, the **Time Remaining window** and whatever shared
  progress quality the option also pays (`Fitting +2? · TR 2+ · Investigating +20`). The eight options
  that **end the visit** lead with `ends the night` before their payout, because three of them are the
  cash-out the whole evening was for and spending one early throws the progress away. Three of the
  guide's rows are one option in game — the wiki's trailing `2` is a disambiguator — so *Listen to the
  compositions* is one row with a `[1, 2]` range, and the Euphonium and practitioners rows are one
  each. *Make polite conversation with (a railway passenger)* is in `CAROUSEL_PLACEHOLDER`.
  *Arrive fashionably late* is also an option of Attending a Party: a **known, safe exception** to the
  one-name-one-table rule, because `carouselRatings` looks an option up only inside the open storylet,
  and the suite pins the pair so it stays known.

  **A Church in the Wild** (`church-in-the-wild`, `CH_OPTIONS`, `CH_PAIRS`): the largest table of pure
  CHOICES in the file — nothing any of it pays is an item. Fifteen storylets each ask you to pick, and
  each pick moves two of six qualities that are compared in three opposed pairs at the Bishop's
  Inspection a dozen actions later; NOTHING on the screen says which. So the badge is
  `Evangelism +1 · Humility +1` and the tooltip names the comparison it decides. *Play wildly* and
  *Play softly* on The Devil's Due are the only rows that move a quality DOWN — all six at once, three
  each way, exact mirrors — so they get the warm brick rather than the setup colour, and the suite
  pins that they mirror. The Patron's storylet is *Selecting a Patron*, not the guide's section title.

  **Law-Hunting** (`law-hunting`, `LH_OPTIONS`, `LH_FORMS`): a chase closes at 55 change points of
  Capturing a Law, and a hunt action pays 6, 4 or 2 depending on whether your form answers the law's —
  so the same chase is ten actions or thirty, and the badge is the band plus the menace a failure
  pays. A form-change badges the form it buys and what it is the answer to. Every option here is
  filed under the wiki's `(Hell's Chagrin)` title with the plain one as an alias, the activity having
  moved to Marigold Station from the 2025 Estival; `(type)` is in `CAROUSEL_PLACEHOLDER`.

  **Moulin Expeditions** (`moulin-expeditions`, `MX_OPTIONS`, `MX_DISCARDS`, `MX_ASSISTANTS`): the
  badge is what an option COSTS, not what it pays — Supplies are fixed when you set out and cap how
  far you can walk, and the guide's whole strategy is never being forced into a three-Supply answer.
  An obstacle moves you whether the check passes or fails, so a failure costs only the menace, which
  is the badge's other half. **The seven discardable cards carry no option rows at all**: the guide
  records what each card pays but never names its options, so they are badged on the heading and the
  tooltip says why. That is the second feature to badge a deck whose option titles it does not have.

  **Writing a Monograph** (`writing-monograph`, `MG_OPTIONS`, `MG_TOPICS`, `MG_BUYERS`): every
  research action pays the same 1,700 pennies for the same 12.50 Echoes of relics, so the Echoes are
  never the choice — the choice is which quality goes up and which goes down, in a circle (Cautionary
  lowers Tragic, Tragic lowers Ironic, Ironic lowers Cautionary) with exactly two exceptions, which
  the badge marks `breaks the circle`. The suite derives that mark from the ring rather than trusting
  the flag. The guide's research table is keyed by ITEM, so its eleven rows are matched to the
  storylet's eleven option titles; ten are exact and *Examine Khaganian Artefacts* is the Rusted
  Stirrup by elimination, which the row says out loud.

  **A Kitchen for Artists** (`kitchen-artists`, `KA_OPTIONS`): two numbers at once. Culinary
  Ingredient Value is what every non-specific sale divides, and Current Culinary Concoction is what
  the dish IS, which is what the specific buyers look at — so a creation step badges both
  (`Value +1,750? · a Shark Bouillabaisse`), because a step worth 350 may be the only way to reach Mr
  Spices. A sale badges its divisor, that being the only way to compare them. *Serve up a Culinary
  Tribute to the Sea of Spines* stays `helicon-house`'s; only the step that MAKES the dish is here,
  and the suite pins both halves of that.

  **Alchemy at Station VIII** (`alchemy-station-viii`, `AS_OPTIONS`): one loop, always five actions —
  take a collection note at the Special Extracts bench, buy a SENTIMENT from Pinnock in London, carry
  it back and EXTRACT it into a REAGENT. Every extraction is the same action and pays exactly one
  item, so the only thing that varies is Pinnock's bill and which reagent you end at: a pickup badges
  `→ Concentrate of Self · 4 stacks of goods ▼` and an extraction badges the reagent alone. **The bill
  is counted in stacks of goods, never in Echoes** — the guide prices exactly one of the six lines, so
  an Echo figure would be invented; the items themselves are in the tooltip. `once: null` on the
  Concentrate of Self is the guide's "None" and is a different claim from a missing field, which the
  suite pins. The sentiment is not the reagent: the daughter-church at Station VIII wants the
  sentiment itself, and that warning rides on the extraction's tooltip.

  **Following up Rumours of Cornelius** (`cornelius`, `CN_OPTIONS`): a one-way ladder, so the badge is
  **the level a rung leaves the quality at** (`Cornelius → 2 ? · needs Investigating... 5`) rather than
  the Whispered Hints every rung pays alike. The deciphering rung is the exception and says so
  differently (`Cornelius +1 to 8`), because it is a cap rather than a jump. *Appoint Cornelius in
  Furnace's place* takes a suffix from the hidden Bridge Troubles quality — "– until you find someone
  better" at 2, "– until the moment you recover Furnace" at 3 — and both are aliases; without them the
  most important line in the guide goes unbadged for most players. **The second feature to badge the
  Board's Convene storylet**: `railway-board` owns its members and counters, this one owns the two
  options about Furnace's empty chair, and the suite pins that they share the heading and no option.

  **The Tale of the Clay Highwayman** (`clay-highwayman`, `CHW_OPTIONS`): five qualities carry this
  story and a bare "+1" means something different on nearly every card, so the badge says **which one
  moves**. A change point, a level and a quality being SET are three separate claims and the table
  carries a `unit` beside every number to keep them apart (`On the Trail +1 CP`,
  `A Marauder of the Clay Highwayman −2`, `Waiting on a Ransom → 8`, `The Tale → 6`). On the Trail
  renames the card twice — *Investigating the Clay Highwayman*, then *The Clay Highwayman's Fate* — so
  both are aliases. **The second feature in the camp**: `disappearing` owns the storylets about
  walking out and this one those about the story, and the suite pins that they share no storylet at
  all. The five larceny cards carry no option rows — the guide gives their four rungs as a pattern and
  never names them — so the whole ladder is on each card's own heading instead.

  **Hurling** (`hurling`, `HR_CARDS`, `HR_OPTIONS`): the goat-demons play, you bet 15 Hinterland Scrip
  on which circle will LOSE, and nine levels of Hurlyburly are spent shoving Goat vs Goat about.
  **Two kinds of claim live here and they are separate fields**: `gvg` is an absolute change, where +
  helps the Second Circle win, and `favour` is a change in favour of the bet you placed. On a
  First-Circle bet the two agree and on a Second-Circle bet they are opposites, so folding them into
  one signed number would be confidently wrong half the time; the badge reads `GvG +6-9` for one and
  `GvG 7-9 your way` for the other, and a favour figure never carries a sign. A line whose failure
  adds a Foul! says `+ Foul` in words, five of them being what undoes the work. The Heptagoat's swing
  is `null` and badges `GvG: not recorded`. It deals its own deck, so it badges the hand too, and the
  four card names that are ordinary English (*Make Way!*, *Uncooperative*, *Frozen*) wait for a
  confirmed Adulterine Castle greeting. Five figures went the option page's way against the guide, and
  they are listed in the feature's comment.

  **Chthonic Communication** (`chthonic-communication`, `CCM_MINDS`, `CCM_OPTIONS`): three minds and
  the same four-rung climb up each. Every one of the thirty-odd options is the identical trade — The
  Mind's Ascent +1 CP on a success, Nightmares +2 CP on a failure, nothing else either way — so the
  only question the screen asks is *which of these three or four qualities do I have*, and the badge
  answers it: `The Mind's Ascent +1 CP ? · Kataleptic Toxicology 10 · fail Nightmares +2 CP`. The
  reward is on the badge as well as the check, or it would read as a price with nothing bought. Every
  check is 10 except the second tier's Steward of the Discordance 4, which is on all three minds and
  is the one piece of advice the numbers contain; the suite pins that the tiers offer the same
  qualities on all three. Most rungs are LOCKED at Nightmares 8, so a failure walks you out of the
  activity, which is on the rules line.

  **Digging in the Hurlers** (`digging-hurlers`, `DH_OPTIONS`): the curios are the **failure** reward,
  and the guide's advice is to wear Watchful-reducing gear and fail on purpose — so a dig badges
  `Curio ×9 on a FAIL · 3.0 per Intuition ?` and the "success" is the consolation prize in the
  tooltip. The rate is curios per point of Frigid Intuition, which is what makes the four Watchful
  sites comparable; the Hot Spring is a Luck 50% and its better 4.0–5.0 is marked `cannot be steered`
  so it does not read as a better plan, and the Salt Steppes line costs no Intuition at all and is
  given no rate rather than a division by zero. **The difficulty is carried as the formula** 50 ×
  Hurlers: Darkness, not as the 150 the option pages happen to show, which is that formula at Darkness
  3 and is explained as such. Preparation badges both the Intuition bought and the Echoes spent,
  because the action is the scarce thing and the Echo price is the constraint.

  **Marigold Station** (`marigold-station`, `MR_FATES`, `MR_OPTIONS`): the emblem loop is three
  actions and The Marigold Bearer's Fate, rolled 1–3 when you take the commission, decides everything
  after it — which pair of recovery lines you see and which item the surrender pays. The Fate is
  invisible on the option itself, so the badge puts it first: `Fate 2 · Watchful 200 ? → a Cave-Aged
  Code of Honour`. Each Fate's pair is two rows, not one, because spending a Memory of a Much Lesser
  Self and risking a broad 200 are different offers. The three options titled *Surrender the Marigold
  Emblem* are one row naming all three payouts. The Gnarled Stationmaster and the Cerise Condottiere
  run the same loop and both are in the table. *Approach Hell's Walls* is a ladder rather than a
  gamble — its failure pays 50 of the quality it checks — and the badge says so. **One name is shared
  with another feature on purpose**: Helicon House's Prussian Salon also has an *Accept a commission*,
  the two sit under different storylets, and the suite pins that it is the only one.

  **Station Developments** (`station-developments`, `SD_OPTIONS`, on the `pq*` helper; WP-7, no panel by
  decision): the Upper River stations built up with Hinterland Scrip, and the repeatable conversions each
  development unlocks. About 95 options in 30 storylets: the eight Offices of the Tracklayer’s Union branches
  (Ealing Gardens, Jericho, Evenlode for the Magistracy, Balmoral, Station VIII, Burrow-Infra-Mump, Moulin, the
  Hurlers), *Visit your Library*, *Entice Purchasers*, *Licensed by Mr Stones*, *The Museum of Souls*, *God’s
  Editors at Burrow-Infra-Mump*, *Spa Services*, the Ealing chapel, clinic, lounge and pie stand, and the carriage.
  The badge is what the option takes and what it gives, `Curio ×5 → Scrip ×25`, `Scrip 50×(n+1) → Library 1`;
  `n` is the station’s developments so far (the tenth improvement costs 500, ten cost 2,750), said in the
  tooltip beside the full price, what it needs and the Charter halvings. A heading says how many options it holds.
  Entries are `sd(storylet, name, give, get, note)`; `label` and `title` are built from them once. **Traps:** the
  pages of *Improve your canteen*, *Construct an Archaeological Institute*, *Improve the Diving Bell*, *Further
  expand your Cabinet Noir* and *Trade rumours with the Calculating Lapidary* are two pages under one title (the
  game shows the one you qualify for), so each is ONE entry and the tooltip says so; the wiki’s ` 2` suffix is
  not part of the title. **Guessed:** an improvement whose page names no storylet is filed under its station’s
  Offices branch, and the Ealing Gardens conversions the pages do not place are left out rather than guessed.
  **Left out:** 22 conversions whose pages name no storylet (the Ealing butchery, Postal and Notary Office and
  Sapphire options, the Hurlers’ hot spring and Sapphire), the Larceny options (the Casing feature), Marigold’s
  statue (the statue package), the Watchtower refresh on a card that carries two names, and the *Location-specific
  cards in the Hinterlands* guide, a matrix of which card is dealt at which station that carries no option a
  badge could sit on.

  **City of the Tracklayers** (`city-of-the-tracklayers`, `TLC_OPTIONS`, `TLC_CARD_LIST`, on the `pq*` helper;
  WP-7, no panel by decision): the location the railway builds for the tracklayers, whose deck of 62 cards is
  where nearly all of its play is. 207 options are badged. Almost every card has an option that pays Hinterland
  Prosperity (HP, a Penny each): 200 or 220 plus Hinterland Efficiency (0 to 300), the 220 ones behind a double
  check. The city also keeps The City Waning (cards shut off at 8) and Tracklayers’ Displeasure, which only bad
  news raises. **The badge** reads `HP (220+Eff)? · Waning −2 · fail Displ +2`; a cash-out reads `HP −(1050−Eff) ▼
  → Puzzling Map ×1`; the three betrayals `HP all ▼ → Journal of Infamy (HP ÷ 50) · Waning +36 · Efficiency → 0`.
  `Eff` is your Efficiency, which is not read. A card in the hand says the most it pays (`HP up to (220+Eff)`) or
  `cash-out ▼`. The guide’s table of decisions gives the value that makes a challenge certain, and 35 options carry
  it in the tooltip; a test checks each against its page (a broad challenge at five thirds of its difficulty, as
  everywhere, but a NARROW one at five above where the rest of this script says four — a difference nobody has
  settled in the game, and the tooltip quotes the guide). **Traps:** the wiki disambiguates with brackets the game
  does not show (*Whitsun (The City of the Tracklayers)*, *The Sound of Wings (Tracklayers’ City)*: `also` on the card),
  and several titles are placeholders, so twelve entries joined `CAROUSEL_PLACEHOLDER` (`(the City)`, `(Pub)`,
  `(Inhabitant)`, `(Chosen Site)`, `(Alignment)`, `(loved one)`, the three ideologies, and three leader-card
  phrases); options that come in variants for the state of your city (*Help interpret Hinterland fossils*, the two
  *Greet the Merry Gentleman* pages) are one entry with the range said in the tooltip; the seven *Imports and
  Exports* options cost 1000 or 1050 minus Efficiency by the city’s site. *Officially Non-Criminal* is Investigating’s
  card: it gets no card or heading badge here (`noHand`, `noHeading`) and *Solve Tracklayers’ City crime* stays there,
  but its cash-outs and the three betrayals are badged here. **Left out:** the four Fate-locked vignettes and their
  eight cards (the guide tabulates them by picture and the wiki has no page for the cards or their options, so no
  title exists to match), the storylets of the Scheme of a Phoenix and Exploration of a Hinterland City, and the
  cards that only announce something. Eight generic card names (*Poise*, *Compromise*, *Negation*, *Apolitical*,
  *Drained*, *Day of Rest*, *Each Their Own*, *(Hinterland City Streets)*) are not badged in the hand, in case the
  game deals a card of the same name elsewhere; their options are badged when the card is open.

  **Station Statues** (`station-statues`, `ST_OPTIONS`, on the `pq*` helper; WP-8, no panel by decision): the
  statue each station can have, and the options its *Under the Statue* card then offers. 53 statues (Ealing Gardens
  6, Jericho 4, the Magistracy 3, Balmoral 3, Station VIII 14, Burrow-Infra-Mump 5, Moulin 4, the Hurlers 8,
  Marigold 6) and about 55 card options. On the option that **builds** a statue the badge is the guide’s 1 to 4
  rating and what the statue does, `rated 3/4 · Urchins ×4 → 28.5 E` (a rating the guide gives as a range reads
  `2–3/4`; the digits carry it, not a colour). On an option of the **card** it is what the option takes and gives,
  `Urchins ×4 ▼ → Puzzle-Damask Scrap ×1 +2 more`, and the tooltip names the statue, its rating and the guide’s
  Echo value. The card shows only the options of the statue you built, so there is never more than one such badge
  and the script does not need to read which statue it is (an unread statue is not a case). The statues are built
  from the Offices branches of Station Developments (Ealing, Jericho, the Evenlode, Balmoral, Burrow, Moulin), from
  *A Selection of Statues* (Station VIII), *Commissioning a Statue* (the Hurlers) and *Consider building a statue at
  Marigold Station*; the Offices headings keep Station Developments’ count (`noHeading`) and the other three say
  `statues`. **Traps:** the Ealing card is called just *Under the Statue*; *Practice sketching the Statue to
  (subject)* is on every card and `(subject)` and `(Subject)` joined `CAROUSEL_PLACEHOLDER`; the two Jericho Church
  statues share the title *Call in favours from the Church*, so they are one entry; *Have this statue removed* is
  the game’s wording where the Hurlers page says melted and each page appends its Fate cost (3 at Station VIII, 10
  elsewhere). **Left out:** Balmoral has no card, so its three statues are labelled and not weighed, and Station
  VIII’s fourteen are cosmetic; the guide’s analysis text and its cross-reference table of Favours by type. The Marigold
  card’s three all-statues and self-statue options (*Meet with a Statuesque Deviless*, *Reclaim the Inescapable Ubiquity of your
  Countenance*, *Share a honey-dream with the Bohemian Sculptress*) were added 2026-09-30, each with its requirement and gain; the
  price of the last self-statue is the guide’s, on the first one’s tooltip. The economy panel the plan once held is built (2026-09-30, `economy`, below).

  **Iron Republic** (`iron-republic`, `IR_OPTIONS`, on the `pq*` helper; WP-10 part 1, no panel by decision): the
  Iron Republic Streets are a graph of days, each Day storylet with one to three options that lead on to another
  day until Day 99 lets you out through *A Day for Reading*. 34 Day options plus the eight of the way out, and
  *Open the gate*. **The badge is the destination:** `→ Day 12? · Wounds +5 · Scandal +2 · fail → Day 8 ·
  Nightmares +3, Suspicion +3`; `set to 3` is the guide’s wording for a menace a day pins to a level, where the page
  shows a bare gain; `back → Day 8` is the one door that goes back. A Day heading names the days its doors lead to
  (`→ 42 / 48 / 51 / 55`). The Changed by the Iron Republic each step adds is in the tooltip, with what the guide
  prints in bold as of particular interest. A test walks the graph: every door leads to a day that exists, every
  day is reachable from Day 1 and reaches Day 99, and the guide’s 34 table rows match the entries door for door.
  **The guide** is marked needing work and the option pages win; the tooltips quote it where they differ (the
  challenge of *Municipal amenities*, *Talk them down*, *A lucky number* and the Revolutionaries favour is one
  off, *An exchange of knowledge* adds Nightmares +2). **Traps:** Day 81 is filed by the wiki under its bare title,
  so it has an alias. **Left out:** *Take this demagogue for tea and muffins* (its page is empty), the Nemesis
  ambition’s extra storylets, and the day titled CENSORED, which the guide keeps as a spoiler.

  **Painting in Balmoral** (`painting-balmoral`, `PB_OPTIONS`, `PB_PAYOUTS`): the badge exists to say
  that **failing is fine**. Every painting action raises Painter's Progress by one whether the check
  passes or not, so a failure costs nothing but the items and only steers the picture towards a
  different style — and the best-paying composition in the guide's table, Luminosity 3 with Incendiary
  3 at 6.63 Echoes an action, is three successes and three failures on purpose. So each action badges
  BOTH outcomes (`Luminosity +1? · fail Nostalgic +1`), which is the one place in this file where
  quoting only the success would hide the money rather than overstate it. *Unveil your Painting* is
  seven wiki pages under one title — only the one your composition qualifies for is on the screen — so
  it is one row pricing all seven, 17.50 Echoes at the worst and 112.16 at the best. One source
  disagreement is recorded rather than resolved: the guide gives *Paint Balmoral in a subversive cast*
  a failure of Nostalgic +1, the option page's failure block lists only the lost Vital Intelligence,
  and the badge says `(guide)`. *Display your own painting* at Helicon House stays `helicon-house`'s
  option and is priced on the rules line here instead.

  **Disappearing** (`disappearing`, `DI_OPTIONS`): the other half of the Cabinet Noir, and **the first
  feature to share a STORYLET with another**. `deciphering` owns *Work in your Cabinet Noir*'s
  code-breaking options and this one owns its two Disappearing options; both badge that heading, with
  their own class and dataset flag, and `carouselLookup` answers only for names in its own table, so
  neither draws over the other. The two rows moved here out of `DC_OPTIONS`, where they had been
  labels with no figures — the figures are in this guide. A badge carries the change points a success
  pays and **what a failure still pays**, both Cabinet options paying something either way; at the
  Clay Highwayman's camp it also carries the level off Waiting on a Ransom, which every escape action
  gives. The cash-in leads with `Suspicion −33 · needs 10 · surplus lost`. One correction went the
  page's way: the guide files *Map out the camp by candlelight* as a card and as a Watchful check;
  it is an option of *Darkness at the camp* and the check is Shadowy 190.

  **Cover Identities** (`cover-identities`, `CI_OPTIONS`, `CI_SALES`): the back room behind it. A
  start badges the **Ties** it locks in, because Ties cannot be changed until the identity is gone and
  they decide which sales are open; the four earned qualities badge their point and the **Suspicion
  +3 CP** each costs, which the guide's table omits and the option pages state, and which is why
  building an identity and erasing yourself are the same evening's work; the seven Backstory purchases
  badge the points AND the points per ACTION, since the only two-action one pays twelve and is
  therefore six a turn. None of the nine sales happens in this room, so `CI_SALES` lives on the
  heading's tooltip with what each wants and pays.

  **The Moonlit Woods** (`moonlit-woods`, `MW_OPTIONS`, `MW_QUARRY`): three numbers at once, and they
  are not interchangeable — On the Scent is the quarry and is **lost the moment you spot something**,
  Time Remaining is the clock, and Moonlit is the only thing kept between visits. So a wander badges
  `Scent +2? · Moonlit +1`, a move the Time it costs, and all three spotting options end with `· ends
  the walk`, which is the mistake the woods invite. Each clearing's heading names the quarry that can
  be spotted there and the On the Scent it wants, and the Keeper's three options what the sighting is
  finally worth in bones and with the Hinterland Prosperity cashed out.

  **Canal Cruising in Jericho Locks** (`canal-cruising`, `CC_OPTIONS`, `CC_PLACES`): Esteem of the
  Guild in and out. A source badges the Esteem it pays and is required to state its price — the suite
  checks that, because an Esteem source with no cost would read as free — and a barge badges the fare
  and the half of the river it buys, with BOTH prices (`−10/6 Esteem · upper river`), since a Doctore
  of the Guild pays 40% less and that discount is the guide's one piece of strategy. *Watch a parade*
  spends five Docks Favours, so it carries them as a `factions` row and they are on the badge.
  *Leave the barge* is six wiki pages and **one row**: only the place the barge took you to is on the
  screen, and six rows under one storylet would cancel each other out.

  **Barristering at Evenlode** (`barristering`, `BA_OPTIONS`, `BA_CASES`): Prestige of a Legal Case
  and the step of the trial (`Prestige +1? · paperwork`). Prestige cuts both ways — a harder verdict
  for a bigger payout, and nothing above 9 but the difficulty — so the four options that LOWER it are
  badged as the deliberate moves they are. A case badges the faction whose Renown scales it, its
  Prestige cap and the guide's Echoes per action. **Both trial storylets are named after the case**
  (*Prosecution of …*, *Defence of …*, four names each), so `baCanonical` matches the shape rather
  than listing them, the way Parabolan Hunting matches its quarries; the suite pins a case nobody has
  written down resolving too. Second Airs For CourtRoom rewrites all eight titles on *Choose a case*
  (*Justly prosecute* / *Prosecute*, *Justly argue* / *Fight a dishonest case*) and the honest and
  dishonest halves are the same option, so each is one row with the other title as an alias.
  `(a defendant)`, `(defendant)` and `(crime)` are in `CAROUSEL_PLACEHOLDER`.

  **Diving in the Magistracy** (`magistracy-diving`, `DV_OPTIONS`, `DV_FLOORS`): six floors of drowned
  First City. Six of the actions pay more the deeper you are, and **nothing on the diving screen
  states your Diving Depth** — the same wall `fotzDepth` hit — so the badge quotes the RANGE, marks it
  `▲ by depth`, and the tooltip prints the ladder. The honest place to read the depth is the storylet
  heading, which is retitled at every floor; `DV_FLOORS` is that list and `dvCanonical` matches the
  heading on its opening words. *Ascend* and *ASCEND!* differ only by punctuation, which
  `normalizeName` throws away, so they are one row that states both; *Descend* and *Ascend* are filed
  under the wiki's disambiguated titles with the plain ones as aliases, because Underclay has a
  *Descend* of its own.

  **The Railway Board** (`railway-board`, `RB_MEMBERS`, `RB_OPTIONS`): the badge is a fact about a
  PERSON rather than about an option, which is new here — each of the 26 board members answers to
  exactly one of Corruption, Obfuscation or Respectability (five answer to none), and that is what
  decides whether a meeting is one action a member or three. So the same line is badged on *Persuade
  X* and on *Invite X to the Board*, with the member's deepest interest beside it
  (`Obfuscation −40 · the Bazaar (40)`). The five counters badge what they raise and by how much, and
  their tooltips list the members they actually move. Deliberately left out and said so: the 111
  proposals of the guide's proposal table, whose route, station and charter halves are four further
  subpages — only the proposals listed on the storylet itself are badged — and *Using Favours to
  Reduce Opposition*, which the guide's own banner marks as missing.

  **Deciphering** (`deciphering`, `DC_OPTIONS`, `DC_DOCUMENTS`): the Cabinet Noir. Each code-breaking
  option badges the change points it pays, as a range where a Midnighter gets more, and the cash-in
  badges that **the surplus is thrown away** — Deciphering... goes to zero whatever it stands at, and
  a rare leap of insight pays 15 against a target of 5, so that warning is the badge rather than a
  footnote. The two options a Midnighter improves are one row each, because the game shows one title.

  **Jericho Library** (`jericho-library`, `JL_OPTIONS`, `JL_PROJECTS`): three research projects, three
  stages of 200 Librarian's Progress each, five topic storylets. A badge is the research a success pays
  **and what a failure does** (`+39? · fail −2 · Cartography 1`) — several stage-three options pay
  their failure in Wounds or Nightmares rather than in lost research, and two pay research even on a
  failure, which is why `fail` and `failMenace` are different fields. An advanced option names its Lead
  and stage, since that is what decides whether it is on the screen at all; the easy options say `any
  stage`. *Enlist qualified assistance* is a different companion in each of three storylets and is
  three rows; *Conclude your thesis* and *Resume your studies* are several wiki pages under one title
  and are one row each. *Begin an expedition* is the second known exception to one-name-one-table, for
  the same reason as Helicon House's.
