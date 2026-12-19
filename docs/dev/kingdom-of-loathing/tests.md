# Kingdom of Loathing: test suites

What each suite pins, and when to extend it.

> Split out of [`AGENTS.md`](../../../AGENTS.md) on 2026-12-13, word for word. "Above", "below" and "this file" may
> refer to text that now sits in a neighbouring file; search `docs/dev/` for the name.

- `tests/auto-mine-parse.test.mjs` — asserts `auto-mine.js`'s reading of
  `mining.php`: the four 36-character state strings KoLmafia's `MineDecoratorTest` pins to KoL's
  real responses, round-tripped through a rebuilt page; a verbatim two-row excerpt of the real
  markup, which is the only thing pinning KoL's actual attribute order and quoting; that `which`
  is `col + 8*row`; that a partial grid reads as *no* state rather than a short one; and that a
  dig's result stops at the grid, because the mine redraws opened squares with the art of what
  they held and an unscoped read reports gold forever after the first one. Extend it before
  touching either reader.
- `tests/auto-mine-strategy.test.mjs` — a direct port of loathers/oreo's
  `test/strategy.test.ts`, kept in its order, minus the parts that need KoLmafia and minus the
  calibration harness this port doesn't carry. It also pins the calibrated λ table and the
  1226 six-square ore veins. This file's job is to say the strategy still answers the way oreo's
  does, so when oreo changes, re-port from their file rather than editing numbers here.
- `tests/auto-mine-advice-box.test.mjs` — asserts `auto-mine.js`'s advice box
  on `mining.php`, which is also where the Start button lives. It pins the regression that
  moving the button out of the charpane created: the advisor repaints its line on every load
  by setting `textContent`, and doing that on the *box* deletes every child, so the button is
  gone the first time any advice is painted. The box is a row of a text span and the button,
  the advisor only ever writes to the span, and both a reset verdict and a dig verdict are
  painted here to prove the button survives. It also pins the two ids other things key off and
  that a second `adviceBox()` call adds no second button.
  Its second half pins the *other* way the button vanishes: `makeController` must not throw for
  the **shipped preferences**. It did — a dynamite field of 0 or blank becomes a price of
  `Infinity`, and `setDynamitePrice` refused that through `Number.isFinite` — so the advisor
  died before painting and took the button, and with it the panel, out of reach. Blank, 0,
  unreadable text and a real price all have to build; negatives and NaN still have to be
  refused. Verified to fail against the pre-fix `setDynamitePrice` before being kept.
- `tests/auto-mine-character-key.test.mjs` — asserts `auto-mine.js`'s
  `characterName()`, which suffixes both of its `localStorage` keys. It pins the reported bug:
  a charpane mid-reload (what pressing `ux-enhancers.js`'s button causes) has no
  `charsheet.php` link, and answering `'unknown'` there switches both stores to an empty
  bucket — the day's turns read 0 and come back a moment later. A failed probe must fall
  through to the last known name; a probe that *succeeds with a different name* must still
  win, or a multi inherits the other character's cavern. Both directions are pinned here,
  along with `api.php` as the authoritative source and the cleanup of stray `:unknown`
  buckets. Verified to fail against the pre-fix ordering before being kept.
- `tests/auto-mine-daily.test.mjs` — asserts `auto-mine.js`'s daily turn
  counter and its low-HP heal gate. The day key comes from `api.php`'s `rollover` first
  (`daynumber`, then the browser's date, are fallbacks), because resetting on the *browser's*
  midnight would cut a KoL day in half. It pins that reading the counter with a new day key is
  the reset, that a rollover value wobbling by a few seconds is still the same day, that a free
  mining action adds nothing (the adventure total didn't move), that
  eating adventures credits no turns, and that a run spanning rollover restarts the day's total
  without restarting its own. On the heal side it pins the two refusals that must not turn into
  a poll for something that cannot happen: a max HP at or below the floor, and no
  `ux-enhancers.js` button in the charpane.
- `tests/quest-helper.test.mjs` — asserts `quest-helper.js`'s per-stage hint
  lookup resolves correctly. If you add quests/stages to that hint map (especially
  overlapping-text stages), add a case here too.
- `tests/ux-mall-buy.test.mjs` — asserts `ux-enhancers.js`'s mall purchase
  planner against the real numbers from a "perfect negroni" search: that a daily limit caps
  stock, that allocation is cheapest-first with price ties keeping page order, that the
  average is over what would actually be bought (not what was asked for), and what the confirm
  text and post-run summary say. It also pins the reporting contract that a real bug turned
  up: an unrecognised purchase response yields `null` ("says nothing"), never 0 ("nothing was
  bought"), and an unmeasurable run must admit it rather than claim either that nothing
  happened or that the Meat is untouched. This is the money path — extend it before touching
  the planner, never after.
- `tests/kol-rare-monsters.test.mjs` — the rare-monster block is byte-identical in
  `ux-enhancers.js` and `auto-combat.js`, names match whatever article KoL prints, a built-in can
  be unwatched and re-watched, and corrupt or blocked storage reads as built-ins only.
- `tests/adventure-choices-lights-out.test.mjs` — asserts `adventure-choices.js`'s Spookyraven
  Manor Lights Out spoilers (890-903). They live in the **button-text** table
  (`CheckButtonText`), not the option-number one, because each room is several screens under one
  `whichchoice` and the quest button only appears once unlocked, so no option number is stable
  (and none is verified in-game). The suite pins that every key is lower case (the lookup
  lower-cases the label), that every label the wiki lists has a spoiler, that the Elizabeth
  (890-896) and Stephen (897-903) chains read 1/7..7/7 in order, and that only the two ghost
  fights claim to cost an adventure. The labels are the wiki's; a wording KoL renders
  differently gets added as a second key, as `go to the childrens' section` already is.
- `tests/ux-ascend-checklist.test.mjs` — the ascension lines read the same without colour (shape
  plus words), the tick key changes with the ascension count, and the Ascend confirm lists only
  open lines. `tests/ux-mall-buy.test.mjs` also covers `parseStoreRow`, `describeBasket`,
  `cleanDailyList` and `pickItemByName`.
- `tests/ux-beer-garden.test.mjs` — asserts `ux-enhancers.js`'s beer garden
  yield table against the wiki's (3 barley/hops per day, clamped at day 7; day 1 gives no
  fancy item and day 2 gives the first, which is where the threshold comes from), what the
  `confirm()` text says, and that `findBeerGarden` reads the day off the artwork while
  ignoring other crops and other campground images. If you touch the table or the artwork
  regex, adjust this test.
- `tests/ux-inventory-mall.test.mjs` — asserts `ux-enhancers.js`'s inventory
  `[mall]` link: that the search term is the name in quotes (exact match, not substring) and
  survives apostrophes, `™` and a quote embedded in the name; that `t=0` suppresses the link
  while an unreadable `rel` doesn't; and that re-running (the observer fires on every DOM
  change) never stacks up a second link.
- `tests/ux-mcd-link.test.mjs` — asserts `ux-enhancers.js`'s monster
  aggravation device line: the sign→device map (with Platypus/Opossum/Marmot pinned to
  Canadia, the trap a stat-based grouping falls into), KoL's own URLs and dial ranges, that
  both panes' labels for a device are recognised so the line is never duplicated, that a
  last-adventure link to Hey Deze is *not* mistaken for the Heartbreaker's line (which is
  why the label rather than the href identifies it), and the compact/expanded discriminator.
- `tests/ux-familiar-equipment.test.mjs` — asserts `ux-enhancers.js`'s familiar equipment
  dropdown: the modifier table, the effect labels (quoted effects keep their commas, expressions
  read "varies", a wiki note fills in only where KoLmafia has nothing), and the order
  (placeholder, the picked familiar's own item, other familiars' items, then by enchantment,
  with penalties not naming a group), the familiar -> own item table against the capture's
  `fams`, and when the not-owned line shows: never when the item is worn or held, nor when
  either input couldn't be read; a pet rock lists both disguises.
- `tests/ux-daily-dungeon.test.mjs` — asserts `ux-enhancers.js`'s Daily
  Dungeon skip marker. The half that matters is negative: every *other* label the wiki lists
  on those four screens is pinned as unmatched, above all **Try the doorknob** and **Proceed
  forward cautiously**, because a green outline on either of those is worse than no feature
  at all. It also pins that each free option belongs to its own room only (lockpicks don't
  match on the trap screen, the boring door doesn't match on the door screen), that the
  skeleton key is absent from the table rather than merely unmatched, that a non-dungeon
  `whichchoice` and a page with none are both left alone, and that a second pass — the same
  page re-scanned — adds no second note. Extend it before adding an option, and take the
  label verbatim from the wiki rather than retyping it.
- `tests/daily-checklist-seeding.test.mjs` — asserts `daily-checklist.js`'s
  `applySeeds`: order on a fresh list, and that a new default reaches a list someone already
  has, in the right place and exactly once. Two traps it pins down — resting, the tea tree
  and the garden all link to plain `campground.php`, and a seed's url is only its identity
  when **one** seed uses it (`SEED_URL_USES`), or the new pair would match the resting entry
  already in the list and never seed at all; and since there's no reordering UI, a new
  default is spliced in after the seed it follows in `SEED_ITEMS` rather than appended, so it
  doesn't land at the bottom of an existing list. Add a case when you add a seed that shares
  a url with another, and remember to bump `SEED_VERSION`.
- `tests/quest-helper-rotation.test.mjs` — asserts `quest-helper.js`'s
  Control Freak logic: the turntable arithmetic, what each of the five stops does for each
  inventory state, undo as the exact inverse, the "a turn re-buries the chamber" rule, and
  that a simulated run from a fresh pyramid costs exactly the wiki's 10 wheels. Note it
  cannot use the usual append-a-return trick — the script's page dispatch bails early — so it
  hands the helpers back by replacing the `const puzzle = currentPuzzle();` line instead. If
  you touch that line or the rotation state machine, adjust this test.
- `tests/quest-helper-8bit.test.mjs` — asserts `quest-helper.js`'s 8-Bit
  Realm advice: the colour→zone→snarfblat map, the fixed black/blue/green/red cycle, the
  points formula (nothing below the floor, 10 per 10 over it in the bonus zone and per 20
  outside, capping at 400 and 200 — the bonus is exactly double), the chest distances, and
  that an unrecognised colour yields no advice. It also parses the real charpane markup
  through both paths (the labelled span, and the `<font color>` fallback). Uses the same
  replace-the-dispatch-line trick as the rotation test.
- `tests/quest-helper-combat.test.mjs` — asserts `quest-helper.js`'s
  fight.php combat cues: that KoL's own round markers fire them (using the literal comment
  payloads from KoLmafia's fixtures) and that neither cue answers for the other's, that an
  ordinary round fires nothing at all, and that the prose fallback still catches a round
  with no marker. The case worth keeping is the monster-id table: the tool-carrying gremlin
  ids are in the map and the **tool-less ones next to them are not**, and a name-only match
  is flagged unsure so the advice hedges instead of promising a tool. Extend it before
  adding a cue, and pin the new marker with a real payload rather than an invented one.
- `tests/quest-helper-sven.test.mjs` — asserts `quest-helper.js`'s Sven
  Golly overview: the wiki's answer table in both directions (who takes what, and who each
  item is for), that each trait is craved by exactly one member and hated by exactly one,
  and the third verdict the two-state reading misses — an item carrying neither trait is
  *shrugged at*, and eaten anyway. The cases that matter are the two shared items: one
  blotter paper must be planned for one member, not both, and must not read as available on
  the other's row; an exclusive item is spent first so the shared one still reaches whoever
  has no alternative. It also pins the reporting contract — an unreadable dropdown says so
  instead of claiming an empty bag, which would send you off to spend turns you don't need.
- `tests/quest-helper-merkin.test.mjs` — asserts `quest-helper.js`'s Mer-kin
  Deepcity work. For the Colosseum: the counter mapping (each gladiator is beaten with the
  *next* weapon round the cycle, never his own — inverting it is the likeliest edit-time
  mistake and would spend a round on a skill that does nothing), the monster and skill ids,
  that each telegraph sentence fires its own special and an ordinary round fires none, and
  that a telegraph with the skill missing reads as "wrong weapon", never "cast it anyway".
  For the dreadscroll: the ceiling-division scoring of Deep-Tainted Mind (3x, 3x-1 and 3x-2
  all mean the same number of wrong words); that a clue is only read off the page that
  *prints* it, above all that the scroll's own page — every candidate word on screen at once
  — yields nothing; and the solver, including that a failed reading narrows the field, that
  contradictory input reports zero rather than guessing, and that an unscoreable reading is
  dropped whole rather than half-applied.
- `tests/auto-combat-fight-state.test.mjs` — asserts `auto-combat.js`'s
  fight-state reading, macro lookup and remembered-choice rule, against markup copied verbatim
  from KoLmafia's fight and choice fixtures. The case the whole file exists for: an open fight
  and a **finished** one carry the *same* block of combat forms, so `hasFightForms` is true for
  both and only `window.fightover` separates them — read it the naive way and the engine posts
  an attack into a closed fight every turn. It also pins that no fixture carries a `whichround`
  to send, that the macro name matches however the player capitalised it without matching a
  near-miss, that a remembered option the page isn't offering falls back to asking, and the
  Haunted Bedroom's option numbering — "Ignore it" is option 6 on four nightstands and 4 on the
  fifth, which is why the engine reads the value off the hidden input rather than counting
  buttons. It also covers the bedroom's `plan`: that the substat drawers are taken without
  asking, that the ghost-key step is skipped by *not being on the page* rather than by any
  inventory check, that the mahogany's bottom drawer and the rustic's jilted mistress are never
  picked, and both directions of the number/label agreement rule. The Palindome's plan is
  pinned the same way, plus its talisman guard (read off `api.php`'s accessory slots), that a
  ticket counts as acquired only off an acquire line — the encounter's prose names the raffle
  either way — and that the daily tally resets by comparing day keys rather than by any timer.
  The Haunted Storage Room's plan is pinned the same way, plus that a ghost key is counted only
  off an acquire line (several at once included) and that a drop never ends the run; and stop
  on level up reads a level change only when both `api.php` readings exist.
  The zone-independent rules
  are pinned the same way: the peridot choice takes the peace option by *value*, a different
  encounter offering the same label is left alone (the rule is keyed on the name), and a page
  without that label falls through to asking. Plus that one option is taken and two are not. Plus the last-zone reading:
  `lastadv` parsing, and that a `place.php` action url is not a grindable zone. Note it
  re-exposes the internals by replacing the single `bootButton();` line; move that line and
  this test needs the same edit.
- `tests/iotm-cup13-sort.test.mjs` — asserts `iotm.js`'s Cup-of-13s option
  parser and each ingredient sort order (advs / effect / inventory / name). If you touch that
  parsing or the sort comparators, add/adjust a case here.
- `tests/iotm-ball-refusal.test.mjs` — asserts `iotm.js`'s Play Ball
  refusal sniffing: the daily-limit wording marks the diamond spent for the day, the
  "you need to recruit N more foes" wording (only ever said while innings remain) *clears*
  a stale spent flag, and anything else — a played inning, an unrelated page — leaves the
  flag untouched. The subdued button state rests entirely on these two regexes; extend the
  cases if the game's wording moves.
- `tests/iotm-codpiece-categories.test.mjs` — asserts `iotm.js`'s codpiece
  gem bucketing: every `MR_STORE_GEMS` entry matches both its item name and its enchantment,
  no entry claims another's label, near-miss mundane gems (torquoise's `Weapon Damage +10%`,
  `So-So Spooky Resistance`) stay out of the Mr. Store bucket, and the pre-existing buckets
  still resolve. Also covers `planMrStore`, the "Insert all" planner (removal phase, consecutive
  slot packing, unowned gems). Add a case when a new IotM gem or category shows up.
- `tests/iotm-hellsbells.test.mjs` — asserts `iotm.js`'s Hell's Bells helpers: the
  arrangement encoding (bell 1 = 64, effect = bells 1-4, demon = bells 5-7) and the clicks between
  two arrangements, the effect and demon tables, chord names from the page's `HB.names` with a
  fallback, zone keys and target lookup (wrapping modulo the order length), the cooldown, and the
  demon counter (rollover reset, a refreshed end page counted once). Add a zone order here when
  you add one to `HB_ZONE_ORDERS`.
- `tests/crimbo26-helper.test.mjs` — asserts the standalone Crimbo 26 helper: how a gem pile's
  page is read (live button, greyed-out button, pile gone, unknown page), how a gem
  vein's element is told from its room name and its page (wiki texts, no capture yet), which places
  of any kind fit an element, which rooms three letters find, what the map highlights and that each choice has its own shape, that the drops table covers every letter, the maximum field, and the
  run through stubbed requests: what it picks up and skips, that the maximum is never passed, and
  every way it ends. Extend it when a capture of the page after a pickup exists.
