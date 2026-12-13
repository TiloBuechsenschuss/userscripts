# Kingdom of Loathing: auto-combat.js

The Auto button and its panel, and the combat loop.

> Split out of [`AGENTS.md`](../../../AGENTS.md) on 2026-12-13, word for word. "Above", "below" and "this file" may
> refer to text that now sits in a neighbouring file; search `docs/dev/` for the name.

- `auto-combat.js` adds an "Auto" button to the **charpane**, under the Last Adventure
  readout, opening a panel that adventures a chosen zone for a chosen number of
  turns. Four entries: The Haunted Bedroom, Inside the Palindome, The Haunted Storage Room,
  and **"wherever I adventured last"** — a `dynamic`
  registry entry with no url of its own, which `resolveZone` turns into a real zone from
  `api.php`'s `lastadv` block (falling back to the charpane's own last-adventure link) **once,
  at the start of the run**. Once and not per turn, because after turn one the last zone *is*
  this zone, so re-reading it could only let a stray click in the mainpane redirect a run
  already in flight. Only `adventure.php?snarfblat=N` is accepted — plenty of KoL adventuring
  goes through `place.php` urls carrying an `action`, and one of those is a door you open once,
  not a zone you grind — and when the resolved snarfblat matches a registered entry the run
  gets *that entry*, plan and hints and all, which is why the match is on the snarfblat and not
  on the name.
  It is deliberately a **two-frame script**: the button is in the charpane but the engine runs
  in the **menu frame**, and the only thing crossing between them is a small object the menu
  half publishes as `window.tmAutoCombat` (`toggle()` / `state()`). The charpane half owns no
  state and looks that object up *per click* rather than caching it — the menu frame outlives
  the charpane but not the reverse, so a captured reference to a torn-down frame would be worse
  than none — and if it can't find an engine it says so rather than silently doing nothing.
  The engine reaches the other way through `buttonEl()` to keep the label in step with the run,
  failing quiet when the charpane is mid-reload. It talks to the server with `fetch`, rather
  than navigating a frame the way `TwilightHeroes/auto-combat.js` does — the topmenu frame is the only one that
  isn't torn down while you adventure, so it's the only place a driver loop can live. That's
  what lets the run survive the player clicking around in the mainpane, and it's why `RUN` is
  module-scope while the panel (rendered into the mainpane document, as `iotm.js`'s popup is)
  can be closed and reopened freely. There is deliberately **no resume across a frameset
  reload**: a half-remembered run that restarts itself is worse than one that stops.
  Zone-specific behaviour hangs off a `ZONES` entry — `guard` (refuse/stop before a turn),
  `combat` (per-round policy, returning an action object rather than a URL), `hints`
  (annotations for the choice prompt), `plan` (choices answered without asking), `onResult`
  (bookkeeping, and the zone's own "we're done" signal). Add a zone as an entry, not as a branch.
  Note the split between the two choice fields: **`hints` never picks anything and `plan`
  always does**, so wiki knowledge that might be stale belongs in the first.
  Two more hooks exist for the checks a turn-by-turn `guard` can't do: **`preflight(ctx)`** is
  async and runs **once**, after the zone resolves and before the first turn, for a check that
  costs a request of its own; **`liveNote(status)`** returns extra text (or a promise of it) for
  the panel's note line.
  **Inside the Palindome** (snarfblat 386 — 119 is the retired one) exists to farm the *Elf Farm
  Raffle ticket*, and every part of it follows from one wiki line: the elf does not turn up at
  all while a ticket is in your inventory. So `preflight` reads `api.php?what=inventory` and
  **refuses to start** when you hold one (or when the inventory can't be read — starting blind
  would spend the whole run on a drop that cannot come), `onResult` **ends the run** on the
  acquire line, and a per-character daily tally (`tm-autocombat-tickets:<character>`, keyed by
  `api.php`'s `rollover` exactly as `auto-mine.js` keys its turn counter) is what the panel's
  note reports. The `guard` checks the accessory slots in `api.php`'s `equipment` block for the
  **Talisman o' Namsilat** (item 486): without it the Palindome isn't merely hard to reach, it
  isn't there, and KoL answers "You find yourself unable to get near the Palindome" *without
  spending the turn* — which a loop would otherwise repeat until its request budget ran out.
  That wording, and KoL's generic "No, that isn't a place yet.", are both in `BLOCKERS` as the
  backstop for when `api.php` reports no equipment at all. The zone's `plan` answers its four
  noncombats with the free or cheapest option (pep talk, a little while, ignawer the drawer, no
  thanks), never the ones that spend papayas, HP or a rubber axe.
  **The Haunted Storage Room** (snarfblat 398) farms **ghost keys** (item 7349, dropped by the
  sheet ghost). Its `plan` answers *Lights Out in the Storage Room* (890) with "Feel Your Way to
  the Door", which costs no adventure, and *Chasin' Babies* (886) with "Do nothing"; option
  numbers are the wiki's button order and unverified. Keys stack and nothing stops the drop, so
  unlike the Palindome there is no preflight refusal and a drop never ends the run: `onResult`
  counts it (`ghostKeysIn`, acquire lines only, `(N)` and `N ghost keys` accepted for several at
  once), into `RUN.ghostKeys` for the run and a per-character daily tally
  (`tm-autocombat-ghostkeys:<character>`) that shares the ticket tally's day-key logic
  (`tallyToday`/`recordTally`). A zone's optional **`summary()`** adds a line to the log however
  the run ends. Because a drop is announced on the fight's *last round* and a post-combat choice
  replaces that page, `runOneCycle` keeps every page a turn went through and `onResult` gets them
  joined as **`ctx.htmlAll`** — read that, not `ctx.html`, for drops.
  **Stop on level up** is a panel checkbox (saved in prefs as `stopOnLevel`). The run reads
  `api.php`'s `level` once at the start and stops after any turn where it is higher
  (`leveledUp`), checked *after* `onResult` so a drop on the levelling turn still counts. An
  unreadable level at the start is logged as the option being off for the run, never silently
  ignored.
  Above the zone sits **`CHOICE_RULES`**, a zone-independent table matched on the choice's
  **name** — for a choice an *item* hands you, which follows the item rather than living in any
  zone. Its one entry is *Peering Through Your Peridot*, answered with "I choose peace" so a
  grind doesn't spend the peridot's monster pick on whatever it walked into. Same
  offered-or-nothing rule as a plan: the label has to be on the page or the rule doesn't fire,
  which is what keeps an unverified wiki label from pressing some other button. Order of
  precedence per choice: zone `plan`, then `CHOICE_RULES`, then your remembered pick, then
  `soloPick` — **a choice offering exactly one button is taken without asking**, since there is
  no decision in it, and nothing is remembered from one — and only then the prompt.
  Combat defaults to handing the whole fight to a saved combat macro named **"Auto-Attack
  until finished"** (`MACRO_NAMES`, matched case- and punctuation-insensitively against the
  fight page's own `select[name=whichmacro]`, so the id always comes off the page) — KoL runs
  a macro server-side, so that's one request per fight instead of one per round. With no such
  macro saved, or after one aborts mid-fight, it falls back to `action=attack` each round.
  Choice adventures use the **remembered-pick** model from the TH script, adapted to a loop
  with nothing on screen: an unfamiliar choice **pauses the run** and the panel offers its
  options; you pick one and it's stored (keyed by `whichchoice`, which is exact where TH had
  to key on the encounter name) and answered by itself afterwards. There is no timeout and no
  default — a timeout that picked something would be the exact failure this design prevents —
  and the Stop button wakes the parked promise rather than setting a flag nothing will read.
  `usableRemembered` re-asks when the stored option isn't on offer, which is the normal case
  here: several bedroom options are conditional on equipment or are rare.
  A zone's **`plan`** is that same decision written down in advance, and it is consulted
  *before* the remembered pick (it's the more deliberate of the two and the one that gets
  maintained; a pick remembered from before the zone had a plan shouldn't quietly outrank it).
  Steps are tried in order and the first one the page is **actually offering** wins — which is
  how "the ghost key if you have one, otherwise the top drawer" is expressed, since the
  ghost-key options aren't rendered at all without a key, the same conditional-option fact
  `usableRemembered` exists for. Every step is checked **twice**, against the option number
  *and* the button's label: the numbers come from the wiki and the labels come from the page,
  so a drifted number matches nothing and the run falls through to asking. That failure
  direction is the point — on the rustic nightstand the button next to the right one starts the
  jilted mistress fight, the single option in the zone that spends a turn. A step with no
  `option` matches on the label alone, for a choice whose numbering nobody has written down
  (Lights Out in the Bedroom, which is why it has a plan step but no `hints`).
  Three rules exist because this spends turns, which don't come back. **Turns spent are
  measured**, from `api.php?what=status`'s adventure total before and after each cycle, never
  counted from requests sent: free fights, the bedroom's free post-combat choices and
  multi-page choice chains all make the request count a wrong answer, and when api.php can't
  be read the log says it's counting requests instead (the same reporting rule the mall
  planner learned the hard way). A fight still going after `MAX_ROUNDS_PER_FIGHT` is **left
  open for the player**, not fled. And the `CYCLE_BUDGET_*` ceiling bounds a run that has
  stopped making progress.
  The one thing here that is easy to get catastrophically wrong: **a finished KoL fight still
  carries the whole block of combat forms**, so "there's an attack form" is not "we're in a
  fight". The discriminator is KoL's own `window.fightover = true` (with the `#againlink`
  anchor as a second opinion) — the same signal KoLmafia keys on — and both predicates read
  the response text rather than a parsed document so they can be tested against real fixtures.
  There is also **no `whichround` input** on a modern fight page; the server tracks the round.
  Winning a fight can hand you a free choice adventure with no page in between (the bedroom's
  entire design), so `probeChoice` asks for `choice.php` after every fight ends; with nothing
  pending it lands somewhere harmless and reads as "no choice".
  What is **unverified in-game**: `fightFields`' parameter names and the choice/macro markup
  (all from KoLmafia's fight and choice fixtures), and the `BLOCKERS` wordings (wiki /
  KoLmafia string tables). A missed blocker fails in the wrong direction — the run keeps going
  — so that list is the first thing to correct when a run misbehaves.
