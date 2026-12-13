# Kingdom of Loathing: quest-helper.js

The puzzle and quest registry in `quest-helper.js`, quest by quest.

> Split out of [`AGENTS.md`](../../../AGENTS.md) on 2026-12-13, word for word. "Above", "below" and "this file" may
> refer to text that now sits in a neighbouring file; search `docs/dev/` for the name.

- `quest-helper.js` is the other `choice.php` script: a small registry of puzzle answers
  (`PUZZLES`, keyed by `whichchoice`) with a UI bar injected only when a matching choice is
  on screen. It deliberately **never submits** — each entry's button only fills the form in,
  and the player presses KoL's own submit button, so a wrong database entry can't burn a turn.
  The `selects` puzzle type stores each answer as both an item id (the `<option>` value, the
  primary key) and its label (fallback). Add new puzzles as entries, not as new files. Because
  a choice page carries the same `whichchoice` on several forms (the action form *and* "Leave"),
  `findSelectsForm` matches on the puzzle's fields too rather than taking the first hit.
  A second type, `tiles` ("step on these, in this order"), only *highlights* — reusing
  the mine highlight's gold JS-timer pulse (which lives in `auto-mine.js` now, and was its own
  `mine-sparkle-highlight.js` when this was written), and for the same CSP reason (KoL allows
  inline style attributes but blocks script-injected stylesheets, so CSS classes/`@keyframes`
  do nothing). Its entry is **Beginning at the Beginning of Beginning**, the Hidden Temple tile
  floor, and it shows why the registry has a `page` regex: that puzzle is *not* on `choice.php`
  at all — it uses a custom **`tiles.php`** endpoint, with its first screen rendered as an
  ordinary `adventure.php` result. With no `whichchoice` to gate on it uses `detect` instead
  (≥4 lettered tile images on the page), which is also what keeps it quiet on the rest of
  `adventure.php`.
  The path rule is **positional, not a letter hunt**: you stand on the arrow row and jump one
  row up at a time, and the 7-row grid spells `BANANAS` bottom-to-top, one tile per row. So
  `planTiles` counts the rows still *above the arrows* and takes that many letters off the **end**
  of the word — which self-corrects as the page re-renders between steps (6 rows left ⇒
  `ANANAS`) and after a fatal misstep restarts the puzzle, so the script keeps no state. It's
  kept DOM-free (rows in, indices out) for that reason and to stay unit-testable. What is
  *unverified* is only the artwork: `letterOfTile`/`isArrow` read `tile<letter>.gif` and
  `left/rightarrow.gif` off the wiki's copies of the images, with an alt/title fallback — if the
  live `tiles.php` names them differently, those two functions are the only things to fix.
  A third type, `rotation`, is **Control Freak** (choice 929), the pyramid control room. The
  Lower Chambers sit on a five-position turntable and each wheel/ratchet used on the peg
  advances it by one, wrapping 5→1 — the flavour text says "anti-clockwise", but that's the
  only reading under which the wiki's walkthrough (3 turns from 1 reach 4, then 4 reach 3,
  then 3 reach 1 = 10 turns, 2 cycles) is arithmetically consistent. Only three stops ever
  do anything, each once and in order: **4** gives the bronze token, **3** spends it on the
  bomb, **1** blows the rubble open; **2** and **5** have rats and never give anything. The
  trap this exists to prevent is at the *end* — turning the peg again after the rubble is
  blown re-buries it and costs a fresh token *and* a fresh bomb.
  Because `choice.php` can't see your inventory, state is inferred and kept in `localStorage`
  under `tm-pyramid-rotation` (suffixed with the character name off the charpane's
  `charsheet.php` link, so a multi doesn't share one pyramid; expires after 30 days since the
  quest is per-ascension). Two signals feed it, and the split matters: **rotations** are
  detected by the position changing between page loads — no click hook, and the delta is
  still correct mod 5 if the peg was turned with the script off — while **descents** must be
  hooked on the "Head down to the Lower Chambers" option, because clicking it navigates away
  and the outcome is never visible to us. Each logged descent stores a signature of what you
  were carrying, which is what lets a repeat trip to the same position with the same setup be
  called out as the wasted turn it is.
  The believed position (`pos`) is deliberately **separate** from the raw scraped number
  (`seen`): the position is read from the `pyramid_readout<N>.gif` artwork (the `a`/`b`
  variants are mid-rotation animation frames and are ignored) with the `(N)` in the descend
  option's own label as a second opinion, and **neither is verified against the live page**.
  Keeping them apart means a consistently *mislabelled* readout still yields correct turn
  *deltas*, and one hand correction in the bar's manual row fixes the absolute value for good
  instead of being stomped on the next load. That manual row — position, carried items, undo
  last trip, reset — is the escape hatch for every inference here; don't remove it.
  The pure logic (`turnsTo`/`advance`/`applyVisit`/`unapplyVisit`/`applyTurn`/
  `turnsRemaining`/`rotationAdvice`) is DOM-free for the same reason as `planTiles`.
  Note `tiles` and `rotation` auto-run on sight since highlighting and advising commit
  nothing, while `selects` stays behind its button — hence `auto` on the registry entry.
  `rotation` also has no button at all (nothing to trigger) and instead brings its own body
  via the handler's optional `extras` hook, since one status line can't carry state plus
  corrections.
  A fourth type, `combat`, is the file's only **fight.php** work: two fights where a move
  works on exactly one round and the game never says which. A Junkyard gremlin presenting
  one of **Yossarian's tools** (use the molybdenum magnet: the tool is yours and the fight
  ends) and a raver Outside the Club pulling his **special dance move** (Gothy Handwave
  studies it, which is how the Disco Bandit nemesis skills are learned). Each is a registry
  entry like any other puzzle.
  Detection is **not** prose matching. KoL tags the round itself with an HTML comment —
  `<!--moly4-->` on the gremlin round, `<!-- gh:50 -->` on the raver's special — and that
  marker is the primary signal, the same one KoLmafia's relay override keys on
  (`IslandDecorator.GREMLIN_TOOL_MESSAGE`). It's the game's own tag, so it survives flavour
  rewrites: the gremlins' combat messages *were* rewritten on 27 August 2024, which is why
  the wiki's "the message must mention a tool" rule no longer describes what fires. The
  wiki/`NemesisDecorator` message strings are kept only as a fallback. Comments reach the
  DOM as comment nodes, so a `TreeWalker` finds them and the parent element is what gets
  highlighted (the tile floor's gold pulse and shared timer, reused).
  Who you're fighting comes from `<!-- MONSTERID: 551 -->`, and for the gremlins that is
  load-bearing: **each Junkyard zone runs a tool-carrying gremlin and an identically named
  tool-less one** (549/548, 547/546, 553/552, 551/550), so only the id tells them apart.
  `<span id='monname'>` is the fallback, and because a name can't make that distinction the
  advice explicitly hedges — hence `certain` on the subject and `ambiguous` on the entry.
  Like `selects`, the handler **never uses or casts anything**: its button only picks the
  item/skill in KoL's own dropdown. Item 2497 and skill 49 are matched by option value
  alone, because KoL writes the two dropdowns differently
  (`<option picurl=magnet2 value=2497>` vs `<option value="49" picurl="loop">`). This is
  also the one handler that asks to sit *above* its mount (`ctx.before`) — the mount is the
  block of combat buttons, and advice has to be read before they're pressed. Everything
  here — markers, ids, dropdown markup — comes from KoLmafia's fixtures for these exact
  fights (`test/root/request/test_fight_gremlin_good.html`,
  `test_raver_special_move_*.html`) and its `monsters.txt`; none of it is verified in-game.
  A fifth type, `sven`, is **Talk to Sven Golly** (`pandamonium.php?action=sven`), the Hey
  Deze Arena side quest for Azazel's unicorn — four demons, each craving one of
  white/soft/sweet/boozy and hating a different one, and six items carrying exactly two
  traits each. The wiki notes this puzzle is one of the very few that **does not reshuffle
  per ascension**, so the answer is a constant and solving it isn't the point; the
  bookkeeping is. A given item is eaten whether or not it was right (KoLmafia's
  `PandamoniumRequest` removes it from inventory on every give), and an item's backstage
  noncombat **does not occur while you're already carrying one** — so a wrong give costs
  another trip through Infernal Rackets Backstage, not just the item. Hence the overview:
  who's left, what each of them takes, which of those the page will let you hand over, and
  where the rest drop.
  Two items are **shared** — gin-soaked blotter paper suits Bognort *or* Stinkface, sponge
  cake Flargwurm *or* Jim — and giving one consumes it, so `svenPlan` spends a stock as it
  allocates. `svenItemsFor` sorts a member's options by how many members want them, which is
  what makes that greedy allocation safe: an item only one member accepts can never starve
  anyone else. `svenOptionState` is why the other member's row doesn't show a green tick for
  the copy already promised away — with one paper in the bag, marking it available on both
  rows would be a claim you're holding two. All of that is DOM-free and unit-tested.
  What is **unverified** is the page: the form's shape comes from KoLmafia's
  `decorateSven`, which rewrites this exact form — `<form name="bandcamp">` posting
  `action=sven&preaction=try`, a `bandmember` select whose options are bare names
  (`<option>Bognort</option>`, so the value *is* the name) and a `togive` select of item ids
  (4670-4675). Both selects have a by-content fallback, the member select is read for **who
  is still waiting** (KoL drops the fed ones), and the item select is read for **stock** —
  deliberately instead of `api.php`, since the dropdown is by definition what the server
  will accept right now. An unreadable dropdown yields "couldn't tell", never "you have
  nothing"; that distinction is the same reporting rule the mall planner learned the hard
  way. The whole feature gates on the form existing, so it stays silent on the rest of
  `pandamonium.php` and once the quest is done.
  The **Mer-kin Deepcity** quest (The Sea) is the file's largest entry and covers both of
  its forks. The gladiator fork is a sixth type, `counter`, and it is `combat` with a choice
  of answers: a Colosseum gladiator telegraphs one of *three* specials and each has its own
  counter skill, so the entry carries a list of specials instead of one `act`. The mapping is
  the one thing here that must not be got backwards — you counter a gladiator with the weapon
  of the **next** one round the cycle, never his own: balldodger → Mer-kin dragnet, netdragger
  → switchblade, bladeswitcher → dodgeball. Detection is the telegraph *sentence*, matched
  against flattened page text, not the word KoL bolds inside it: "gain", "loss" and "sack" are
  ordinary English and would fire on half the combat log. Whether you *can* counter is read
  off KoL's own skill dropdown rather than off equipment, because that is the only honest
  test — the skills come from the weapon and the bladeswitcher's `sack` special takes the
  weapon away mid-fight, at which point they are gone. A quiet round with the wrong weapon
  says to run away, because fleeing or losing here puts you back against the *same* gladiator
  and so costs a turn and nothing else.
  The scholar fork is the **dreadscroll** (choice 703): eight dropdowns of four words,
  rolled per ascension, so there is no answer to tabulate and the whole feature is
  bookkeeping. Three things carry it. **Harvest** — every page the script sees is scanned for
  the eight clue sentences (KoLmafia's `DreadScrollManager` reads the same ones), which is why
  `inv_use`/`inventory`, `runskillz` and `sushi` are in `@match`. Each slot matches its own
  *context* sentence and then looks for one of its four known words, rather than pulling
  whatever sits in a `<b>` tag — that does not depend on KoL's markup, and, critically, it
  cannot read a "clue" off the dreadscroll page itself, which shows all thirty-two candidate
  words at once. **Deduce** — a failed reading is not a wasted turn: Deep-Tainted Mind lasts
  three adventures per *wrong* word, so every failure says how many of the eight were right.
  That plus the clues is a Mastermind position and `dreadSolve` brute-forces all 4^8 = 65,536
  arrangements against it (fast, and it cannot be subtly wrong the way hand deduction can);
  slots it pins down are as good as clued, and a contradiction reports **zero arrangements**
  rather than picking one. The turn charged for the reading itself means the number on screen
  can be 3x, 3x-1 or 3x-2 — `dreadWrongFromDuration` uses **ceiling** division, which folds
  all three onto x where plain division would score a failure one word too kind.
  **Report** — a bar on the scroll (which fills in only the words it can name, and leaves
  "Read Aloud" to the player), a `catalog` bar on Playing the Catalog Card (choice 704) saying
  which of the library's three words are still outstanding and, learned per ascension, which
  book button gave which, and a **`Mer-kin` button in the charpane**, under the Current Quest
  block, opening the tracker anywhere — the clue tracker is wanted between visits, not only
  when the scroll is open. The button is stateless (the tracker is in `localStorage`) so the
  charpane rebuilding on every turn costs nothing; the *panel* renders into the **mainpane**
  document, because the sidebar is ~140px wide and would clip it, and that is why every render
  helper takes its document as an argument rather than using the ambient one.
  The picks are stashed on the way out of "Read Aloud" and scored on the next page load —
  the same hook-the-navigating-option pattern as the pyramid's descend option, and for the
  same reason: the result page no longer carries the form.
  UNVERIFIED against a live page: the dropdown option **labels** (KoLmafia's, matched by
  text — the wiki transcribes slot 1's second word as "double" where KoLmafia has "doubled",
  which is why `dreadMatchOption` is deliberately loose), the Colosseum telegraph sentences
  (the wiki's), and the assumption that the three champions reuse their own gladiator type's
  telegraphs — the wiki's boss pages still carry a NeedsSpading tag for exactly those, so a
  champion round that matches nothing falls back to the reference table instead of guessing.
  A seventh type, `beerpong`, is **Insult Beer Pong** (`beerpong.php`), the last gate on
  Arrr You Man Enough?. Like Sven Golly it has its own endpoint and no `whichchoice`, so it
  gates on the retort form being present, which also keeps it quiet on the opening screen
  and after the match. Old Don Rickets throws three insults and each has exactly one correct
  retort; a single wrong answer ends the match. The eight pairs are a constant — they do not
  reshuffle — and are taken from the wiki's table, which is byte-for-byte KoLmafia's
  `BeerPongRequest.PIRATE_INSULTS`. The **order of `BEERPONG_INSULTS` is load-bearing**: the
  form posts `response=N` where N is the 1-based index into it, so an entry inserted or
  reordered starts answering with the wrong retort. Options 9-13 are the Monkey Island jokes;
  they are kept in `BEERPONG_JOKES` purely so the file can say they always lose and so a
  later edit can't promote one into the answer table.
  The reason this is more than a lookup is that **KoL renders only the retorts you have
  collected** (each is learned by being embarrassed by a pirate while carrying The Big Book
  of Pirate Insults), so the dropdown *is* the record of what you know — the same thing
  KoLmafia parses the form for. `beerpongKnown` reads it, and the bar reports how many of the
  eight you own, which are missing, and your odds of taking a whole match
  (`beerpongOdds`: three rounds drawn without replacement, so `n/8 * (n-1)/7 * (n-2)/6`, and
  a flat **zero under three retorts** because it is then impossible rather than merely
  unlikely — the numbers match the wiki's published table). When the answer to this round
  isn't in the dropdown the bar says the match is already lost and offers no button, which is
  the point: it sends you off to collect insults instead of feeding the game another
  adventure.
  Matching is exact, then **preposition-masked**, and never fuzzy — naming the wrong retort
  loses the match as surely as picking a joke. The masking exists because the **Sword of
  Procedural Prepositions**, itself a reward from this quest chain, swaps every preposition
  on the page for a different one; `maskPrepositions` uses KoLmafia's own preposition list
  and its trick of replacing them with a placeholder rather than deleting them, so word
  positions still have to line up (the eight stay distinct under masking — a test pins that).
  The insult itself is read with the three round patterns, which read nothing like each
  other, and the round-1 preposition ("lobs his ball *at* your cups") is left open for the
  same sword.
  The form's markup is **confirmed against a live match** (2026-09-05) — the bar reads the
  insult, names the retort and fills the dropdown on the real page. It was written without a
  fixture, though (KoLmafia only ever builds `beerpong.php?response=N` and matches
  `<form action=beerpong.php>` plus `<option value=N>`), so nothing depends on the select's
  `name`: the form is found by its action and the select by its option values, each with a
  fallback, and an unreadable dropdown reports that rather than claiming you know nothing.
  Keep the fallbacks — they are what let this ship before the page was ever seen. Like every other handler here it **never
  submits**: the button only picks the option, and you press Retort.
  The file's one non-puzzle feature is the **8-Bit Realm score**, and it deliberately sits
  outside the registry: it's on `charpane.php`, where no `whichchoice` exists and the bar
  doesn't fit, so it dispatches on its own just above `currentPuzzle()` and returns. The
  realm's four zones each pay for exactly one modifier, and the **colour** of the sidebar
  Score says which one is currently paying double — black = Vanya's Castle (565, Combat
  Initiative), blue = Megalo-City (566, Damage Absorption), green = Hero's Field (564, Item
  Drop), red = The Fungus Plains (563, Meat Drop). `EIGHTBIT_ZONES` is stored **in cycle
  order** (black → blue → green → red, fixed and identical for every player, advancing one
  step per 5 kills in the realm), so "what's next" is just the next entry — don't re-sort it.
  `eightBitPoints` is the community `8bit-relay` override's formula, and the two facts it
  encodes are the reason the box exists: the modifier is worth **nothing** until it clears the
  zone's floor, and nothing past its cap, so 400 a fight is the ceiling and only the coloured
  zone reaches it. Score is **not** a currency — it only counts up and the Treasure House
  chests merely unlock at 10k/20k/30k — so `eightBitChest` reports distance, never a cost.
  The colour is read from the span's `alt`/`title` (`"black score - 0"`, which carries the
  score too) with the `<font color>` beside a "Score:" cell as fallback, and an unrecognised
  colour yields **no box at all** rather than a guess about where to spend turns. The link
  carries `target="mainpane"` because the script runs inside the sidebar frame.
