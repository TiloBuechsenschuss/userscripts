# Choice Helper: Parabola features

Feature notes for the Parabola group.

> Split out of [`AGENTS.md`](../../../AGENTS.md) on 2026-12-13, word for word. "Above", "below" and "this file" may
> refer to text that now sits in a neighbouring file; search `docs/dev/` for the name.

  Six more, added 2026-09-17, the Early and Late Parabola shelves, card-and-storylet markup with **no
  panel**. Nothing in Parabola deals a deck of its own, so none of them badges a hand.
  **The Chessboard** (`chessboard`, `CB_OPTIONS`): a match is two opening moves, five middle-game moves
  and an endgame, and every badge leads with the **score** — Positional Advantages minus Strategic
  Weaknesses, *derived* by `cbScore` and never stored, so the parts and the total cannot drift. The
  Weaknesses follow it whenever a move touches them, because the two A Player's Studies endings are
  gated on Weaknesses (7 for Studies 1, at most 6 for Studies 2) rather than on score. `no move` marks
  the six options that cost an action without advancing Progress on the Board. The suite pins the
  guide's own "Can I Still Win?" score table against the two columns.
  **Parabolan Hunting** (`parabolan-hunting`, `PH_OPTIONS`): Ferocity leads, because every check is
  `180 + 20 × (Parabolan Ferocity − Parabolan Scouting)` — so **no difficulty is ever claimed**, your
  Scouting being unreadable, and the badge instead shows the two levers: `Scouting +8 ▼` and
  `Ferocity −5 ▼`. Two of its storylets are named for the quarry, and the quarry list is open-ended, so
  this is the first feature to pass **a FUNCTION** as `aliases`: `carouselCanonical` now accepts one,
  and `phCanonical` maps any *Pursuing the …* or *Embattled with the …* heading onto the canonical name.
  `(Parabolan Quarry)`, `(Quarry Home)` and `(its lair)` join `CAROUSEL_PLACEHOLDER` — the last two
  being the first title to carry two placeholders at once.
  **Oneiropomp** (`oneiropomp`, `ON_OPTIONS`): both progress qualities on every badge (Intensity is the
  reward at 2 Echoes a level, Duration pays 15 Sightings a level), and each cash-out's **three modulo
  tiers in order**, best first, since those pay the top tier as often as your Intensity covers it and
  the remainder downwards. Every row carries whether Parabola must be relaxed or strained, which is what
  the two storylets are. The free Persuasive lines say their check *climbs with the Intensity you have
  built* rather than naming a difficulty.
  **The Sacroboscan Calendar** (`sacroboscan`, `SC_OPTIONS`): twelve weekly events, six under Whim and
  six under Fancy, badged with their cycle and slot and how many rewards exist **only** there — the
  guide is plain that none of it is profitable, so counting the uniques is the honest badge. Seven
  events have a different title for a return visit, carried as aliases. One source disagreement is
  recorded rather than resolved: the wiki's *Reconstruct the Museum of Prelapsarian History* page says
  Whim 3 while the guide and the Fancy quality page say Fancy 3, and the row carries `guide`.
  **Parabolan War** (`parabolan-war`, `PW_OPTIONS`, `PW_STRICT`): the Dolorous Pavilion. A cause shows
  its stages, both endings and what it does to Parabolan Dominance; a piece of the Company shows which
  way it leans (Oneironaut or Cultivator, which is all those choices do); and each of the eighteen
  Ravages options shows what it clears, in how many actions, at how many Echoes a Ravage — with the
  item's own price carried so the suite can recompute the rate. **The campaign trail** (added
  2026-11-27, after a player found *Traversing the Wastes of Want* unbadged): the 43 action options of
  the seven stage storylets, each badged off its own option page with what a success pays, then what a
  failure costs (`safe · Advance +1 either way · fail Ravages +1`, `skill · Advance +2? ▼ · fail no
  Ravages`), `?` for a challenge's success value and `▼` for items. The guide's rates per action type
  stay in the rules line. Where the guide's Actions-by-Stage table and the option pages disagree the
  page won, and the three disagreements are written down in the comment above `PW_OPTIONS` (Morale-spend
  difficulty 100 vs 90, *Launch a naval assault* failure 1 Ravage vs 2, Airs failure 1 vs the prose's 3).
  `(enemies)` joins `CAROUSEL_PLACEHOLDER`; on the Yourself campaign the game drops the "the" as well, so
  *Lure your legions…* and *Toxify the waters of your legions* are aliases. **The story between the
  stages and the endings**: 23 storylets found by following every option's redirect until nothing new
  turned up — lore (free), story steps, the Chessboard's nine Leaning choices, every ending with its pay,
  and the General's gifts in *In the Wake of War*. Titles the wiki splits into several pages (*Bear
  witness* ×4, *Leave the Palatinate* ×2, *Defend the castle* ×2, *Give the Calendar your word* ×2) are
  ONE row each with the page titles as aliases, because two rows matching one heading badge neither.
  *A Visitor* is two ordinary words, so it is `strict` on a greeting saying the Dolorous Pavilion.
  **A Cub's Education** (`cubs-education`, `CE_OPTIONS`, `CE_NOT_CATS`): the four rewards by band of
  cats introduced, and 22 introductions each marked as counting once and whether it costs Fate. The
  guide's list of felines that do NOT count — Ministers, tigresses, the Panther — is kept in
  `CE_NOT_CATS` and shown on the heading's tooltip, because "why is my cat not here" is the question
  this content raises.
  Three storylets in Parabola offer a *Return to your Base-Camp*, so two of them are filed under the
  wiki's disambiguated titles with the plain one as an alias, the same rule Hunter's Keep follows for
  *Prepare yourself*.

  **The Parabolan Base-Camp** (`parabolan-camp`, `BC_OPTIONS`, `BC_HEADINGS`), added 2026-09-24: what is
  left of Parabola (Guide) once the six above have taken their tables — the walkthrough is prose, so this
  is the storylets it sends you through that none of them covers. Nine storylets: Attend to Your Health,
  Conflagration, Falling apart, Tend a Curious Tree, Leave your Parabolan Base-Camp, the Waswood's *Stay a
  little while*, the Dome's *Occupied*, *The Top of the Dome* and the Realisation card. Card-and-storylet
  markup, **no panel**. An option leads with what it does to **Wounds and Nightmares**, the two menaces
  that fire Falling apart and Conflagration at 8 — the rules line carries the guide's advice (heal Wounds
  only once you have Kataleptic Toxicology; let Nightmares climb while you have no Glasswork) — or with
  what it pays; `▼` marks something used up and `?` a check. **No Glasswork difficulty is ever claimed**:
  the tooltip gives the narrow difficulty and the level that makes it certain, and your Glasswork is
  unreadable. A Fingerkings trade shows the goods, then **Favours: Fingerkings** as the faction part.
  **Headings left unbadged on purpose**: Attend to Your Health, Conflagration and Falling apart (ordinary
  English, and the first is shared with London) and *Stay a little while*, which `sacroboscan` badges;
  their **options** are unique to Parabola and are badged, so the only cost is the heading. Where the wiki
  is silent the row says so — which Tree Season a fertiliser reaches, what the Viscountess conversation
  pays — rather than guess. Three pages under one title are **one row**: *Reach towards the shore* (two
  storylets by Airs) and *Climb the dome itself* (three by Parabolan Dominance), the variants in the note.
  *Recognise an Ophidian Gentleman* is transcribed from a bare wiki page and says so. The Realisation
  card is the feature's one hand badge, through `BC_HAND`; a negative requirement ("not offered if you
  have the Spectacles") is `unless`, not `needs`, so it does not count as a gate.

  **The Whisker-Ways** (`whisker-ways`, `WW_GENERATE`, `WW_REFINE`, added 2026-11-14; filed under Parabola; panel `whisker-ways`, `renderWwPanel`,
  added the same day at the user's request -- reversing the plan's no-panel decision -- listed right after Philosofruits under
  Activities and following the feature: Mythic Potential, the three Balance qualities and A Hole In Your Story read off the Myself tab
  and banked (`WW_CACHE_KEY`), what finishing now would pay (`wwVirtuePayout` / `wwBalancePayout`, the guide's tables as one
  rule, checked against printed rows) and what is still short, every Generate and Refine option, the payout items, the strategies).
  The Fate-locked dream-myth activity (*A Dream of a Thousand Tails*): pick a Ratty Virtue, Generate Mythic Potential (MP), Refine it
  or items into three Balance qualities (Moralising Development, Heroic Rally, Inscrutable Twist), finish. Plan, mappings and the
  in-game checklist: `docs/whisker-ways/plan.md`. **The badge** is the story change only: `+17–21 MP?` (success to rare success),
  `+25 MP?` where no rare is recorded, `−10 MP · +3–4 Dev?` / `−Implication ×2 · +4–6 Dev?` for a Refine; `?` is a challenge and the
  quality is a word, so colour carries nothing alone. **No ranking**: the best Generate and the free Refine both come to about 5
  Echoes an action. The tooltip: challenges with their certain level (Broad by `broadCertainAt`, Narrow difficulty + 5, both matching
  the guide's strategies), success, rare/alternate at the guide's rough odds, failure, the Echo value (MP is 0.2 Echoes a point) or
  the Refine net (`wwRefineNet`, from each input's sale value; Memory of a Much Lesser Self has none), and the caps (Generate closes
  at 100+ MP -- the options disappear, seen in game 2026-11-14 -- the story needs 50; Refine options disappear at 20+ Balance, seen the same day -- needs 11). **Matching** reuses Philosofruits' `phfImageKey` and
  `phfBranches`: a titled row by title only, an untitled one by picture. Twelve titles were read off the game's HTML on 2026-11-14:
  three Generate (*Gnaw towards secluded dreamings*, bazaardoor_teeth; *Sift dreams of lost mail*, chesspiece_apocyan; *Navigate the
  needy islands of the zee*, crowd2) and all nine Refine, from the Refine storylet *Refining your Unrefined Myth* (enginegreen). **The gate** is (1) the greeting in `WW_AREAS` (*The Whisker-Ways*, captured verbatim 2026-11-14, confirm-only) or
  the open storylet in `WW_STORYLETS` (*Dreams and Recollections* and *Refining your Unrefined Myth*, both captured), and (2) at least two options on
  screen found in the tables (`WW_MIN_MATCHES`); an unlisted option (Refine your nascent myth, Abandon the whole endeavour) does not
  veto. **Traps:** `crowd2` is also a Philosofruits card; the suite pins that neither feature fires in the other's area. Generate and
  Refine are separate storylets: *Refine your nascent myth* (stationVIII, needs 50 MP) leads in, *Gather more mythic potential*
  (diamondpurple) back. The Finish, *Declare the Unrefined Myth of <myth> complete* (firequill), is locked while *A Hole In Your
  Story* is above 9; the Hole starts at 20 and drops by the Balance a Refine raises (seen 2026-11-14), so 9 is the guide's
  11 Balance. A failed Refine still takes its cost: 10 MP (and pays +1), or the Extraordinary Implications (seen 2026-11-14;
  the other item Refines assumed the same). Left out: the
  Virtue pick, the Finish, and the five one-action options (stage 4 of the plan).
