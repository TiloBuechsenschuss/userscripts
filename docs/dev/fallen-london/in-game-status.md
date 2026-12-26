# Fallen London: confirmed and not verified in-game

What has been seen working in the game, and the "Not verified in-game" list: what a player should report back, per feature.

> Split out of [`AGENTS.md`](../../../AGENTS.md) on 2026-12-13, word for word. "Above", "below" and "this file" may
> refer to text that now sits in a neighbouring file; search `docs/dev/` for the name.

**What in `FallenLondon/ux-enhancers.js` and `FallenLondon/choice-helper.js` has actually been run
in the game** (as of 2026-09-06). Everything confirmed below was confirmed before the 2026-09-13
split, while it was all one file; the split moved that code rather than changing it, and what it
did add is listed under "Not verified".
Worth keeping current, because "verified against a capture" and "seen working live" are different
claims and this file makes both.

Confirmed live by the author:

- The floating launcher mounts, the menu opens, the Factions panel renders. The
  `position:fixed`-on-`body` approach survives FL's routing.
- The **Myself scrape** — the Renown and Favours shown were the correct ones for a real character.
- The **Possessions scrape** — held / not-held and the `✦` on owned Faction Items came out right.
- The **background refresh via hidden iframe**, including that `@noframes` stops the script
  booting a second copy of itself inside it (no doubled launcher was seen).
- The pip states as rendered: filled `!`, outlined `!`, `◇`, `◆`, and the capped-Favours badge.
- The **"use" button** — it opens the Faction Item's options. So `findItemNode` → `.click()` on
  FL's `[role="button"]` is the right handle, and getting to Possessions works.
- The **Crowds of Spite card ratings on a real hand** — badges appear on live opportunity cards.
- The **travel control's markup**, all three layouts (reported 2026-09-02, in response to the
  launcher covering the narrow layout's bottom bar): `.travel-button--infobar`, the classless
  button in `.storylets__welcome-and-travel`, and `li.banner-item > button[title="Map"]` with
  its `i.fa-compass`. All three are now also confirmed as DOCK HOSTS — see the entry below.
- The **area gate**. The greeting during a promenade was captured verbatim (*"Welcome to The
  Crowds of Spite, delicious friend!"*), so `SPITE_AREAS` is now a verified exact list rather than
  a permissive guess.
- The **docked launcher button** (2026-09-03). Reported working in all three layouts: its own
  `li` in the mobile banner, beside the classless Travel button on the narrow desktop, and --
  after the `after` fix -- directly under the wide sidebar's "View map" button rather than at
  the bottom of the whole column. The floating fallback and the menu's dock/float toggle work
  too, including the `pointer-events` fix that had made the floating button unclickable.
- The **Supplication on the Shore option badges** (2026-09-03). The one place this script
  decorates a storylet OPTION rather than a card, so `.branch__title` and the
  after-the-heading hang are confirmed as a path in their own right.
- The **Fruits of the Zee card badges on a real dive hand, and the panel** (2026-09-03).
- **The festival's wiki data moves while the festival runs, so re-read it every week.** Twice
  now this has changed the tables under us. On **2026-09-03** the new card *A Graveyard of
  Derelict Debris* and its *Rust-Eaten Ration* appeared in the guide a day after the
  transcription, and the first anyone knew was a card coming up unbadged in a real hand. On
  **2026-09-10** week two opened and the Ration's three Luggage were named at last
  (*Accomodating Oyster*, *Sentient Zee-Chest*, *Fateful Net*, taken from the option page
  *Offer the King your Rust-Eaten Ration*, which gives the Sights band of each), clearing the
  last `pending` entry in these tables. That same re-read caught two Fate prices in
  `FOTZ_CORALS` that the guide's **/Item Comparison** table had never corrected: the Grasping
  Coral gloves are **10** Fate at the Hoard, not 30, and the Gorgonian Reef-Rock clothing is
  **20**, not unavailable — both from the Hoard option pages' own `Fate Cost`, which is the
  source that wins here as everywhere else in the file. The lesson is the process one: when a
  week of this festival turns over, re-read the guide whether or not anything looks wrong.
- **SETTLED, and the answer is no: the dive depth cannot read itself** (2026-09-03). A hand
  captured mid-dive shows Fallen London renders no `li.quality-item` anywhere on that screen,
  so `fotzLiveDepth()` never fires and the badges read `100–300` rather than a single figure
  until the depth is set by hand in the panel. `fotzDepth`'s first tier is therefore dead weight
  in practice -- keep it (it costs one failed `querySelectorAll` and would start working for
  free if FL ever renders qualities there), but do not expect it. If this is worth improving,
  the honest options are to make the manual control cheaper to reach than
  "menu → panel → click a number" five times a dive, or to find some other depth-varying thing
  on the dive screen to read; the same capture shows `.hand__card-container` carries a
  **`data-event-id`** (`354153` for Well-Disguised Trinkets, matching the wiki's card ID), which
  is a far better key than the name and is worth remembering for other reasons.
  **Both of those were taken, 2026-09-04.** A `/myself` capture confirms the quality *is*
  rendered there in the ordinary `li.quality-item` shape, so the panel now loads it in the
  background the way it loads Possessions (`fotzDepth` tier 3, 60-second expiry); and the manual
  control moved into the page as `fotz-depth-control`, docked beside the Travel button and again
  above the hand, one tap per level. The card's `data-event-id` is still unused and still the
  better key.
- **Both festival areas**, from the same sort of capture (2026-09-03): *"Welcome to Mutton
  Island, delicious friend!"* on the island and *"Welcome to the Royal Approach, delicious
  friend!"* mid-dive. `FOTZ_AREAS` is now an exact, verified list that is allowed to say no --
  and knowing when you have surfaced is what lets a hand-set dive depth be discarded rather
  than quietly going wrong.
- A **second source for `currentArea()`** (2026-09-03), from the wide layout's sidebar:
  `p.welcome__current-area` holds the area on its own (`"Mutton Island,"`) where the
  screen-reader block states it inside a sentence. FL splits that sentence across three
  paragraphs in the visible greeting, so the regex cannot reach it and the element can -- the
  two complement each other rather than duplicating.
- The **dive depth, end to end** (2026-09-04). Reported working by the author, which settles the
  three parts of it together: `fotzDepth`'s banked **`'read'`** tier -- the panel loads `/myself`
  in the hidden frame and Full Fathom Five comes back off it, so a dive no longer starts with
  the badges quoting a range; the **`fotz-depth-control`** feature in both of its mounts, docked
  beside the travel control and above the hand, including that the tap sets the depth and every
  badge in the hand re-quotes itself; and `wantsDepthRefresh` forcing that fetch on every panel
  open in the Royal Approach without looping. This is the answer to the 2026-09-03 "SETTLED, and
  the answer is no" entry above: the depth still cannot read itself on the diving screen, but it
  no longer has to.
- The **Fruits of the Zee badge palette** (2026-09-04). The reworked `FOTZ_FAVOUR_COLORS` -- one
  light colour per Favour figure, dark-inked -- was reported as legible on real card art, which
  is the claim the old dark ramp failed: the author's report is what started it (*"some are
  barely visible"*), and the eight distinct colours are confirmed distinguishable in a live hand
  rather than merely distinct in a contrast calculation.
- The **light blue depth card** (2026-09-04). `DEPTH_BG` and its four companions, on both mounts.
  Confirmed readable in the page, which is the half a contrast ratio cannot settle -- the
  question was never white-on-blue, it was whether a light card reads as *ours* against FL's
  dark chrome. It does.

- The **three scrape fixes of 2026-09-06, end to end**. All three started as reported wrong
  answers, were diagnosed off fresh `/myself` and `/possessions` captures (quoted in the script),
  and were then **reported working in the game by the author**:
  the **Accomplishment shape** -- `Discovered: the Pentamerous Bride`, name and nothing else, no
  level anywhere -- so the Bride now reads and the bottom of the trench drops out of what is
  still to dive for; the **`.js-item-value` span**, which is the *only* place a piece of
  equipment states its quantity, so four Scrimshander Carving Knives count as three spares in
  the ledger instead of none; and **a coral already in hand ending its card**, so a diver
  carrying all six is no longer shown all six as still down there.
- The **panel fullscreen toggle** (2026-09-06), reported working -- including that the
  preference carries to the next panel, which is the whole reason it is remembered. So the
  `position:fixed`-child-of-a-fixed-root trick really does step out of the launcher's flex
  column without disturbing the docked button.
- **The split into two scripts** (2026-09-13, `ux-enhancers.js` 3.0 + `choice-helper.js` 1.0),
  reported working by the author the same day: *"everything seems to work"*. That covers the
  three things the split added -- Choice Helper's panels reaching the ⚙ UX menu through
  `window.__flUxPanels`, the hidden frame shared between the two scripts' background refreshes,
  and the depth control docking behind the UX button by id. The report was general rather than
  item by item, so which install route (separate scripts or the loader) and which layouts were
  exercised is not recorded; if one of those turns up broken, that is the gap.
- The **equipment helper** (2026-09-13, `ux-enhancers.js` 3.1), reported working by the author
  the same day (*"now everything works"*), after two rounds of corrections in-game: BDR as the
  **sum** of the three rather than the largest whole outfit, and **menace** lines scored 1/2/4.
  Since the open Show menu was never captured, this report is also what settles its markup
  assumptions: the BDR option placed by react-select's `react-select-N-option-M` ids, "All" and
  "Bizarre" found by their text, the fake option clicking the real "All", and a menace option
  named by its bare menace. The stars' placement on the item icons is covered by the same report,
  though it was not described item by item, nor which layouts were used.

**Not** verified in-game (reasoned about only):

- The **tab reader** (Choice Helper 1.87, UX Enhancers 3.11). Report: (1) with a panel open (Port
  Carnelian, Fruits of the Zee, the Laboratory, Philosofruits, Whisker-Ways, Hallowmas, Spending
  Secrets or Factions), clicking the game's Myself or Possessions tab should redraw it within a moment
  with "live" figures, and leaving the tab should turn "live" into an age; (2) pressing Refresh on one
  panel and then opening another should show the second as just read, without it refreshing again;
  (3) a Refresh press now loads Agents as a third hidden frame, so "Refreshing…" lasts longer than it
  did — up to 20 s more on a character whose Agents tab never draws; say if that is too slow;
  (4) typing in the game's Myself search box with a panel open redraws the panel per keystroke —
  say if that is visibly janky. And since 1.88 / 3.12: (5) clicking Myself or Possessions while a
  background refresh is loading that tab should stop it (no second boot) and show the tab's figures
  as live; (6) after pressing Refresh, a panel that reads only Myself (Whisker-Ways, Port Carnelian)
  should stop saying "Refreshing…" once Myself is in, while Hallowmas keeps saying it until Agents is.
- The Factions panel's **done block** (UX Enhancers 3.10): that a faction at Renown 40 with all
  three Renown items held sorts below the rest under the "✓ Done" divider, faded, and that the
  fade still leaves it readable on the panel's dark background. Report a done faction listed
  among the open ones (or an undone one in the block), or a `DONE_OPACITY` too faint to read.
- The **Zailing card ratings and the Zailing panel**. They reuse machinery that *is* confirmed
  (`eachCardName`'s three card shapes, `attachBadge`, the launcher and its panel host), so the
  risk is not the markup -- it is the transcription and `ZEE_AREAS`. Nobody has yet read the
  screen-reader greeting during a voyage, so it is not known whether it names the region
  ("Welcome to The Sea of Voices"), the ocean, or something else entirely; `inZee()` is written
  to fail closed on the one card that leans on it and open on everything else. Move this up on a
  report, and say what the greeting actually said.
  The **option badges** (1.89) assume the opened card's options render as `.branch__title`, as
  every other storylet's do -- not captured on a zee card. Report: open a zee card and say whether
  each option shows a `TW … · …` badge with one ★, and name any option that shows none (expected
  only for Passing a Lightship's "Stop and exchange news" and the options the table does not
  carry and the wiki has no page for). Also say whether Spiralling Into Sorrow's option really
  reads "Dive with the (diving-bell)": if the game fills that in, it goes unbadged.
  The **wiki-read option badges** have never run against the live wiki from the game: report
  whether a rat-crew or Blind Navigators option shows a `wiki …` badge a moment after the card
  opens, and, if you take one, whether its Troubled Waters and progress matched. Also report
  what Troubled Waters "Pursue it to its spawning grounds" (A Giant Angler Crab) gave on a success.
  The **ports table** (added 2026-09-09) is transcription too, and it has one open question of its
  own: the guide marks **Port Cecil** and **Tanah-Chook** unsafe while the hidden sort key on both
  cells says safe, and the table follows the visible cross. Dock at either with Troubled Waters
  above 1 and report whether it reset.

- The **Port Carnelian badges and panel** (added 2026-09-09; the markup and the greeting
  verified in-game 2026-09-10, the transcription still not). A capture of a real term settled
  three of the four open questions at once: the port is one storylet, *Matters of State*, whose
  options are the guide's rows; the greeting says **Heartscross House**; and no heading there is
  prefixed the way "Fruits of the Zee: Supplication on the Shore" is (`pcKeys` still tolerates
  one, harmlessly). What is left is the transcription — the guide's own numbers, unchecked
  against a term actually played. Report a row whose badge and outcome disagree. The two split
  storylets (*Within their rights*, *A plea for pardon*) are **confirmed working** in-game
  (2026-09-10) — they do open into a storylet of their own with their two branches beneath, and
  both levels badge. What is still unseen is whether the branch badges sit beside the
  supplication ones without either clearing the other, which no screen has yet shown both of.
  The **cash-out calculator** (added 2026-09-10) adds two things to report. First, whether
  Fallen London writes *Striped Delights* and *Silver Horseheads* on the Myself tab under
  exactly those names, and whether they are there at all outside a term — the whole figure
  rests on that scrape, and a name that does not match reads as a purse of 0, which is why an
  unread purse is a label rather than a number. Second, the **rounding**: cash out on a purse
  the badge prices and say what the game actually handed over. The one figure worth catching a
  term at is **35** of either currency, where the guide's tier table and the wiki's stated
  bankers' rounding disagree — the badge says no dear item there, the guide's table says one.

- The **Voyages of Scientific Discovery badges and panel** (added 2026-09-09). Same two
  reasons again — the transcription, and `VSD_AREAS` being a guess at three greetings nobody
  has read. The thing worth reporting first is narrower than that: whether the three islands'
  storylet headings read as the wiki titles them, since three of them are also the area name,
  and whether `vsdIslandHere` in fact resolves the island from the open storylet when the
  greeting does not. If a badge ever quotes the wrong page type at the end of a visit, that is
  the code path that failed. Also worth a look: the island page records **no Orthos gain** on
  a success for Grunting Fen's *Follow the trail of history*, alone in all three carousels,
  and that is transcribed as the page has it rather than as confirmed.

- **University Laboratory skill options** (fixed in Choice Helper 1.108, 2026-12-15). Glasswork and Red Science options paid
  more than their badge; the cause found in the code is an old skill reading from before an outfit change, not the formula. Report:
  whether the tooltip's "your Glasswork: N, gear included" is the level the game's challenge shows, and the research paid.
- The **University Laboratory badges and panel** (added 2026-09-14). Nothing about it has been
  seen in the game beyond the greeting (*"Welcome to The University, delicious friend!"*, captured
  2026-09-14, which made `LAB_AREAS` exact) and a first look at a hand, reported as "badges look
  okay" the same day. Worth reporting, in order: whether the Myself tab lists
  *Equipment for Scientific Experimentation*, *Number of Workers in your Laboratory*,
  *Experimental Object*, *Laboratory Research*, *Total Lab Research Required* and the *Laboratory
  Services from …* qualities under exactly those names (a mismatch reads as 0, so the badge would
  quote Equipment 0 — look for a card badge far below what the option pays); whether an opened lab
  card's options read as the wiki titles them (*Go for a walk*, not *Go for a walk (Fatigue)*); and
  a badge against what the game actually paid, especially a student failure — the option pages and
  the guide's Student Table disagree in nine places and the pages were followed. Also unknown:
  whether the Struggling Artist and the Urchin count as level 5 for the team options.
  **Added 2026-11-12 and not seen in-game either**: whether Myself lists *Zeefaring*, *Monstrous
  Anatomy*, *A Scholar of the Correspondence*, *Wounds* and *Nightmares* under those names (a
  mismatch reads as 0: a focus card would show 5 where it should show ~20, and a Wounds-locked option
  like *Dose yourself* would wrongly look open); the ambition staff's quality names
  (*Laboratory Services from April*, … *from an Esurient Smith*), taken from wiki unlock links; a
  *Draw on your Knowledge of Poisons* badge against what *Dose yourself* actually paid at your
  Kataleptic Toxicology; and what *Discover what is mandated* / *Write to your Secret College for
  help* paid, since the pages do not say how that Equipment ÷ 9 formula rounds.

- The **Begin a Scientific Investigation badges** (added 2026-11-23). Nothing seen in the game.
  Report first, in order: **(1) The storylet's heading** reads *Begin a Scientific Investigation*
  when you start a project (the whole gate rests on it). **(2) The option titles** match the wiki's —
  in particular whether the Eolith option reads *Disambiguate an Eolith* or *… (again)*, and that the
  same-titled pairs really do show the same title. **(3) Any payout against what the conclusion
  actually gave**, above all the Roof-Chart split by Breadth of the Roof Surveyed, and whether
  *Test Spices' drug on various animals* needs 450 or 550 research to finish honestly (the start
  page sets 450; the truthful conclusion asks 550). **(4) The three research figures taken from a
  conclusion** because the start page sets none: *Experiment on an Aged Egg* / *Percipient Egg*
  (100) and the plain and "greatest price" *Prepare a weapon of vengeance* (50 + 25 PR).
  Added 2026-12-26, **Dream Up A New Experiment**: its name and the greeting (*"Welcome to Reflection
  of your Laboratory, delicious friend!"*) are from the game, the seven badges are not seen yet.
  Report an option there without a badge, and how much Nightmares *Transpose the concepts of In and
  Out* gives.

- The **Arbor badges** (added 2026-09-14). Nothing about them has been seen in the game. Worth
  reporting, in order: whether a stay really shows **Near Arbor** / **Far Arbor** as an opened
  storylet (a `.storylet-root__heading`) with the options beneath it — the whole option gate rests
  on that, and if Arbor renders its options some other way no option badge will appear; what the
  greeting says in Arbor (`ARBOR_AREAS` is a guess); whether the options read as the wiki titles
  them; and, on the four rows where guide and option page disagree, which one the game agrees with
  (a Witness a trial at Watchful 115 or 100 is the easiest to see on the challenge line).

- The **L. B. Industries, Menace Eradication and Vertiginous Horticulture badges** (added
  2026-09-14). Nothing seen in the game. Report first whether option badges appear at all: they rest
  on the carousel storylet (*Your Labour, and its Fruits*, *Hunting across London*, *Vertiginous
  Horticulture*, the confrontations) showing as an opened `.storylet-root__heading` above its
  options. Then whether the placeholder titles really read as "Water your mandrakes" / "Bid farewell
  to the Grizzled Gaffer" (a badge missing on exactly those options is that); whether *Destroy the
  d__ned thing!* is spelled that way in the game; and a Horticulture failure's Nurturing against
  the badge, since the "Loss of (1 − Difficulty)" reading is the guide's interpretation.
- The **Forgotten Quarter Expeditions badges** (added 2026-09-14). Nothing seen in the game. Report
  first whether option badges appear on all four Base-Camp storylets, and what the preparation
  storylet's heading actually reads (both *Prepare for an Expedition* and *… in the Forgotten
  Quarter* are accepted); then whether the Fate expeditions show "(7 FATE)" in their titles, a
  buccaneering success's Rivals' Progress rate against the 50% the tooltip claims, and whether the
  Chalcocite Pagoda's ending challenge is Watchful 40 or 60.
- The **Cat and Mouse badges** (added 2026-09-15). Nothing seen in the game. Report first whether
  the Business Card's storylet (*A meeting with the Implacable Detective*, opened from Possessions)
  shows as an opened `.storylet-root__heading` so its options get badges; then what the pursuit
  options' titles actually read (the wiki writes "Last chance! – follow your nose" on one storylet
  and "Last chance! Follow your nose" on the other, and "Fate is on your side." with a full stop on
  one), whether *Time is passing: play it safe* costs 1 action or the guide's 2, and whether the
  map-half searches are at the page's narrow difficulty or the guide's one higher.
- The **Season in Soup badges** (added 2026-09-15). Nothing seen in the game. Report whether the
  house storylet's heading reads the full *Mrs Chapman's Boarding House for Those Who Temporarily
  Have Nowhere Else To Go*, whether the parlour's Promenade gets a week-specific badge (it should
  read e.g. `Vision ×1–5` in week 4, and `item ×1–5` only if the parlour option beside it is not
  recognised), and one soup's actual payout against the tooltip's figure at your base Persuasive.
- The **Long-Dead God, Engaged in a Case, Sunken Embassy, Law-Furnace and Prelapsarian Museum
  badges** (added 2026-09-15). Nothing seen in the game. Report: the greeting while inside the Mind
  of a Long-Dead God, verbatim (the *Rain* and *Geology* cards stay unbadged until it reads *The
  Mind of a Long-Dead God*), whether its card titles read *What the Thunder Said* and *Bat's-Eye
  View* without the wiki's disambiguation, and whether a challenge there fails as often as the
  tooltip says; whether a faction card's "Solving a case" option gets a badge once the card is
  opened; the Sunken Embassy's two storylet headings; whether *Persona Non Grata* shows at Void Ab
  Initio 9; and the Assert options' real titles in the Osteology Lab.
- The **Heist, Spider Symposium, Short Stories, Flash Lays and Social Actions badges** (added
  2026-09-15). Nothing seen in the game. Report first whether heist and Flash Lay cards in the hand
  get badges at all (the hand badge rests on `eachCardName` finding the special decks the same way
  as the ordinary one); then the heist options' real titles where the wiki disambiguates ("Play it
  safe 3", "Dash past 2", "Escape! (On a Heist)"); whether *Establish a false identity with your
  Informant's help* really appears twice on one card; whether the assassin cards' deadly option shows
  one title or two; and one Short Story publish against the Echoes the badge claims.
- The **Cave of the Nadir, Empress' Court and Breeding Monsters badges** (added 2026-09-15). Nothing
  seen in the game. Report the greeting inside the Cave verbatim (ten card names stay unbadged until
  it reads *Cave of the Nadir*); whether the Cave's same-titled options ("Run", "Sleep's fortress",
  "Look into the water") appear under those plain titles; the Court's *What's your next work?*
  heading as it really reads; and one breeding's payout against the badge.

- The **Mahogany Hall, Master-Classes, Sixth Coil, Rat Market and Boxful of Intrigue badges**
  (added 2026-09-16). Nothing seen in the game. Report first, in order:
  **(1) The Sixth Coil's room headings.** The whole feature rests on the claim that the storylet
  heading in the game is the room name the Locales quality picks — *Leatherbound Study*, *Muddy
  Trench*, *Hedge Maze* — and not a fixed "A Workshop, in the Sixth Coil". If no badge appears
  anywhere in the Coil, that is the claim that failed, and the answer is what the heading actually
  said. Then whether the wandering option reads "&lt;verb&gt; &lt;direction&gt; through &lt;a way
  out&gt;" as the wiki's variant tables have it, and whether the payout screen calls the quality
  *Patrolling* or *Mapping the Labyrinth* (the pages use both; the badge says Patrolling).
  **(2) The Rat Market's prices.** Sell one item on a fresh market and say what it actually paid in
  Rat-Shillings — everything else is derived from that one multiplier. Also whether the entry
  storylet in the Flit is titled plainly *The Rat Market*.
  **(3) Mahogany Hall's day shows.** Whether picking a day on *The weekly variety bill!* opens a
  storylet titled as the wiki has it (*Light Entertainment!*, *Feats of Daring and Grace!*, *The
  comedy of the absurd!*, *An evening of refined entertainment*, *Fallen London's Best-loved
  Entertainers*), and what *Smoke and mirrors* really pays — the guide says both ×226 and ×113.
  **(4) Master-Classes.** Whether the Clay pupil's lesson storylet reads *Educating Lyme* (the alias
  assumes the wiki's "Educating Lyme 1" is a disambiguation), and whether the Scullery's *Take supper
  with him* is certain at Pygmalion 13 or 14.
  **(5) A Boxful of Intrigue.** Whether a payout hands over any Correspondence Plaques — the guide's
  table says six, the option pages say none, and the badge follows the pages.

- The **Underclay, Hunting Bees, Featuring in the Tales of the University and Term Passing badges**
  (added 2026-09-16). Nothing seen in the game. Report first, in order:
  **(1) Term Passing's storylet titles, and their case.** Only the third carousel is carried, and it
  spells several storylets differently from the first (*Off to the Library* against *Off to the
  library*). The table follows the third. If a heading in *A Respectable Academic* goes unbadged, its
  spelling is why — say what it actually reads. Also whether an option pays what the guide's table
  says, and whether the Connected figures on the badges match what the game hands over.
  **(2) Featuring in the Tales of the University's two blanked titles.** Whether the game renders
  *Making Your Name: Meet the Department of _______* with the blank filled in, with literal
  underscores, or some third way. If those two storylets never badge, that is why. The guide is also
  flagged incomplete after the July 2026 rework, so a storylet that has moved or gone is worth
  reporting on its own.
  **(3) Hunting Bees.** Whether *Dagger or Flint* really does decide the attribute at 50, and whether
  the way out is titled plainly *Escape* (the row is filed under *Escape (Flint or Dagger)* with
  *Escape* as an alias). Also which of the guide's and the pages' Airs windows is right on the three
  that differ by a point.
  **(4) Underclay.** Whether the hub reads *Escape from Underclay* and the two halves *Confessions
  from the Stone* and *Lies for Clay Men to Tell*, and whether moving between them really costs no
  action. Also whether the tenth reward, *…fight for the Admiralty*, appears at all.

- The **A Trade in Reputations, Riding the Savage Cobbles, Publishing a Newspaper, Fighting a War of
  Assassins, Wars of Illusion, Foreign Posting and Temple Club badges** (added 2026-09-17). Nothing
  seen in the game. Report first, in order:
  **(1) A Trade in Reputations' product-named titles.** What the card *Have (Campaign Focus) Reviewed*
  and the options *Commission a poster for (Campaign Focus)* / *Commission advertising copy for
  (Campaign Focus)* actually read — the aliases assume the campaign's name in place of the brackets. If
  that card goes unbadged, this is why. Also whether the Enterprise-25 figures match the Name
  Recognition the game hands over at 25, and whether the hand's cards are the campaign deck at all
  (they are matched by name only, with no area gate).
  **(2) Wars of Illusion's shared titles.** Whether every *Enough* and *Done for now* badges inside its
  own storylet, and whether the storylets of the Bats and Cats cash-ins read *Making Use of Bats* /
  *Making Use of Cats* (the wiki disambiguates them with "(storylet)"). Also which side is right where
  guide and pages disagree — above all whether the four single cash-ins add Embroiled on every success.
  **(3) Newspaper.** Whether the option pages' Shadowy challenges are real (the guide lists none), and
  whether the Spindlewolf option reads *…your Elongated Spindlewolf* or *…the Elongated Spindlewolf*.
  **(4) The three level carousels.** Whether the Foreign Posting and Savage Cobbles storylets swap at
  level 5 as the pages say, and whether *Walk away* and *Introduce yourself* read that plainly.
  **(5) The Temple Club.** Whether *Commission a portrait* really pays Memory of Light ×16 as well.

- The **Attending a Party, Searching out a Missing Woman and Doing Business in Wilmot's End badges**
  (added 2026-09-17). Nothing seen in the game. Report first, in order:
  **(1) The party cards' titles.** Whether they read with the trailing dots (*The Turkish Girl...*) and
  the options with the leading ones (*...has taken her shoes off to dance*); `normalizeName` drops both,
  so a missing badge would be a different WORD, not the dots. Also whether the Heavily Entitled options
  keep their quotation marks, and which side is right where guide and pages disagree (five rows).
  **(2) Wilmot's End.** Whether the storylets at 3 read *Who is she?* (the wiki's *Who is she? 2*), and
  whether both *Millicent Clathermont* options badge inside their own storylet.

- The **Bone Market panel** (added 2026-12-20). Nothing seen in the game. Report first, in order:
  **(1) The skeleton.** Whether its value, attributes and open slots match the Myself tab; all zeros with a
  skeleton in progress means the qualities go by other names there. **(2) A sale.** Whether the items a buyer
  pays are the ones predicted, above all in a week whose Fluctuations or Zoological Mania apply, where rounding
  is not on the wiki. **(3)** Whether Respectable, Dreaded and Bizarre are read with your outfit counted.

- The **Brawling with Dockers, Assembling a Skeleton, Professional Activities and Hearts' Game badges**
  (added 2026-09-17). Nothing seen in the game. Report first, in order:
  **(1) The skeleton's storylet title.** Whether the bones are offered on a storylet headed *Assemble a
  Skeleton* at every stage of a build, and what the end of a bone's title reads (the badge matches any
  words after "to your"). If no bone is ever badged, the heading is why.
  **(2) The brawl's side.** Whether the side is read right once a reward shows, and whether a lone
  fighter's figures are the ones on screen.
  **(3) Hearts' Game.** Whether the accomplice cards are named as the wiki has them (*Four of Lures: The
  Reel*), and whether the Progress on a badge is what the game reports before Tolerance. Since
  2026-12-05: whether a recruit card in Hearts' Parlour is badged both in the hand and opened, whether
  the Counterplay cards are titled *Counterplay: Evasion* (no number) in the game, and whether *Answer
  the door* is the Sanction option's title as shown.
  **(4) Professional Activities.** Which of page and guide is right on the fourteen jobs that disagree,
  and whether the Licentiate's quoted titles match; and whether *Deal with Peach Brandy pirates* really
  adds Suspicion +2 on a failure (the page has "+2?").

- The **Hunter's Keep, Mutton Island and Venderbight badges** (added 2026-09-17). Nothing seen in the
  game. Report first, in order:
  **(1) The two greetings that have never been read.** What the game says on Hunter's Keep and in the
  tomb-colony (*"Welcome to …, delicious friend!"*). Until those are known, `Exploring the island`,
  `Investigate the gardens`, `Examine the books`, `A game of charades` and `A Game of Chess` stay
  unbadged, and a report is all it takes to turn them on — and to move either gate up to an exact list.
  **(2) The storylet titles the wiki disambiguates.** Whether the books storylet reads *Examine the
  books*, the jetty one *Put to Zee!* and the chess card *A Game of Chess* on screen, without the
  bracketed place the wiki adds.
  **(3) Whether the Venderbight cards are dealt as the table says.** In particular whether *A Game of
  Chess* really wants Having Recurring Dreams: A Game of Chess 3, and whether anything is dealt at
  Nemesis 14 that the table has down for 11–13.
  **(4) The two either-or payouts.** What *Carouse with the dead* and *Snatch a bat out of the air!*
  actually give, and whether either has odds the pages do not state.

- The **Godfall, Maze-Garden, Polythremic Promenade, Port Cecil and zee-beast badges** (added
  2026-09-17). Nothing seen in the game. Report first, in order:
  **(1) The approach storylet's real headings.** Whether *Approaching the …* reads as the seven names in
  `ZB_APPROACH_NAMES` — they come off the kill pages, not from a screen. A hunt with no badge anywhere
  means the heading is an eighth name, and one line in that list fixes it.
  **(2) The placeholders.** Whether the game writes *Pursue the Angler Crab* and *Fight on behalf of
  your Prisoner's Mask* the way the wildcards expect, and what it puts in place of `(garment)` for each
  of the six garments.
  **(3) The two titles that cover two options.** PARTAKE's *Allow your (garment) to join in* and the
  Lifeberg hunts: whether the game really shows one title in each case, or disambiguates them somehow.
  **(4) The figures nothing can read.** Whether a Low Tide push at Port Cecil really is 1 + the other
  faction's preparation, and whether the Maze-Garden's trades at Disposition 60 are about two thirds of
  the table, as the guide says.

- The **six Parabola badges** (added 2026-09-17). Nothing seen in the game. Report first, in order:
  **(1) The two storylets named for the quarry.** What *Pursuing …* and *Embattled with …* actually read
  as on screen, and what the game puts in place of `(its lair)` and `(Quarry Home)`. `phCanonical`
  matches the shape rather than a list, so a different wording is the one thing that would blank the
  whole second half of a hunt.
  **(2) The Calendar's option titles.** Whether the twelve events read as the Whim and Fancy quality
  pages have them, and whether a return visit really is a differently titled option. And whether the
  museum sits at Fancy 3, as the guide says, or Whim 3, as one wiki page says.
  **(3) The ten *Move out!* options.** Whether the game shows them all by that one title, as the wiki's
  numbering implies.
  **(4) The Cub's cats.** Whether all 22 introductions are on the storylet at once, and whether the
  Midnight Matriarch of the Menagerie of Roses is a separate introduction from the plain Matriarch.

- The **Parabolan War's campaign trail and story** (added 2026-11-27). Nothing seen in the game. Report
  first, in order: **(1) The "(enemies)" titles.** What *Lure the … with false fruit*, *Toxify the waters
  of …* and *Dream your way past …* read as on screen for your campaign; the wiki gives no fill-ins at all
  for the third, and on Yourself it drops "the", so a third wording there would go unbadged. **(2) The
  titles the wiki splits.** Whether *Bear witness*, *Leave the Palatinate*, *Defend the castle*, *Give the
  Calendar your word* and *Return to your Base-Camp* show without the wiki's suffix, as assumed. **(3)
  The numbers the pages and the guide disagree on**: whether a failed *Launch a naval assault* costs 1
  Ravage or 2, and whether the Morale pushes are a check at 100 or 90.

- The **Parabolan Base-Camp badges** (added 2026-09-24). Nothing seen in the game. Report first, in order:
  **(1) The two titles that are each two storylets.** Whether *Reach towards the shore* and *Climb the dome
  itself* read as one title in the game, as the guide's talk of two identical storylets implies; if the
  Airs or Dominance variants carry a suffix on screen, each needs its own row or an alias.
  **(2) The option titles under Attend to Your Health.** That the two Parabola options read as the wiki
  has them, and that the storylet's London options do not clash. **(3) Whether the Tree Season a fertiliser
  reaches** is 1 or 2, which the wiki does not say. **(4) The Realisation card:** that the hand badge and
  the opened card both show, and whether its options read as the wiki has them.

- The **Piracy, Irem, Khaganian Intrigue, Helicon House and Jericho Library badges** (added
  2026-09-20). Nothing seen in the game. Report first, in order:
  **(1) The Khanate's two retitled options.** What *Expand your network: Recruit …* and *An
  opportunity: …* actually read as on screen. Ten and eleven titles are carried as aliases off the
  wiki's variant tables; a wording the tables do not have means that option goes unbadged, and for
  *Expand your network* that is nine days in ten.
  **(2) Piracy's bounty option.** What the game puts in place of `(Bounty)` in *Abandon your hunt for
  the …*, since the whole title is wildcarded on that assumption. And whether *Matters Piratical*
  really appears both in your cabin and while zailing.
  **(3) Irem's Loom headings.** Whether the ten storylets read as *The Loom: A Nearby Future* and so
  on, and whether a future's own deck really is only the three cards the guide's Warp Access column
  lists — the `▾ smuggle` mark is derived from that column and from nothing on screen.
  **(4) Helicon House's room titles**, especially *Below-Stairs* and the Prussian Salon's
  *Make polite conversation with …*, and whether the Airs of Ealing Gardens really shows exactly one
  of its four conversation options at a time. The Sculpture Garden is left out entirely: it is
  Fate-locked and has no wiki page, so if you have the Pendant, say what is in there.
  **(5) Jericho's shared titles.** Whether *Conclude your thesis*, *Resume your studies* and *Enlist
  qualified assistance* really show as one option each, as the merged rows assume.

- The **Canal Cruising, Barristering, Magistracy diving, Railway Board and Deciphering badges** (added
  2026-09-20). Nothing seen in the game. Report first, in order:
  **(1) The Magistracy's diving heading.** What it actually reads as at each floor. The wiki says the
  title *ends on* the floor's name, so `dvCanonical` matches "Diving in the Magistracy" and anything
  after it; if the game shows the bare floor name instead (*Peligin Water* and no prefix), every badge
  in the water disappears, and that is the single biggest risk in this batch. While you are down there,
  say also whether any quality list renders — if it does, the depth could be read instead of ranged.
  **(2) The Evenlode's trial headings.** Whether they read *Prosecution of Venge-Rat v Straggle-Toothed
  Urchin* and the like, and what the Airs put in place of *(Prosecute)*, *(Defend)* and *(Side)* on
  *Choose a case*. Same failure mode: a different shape blanks a whole trial.
  **(3) Jericho's *Leave the barge*.** Whether all six really share that one title, as the merged row
  assumes, and whether the fares are 5/10 and 3/6 as both the guide and the pages say.
  **(4) The board's option titles**, especially *Persuade Furnace*, *Persuade the Viscountess* and
  *Persuade Cornelius, the Bandaged Prehistoricist*, which are shorter or longer than the member's
  name; and whether *Bring the meeting to a close* really shows as one option.
  **(5) The Cabinet Noir's doubles.** Whether *Crack a code*, *Make a leap of code-breaking insight*
  and *Cover your tracks* each show as one option, as the merged rows assume.

- The **Disappearing, Cover Identities and Moonlit Woods badges** (added 2026-09-20). Nothing seen in
  the game. Report first, in order:
  **(1) Two features on one heading.** *Work in your Cabinet Noir* now carries a badge from
  `deciphering` AND one from `disappearing`. Confirm that both appear, that they do not flicker, and
  that neither clears the other — this is the first time two features badge the same storylet
  heading, and `attachBadge`'s sibling walk is what is being trusted.
  **(2) The camp storylets.** Whether *The Edge of the Woods*, *Whiling away the hours* and *Darkness
  at the camp* really read as those names when opened, since they are cards and this feature badges
  them as storylets; and whether *Consider your options* shows under that plain title.
  **(3) The Ghillie's other option.** What *Flatter the Ghillie to extend your visit* costs and gives:
  it has no wiki page and the guide does not mention it, so it is badged "no figures recorded".
  **(4) The Keeper's two forms.** Whether *Speak to the Keeper of the Marigold Menagerie* really shows
  as one option, and whether the Miserable Keeper's storylet carries the same heading — the reports
  are filed under one storylet name here.
  **(5) The Back Room's option titles**, especially *Begin to construct a cover identity*, which the
  wiki disambiguates as "(No Ties)" and which is assumed to show plain.

- The **Painting in Balmoral badges** (added 2026-09-20). Nothing seen in the game. Report first:
  **(1) Whether *Unveil your Painting* really shows as one option** under that plain title, as the
  merged row assumes, and whether the composition on the screen is the one the guide's table predicts.
  **(2) What a failed *Paint Balmoral in a subversive cast* actually does** — the guide says Painting:
  Nostalgic +1 and Painter's Progress +1, the option page records neither, and the badge currently
  sides with the guide and says so. This is the one figure in the feature that nothing corroborates.
  **(3) Whether *Crathie* and *Representational Arts* are the headings on screen**, the studio being
  reached by a redirect rather than named directly.

- The **Church, Law-Hunting, Moulin, Monograph and Kitchen badges** (added 2026-09-20). Nothing seen
  in the game. Report first, in order:
  **(1) The church's six qualities.** Whether a choice really moves the two the guide's tables say,
  and by the amounts given — every badge in that feature is those numbers and nothing else, and the
  consequence is a dozen actions away, so a wrong figure is invisible until the Inspection.
  **(2) Law-Hunting's titles.** Whether the options read plainly or still carry something of the
  Estival's wording, and what the game puts in place of *(type)*. Also whether *The Theory and
  Practice of Law* is the heading, the wiki disambiguating it.
  **(3) Moulin's discardables.** What their options are actually called — they are badged on the
  heading only because nothing records them, and naming them is the one thing that would finish that
  feature.
  **(4) The monograph's research titles.** Especially *Examine Khaganian Artefacts*, matched to the
  Rusted Stirrup by elimination; if it turns out to be another relic, that row is wrong.
  **(5) The kitchen's `(dish)` options.** What the game fills in, and whether *Dose yourself with
  (your dish)* and *Dose yourself with the Curatorial Cocktail* each show as one option.

- The **Alchemy, Cornelius, Clay Highwayman, Hurling, Chthonic, Digging and Marigold badges**
  (added 2026-09-21). Nothing seen in the game. Report first, in order:
  **(1) Hurling’s two kinds of swing.** Whether a card the guide calls “in favour” really flips with the
  bet, and whether Goat vs Goat over 100 really means the Second Circle wins — the option pages for
  *Collect your winnings* contradict themselves on their unlock, so the guide was taken for the win
  condition. Every badge in that feature rests on it.
  **(2) Hurling’s card names.** Whether *Cheers!*, *Make Way!*, *Uncooperative* and *Frozen* read as
  those exact names in the hand, and what the game puts in place of *(Number)*.
  **(3) The Adulterine Castle greeting.** The gate is confirm-only and the area string is a guess; a
  verbatim capture would let the four gated names be trusted anywhere and could make the gate exact.
  **(4) The Cornelius vote’s title.** Whether the Bridge Troubles suffix really appears, and with the
  en dash the wiki records.
  **(5) The Clay Highwayman’s camp headings.** Whether *Your Captor, the Clay Highwayman*, *Among the
  Marauders* and *The Clay Highwayman, alone* read as those names, and what the larceny cards’ four
  options are actually called — naming them is the one thing that would finish that feature.
  **(6) Alchemy’s storylet names.** *Factory VIII – After Hours* has no wiki page under that title
  and is taken from the redirect on *Enter the door marked ‘Special Extracts’*; and whether *Collect
  the marked crate* shows as one option.
  **(7) Digging’s dig difficulty.** Whether the Watchful check really moves with Hurlers: Darkness as
  50 × Darkness, the option pages showing a flat 150.
  **(8) Marigold’s *Accept a commission*.** Whether it and Helicon House’s really share the title, the
  wiki filing this one as “Accept a commission 2”.

- The **Airs of London badges** (added 2026-09-24). Nothing seen in the game. Report first, in order:
  **(1) The current Airs (wired 2026-09-30).** Check that the heading’s `Airs N` matches the number on an
  option’s requirement icon, and that the ● / ○ marks in its tooltip agree with what is drawn. **(2) The redirect titles.** That each redirecting
  option opens a storylet headed with the wiki’s redirect target (*Weasel-fanciers are abroad*,
  *Advise on a Tattooed Corpse*, *Uncover Society Indiscretions*, …), and that the option itself is
  listed under the title the table carries; the Great Game’s *Fascinate* options are carried under
  the wiki’s title and the storylet page’s shorter one. **(3) “One (gendertitle) and a weasel”.**
  What the game puts there. **(4) The Honey-Dens’ dream.** That all six really share the title
  *Deepen your acquaintance with Prisoner’s Honey* and that only one is offered at a time.
  **(5) A cavalry officer (2026-10-25).** The card's markup is captured; the badge is not yet seen. Check
  that *Rob a drunk* shows `≥0.44 E?` on the officer only, and how many Map Scraps a success actually pays at your Shadowy.
  **(6) Sift through the pages (2026-10-25).** Markup captured; check the option shows `1.92 E?`.
  **(7) The outcome line (2026-10-25).** One outcome captured. Check other re-rolls' lines get `Airs N–M`, and report any
  `Airs ?` with its line verbatim (a wording the wiki's table lacks, or a straight-versus-curly quote it did not even out).

- The **Hunt is On! and Running Battle badges** (added 2026-09-24). Nothing seen in the game. Report
  first, in order: **(1) The Duelling heading.** That the storylet really is *Making your Name:
  Duelling the Black Ribbon* before A Name Scrawled in Blood 5 and *Duelling the Black Ribbon* after.
  **(2) Hunting Dangerous Prey’s and the Big Rat’s headings**, and whether *Jack-of-Smiles has
  expanded his interests* is the storylet that holds *Prowl the midnight streets* and *Move in for
  the kill* (the wiki files them under a page it numbers 2). **(3) The Firmament card.** That
  *Cutthroats and Canalmen* shows both THiO options at Firmament 450. **(4) The Labyrinth’s steps.**
  That *Meeting a junior keeper*, *The drownie keeper* and *The Tiger Keeper* are headed as the wiki
  has them, and that *The third coil* holds *Recapturing an escapee*. **(5) The narrow odds.** That a
  narrow spend really is certain four levels above its difficulty.

- The **Casing badges** (added 2026-09-24). Nothing seen in the game. Report first, in order:
  **(1) The storylet headings.** That the area-diving storylets are headed *Area-diving: Casing the Target*,
  *Area-diving: What to Do?* (or *Making Your Name: What to Do with the Box?*) and *Area-diving: a spot of
  blackmail*, that the paintings are *Steal Paintings for the Topsy King*, and that the theft list is headed
  *Thefts of a particular character* rather than the wiki’s *Thefts of Particular Character*.
  **(2) Whether the prelude’s options really cost 3 and 5 actions**, which the pages say and the guide
  agrees with. **(3) The scouting difficulty.** That Shadowy 300 is at Darkness 0 and how far one level of Darkness
  moves it. **(4) The three untouched larceny options** that share the other cards’ pattern: the four
  *Join a scouting party* titles and Burrow-Infra-Mump’s Suspicion 4.

- The **Fascinating and Inspired badges** (added 2026-09-24). Nothing seen in the game. Report first, in
  order: **(1) The romance storylets.** That the court ladder is headed as the wiki has it (*Attend a ball in
  aid of a good cause*, *Sparkling wit*, *The Wit and the Physician*, … *Conclude your affair with the Barbed
  Wit*) and that each level shows the options the pages list. **(2) The seductions’ headings.** *Seduce a
  Struggling Artist’s Model: the resolution!*, *Become Better Acquainted with a Charming Young Heiress: the
  Resolution!* and their kin, and *A gentleman to remember* / *A lady to remember*, which the wiki numbers 2
  and 3. **(3) The commissions’ headings** (*Publish your experiences with prisoner’s honey*, *Commission: A
  Royal Portrait*). **(4) The Ambassador’s Ball.** Which of Commission a painting and Dance with a certain
  someone it shows. **(5) The unrecorded amounts** (`↑`): what *Draw the eye* and the Dowager add to “Seen with
  the Unattainable Fashion-Flies”.

- The **Investigating badges** (added 2026-09-24). Nothing seen in the game. Report first, in order:
  **(1) The University’s heading.** The wiki files the six investigations under *Making Your Name:
  Investigations in the university*; what is the heading in the game now, after the July 2026 update, and
  does *Interview the Department of … staff* read as the placeholder? **(2) The Correspondence
  Stones.** Which storylet holds *The Correspondence* (the wiki files it under the quality and the
  page *Investigating the Stones 2*). **(3) The card names in the Upper River**, and whether
  *Halfway to Hell* and *Cells outside the City* are drawn as those cards; none is gated on a
  greeting because their names are distinctive. **(4) The Phoenix option’s two costs**, 15 or 55, and which one you see.
  **(5) The Curate’s six storylets** show at the bands the pages give (below 7, 3–8, 7–20, 8–14,
  10–20, 14).

- The **Someone Is Coming badges** (added 2026-09-24). Nothing seen in the game. Report first, in order:
  **(1) The payout card.** That *A Gift from the Capering Relicker* shows all eight payouts and each takes 21 CP
  rather than resetting the quality, and that the ones behind a Fate item appear at all. **(2) The eighteen
  card names**, several of them ordinary English (*Weather at last*, *Rats Next Door*, *Jack strikes again*, *A
  past benefactor*): are they the titles the game shows, and does any other card share one? None is gated
  on a greeting. **(3) The drunk rat.** That it is an option of *Rob a drunk* and that 6 CP is what it takes.
  **(4) Which failures still raise it**, since the pages record it for two Luck options only.

- The **Hellworm badges** (added 2026-09-25). Nothing seen in the game. Report first: **(1) The card.** That
  *Your Very Own Hellworm* is drawn at the Upper River stations once a Hellworm is equipped and shows the six
  options; whether *Milk your hellworm* really needs Kataleptic Toxicology 5. **(2) The Nightmares range** of a
  play (−1 to −8 by the page, −1 to −7 by the guide).

- The **Risen Burgundy badges** (added 2026-09-25). Nothing seen in the game. Report first, in order:
  **(1) The hunting card’s title.** That it reads *Hunting the …* with the quarry, and whether the option is
  *Go for glory* and *Stay with the pack*. **(2) The Weaver’s four cards.** That they really share the title *A
  Delivery from the Gall-Eyed Weaver* and the option *Unroll your textiles*. **(3) The payout cost.** That a
  Beneficence or Against Time and Kings payout takes 10 of the quality (the pages say 10 x). **(4) The two
  autoplay cards** (*Stopped by the Guards*, *Recognised in the Street*): that the options carry the same titles as
  their twins on the other card. **(5) Saint’s Day progress:** that each option really raises it by 1 and
  a payout appears at 15 or 25.

- The **Station Developments badges** (added 2026-09-25). Nothing seen in the game. Report first, in order:
  **(1) The Offices headings.** That each station’s branch really reads *Offices of the Tracklayer’s Union: X
  Branch*, and that Magistracy is *Evenlode Branch* and Jericho Locks is *Jericho Branch* (the pages say so; the
  Marigold and Ealing ones were not confirmed for every improvement). **(2) Improvements the pages do not
  place.** Which Ealing Gardens, Jericho and Hurlers improvements are in the Offices storylet rather than
  another one; those in the wrong place show no badge. **(3) The two-page titles.** That *Improve your
  canteen* and the others really show one title at both levels. **(4) The Ealing conversions** the guide lists
  under Commercial District levels, whose storylet is unknown, and which would earn badges if named.

- The **City of the Tracklayers badges** (added 2026-09-26). Nothing seen in the game. Report first, in order:
  **(1) The card titles.** That *Whitsun* and *The Sound of Wings* show without the wiki’s brackets, what the three
  leader cards (*Cornelius Leading …*) and the three ideology cards (*The … Way*) are actually called, and that
  the option titles with a placeholder (*Look towards (Chosen Site)*, *Meet your neighbours at (Pub)*) read as
  the place name. **(2) The two-page titles.** Which page you see for *Help interpret Hinterland fossils*, *Greet
  the Merry Gentleman* and the others, and whether their figures match the badge’s range. **(3) The narrow
  certain-pass value.** Whether a narrow challenge of difficulty 10 is certain at 14 (this script) or 15 (the
  guide), given the option badges say `?` and the tooltip says the guide’s number. **(4) The Efficiency.** Whether
  Hinterland Efficiency can be read off the Myself tab, since then `Eff` could be a number.

- The **Station Statues badges** (added 2026-09-26). Nothing seen in the game. Report first, in order: **(1) The
  statue storylets.** That Station VIII’s statues really sit in *A Selection of Statues*, the Hurlers’ in
  *Commissioning a Statue* and Marigold’s in *Consider building a statue at Marigold Station*, and that the other
  six are in the Offices branch you already know. **(2) The card titles.** That the Ealing card is called just
  *Under the Statue*, and what the seven others read. **(3) The option titles with a subject.** That the sketching
  option reads *Practice sketching the Statue to …* and the graffiti one *Read the graffiti on the Statue to …*,
  and what the Fate options read. **(4) The Marigold options.** Whether the card offers the sketching option too
  (the wiki page does not list it).

- The **Menace Locations badges** (added 2026-09-26). Nothing seen in the game. Report first, in order: **(1) The
  greetings.** What the sidebar says in each of the five places, verbatim: the card badge in the hand appears only
  when the greeting contains the location’s wiki name (*a slow boat passing a dark beach on a silent river*,
  *Disgraced exile in the Tomb-Colonies*, *New Newgate Prison - again!*, *A state of some confusion*, *The
  Mirror-Marches*). **(2) The card titles.** That the numbered wiki cards (*A white cat!*, *The view from your
  room*, *The new cell*) and the bracketed ones (*You’ve unfinished business in the world of the living*) show
  without the suffix. **(3) The two-page titles.** Which of *A white cat!*’s two effects (Manager +1 or
  Nightmares −3) you see. **(4) The red cards.** That they play from the hand with one click and no action.

- The **Iron Republic badges** (added 2026-09-26). Nothing seen in the game. Report first: **(1) The Day
  headings.** That each reads *Day N, Title* as the wiki gives it, and what Day 81 is called. **(2) The doors.**
  Whether any option sends you to a different day than its badge says, and what *Take this demagogue for tea
  and muffins* does. **(3) The challenge figures** where the guide is one off from the pages.

- The **Firmament badges** (added 2026-09-26). Nothing seen in the game. Report first: **(1) The storylet
  headings.** Whether the ones the wiki prefixes with *Firmament:* show without it in the game, and whether the
  Naples day is *Napoli, 1899*. **(2) Any badge that differs from what the choice did**, especially the `=` ones,
  which are the guide’s wording for a set. **(3) The ⚠ lines.** Which the game settles.
- The **Discordant Studies badges** (added 2026-09-26). Nothing seen in the game. Report first: **(1) The titles.**
  Whether *Discuss the Hurlers* and *Approach the Anchoress* show without the wiki’s numeral, and that *Close your eyes*
  exists (its page carries no storylet, so it is on the guide’s word). **(2) The step order.** Whether the levels
  the badges say match what you see.

- The **rest of Risen Burgundy and the Plaster Face badges** (added 2026-09-27). Nothing seen in the game. Report first:
  **(1) The Burgundy card titles.** Whether *Firmament: To be Feasted* shows as *To be Feasted*, and whether the
  numbered wiki cards show without their numeral. **(2) The dreams.** That the seven *A Dream of …* cards play from
  the hand for no action. **(3) The Plaster Face levels.** That each step really sets the level the badge says,
  worked out from the next storylet’s unlock, and that the four cards (*Sartorial squeamishness*, *The Departed*,
  *Rat Melancholy*, *The Albino Rat’s story*) are titled so.

- The **eight Firmament guide badges** (Ecdysis, The Midnight Trade, The High Sancta, Moon-Miser
  Herding, The Sous Catacombs, Upon a Red Stage, To Make a Moth, Scaling the Quartz -- added
  2026-09-27). Nothing seen in the game. Report first: **(1) The Sous Catacombs donation
  heading.** The wiki's own page title, *(Catacombs Chamber)*, is a disambiguator, not what the
  game shows -- this feature currently matches bone names anywhere on the page rather than gate
  on a heading, precisely because that heading is unknown; report what `.storylet__heading` or
  `.branch__title` actually reads there. **(2) Which of Scaling the Quartz's three guide-named
  titles** (*The Heights of the Gift*, *Parietals and the Light*, *Preparing for a Climb*) is the
  one that hosts the action list -- they are currently aliased onto one, which is wrong if two of
  them turn out to be genuinely different screens. Also report whether the current *Airs of the
  Antipelago*, or Momentum/Flexibility/Static Charge, are shown anywhere on that screen -- if they
  are, the badge can move from a base-value estimate to a real one. **(3) "Root yourself in
  place"** in Ecdysis -- confirm it is really the same option at both Preparing for Ecdysis tiers
  2-3 and 4-5 (this script merges the two tiers' numbers into one row on that assumption), and
  whether the guide's table continues past tier 4-5. **(4) To Make a Moth's tier 0-11 failure
  text** -- the guide gives one summary rule for all four options rather than four confirmed
  per-option numbers; report what each option's own page or a real failure actually shows. **(5)
  Upon a Red Stage and Scaling the Quartz's badges show the SUCCESS value only**, marked `?`,
  because this script has no way to read a live success chance -- if that ever changes, say so.
  **(6) The High Sancta's Lost in the Black card** -- whether the current Towards a Violant Sky or
  Counterlight value is shown anywhere on that card; if so, its badge can become a real per-round
  number instead of the static reference it is now.

- The **twenty-three Airs of London storylet and card badges** (rattus-faber, tower-of-eyes,
  feast-of-the-rose, festive-fir, cheery-man-constable, time-in-bed, burning-city,
  university-creatures, clay-quarters, mutually-agreed-divorce, hallowmas-visitor,
  clathermont-tattoo, shifting-streets, candlefinder-canvassing, candlefinder-flit, on-the-trail, christmas-card,
  watchmakers-hill-airs, opportunity-for-profit, alleys-of-spite, flit-and-its-king,
  bones-in-river, chandleress-complaint -- added 2026-09-28), plus Literary Ambitions folded into
  `spider-symposium` and four visiting storylets folded into `someone-is-coming`. Nothing seen in
  the game; the plan is `docs/superpowers/plans/2026-09-28-airs-of-london-remainder.md` and the
  data is in the four `docs/superpowers/research/2026-09-27-airs-of-london-group-*.md` files. All
  of them gate on the open storylet's own heading, so a heading that reads differently in the game
  simply attaches nothing. Report first: **(1) Parentheticals.** Whether the four visiting
  storylets (A Neathy Education, Duty Calls, Visiting the Person who Was your Spouse / Lover) keep
  the wiki's "(with your Brother)" wording on *Take tea* and *Go for a walk*; both spellings are
  aliased, so drop the wrong one. **(2) Storylet headings guessed from the wiki page title:**
  *Shifting Streets* (the wiki says *(Storylet)*), *Send a Christmas Card* (the four card-art
  variants share one display text and are one merged row), and *Literary Ambitions*. **(3) The two
  "Race a/Across the Flit" spellings** in The Flit and its King -- they normalise to one name, so
  the redirect row lives under *The Flit and its King* and the leaf rows under the storylet; check
  both appear as written. **(4) The University creatures' option text.** The creatures are options
  inside the opened *Consider your Aquaria* / *Search your Terraria* card and all 21 rows use the
  creature's name as the option text; the research names only "Study a Goldfish" and "Study a
  Lizard" for the five base rows, so a row whose text differs silently does not badge (the hand
  card and the opened card's heading carry a summary badge either way). **(5) Moon-Pearl "Up to 24"** on *An opportunity for profit*'s
  *Eavesdrop*: the page says x60 with a "Bundle: Up to 24" marker; the badge shows the ceiling
  and the count is unconfirmed. **(6) Airs windows in words.** Shifting Streets and the Watchmaker's
  Hill storylets state their windows in the tooltip; nothing reads the Airs. **(7) The Cabinet Noir,
  deciphering and disappearing cross-references** that Task 0 of the plan ruled "already covered".
  Every option table here is transcribed from wiki pages, not from the screen, so a wrong number
  renders as well as a right one.

- The **four Relicker cards** (`relickers`, added 2026-09-29). Nothing seen in the game; every table is transcribed from the
  wiki (`docs/superpowers/research/2026-09-29-relickers.md`) and gates on the opened card's own heading. Report first: **(1) The
  four card headings** -- whether each opened card shows the wiki's full title (*The Capering Relicker and Gulliver are Outside
  in the Street* and so on); a heading that reads differently attaches nothing. **(2) The option texts** -- the eight trades read
  "Hand over a … for X"; a text that differs does not badge, and the two shared names (*Recertify an armful of scraps*,
  *…a double-armful of scraps*) must read alike on the Capering and the Coquettish card. **(3) A locked option** -- whether the
  Airs-gated trades (`▾`, seven of them) are drawn greyed or not at all. **(4) The rare success** -- how often it happens, which
  would let the tooltip give a real expectation instead of leaving it out.

- The **Stacks** (`the-stacks`, added 2026-09-29). Nothing seen in the game; every table is transcribed from the wiki
  (`docs/superpowers/research/2026-09-29-the-stacks.md`) and gates on the opened card's own heading. Report first: **(1) The card
  headings** -- whether each opened card shows the wiki title (*A Dead End?*, *A Librarian's Office*, *(Apocrypha Found)*, and
  which of the Chained Volume's titles); a heading that reads differently attaches nothing. **(2) The five disambiguated option
  texts** -- *Climb*, *Open a black door*, *Don't go anywhere*, *Take a moment to regroup*, *Grab whatever you can carry*: the
  wiki adds a parenthesis, and this script assumes the game does not. **(3) Noises in the Library** -- whether the menace is shown
  anywhere the script could read, since a badge that reacted to the level would be worth more than one that states the risk.
  **(4) The page-over-guide figures**: the option pages say the borehole option pays 10 and asks Watchful 300, the guide is silent
  on the difficulties; every difficulty here is a page fact, not a screen fact. **(5) A locked option** -- whether the Apostate
  and Fate options are drawn greyed or not at all.

- The **Economy panel** (added 2026-09-30). Nothing seen in the game; every table is transcribed from the wiki
  (`docs/superpowers/research/2026-09-30-economy.md`). Report first: **(1) The menu** -- whether ⚙ UX docks a sixth panel entry
  without crowding, on the wide and the phone layout. **(2) The tables on a phone** -- ten tables of up to six columns; say which
  ones need to scroll sideways. **(3) A price that has moved** -- Stuiver Grinding is marked as going stale, so any figure that
  differs from the game (a shop price, the Burgundy 125 StPA, a trading-post cost) is a report worth making. **(4) The statue
  table** -- that it lists every statue you can build.

- The **Marrow Behind** (`the-marrow`, added 2026-09-29). Nothing seen in the game; every table is transcribed from the wiki
  (`docs/superpowers/research/2026-09-29-the-marrow-behind.md`) and gates on the opened card's own heading. Report first: **(1) The
  card headings** -- whether *The Hunger* and *The Oath* show without the wiki's "(The Empty Corpse)", and which of *The Skeleton of
  the Sky* / *Entering the Skeleton of the Sky* the form choice shows. **(2) Decipher the message** -- its real range (the page says
  Mote 1 and Spark 5-9); if it is lower, the guide's "best card" claim stands and the badge is too high. **(3) The formula** -- what
  Return to your mooring actually gives against the badge's figure for a few cards. **(4) The ranges marked "?"** on the pages
  (*Judge the contract*, *Devour the condemned*, *Reflect*, *Dare to dance with the King*). **(5) A locked option** -- whether the
  story options are drawn greyed or not at all.

- **Philosofruits** (`philosofruits`, added 2026-10-07). The table is transcribed from the guide, which names cards and options **Panel (2026-10-08, untested in game):** report whether the five growing qualities and the three held items read right. The fruit names are from a Possessions capture.
  only by picture. **Confirmed in game 2026-10-07:** matching by picture, for hand cards and for storylet options, and with it the
  greeting guess (*The Wisp-Ways*, `PHF_AREAS`). Still to report: **(2) The titles** -- every card's and option's name as the game
  shows it (each untitled badge's tooltip quotes it), to fill in `title`; eight cards are done, five cards and every option are
  not (checklist: `docs/philosofruits/cards.md`). **(4) The "Skill 2" figures** -- whether *Shapeling Arts 2* and the like are the difficulty. **(5) A locked Rot
  option** -- drawn greyed or not at all before the Hintershroom.

- **The Whisker-Ways** (`whisker-ways`, added 2026-11-14). **Confirmed in game 2026-11-14:** badges on both steps (Generate,
  Refine), the greeting, all nine Refine titles, Generate options hidden at 100+ MP, Refine options hidden at 20+ Balance. Still to report: **(1) A failed item Refine** other than Extraordinary Implication -- does it still take the items
  (assumed; seen for Implications and for the MP Refines). The panel's quality reading is confirmed (2026-11-14): all five `WW_QUALITIES` names read off the Myself tab.

- **Flute Street** (`flute-street`, added 2026-12-13). **Confirmed in game 2026-12-14** (before the EPA was added): the feature
  works -- the greeting gate (`FS_AREAS` = *Flute Street*) and matching options by their storylet's and their own picture, so
  badges appear. Still to report: **(2) The pictures** -- any option that shows no badge, with its storylet's and its own picture
  file name. **(3) The titles** -- each tooltip quotes the one the game shows, to copy into
  `FS_OPTIONS`. **(4) What a failure at TP 9 does** -- the guide has only `?`. **(5) The EPA (added 2026-12-14)** -- whether
  holding a Rubbery Skull really stops the option giving another (the tooltip's "already holding" figure assumes so), what the
  fossil's "up to 1" depends on, and whether the Tentacled Servant still pays 125 Nightsoil for a skull.

- **Candlefinder Canvassing** (`candlefinder-canvassing`, `candlefinder-flit`, added 2026-11-24). **Seen in game 2026-11-24:** the
  Clay Men heading and the badges on *Patch up an injured Clay Man*; Patch up's Dangerous 150 (from an 86% chance at 217); the Flit
  greeting; locked options are hidden, not greyed. Report first: **(1) The Servants and Dockers headings and option titles** --
  copied from the wiki page titles, minus the disambiguations; a title that reads differently attaches nothing. **(2) Difficulties**
  -- the chance shown on any Servants or Dockers challenge, with your stat and the case you are on (difficulty = 60 × stat ÷
  chance%), to settle whether the case scales them. **(3) Casually stroll downstairs** (+8, unconfirmed) and the Flit's Valkyrie
  option (+6, unconfirmed). **(4) The Flit variant**, if you own the Glasshouse War or the Chandler's Mask: the storylet's heading and
  each option's title (the tooltips quote it, to be copied into `CANDLEFINDER_FLIT_OPTIONS`), its closer, and whether two pictures is
  too loose a gate there.
- **Christmas** (`christmas`, `mr-sacks`, added 2026-12-01). Nothing seen in game. Report first: **(1) The pail's heading** -- whether
  using a pail opens a storylet headed *A Pail of So-Called Snow* (the item action's wiki title); if not, no pail option is badged.
  Same for *Use your Tears of the Bazaar*. **(2) The Days of Mr Sacks headings** -- with or without "Day N: " both match; anything
  else draws nothing. **(3) The Fate options' titles** -- whether Mr Treats' and the hub's show "(12 FATE)" / "(30 FATE)" (both
  are matched), and whether the 5-Fate diamond on Day 3 and the 25-Fate Oracle Reprise share a title with their free twins (then
  both carry the free one's badge). **(4)** (settled 2026-12-15: Myself writes *… Together: The Taste of Lacre*, capital
  "The"; read since Choice Helper 1.107). **(5) Snowballs on the Green's 2026 figures** (the rows are 2025's).
  **(6) The new 2026 storylets** -- the Parks and Game tree (is it still *Up Close with a Festive Fir*?) and Silas the Showman's
  bag of tricks: their titles and options, to add.
- **Silas the Showman's sack** (`silas-sack`, added 2026-12-15, until 22 December). Nothing seen in game. Report first: **(1)**
  whether the "TO: …" cards carry a badge in the hand (their names are the wiki's page titles); **(2)** the titles of the three
  payments (*Morelways 1872*, *Prisoner's Honey*, *Rats on a String*); **(3)** the amounts marked "?" (Silk, Venom-Ruby, Ointment,
  Memory of Light).
- **Festive Fir's own Gratitude** (`festive-fir`, since Choice Helper 1.96; the stats' source settled in 1.98). The Myself tab
  does **not** show a main stat's base: its rows read "Shadowy 220/224 - Invisible", the level WITH gear (300/224 in a Shadowy
  outfit) and the stat's maximum (verified by the user against FL Small Mercies' sidebar, Shadowy 221 + 11 from gear, 2026-12-04).
  So the base comes from `GET /api/character/myself` (`level` of the `BasicAbility` possessions, through `flApi`;
  `ffirBaseFromApi`, `ffirAskGame`), asked for only while *Up Close with a Festive Fir* is open and automatic loading is on,
  at most once an hour, not again within ten minutes of a failure, and banked under `fl-ux-festive-fir-base`. Until then
  the maximums off Myself (shared tab reader, `bankFirStats`, `fl-ux-festive-fir` v2) give an upper bound and the badge
  says "<=". (1.96 read the first number and 1.97 called the second the base; both wrong.) Report first: **(1) whether
  the badge's figure matches** the Gratitude the game pays, and **(2) whether the storylet's opening asks the game once**
  and the badge loses its "<=" (both confirmed by the user, 2026-12-04). Since 1.99 the badge leads with the bonus over
  your base ("+500") and, before it, "▼" on the eight options that use up their items (`uses: true`, from the pages'
  {{Loss}}): "▼ +500 Gratitude 1060 (Heartiness/-Beauty)".
- **Hallowmas Masques** (`hallowmas-masques`, added 2026-10-13, prepared from 2025's pages before the festival opened). Nothing has been seen
  in game. Report first: **(1) The storylet headings** -- whether each Masque's open heading is exactly *The Roof Below*, *The Wreck of the
  St Elmo*, *The Pavilion of Butterflies* and *Saint Dunstan's Sacristy* (a different title draws nothing). **(2) The option titles** -- whether
  the exchanges show as *Exchange a Confession of X for a Confession of Y* without the wiki's "(The Roof Below)". **(3) The real CP** against
  the badge, and with which gear. **(4) Which Masques and masks run in 2026** (Scandal and the Demon are due back) and whether any option
  changed. **(4a) The Pavilion's exchanges in 2026** (changed 2026-10-29): the script now follows the guide -- *Impropriety → Curiosity*,
  *Violence → Whimsy*, *Whimsy → Pride* -- not the Pavilion's 2024 storylet page (*Whimsy → Guile*, *Curiosity → Pride*). Report which
  exchanges the Pavilion offers at Airs 34-66; if they are the 2024 pair, the 2026 `exchanges` entry is wrong. **(5) The 2026 companion upgrades** -- the panel's are the guide's of opening day (2026-10-19), whose tick-grid was not yet updated.
  **(6) The 2026 dates** -- only 19 October was confirmed; the other three are the guide's expectation. **(7) What you hold** (added
  2026-10-21) -- whether the Confessions read as *A Confession of X* and the masks as *The Moth* etc. on Possessions (a different name
  reads as 0); likewise the gilded masks (added 2026-10-28): *The Gant Moth*, *The Violant Demon* and *The Ephebe, Manifold* are
  **verified** against a real Possessions Hat slot the same day; *The Cosmogone Crown* (rests in 2026) is the wiki's name only. The Parisian Infiltrator, an Agent, is read off the Agents tab (`readAgents`): done when listed, ready
  outright only when the tab was read unfiltered; still to report is what the tab shows a character with no Agents. **(8) Spirit**
  -- whether the Myself tab lists it as *Spirit of Hallowmas*, and whether a veteran who still holds the retired 1892 quality of the
  same name sees the wrong number.

- **Spending Secrets and Counting the Days** (`spending-secrets`, added 2026-10-03). Nothing seen in the game; every table is
  transcribed from the option and card pages. Report first: **(1) The eleven faction card headings** -- whether the cards show as
  the wiki titles them (*The Demi-Monde: Bohemians*, *Altars and Alms-Houses: the Church*, ...), because an option is badged only
  while its card's heading matches; a bare faction name would need an alias. **(2) Myself names** -- that the tab reads *Counting the
  Days* and *A Pocketful of Loose Change* exactly so (otherwise the panel shows a dash and the star shows `?`). **(3) The Luck odds**
  on *Look at those coins* and *Ask someone else what they saw* (50) and on *Chancing a Mark* (70), against what the challenge
  shows. **(4) The bands** -- that each option appears at the CtD the page says, in particular the six the page locks at 6. **(5)
  Whether a locked option is drawn greyed or not at all**, which decides whether a badge can sit on an option you cannot take.

- **UX Enhancers' "Empty all temp outfits" icon** (3.16, added 2026-12-26). Tested against a stub of the API only. To
  report: **(1)** that the icon is a red circle with a white warning sign, the size of the trash can, that both sit at the right under the outfit box, wide and narrow, and that the outfit dropdown got its width back. **(2)** That after "Yes"
  every temp outfit is empty, keyed ones are called `tempN`, other outfits are unchanged and the outfit worn before is
  selected again. **(3)** How long it takes with many temp outfits.

- The **transcribed numbers**, here and everywhere else in this script -- the per-depth Favour
  table, the Sights bands, the Airs windows, the item roster. This is not the sort of thing
  looking at the screen can confirm: a wrong number renders exactly as well as a right one. They
  are pinned by tests against the wiki, and the Sights-band mapping in particular came off the
  five option pages rather than the guide's summary table, which disagrees with them.

Everything else in this script is confirmed live. Keep it that way: when you add something that
rests on markup you have only reasoned about, say so here and in the code, and move it up only
on a report.
