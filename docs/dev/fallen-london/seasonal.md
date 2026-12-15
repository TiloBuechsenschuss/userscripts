# Choice Helper: Seasonal features

Feature notes for festivals: Fruits of the Zee, Hallowmas, Christmas.

> Split out of [`AGENTS.md`](../../../AGENTS.md) on 2026-12-13, word for word. "Above", "below" and "this file" may
> refer to text that now sits in a neighbouring file; search `docs/dev/` for the name.

  `fotz-card-ratings` is the third, for the **Fruits of the Zee Festival** (Mutton Island, the
  first weeks of September), and it answers two questions at once because a diving card is worth
  two different things: the **Thalassic Favour** its treasure trades for in week two, and whether
  it is a **rare item you haven't got**. Colour is the Favour, a `★` is the item, and the two are
  independent on purpose -- a coral is worth nothing in Favour and can still be the best card in
  the hand.
  **The depth is the hard part, and `fotzDepth` is where the honesty lives.** Nearly every value
  at this festival is set by *Full Fathom Five*: A Cabin-Fragment pays 50 Favour at depth 1 and
  400 at depth 5, and A Shattered Prow trades a Nuncian Pocket Watch at depths 2-4 but the
  Scrimshander Carving Knife only at 5. **Four** answers, best first:

  1. a **live** `readQualities` read. Settled in 2026-09-03 as dead weight in practice — FL
     renders no `li.quality-item` on the diving screen — but it costs one failed
     `querySelectorAll`, so it stays.
  2. a depth **you set**, in `sessionStorage` because a dive is one sitting. Set from the panel
     or, in the Royal Approach, from the in-page control below.
  3. a **banked** Myself read, `source: 'read'` (added 2026-09-04). `/myself` *does* render the
     quality — verified against a real capture, `<img alt="Full Fathom Five">` in the usual
     `li.quality-item` — and `FOTZ_QUALITIES` has always banked it; what changed is that
     `fotzDepth` will now use the bank, and opening the festival panel goes and *fetches* it,
     exactly the way it fetches which items you hold. Gated hard on `FOTZ_READ_FRESH_MS`
     (60s): past that window an old reading is not stale, it is **wrong**, because every
     successful dive changes the number. It sits **below** what you set by hand for the same
     reason — you know you have just dived and the bank does not.
  4. nothing, and then the badge shows the **range** across the depths and says so.

  The live read still deliberately does not fall back to the bank *itself*: tier 3 is a separate
  answer with its own expiry and its own label, so a reading that came off Myself never
  masquerades as one taken on the spot. The card table yields a **floor** (`min`: A Shattered
  Prow and Tangled in the Rigging need depth 2, Her Fivefold Symmetry 5), which trims impossible
  depths out of the range but never collapses it to a guess. At any *known* depth every card
  offers exactly one claim -- a test pins that, and it is what lets the badge be a single number.
  `depthSourceText` is the one wording for all four, shared so the panel and the in-page control
  can never disagree, and the badge flag carries the **source** as well as the depth: the same
  number read off Myself and set by hand have different tooltips behind them.
  Opening the panel in the Royal Approach forces the /myself fetch even when the banked numbers
  are fresh by the panel's usual standard (`wantsDepthRefresh`, which `stateIsFresh` deliberately
  knows nothing about -- that predicate is shared with the Factions panel, which has no such
  problem). It is stamped rather than re-derived, because a refresh ends in a re-render which
  asks the question again: a refresh that banked nothing would otherwise boot the SPA forever.

  **The `fotz-depth-control` feature is the other half**, and it is what makes the depth cheap
  enough to keep correct (2026-09-04). It is the panel's own six buttons, in the page, shown only
  while `showDepthControl()` says you are in the Royal Approach -- gated on the greeting, with
  the same "an unmistakable dive hand outranks an unreadable greeting" escape hatch `fotzWhere`
  keeps. It mounts in **two** places, which answer different questions: **docked** beside FL's
  travel control, and **in-page** immediately above `.hand`. Since the split the docked copy
  belongs to a different script from the launcher it sits behind, so `launcherDockHost` finds UX
  Enhancers' button **by id** and takes that button's wrapper as its host — copying the wrapper's
  tag and class, so in the banner it is one more `li.banner-item`, and sitting immediately after
  it, so the two never fight for the one spot after the travel anchor. A button that is floating
  (its parent is `#fl-ux-launcher`) or not there at all means **no docked copy**; the in-page one
  is unaffected. Before the split it re-derived the host by the launcher's own rules
  (`findDockHost`), which would now mean carrying `findTravelAnchor` and all its selectors twice
  to reach the same answer. In the **mobile banner** a row of six buttons
  would be wider than the whole icon strip, so there it collapses to one button showing the depth
  and cycling `auto → 1 → … → 5 → auto` -- which is also the fastest thing on a phone, since
  going a level deeper becomes one tap. The in-page row is **inserted** rather than appended,
  which is the one place this is less conservative than the launcher's docking; React tracks its
  children by reference, so a foreign node between two of them survives, and a re-render that
  does take ours is undone by the next scan.
  **The control is a LIGHT BLUE card, not `UI`'s dark chrome** (2026-09-04, on request), and the
  reason is where it lives: a panel is a screen of ours that you opened, and dark is right there,
  but this sits in Fallen London's own page — over the dark storylet column, beside the travel
  control — where one more dark box is one more thing to look past. It also puts the control in
  the same visual family as the badges it governs, whose ramp starts at aqua and light blue. A
  light card forces dark text, the same trade `FOTZ_INK` makes: `UI.text` is a cream for a
  near-black background and is illegible on this, so the control has its own five constants
  (`DEPTH_BG` / `DEPTH_EDGE` / `DEPTH_INK` / `DEPTH_DIM` / `DEPTH_ON`), all of them checked to
  clear 4.5:1 — and that check is a test, because "use `UI.text` like everything else does" is
  the natural wrong edit. `styleDepthCard` is shared by both mounts so the docked chip and the
  in-page row cannot drift apart; they differ only in margin, and in the row spanning the column
  so it reads as a header for the cards under it. The chosen depth is a solid `DEPTH_ON` chip and
  the other five are outlines — the one distinction the control has to make at a glance.
  Two things there are load-bearing. The control is redrawn by the same debounced scan whose
  MutationObserver its own writes trigger, so **every mount is signature-guarded** (`depthSig`,
  the same trick `attachBadge`'s flag uses) or it is an infinite loop -- and the signature
  carries a 15-second age *bucket*, not the timestamp, so "read off Myself 2 minutes ago" is
  allowed to age without redrawing on every scan. And the click is **swallowed** the way a badge
  tap is: the docked form is inside FL's chrome and the in-page one sits directly over a hand of
  cards. Setting a depth reaches three things -- the controls, the badges (via a scan, since
  their flag carries the depth) and `fotzPanelCtx`, the context the Fruits of the Zee panel was
  last rendered with. The panel keeps that itself, because the launcher that owns the context is
  in the other script; a context whose panel has since closed is a harmless no-op, since the
  launcher's `rerender` does nothing once its body is out of the page.
  **The badge palette was reworked 2026-09-04**, on a report that several badges were barely
  visible and too many cards looked alike. Both were true, and for two different reasons. The old
  `fotzColor` was six dark, desaturated bands — greens, browns, a grey — drawn on top of Fallen
  London's dark card *artwork*, so the low end vanished into it; and six bands cannot separate
  the **eight** figures this festival pays, so 125 and 150 came out the same colour, and 175 and
  200 did too. `FOTZ_FAVOUR_COLORS` is now one colour per figure, all of them light, ordered as a
  single rotation of the hue wheel — aqua, light blue, periwinkle, orchid, magenta, rose, orange,
  gold — which keeps both properties at once: adjacent steps are plainly different colours *and*
  the sequence still reads as a ladder. Light backgrounds are why `makeBadge` gained an optional
  **`spec.ink`** (default `#fff`, so the Spite and Zailing palettes are untouched): every colour
  here is under 3:1 against white and over 5.5:1 against `FOTZ_INK`, so these badges carry dark
  text. A test pins the whole rule — one colour per figure paid, no colour reused up the ramp,
  and the contrast in both directions — because "adjacent steps differ", which is what the old
  test checked, passed happily through both duplicated pairs.
  `FOTZ_COLOR_NEED` is the same gold as 400 **on purpose**: on a coral card it means the same
  thing, and the two cannot be confused because a coral badge reads `coral` and never a figure.
  Held and unsure are the only neutrals left, and are the two that should not shout — but they
  were lifted well clear of the old `#4a5560`, which was close enough to the page to read as a
  smudge.
  Ownership has the same three-state discipline as the Factions pips: `★` you lack something here,
  `✓` you hold it all, `?` your Possessions have never been read so neither can be said (a
  dash would read as a minus sign in front of the number). A
  treasure-only card carries no mark at all rather than an unearned tick.
  **One of the three is the whole prize** (changed 2026-09-03, on the author's report). The
  three versions of a coral item are mechanically identical -- same slot, same stats, differing
  only in name and description -- so holding any one of them finishes that coral for good and a
  second is a change of outfit rather than a reward. `fotzMissingFrom` therefore returns `[]`
  for a coral as soon as one variant is held, and the checklist counts **one item per coral, not
  three**: the collection went from 28 to 19, which took ten items nobody needs out of the
  headline. It also simplified `ready`, which used to wait on Sights sitting in the band that
  paid the particular variant you lacked; now that any band pays out something you haven't got,
  holding the coral is the entire condition.
  The variant detail is still **shown** -- the panel ticks the one you hold and keeps each name's
  Sights band in its tooltip -- it is simply not **counted**. That distinction is the whole
  design: it costs nothing to keep the information for someone who does want a particular look,
  and it costs a great deal of noise to make everyone else collect three of everything.

  **The best thing in these tables is the Sights mapping**, and it did not come from the guide.
  Which of the three versions of a coral item you get is *not* random: the five *Offer the King
  your <coral>* option pages each list three outcomes keyed to **Sights at the Festival** --
  1-33 the Itinerant Zubmariner's stock, 34-66 the Pirate-Poet's (Gaider's Mourn), 67-100 the
  Enigmatic Angler's (Irem) -- and the three traders in The Fruit Market swap coral items
  like-for-like, each handing out its own band and accepting the other two. So a variant you are
  missing has two named routes. The guide's summary table lists several corals' variants in a
  *different order*; the option pages win, the same rule that settled A Spit of Land at zee. Note
  breaking a coral open re-rolls Sights, so two cannot be lined up in a row.
  The **area gate is the weak kind**, like `ZEE_AREAS`: `FOTZ_AREAS` is a guess from the wiki's
  `location` fields, so `inFotzArea()` only ever *confirms*. What carries the weight instead is
  `fotzHandConfirms()`, which needs no unverified markup at all -- nine of the eleven card names
  could not plausibly belong to anything else in London, so one of them in the hand proves where
  you are. Only the two generic names (`strict`: **Old Wounds**, **Easy Pickings**) are gated on
  that; everything else is scoped by the card table.
  The `fruits-of-the-zee` panel is the checklist half, and the reason the badges can say "you
  still need this". `fotzCollection` is pure and turns a state reading into grouped rows plus the
  "missing N of M" headline. **What counts is a decision, not an oversight**: the Fate items don't
  (they cost money, not actions), the four ships don't (you can only own one), and the Nodule of
  Fecund Amber doesn't until you already hold the Litter-Cyst it is the consolation prize for --
  leaving 28. An unknown is counted as *unknown*, never as missing, or someone who has not opened
  Possessions would be told they are missing all 28. `ready` is the panel's headline in the same
  sense as the Factions panel's: a coral in hand while Sights sits in the band that pays the
  variant you lack, or a stall item you have the Favour for.
  Week one's other half, **Supplication on the Shore**, is the one thing in this script badged
  on a storylet's OPTIONS rather than on cards -- `fotz-supplication`, which walks
  `.branch__title` and hangs the badge after the heading, never inside it. The markup is a
  capture (2026-09-03): `h2.branch__title` inside `div.media.branch.media--branch`.
  **Why it has to be in the game and not only in the panel** is the thing the guide's table
  does not say and the capture does: every option is gated on a window of *Airs of a Barren
  Zee* (0-40, 20-60, 40-80, 60-100, and 0-20/80+), and taking one **re-rolls Airs** -- so
  usually only two of the five are on offer, and the question is never "which is best" but
  "which of the ones in front of me right now matches my best stat". The five windows come from
  the option pages; the two the game drew its own requirement icon for (Airs 60-100, and
  "anything outside of 21-79") agree with them exactly, which is what makes the other three
  trustworthy. The badge says only the attribute, deliberately: the game already draws the
  requirements itself, and what it never says is which stat the reward scales off.
  Two branches share the storylet and raise no Devotion, so they are labelled rather than
  scored -- the Custodial Chef (free, nothing) and the Fathomking's servant (7 Fate, Devotion
  straight to 11, otherwise 17 supplications). Only the Chef is `strict`: his is the one name
  here generic enough to belong to another storylet, so he is badged only where the
  `.storylet-root__heading` above confirms the place. Note the game PREFIXES that heading --
  it reads "Fruits of the Zee: Supplication on the Shore", not the wiki's title.
  `FOTZ_STATS` carries **two** colours per attribute, `color` for text on the panel's dark
  ground and `badge` for white text on a filled badge, because one hue cannot do both legibly;
  a test pins that they differ.
  The panel carries the same table, and the point
  of that table is that there is nothing to choose: all five options pay the same 4 CP of
  Fivefold Devotion, so the only difference is which base attribute the economy item scales
  off. The stat therefore leads the table and wears the colour. `fotzDevotionLadder` is pure
  and *derived* rather than transcribed -- Devotion is pyramidal, so reaching level L costs
  L(L+1)/2 change points at 4 a go, plus 2 actions for the dive itself -- and the test checks
  it against the **guide's** own optimum table (5 (6 Act) through 11 (19 Act)), which pins the
  formula to an independent source rather than to itself.   **Where to stop, and how deep to go, follows a comment on the guide** --
  [cs-comment-99376](https://fallenlondon.wiki/wiki/Fruits_of_the_Zee_Festival_(Guide)#cs-comment-99376),
  by the player whose Monte Carlo produced the Favour-per-action figures the guide itself
  quotes (rewritten 2026-09-04, on the author's report). `FOTZ_DIVE_PLAN` is its four
  collecting stages, each pairing a Devotion with the depth that pays the items still
  outstanding -- 5/depth 1 for the corals, 8/depth 2 for the Wrecking Boots and Nuncian Watch,
  10/depth 4 for the Mary Lloyd and the Decanter, 11/depth 5 for the Scrimshander -- and
  `FOTZ_FAVOUR_RUN` is the grind that follows once nothing is left to collect (Devotion 9 at
  15.4 FPA, ahead of 10 at depths 3-5 on 14.6 and 11 on 14.3, the last of which never drowns
  you). `fotzDiveAdvice` walks the stages **in order and takes the first with anything
  outstanding**, which is what gets the shallow-only items right *without a special case*: the
  Cured Jillyfleur Cloak is depths 1-2 and sits in stage 1, so it is collected while you are
  still up there rather than thrown away by a deeper dive. A test pins that every item a stage
  sends you for is actually claimable at that stage's depth, that the four stages account for
  all six dive-only items exactly once, and that depth and Devotion both rise across them.
  This replaced a ladder keyed on the coral count alone (3+ -> 5, two -> 7, one -> 8, none ->
  10), which had no source but a reading of the guide's prose and nothing at all to say about
  the six dive-only items.
  **A coral already in your hold is not one to dive for** (fixed in the same pass, and the
  bug that prompted it). `coralsWanted` asked only whether you held one of a coral's three
  ITEMS -- which in week one nobody does, since the corals cannot be broken open yet -- so a
  diver carrying one of each was told three or more were missing and sent back to depth 1
  indefinitely. One coral becomes one item and the three items are mechanically identical, so
  a second coral of the same kind is a duplicate of a duplicate: `entry.inHand` now ends it,
  the then-`pending` coral included, whose items were unpublished and so could never read as
  held while the coral itself read perfectly well. An unreadable Possessions list still leaves
  `coralsWanted` **null**, and the advice still falls back to the Favour case *saying so* --
  there is no honest answer to "how many do you still need" when we cannot tell what you have.
  **Confirmed in-game by the author on 2026-09-04.**
  The coral badges carry **`(N)`, how many of that coral you are already holding** (reported
  2026-09-03: two coral cards read identically with one of the corals in hand). It comes from
  `fotzHoldings().count`, which had been built and never used. The brackets are omitted at zero,
  so an untouched hand stays as quiet as it was, and the tooltip carries the actionable form the
  badge has no room for -- one coral becomes one item, so holding two while three variants are
  missing means one more dive. Note a badge can read `✓coral (2)`: the tick is about the ITEMS
  and the number about the CORAL, so it means "done, and two spares", and the tooltip says that
  rather than "enough to cover what is missing", which would be nonsense with nothing missing.
  **A card offering a named unique item carries the same label** (`400 · item (3)`, added on
  the author's report). Those three cards -- Tangled in the Rigging, Well-Disguised Trinkets,
  A Shattered Prow -- do pay Favour, so they used to wear that figure alone and read exactly
  like A Cabin-Fragment, which is only ever worth its Favour. The figure **stays, and stays in
  front**, where every other card carries it: the first attempt replaced it with the label and
  leaned on colour to carry the value, which does not hold up -- a spare IS its trade-in value,
  and `fotzColor` is a six-step ramp that separates 400 from 100 but never 300 from 400. Colour
  is deliberately still `fotzColor(favour)` rather than the need/held hues the coral and the
  Bride use, which would only repeat what the `★`/`✓` already says. The brackets share
  `fotzHeldSuffix` with the corals, so the same rules hold -- omitted at zero, omitted when
  Possessions have never been read -- and with the depth unknown, where two different items are
  in play, it is a **range** (`item (0–3)`) rather than one item's count passed off as the
  card's. For a unique item the bracket counts **spares**: one finishes the collection, so
  `✓400 · item (3)` means two are trade-in stock at 400 apiece, and the tooltip says so.
  `fotzUniquesByDepth` answers the question the checklist cannot: a dive **commits you to a
  depth** and pays exactly one reward, and the unique rewards are not spread evenly down the
  trench. Some are only at the bottom (the Scrimshander Knife is depth 5 and nowhere else) and
  -- the half that actually costs people items -- some are only in the **shallows**: A Cured
  Jillyfleur Cloak is depths 1-2, so diving past 2 throws it away for that dive. The panel
  therefore marks an entry **last chance** at the deepest depth it still appears at. Currency-only
  cards fall out for nothing, which is what the request asked for: `fotzMissingFrom` already
  returns an empty list for anything paying only Favour, so A Cabin-Fragment, Easy Pickings and
  Unlucky Prisoner never reach the block. It is derived from `FOTZ_CARDS` rather than from a
  second table -- the depths are stated there once and must not be stated twice --
  and `fotzSplitUniques` lifts out the entries spanning depths 1-5 (the corals) so they are
  named once above the table instead of five times inside it.
  **The "coral in hand ends it" rule now lives in `fotzMissingFrom` rather than only in
  `coralsWanted`** (2026-09-06, reported: a character carrying all six corals was still shown all
  six as still down there). Holding **one** copy is the whole condition — one coral becomes one
  item and the three items are mechanically identical, so a second is a duplicate of a duplicate
  — and the check comes *before* the `pending` case for the same reason `entry.inHand` does: a
  pending coral's items can never read as held, but the coral itself reads perfectly well, and it
  is the coral you dive for. Because `fotzMissingFrom` is shared, the card **badge** moved with
  it: a coral card whose coral you carry now marks `✓` rather than `★`, which is the same answer
  the dive advice was already giving. The one thing that could no longer be derived from it is the
  tooltip's distinction between "spare, since you already have the item it becomes" and "one is
  all it takes" — that now asks the variants directly.
  `fotzLedger` totals what your
  treasures and *spare* equipment would fetch, which needs quantities -- hence
  `readPossessionCounts`, which `readPossessions` is now defined in terms of so the two cannot
  drift. Counts are a **max, never a sum**: an item you are wearing appears both as
  `div.equipped-item` and as a row in the equip drawer. They are read off the
  `.js-item-value` span first and only then off the `aria-label` — see the Possessions paragraph
  above; equipment states its quantity in the span and nowhere else, and reading the label alone
  made every spare piece of kit invisible to this ledger.
  Two shared pieces moved for this. `refreshFactionState` became **`refreshBackgroundState`**,
  which banked both panels' readings off the same two page loads -- booting the SPA twice more for
  this panel would have been silly. Since the split each script has its own, and the frame is
  shared across instead (`FRAME_EVENT`, above), which keeps the one-boot property. Since Choice
  Helper 1.87 both are the tab reader (`refreshTabs`, above). And `fotzHoldings()` is memoised on a `fotzGen` counter bumped
  whenever anything is re-banked, because unlike the panels it runs once per card on every
  debounced scan and would otherwise re-parse a few hundred cached item names each time. The
  badge's `attachBadge` value carries the depth and that generation, not just the card name, so
  setting your depth redraws a hand that is already on screen.

  **Hallowmas Masques** (`hallowmas-masques`, `HM_MASQUE_OPTIONS`; panel `hallowmas`, `renderHallowmasPanel`, added 2026-10-13; filed
  under Seasonal, the panel follows the feature). The festival's main loop: raise a Masque's Menace to 7 (28 CP), hand it to the Fool's
  Apostate for 28 Spirit of Hallowmas, cash the Spirit in at the end. Four Masques, 38 option rows: the Roof Below (Wounds, Infant), the
  Wreck of the St Elmo (Suspicion, Crown), the Pavilion of Butterflies (Nightmares, Moth), Saint Dunstan's Sacristy (Scandal, Demon).
  **The badge** is the Menace CP the option pays, `▼` when it spends an item, the mask it needs as a trailing word (`Nightmares +7 CP ▼ ·
  Moth`) -- a word and not a hue, because the script cannot read your mask, so every option is badged and the game greys the ones you
  cannot take. A Confession exchange reads `Whimsy → Guile`; a Leave says which mask waives the Favour. The tooltip carries the Airs band, the
  item chain (Promenade! feeds the Toast; Walk the chambers feeds the amber vats) and the lock at Menace 7. **Gate:** none beyond the
  matching -- `carouselRatings` looks a row up under the OPEN storylet's title, so a Masque that is not running draws nothing and the generic
  names (*Promenade!*, *Make merry!*) cannot leak. **Trap: the Confession exchanges move between Masques from year to year**, so which
  run is the season's `exchanges` (from the guide's exchange table), never the option rows. The rows carry every exchange a Masque has an
  option page for, so a badge finds whichever is on screen: the Pavilion has both the Roof Below's two (its storylet page's 2024 set) and
  its own three (Impropriety → Curiosity, Violence → Whimsy, Whimsy → Pride; seen there in 2025). The Pavilion's storylet page is still
  2024's, so do not take it over the guide: that reading (until 2026-10-29) left 2026 with no way to make Curiosity or Whimsy. 2025's Wreck
  ran the Sacristy's three, which have no Wreck option page and so no row. The panel lists a running Masque's exchanges for this season
  only (`hmExchangeRuns`). The Spirit rewards carry both stated Echoes and stated Echoes per Spirit (cross-checked); the 2025 upgrades carry both the
  guide's list and its tick-grid (cross-checked). **Per year** (`HM_SEASONS`, added 2026-10-19 with the 2026 guide): everything that
  changes by year is one entry per year -- the three running Masques (the fourth rests), the eight exchanges and where they run, the free
  companion (and `alsoFree`, another the guide names: in 2026 the Perforated Diver for anyone who missed it in 2025), that year's upgrade list (and
  its tick-grid as `grid` when the guide prints one; 2026's was not yet updated), the dates, and when it was checked. `hmSeason()` takes the
  entry for the clock's year, or the newest one marked `stale` (the panel then says no entry exists for this year). **Next Hallowmas: add one
  entry to `HM_SEASONS`**, its `exchanges` off the guide's exchange table -- and new option rows only if an exchange runs somewhere with
  no row yet, or a Masque page changed. The season never gates a badge (a resting Masque never shows,
  and a wrong season entry must not black a running one out); it orders the panel (running Masques first, the resting one dimmed and
  marked), says which Menaces can be handed in, marks the affiliation not offered (affiliations are linked by their wiki titles, with no
  leading "A" since 2026-10-29), and adds a "please report" line to the storylet tooltip
  of an open Masque the season says is resting. 2026: Roof Below, Pavilion, Sacristy (Scandal, Demon); the Wreck rests. **What you hold**
  (added 2026-10-21, `hmHoldings`, `hmUpgradeStatus`): the panel reads Possessions -- live, else the shared banked counts (`COUNTS_KEY`),
  labelled with their age, with Refresh and auto through the tab reader (`refreshTabs`) like the Philosofruit panel -- for the six Confessions
  (and their total), the four masks (`hmMaskHeldText`: `✓ gilded` for the Fate mask in `HM_GILDED_MASK_ITEMS`, which carries the same
  unlock quality as the plain one, else `✓ held` / `none`), a "(hold N)" on every option's spend, and a "You hold" column on the upgrades: `✓ have X (locked)`,
  `needs …` (with `n/N` for a count), or `★ ready` (`★ ready if …` where the option also needs a quality). Items only; Spirit and the
  Menaces are qualities and are not shown; a never-read inventory is a dash, never 0. The 2026 upgrade rows carry `holds` / `unread` /
  `owned` / `agent` / `keeps` from the 13 option pages of *Unburden Yourself to an Attendant*, which win over the guide (Rats in the Walls also
  spends 10 Talkative Rattus Faber); 2025's rows carry none and show a dash. 2026 re-checked 2026-10-21: the companion is the
  *Émigrée*, the Goldfish takes Violence + Whimsy, and the tick-grid is printed (`HM_UPGRADE_GRID_2026`, cross-checked). **Spirit**
  (`HM_CACHE_KEY`, `bankHmQualities`, `readHmSpirit`): Spirit of Hallowmas is a quality, banked off the Myself tab in the same three
  places as the other panels' qualities (the capture, the background refresh, the shared frame); the panel shows it (and the Knight CP
  above 2500) and ticks the rewards it covers. **Converting Confessions** (`hmConfessionRoutes`, `hmRouteText`): a table per Confession
  of the quickest route to it from every other and what it can become, built from the SEASON's running exchanges only -- fewest exchanges
  first, then fewest moves between Masques (greedy runs of one Masque; a move is a Leave and a re-entry, a Favour unless masked). In 2026
  all eight run, so every Confession can become every other; a season with a dead end says so in words. An upgrade short of a Confession is told
  how to make it from one it can spare (one it does not need, or a second of one it does; each spare used once per row). **Not modelled:**
  Menace-raising gear (scales the CP), the Fate Masque cards and the Visitors (the latter is `hallowmas-visitor`). Research:
  `docs/superpowers/research/2026-10-13-hallowmas.md`.

  **Christmas** (`christmas`, `XMAS_OPTIONS`; `mr-sacks`, `SACKS_OPTIONS`; panel `christmas`, `renderChristmasPanel`; added
  2026-12-01, the day the 2026 festival opened; both filed under Seasonal, the panel follows `christmas`). Everything at Christmas
  turns on one quality, Putting the Pieces Together: the Taste of Lacre ("ToL"), which the Sundered Sea below Penstock's Wicket
  spends. **`christmas`** badges, under their OPEN storylet only (`carouselRatings`, one index over nine storylets): *A Pail of
  So-Called Snow* (the item's use, 14 rows; every one uses the pail), *Use your Tears of the Bazaar* (Warm, 1), *SNOWBOUND!* (3 + the
  30-Fate volunteer, one row for its two Airs halves), *Penstock's Wicket* (4), *A Sundered Sea* (14), *Snowballs on the Green* (4,
  2025's figures off a page marked retired), *'MR TREATS' RATWORK EMPORIUM!'* (4) and *Explore the Festive Season* (5); the Advent
  storylet gets a heading label only. **The badge** is the ToL change. A gain is computed AT YOUR LEVEL (`xmTolEffect`): `cap` stops
  it at the cap (`cap = N` on the page), `atMost` gives all or nothing (the Monocle's "if 5 or below", the Tears' 10), `range` is the
  Boar's 5–15 unlock, a Luck row is the expected value over both branches (`failTol` / `failCap` / `failAtLeast` -- Eat it's failure
  needs ToL 1 already), so the advertised +3 never shows to someone it would pay nothing: they read `ToL +0 ✗ (you have 6)`, in
  words, in grey. Unread ToL shows the most it can give, with the cap in words (`ToL +3? (at ≤5)`). A spend says what it buys
  (`ToL −3 → Old Newgate Cellars`); the Noman's price is the wiki's formula by January date (`xmNomanCost`, 0.8 × day − 0.25, at most
  15, changes 09:00 UTC) and is in the badge's `salt`, with your ToL. **Trap:** *Clear the paths of others, then your own* pays
  Favours: Tomb-Colonies OR The Church, 50/50 -- an `either` field, never two `+1`s. ToL comes off the Myself tab like Spirit of
  Hallowmas (`XM_CACHE_KEY`, `bankXmQualities`, `readXmQualities`; also Connected: The Masters and the Mr Sacks day count); pails and
  the Vial off the shared Possessions counts (`hmHoldings`). Option page versus guide: the guide says Mix it with an old wine is "a
  40% chance of 1 level, up to 6"; the page also pays 1 on failure, capped at 3 -- the page wins, the guide's line is in `guide`.
  **`mr-sacks`**: the twelve pinned storylets *Day 1: A Peevish Visit from Mr Sacks?* … *Day 12: Mr Sacks, at its limits*, from the
  12 Days of Mr Sacks guide's per-day tables, compared with all 92 option pages on 2026-12-15 (which added the Day 4 Favours, a few
  requirements, and that *Stick with what you know!* replays last year's investigation without Fate). The heading matches with or without
  the wiki's "Day N: " (`SACKS_ALIASES`), since nobody has recorded the game's. **The badge** is ToL (with its cap), Connected: The
  Masters CP and pails, then the faction tail; an investigation (Day 4) names its final reward and Fate price; the investigating options
  on later days read `Fate:`. "Take my best regards!" is four different rows on four days. Cross-checks against the guide's own totals
  are in the suite: uncapped non-Fate ToL on Days 2, 5, 8, 11, 12 (+5), Masters at most 10 CP without Fate, the Sea-finished
  investigations 7 − 5 = 2 net. **Panel**: `XM_SEASONS` is one entry per Christmas like `HM_SEASONS` (`xmSeason`; January belongs to
  the December before); 2026's dates are the announcement's. It shows ToL / pails / Masters / Mr Sacks day / Vial (Refresh and auto),
  the guide's next use for a pail at your ToL (`xmPailAdvice`, the guide's ladder, assuming a Monocle), every pail option at your
  level, what the Sea sells (✓ where you can afford it), the twelve days with their dates, the investigations, the Fate equipment and a
  "Not on the wiki yet" list. **Not covered, and why:** the 2026 Advent doors, the Department of Parks and Game's tree
  (new in 2026; no wiki page on 2026-12-01 -- if the tree reuses *Up Close with a Festive Fir*, `festive-fir`
  already badges it), Mr Treats' 2026 commission and the two new Debenture items, the Noman's Progress card. **Next Christmas: add an
  entry to `XM_SEASONS`**, and re-read the pail and Sea option pages. **Status, sources and what is missing:**
  `okf/fallen-london/christmas.md` -- add a dated entry to its status log with every change.

  **Silas the Showman's sack** (`silas-sack`, `SILAS_OPTIONS`, `SILAS_CARDS`; added 2026-12-15, the event's first day; runs to 22
  December, the giving to noon UTC on the 25th). *Holiday Cheer with Silas the Showman* takes a payment, the sack (A dark place)
  deals twelve "TO: …" opportunity cards, *All Topsy-Turvy!* gives a cursed Gift from Mr Sacks, *Giving the Gift of Yuletide Joy*
  gets rid of it. Not the Twelve Days: those are `mr-sacks`. **The badge:** the three payments (1 Echo each) and the three
  recipients (12.50 Echoes each) are worth the same within their group, so nothing is ranked; a payment names its cost, a recipient
  its items and Favour, a card the holiday quality it raises (+10), the one it lowers (−5) and its item. Amounts the wiki marks "?"
  keep the mark. Badges only, no panel section (the user's
  choice); the Christmas panel just has the event's dates. **Next Christmas:** check whether it returns
  and whether the dates in `SILAS_STORYLET_NOTES` still hold.
