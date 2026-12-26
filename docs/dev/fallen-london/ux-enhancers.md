# Fallen London: ux-enhancers.js

The launcher and its docking, the Factions panel, the equipment helper and optimizer.

> Split out of [`AGENTS.md`](../../../AGENTS.md) on 2026-12-13, word for word. "Above", "below" and "this file" may
> refer to text that now sits in a neighbouring file; search `docs/dev/` for the name.

  **The button is DOCKED into FL's own chrome, not floating over it** (changed 2026-09-03, on a
  report that it kept covering things). It used to be `position:fixed` on `document.body` — and
  that was deliberate, since nothing injected into FL's chrome survives a React re-render — but
  a fixed button is over the page by definition, and beside the wide layout's Travel button that
  means over the storylet column: `crowdedLeft` counts *siblings only*, so overlapping the main
  content was allowed on purpose. Docking is the fix. `dockLauncher` appends the button beside
  **FL's travel control**, which is the one piece of its chrome whose markup is verified in all
  three layouts, and `dockHostFor` (pure, so the choice is testable) picks between the two
  shapes: its own `li` when the control is one `li.banner-item` in the mobile banner's row —
  guarded on the parent actually being a `UL`/`OL`, or a Travel button that merely happens to
  sit inside some list would get one too — and otherwise a plain wrapper in the control's own
  container.
  **Whereabouts in that container is the other half of the answer, and appending is wrong.** The
  first cut appended, and on the wide layout that put the launcher a screenful down the page
  (reported, then confirmed from real markup, 2026-09-03): `div.travel` is not a little box
  around the travel button, it is the **whole right-hand column** — the welcome heading, the
  button, a Steam ad, and two `.snippet` blocks. So `dockHostFor` also returns `after`, the node
  to sit immediately behind, and in `span` mode that is the anchor itself. The banner keeps
  appending (`after: null`), because there the container really is just the row of icons.
  `dockLauncher` then treats **drifting away from the anchor** as being in the wrong place, not
  just being in the wrong container — React inserting something between the two on a re-render
  would otherwise walk the launcher back down the sidebar one render at a time. The check is
  `previousElementSibling`, not `previousSibling`, or a stray whitespace text node would read as
  misplaced forever and re-insert on every scan.
  One more thing that capture settled: the wide layout's `.travel-button--infobar` says **"View
  map"**, not "Travel". The class selector finds it either way, but the accessible-name backstop
  — which exists for the *classless* narrow-desktop button, whose wording nobody has read — now
  takes both wordings rather than betting on the older one.
  Three things make that safe against the React tree it is now inside. We only ever **append**,
  and only our own node: React tracks its children by reference rather than by index, so an
  extra node at the end of a container it manages disturbs neither its inserts nor its removes.
  If a re-render drops ours anyway, the next debounced scan puts it back — `mountLauncher` is
  now three steps (`buildLauncher` once, `dockLauncher` every scan, `positionLauncher` whenever
  anything moves) precisely so re-docking is cheap and idempotent, and `resize` goes through the
  whole mount rather than just the placement because FL can swap layout on a media query alone —
  no mutation, but the container the button was docked in has just become `display:none`.
  And the button carries `LAUNCHER_BUTTON_ID` so `findTravelAnchor` can refuse it: docked into
  `.storylets__welcome-and-travel` it matches `.storylets__welcome-and-travel button` literally,
  and anchoring to itself would be a quiet little regress.
  **Floating is still the fallback and still the whole rule it always was.** With no travel
  control to dock beside, `dockLauncher` puts the button back inside the popover root and
  `launcherPlacement` does the original job: *beside* the control, bottoms level, when the space
  to its left is both free and big enough; otherwise stacked against it with right edges level —
  *above* by preference, *below* when it sits too near the top of the screen for above to fit —
  clearing the whole **bar**, not just the icon in it, which was the bug that rule was written
  for. It is pure (anchor box, bar box, viewport, button size, crowding in; `right`/`bottom`
  out) and unit-tested without a layout engine, and every result is clamped to the viewport. The
  last line of the launcher menu switches between the two by hand (`fl-ux-launcher-dock`,
  docked by default) — it is there rather than in a settings screen because "this thing is in my
  way" is a thought you have while looking at the button.
  **`pointer-events` on the popover root is a contract, and breaking it bricked the script
  once** (reported and fixed 2026-09-03). The root is a `position:fixed` box sized to whatever
  the popover needs, so it carries `pointer-events:none` to stop it swallowing clicks on the game
  behind it, and **every real child has to opt back in with `auto`**. The button was the child
  that didn't — and because it is only inside the root while *floating*, docked mode hid it
  completely. Undocking therefore killed the one control that could undock it, and since the
  choice is remembered in `localStorage`, reloading didn't help either: there was no way back
  without devtools. A test now pins that every child of the root opts in. The general lesson is
  worth more than the specific fix: **a remembered preference whose only control lives behind
  that preference has to be fail-safe**, because getting it wrong is not a cosmetic bug, it is a
  one-way door.
  What the popover — the menu and the panel — needs is a rule of its own, since docked there is
  no longer anything to place *but* the popover: `popoverPlacement` is that, equally pure, and
  it hangs the popover off the docked button's box, opening into whichever of the two gaps is
  larger and clamping the button's box into the viewport first. That clamp is load-bearing in a
  way the floating one is not: a docked button **scrolls with the page**, so its box can be
  anywhere at all, including entirely off-screen, and the popover must not be dragged off with
  it. `enclosingBar` still decides "in a bar" for the floating rule: the nearest
  `fixed`/`sticky` ancestor that spans the width, touches the top or bottom edge, and isn't the
  whole screen.
  The placement also returns **`down`**, which way the menu and the panels stack away from the
  button. They open toward whichever side has more room, and that is not cosmetic: the stack used
  to always grow upward, so once the button was pinned near the *top* of the screen — a compass in
  a top banner, or the sidebar's Travel button, which is high up — the menu opened off-screen and
  read as a dead button. The children are in DOM order **panel, menu, button** exactly so that one
  flag flips the lot: `down` swaps `flex-direction` to `column-reverse`, pins the root by
  `top` instead of `bottom` (it now grows from the button's top edge), and moves the 8px gap to
  the other side of each piece. `positionLauncher` also caps the panel's `max-height` to the
  room on that side — the old flat `70vh` was a promise the layout couldn't keep once the button
  could be anywhere.
  `TRAVEL_SELECTORS` is **verified** (2026-09-02) and there are three shapes because FL renders
  a different travel control per layout, quoted verbatim in the script: wide desktop is
  `button.travel-button--infobar` in the sidebar's `div.travel`; narrower desktop is a
  **classless** `button.button--primary` that only its container
  `div.storylets__welcome-and-travel` names; mobile is the compass,
  `li.banner-item > button.banner__button[title="Map"]` wrapping an `i.fa-compass`. The
  classless one is why the accessible-name backstop (anything clickable named "Travel") stays.
  If everything misses, `findTravelAnchor` returns null, and null is a *supported* outcome, not
  a failure: the launcher goes back to the corner but is still lifted clear of a bottom bar,
  found with no selector at all by `document.elementsFromPoint` at the bottom edge of the
  screen. Two subtleties in the resolver. **Choosing** an anchor requires it to be in the
  viewport (`inViewport`) but **keeping** one only requires it to be drawn (`rendered`) — the
  first is how the hidden layout's travel button is refused on a phone, the second is why the
  wide layout's Travel button, which scrolls away with the sidebar, doesn't make the launcher
  jump to the corner and back on every scroll (it clamps instead). And `crowdedLeft` counts
  **siblings only**, deliberately: what is left of the compass is the next banner icon and must
  not be sat on, while what is left of the sidebar's Travel button is the main content column,
  which a floating button has always been free to overlap. It is idempotent by
  `#fl-ux-launcher` id guard — an already-mounted launcher just repositions — and sits first
  in `FEATURES` so it's on screen from the initial pass. Escape closes
  the menu then the panel; an outside click closes only the menu, because a panel is a reference
  table you read *while* playing and a stray click shouldn't throw it away. `h()` (a four-line
  hyperscript) and `wikiLink()` are there so a panel is written as nodes, not an innerHTML
  string.

  The `factions` panel's static half is `FACTIONS`, transcribing the *Factions (Guide)*
  Faction-Item table (the item that converts Favours to Renown, its shop, its price) and the
  Renown-item ladder (10/25/40, for 3/5/7 Favours), including the wiki's best-in-slot marks and
  — kept as two *separate* flags because they are different warnings — `upperRiver` (the three
  underlined items that permanently add an Upper River card) versus `replacesCard` (the two that
  add one but lock another, so the deck is unchanged).
  Its live half reads the **Myself tab**, whose markup is verified against real game HTML in both
  layouts (identical for qualities, so one selector set covers both):
  `li.quality-item` → `img[alt]` + `.quality-item__name`. The **alt is the key**, and that is the
  whole trick: the visible text glues the level and a free-text suffix onto the name with no
  separator you can trust (`Renown: Society 34/55 -  Known in the homes…` has a double space;
  `Renown: Rubbery Men 12/55 - !kathakathoti!` has punctuation where prose should be), so the
  parser strips the alt off the front instead of hunting for where the name ends. FL's faction
  names match `FACTIONS[].name` exactly for all twelve. A text-only fallback exists for a missing
  alt, anchored on the `Renown:`/`Favours:`/`Connected:` prefixes so a quality whose name contains
  a number can't be mis-split. An **Accomplishment carries no number at all** — FL renders
  `Discovered: the Pentamerous Bride` and stops — so a matched alt with nothing after it reads as
  **level 1** rather than as a parse failure. Demanding a digit dropped every Accomplishment on
  the floor, which is what kept sending someone who had already met the Bride back to the bottom
  of the trench (fixed 2026-09-06, off a real `/myself` capture).
  **Three rules here are load-bearing.** (1) FL doesn't render a quality you have none of, so
  absent means 0 — *except* when the tab's search box (`input.input--item-search`) has text in it,
  which filters the list, and then absent must stay unknown. That guard is why the zero is safe at
  all. (2) Never fabricate a number: every unknown renders as a dash and an unknown Renown item as
  a `–` pip rather than the `◇` "not held" pip — three states, so an unknown is never mistaken for
  a no. A "0 Favours" that really means "couldn't tell" is worse than no panel, and Favours
  genuinely can be 0. (3) The values are read where they're shown but wanted everywhere else, so
  the last good read is cached in `localStorage` (`fl-ux-factions`) by the `tab-capture`
  feature — always **labelled with its age** in the panel, and discarded if the character name
  (from `#accessible-sidebar .welcome a[href^="/profile/"]`, present on every page) doesn't match.
  Which items you hold comes from the **Possessions tab**, also verified in both layouts: every
  item is a `[data-quality-id]` wrapping something with an `aria-label` whose first
  semicolon-field is the name (`Ornate Typewriter × 2; A Fine, Elegant…`). Reading *every*
  `[data-quality-id]` rather than a per-section selector is deliberate — inventory
  (`li.item`), the equip drawer (`li.available-item-list__item`) and **the slot you are actually
  wearing** (`div.equipped-item`) are three different shapes, and missing the third would tell
  anyone wearing their Renown item that they don't have it.
  **How many you hold is stated in two different places, and never in the same one.** An
  inventory item carries the count in its `aria-label` (`Witch-Stone × 20; …`) *and* in a
  `.js-item-value` span beside the label; a piece of **equipment in the drawer** — the only place
  a spare weapon, hat or pair of boots ever appears — carries no `× N` in its label at all and
  states the count solely in that span; and the slot you are wearing has neither, which is
  correctly the one you have on. So the count is read off `.js-item-value` where it exists and
  falls back to the label. Reading the label alone counted every duplicate piece of equipment as
  one, and a character sitting on four Scrimshander Carving Knives was told they had no spares to
  trade in (fixed 2026-09-06, off a real `/possessions` capture). The "**max, never summed**" rule
  across nodes still stands, and now covers the equipped copy (1, no span) against the drawer's
  span (the whole holding). The ids would be a better key than
  names, but only the ids of items you *own* are visible, so the full table can't be built from
  them; the names matched the wiki exactly for all nineteen faction/Renown items in the capture.
  `itemStatus()` turns those two readings into one of six states — `claimed` / `ready` /
  `unlocked` / `locked` / `unheld` / `unknown` — and it is pure, so the arithmetic behind the
  highlight is testable. `ready` (Renown gate passed **and** the Favours in hand) is the one the
  column exists for. The glyphs are **split by whether there is anything to do**, not by state
  count: `ready` and `unlocked` — the two whose Renown gate you have already passed — are both
  exclamation marks, and everything you cannot act on stays a hollow `◇` and recedes. Fill then
  separates the two: `ready` is solid dark-on-green (go now), `unlocked` is an outline in brown
  (nearly — save the Favours). Colour alone was tried for both and read as decoration; a hollow
  diamond among hollow diamonds was too quiet either way. `ready` also gets an accent edge on the
  row and a named list at the top of the panel. Keep `unheld` and `unknown` distinct from each other and from `locked` — they
  are three different reasons for a hollow pip and collapsing them re-introduces the "0 means we
  couldn't tell" problem in another form.
  `fullFavours()` is the same idea for the other direction: Favours cap at 7 and everything past
  the cap is destroyed, so a capped faction is the only thing on the page **actively costing you
  something while you read it**. It gets the same filled-badge treatment (a plain colour change
  reads as decoration) but in orange rather than green — a different kind of urgency, and never
  the same colour as `ready`. It reads the cap off what was scraped (`favoursCap`) rather than
  assuming 7. Both states want the row's left edge; **`ready` wins**, because when an item is
  collectable *and* the Favours are capped they are the same action.
  **A done faction recedes** (3.10, on request): `factionDone()` is Renown at the last tier (40)
  *and* all three Renown items held, from a positive read only — unread Renown or unread
  possessions is never "done", or a faction we could not see would drop out of sight; Connected
  factions are never done. `factionRows()` lists the open factions in `FACTIONS` order, then a
  divider row that says in words what "done" means (the split is not left to the fade alone), then
  the done ones with every cell at `DONE_OPACITY`. A done faction's capped Favours are only an
  outline in the dim colour — no orange badge, no orange edge — and `fullFavours()` leaves it out
  of the banner, since there is no Renown item left to spend them on.
- **The "use" button** opens the Faction Item on Possessions rather than spending anything. Every
  item there wraps a `[role="button"][tabindex]` that FL's own React handler is bound to, so
  `findItemNode()` locates it by name and clicks it; the options panel is FL's own and *you* pick
  the option. Getting there matters: FL's visible nav is a real
  `a.cursor-pointer[href="/possessions"]` driven by the router, so clicking it changes route
  **without a reload** and both the panel and this script survive; `location.assign` is only the
  fallback and does reload. Because either path may reload, the request is parked in
  `sessionStorage` (`fl-ux-pending-item`, 30s expiry) instead of a variable, and the
  `pending-item` feature finishes it on whichever scan first sees the Possessions markup — one
  mechanism for both routes. If the page arrives and the item genuinely isn't there, it stops
  retrying and fills the search box with the name instead (via the native value setter plus an
  `input` event, since React ignores a plain `value =`), so you can see what was looked for.
- **`equipment-helper`** (added 2026-09-13, `ux-enhancers.js` 3.1) works the Possessions tab's
  equipment. When the **"Show:" filter** names a stat, every slot's item giving the most of it
  gets a gold `★` and an outline — **every** item tied at the top, and **none** in a slot where
  nothing gives more than 0, since a star on the least-bad `Respectable -1` would read as advice
  to wear it. The item you are wearing is a candidate like any other. A summary line above the
  list says what the stars mean and what the starred items add up to; it is the only place the
  reasoning lives, because the star is `pointer-events:none` (a tap on it has to stay a tap on the
  item) and so can carry no tap-to-read panel. Highlight **only**, by the author's call — clicking
  an item equips it, so nothing here ever clicks one.
  Stats come off the same `aria-label` the Possessions scrape reads, as the `Name ±N` fields after
  the name (`parseItemStats`); the flavour simply fails the pattern.
  **A menace is a line of words, not a number** (added 2026-09-13, on the author's report that a
  Nightmares filter starred nothing): `Reduces Nightmares build up`, `Greatly reduces Troubled
  Waters build up`, `Greatly increases Wounds build up`, all verbatim from the capture. They are
  scored per the *Menaces (Guide)*'s **Menace Equipment** section — plain 1, "greatly" 2,
  "massively" **4** — and signed so that a **reduction is positive**: a star recommends, and less
  of a menace is the recommendation. An increase is negative, so an item making a menace worse is
  never starred for it. The author first said 3 for "massively"; the guide says 4 and the guide's
  figure is used — it moves only the summary's total, never which item wins a slot, since an item
  carries one line per menace. (That section carries an "Incomplete" tag about its CP formulas;
  the 1/2/4 weights are stated outright and are what this uses.) The parse keys the menace by
  name and records it in `stats.menaces`, which is how the summary knows to talk about build-up
  rather than "+3 Nightmares worn together". The filter's own wording for a menace option was
  never captured; it is the bare menace name, which the author's in-game report confirms works. Slots are `.equipment-group`, and only `.equipped-item` and
  `.icon--available-item` count, which is what keeps the **Burden** group's `.effect-item`
  afflictions out.
  **BDR** is the author's addition to that filter, and it is **the sum** of Bizarre, Dreaded and
  Respectable on each item (`itemScore`), ranked per slot exactly like any other stat: Bizarre +3
  beats Respectable +2, whatever the three come to as separate totals. The first cut (same day)
  got this wrong — it compared the three as separate whole outfits and starred the largest, which
  put the star on a Respectable Landau (+2) over the Mary Lloyd (Bizarre +3) the author was
  wearing. Reported, and corrected to the author's definition; do not bring the outfit comparison
  back.
  **The filter is a react-select, and BDR is a fake option on purpose.** There is no `<select>`
  behind "Show:" (the "Wear:" dropdown has a hidden one; this does not), the class names are
  generated hashes, and React owns the menu, so a node of ours in it cannot move React's state.
  `findShowControl` therefore finds the control from its **"Show:" label**, the value by the
  `singleValue` fragment and the input by its `react-select-N-input` id. `injectBdrOption` puts a
  **shallow** clone of the Bizarre option after it — the look, none of React's children — and
  takes only the click: the menu's own mousedown handler must still see the press, or the input
  blurs and the menu closes under the finger. Picking BDR **clicks the real "All" option** (which
  closes the menu and puts every item back on the page) and *then* records BDR in
  `sessionStorage` (`fl-ux-equip-bdr`) — in that order, because a click on any real option is what
  cancels BDR, and "All" is one. A real option also cancels it when picked some way no click
  listener sees, which shows up as a value that is no longer "All". While BDR is chosen the
  control reads BDR: React's value is **hidden, not rewritten** (rewriting text React owns leaves
  React updating a node that is no longer in the page), and a span of ours sits on the same grid
  cell after it.
  Idempotency is the usual flag: `markItem`'s dataset key carries stat, item id and figure, since
  React re-renders the list into the same nodes, and the summary and the BDR label only write
  when their text or place has actually changed.
- **`equipment-optimizer`** (added 2026-09-26, `ux-enhancers.js` 3.4) puts an **"Optimize equipment"**
  button in every `.branch` that has a `.challenges` block, inside `.storylet__buttons`. Unlike the
  Possessions-tab helper above it **does equip**, and it does so through **the game's own API**, not
  by clicking: the HTML routes are an empty shell, but `api.fallenlondon.com` answers a script on
  the page when sent `Authorization: Bearer <token>` (the token is `localStorage.access_token`, maybe
  quoted). Every endpoint, reply shape and verified fact is in `okf/fallen-london/` (`api.md`,
  `challenges.md`, `equipment.md`); read those before touching it. In short:
  - **A click**: `GET /api/character/myself`, `GET /api/outfit` (the only place the *worn* items are
    listed), `POST /api/storylet` (the open storylet; read-only) — one at a time — then `planFor`,
    then the swaps, then `POST /api/storylet` again to compare what the game now shows with what was
    predicted. **The swaps go through the page, not the API, when they can** (added 2026-09-26, on
    the report that a full reload took several seconds): `applyOutfit` clicks the game's own
    `a[href="/possessions"]` router link (the one `openItem` uses), clicks the spare in the drawer
    (`.icon--available-item[data-quality-id]`, its `[role="button"]`) to equip or the worn
    `.equipped-item[data-quality-id]` to empty a slot, waits for the item to appear or go, and
    returns with `history.back()`; the Story tab refetches on arrival (`GET /api/opportunity`,
    `POST /api/storylet` in the capture). The GAME made the change, so its own state (Possessions,
    sidebar) stays consistent, which an API equip does not do. If a step will not go that way (no
    link, the item not on the list because a "Show:" filter hides it, a click the game ignores) the
    rest is made through `POST /api/outfit/equip`/`unequip` and the page **reloads**, as it used to.
    The DOM route is verified only against the markup the equipment helper reads; it has not been
    tried in-game. The result line survives a reload (and the trip through Possessions, which
    replaces the button) in `sessionStorage`
    (`fl-ux-equip-result`, and `fl-ux-equip-undo` for the Undo), is drawn under the branch with the
    same `data-branch-id`, and goes stale after 30 minutes.
  - **`targetNumber` is the percentage the game shows (floored), not a difficulty**; no difficulty and
    no broad/narrow flag is sent. `inferChallenge` solves the difficulty from it and your level: a
    `BasicAbility` challenge is **broad** (`0.6 × level / difficulty`), a `Skills` one **narrow**
    (`0.6 + 0.1 × (level − difficulty)`), a percentage that is not a multiple of ten is always broad;
    both clamp to 10%–100%. A challenge shown at 100% hides its headroom, so it is **fixed** and
    **holds its stat** at today's level. One shown at the **10% floor** is read at its lowest possible
    difficulty (narrow: level + 5; broad: 6 × level, flagged `floor`), so the most of the stat is worn;
    the result says the prediction is a best case and the predicted-vs-shown warning skips it
    (changed 2026-11-24: treating it as fixed said "Already the best" with Mithridacy gear owned). Checked against real outfit changes (Persuasive
    270→200: 90%→66%; Mithridacy 1→3: 60%→80%). **The kind rule is a working guess for other
    categories**: the post-run comparison ("Predicted X%, the game shows Y%") is what catches it.
  - **Base level** is `effectiveLevel` minus the bonuses of the worn items in the slots being
    optimised (verified: effective minus base is exactly the worn items' `enhancements`).
  - **`optimizeOutfit` is exact**: it keeps every partial outfit not beaten on every stat *and* on
    slots changed, then takes the highest chance and, among equals, the fewest changes (so a tie never
    shuffles your gear). It was checked against an exhaustive search on 600 random wardrobes. A stat
    with an upper limit (a met `(you needed 30-70)` requirement) is compared for equality, because a
    higher level there is not better. `OPT_STATE_CAP` (4000) guards a pathological wardrobe and marks
    the answer `approx`; real gear never reaches it.
  - **Empty slots and unequipping.** An empty changeable slot you own items for is offered with
    "nothing" (id `null`) as its worn choice, so it is filled when an item helps and left empty when
    none does. Filling is `POST /api/outfit/equip`; emptying is `POST /api/outfit/unequip` with the
    id of the item worn (both verified). Undo of a fill is therefore an unequip, which is why the undo
    record keeps `was`/`wasName` beside `id`/`name`.
  - **What it will not do**, on purpose: empty a slot that holds something (only swap it; emptying
    loses everything else the item does), touch a slot the game marks `canChange: false`, model a
    challenge with a non-empty `bonuses` (stats added together: refused), count a second chance, or
    unlock a locked action. It guards a *met* requirement on a stat gear can change, and refuses when
    `canChangeOutfit` is false. **Known limit:** it scores only the stats the challenges test, so an
    item with a small gain there and a big penalty elsewhere (say +2 Dangerous, -300 Watchful) can be
    chosen. Nothing guards other stats yet.
  - **Items that ask first, and the Dismiss button** (added 2026-09-26, on the report of an item whose
    click opened a popup with an "Equip" button and left the run stuck on Possessions). After a click
    the run waits for either the change or a dialog button reading exactly "Equip" (or "Unequip" when
    emptying a slot); it clicks that and waits again. **The popup's markup is captured** (the Ridiculous
    Hat's, 2026-09-26): a react-modal, `.ReactModal__Overlay` > `.ReactModal__Content[role="dialog"]` >
    `.tooltip--item-modal` > `.tooltip__desc` ("This item may be used or equipped.") >
    `.tooltip__buttons` with two buttons, **"Use" and "Equip"**. The run clicks only the button reading
    exactly "Equip": "Use" spends the item and must never be clicked. There is no Close button;
    react-modal closes on Escape (on the focused dialog) or a click on its overlay, so a swap that
    gives up dispatches Escape on the dialog and clicks the overlay before falling back to the API,
    so nobody is left behind a popup. Whether an *Unequip* popup exists was not captured (emptying a
    slot by click worked directly on the Adornment slot). The result panel has a **Dismiss** button that
    clears the message and forgets the stored result; it is on every message, not only results.
  - **A challenge whose level cannot be read** (reported 2026-09-26 as "Could not read your level in a
    stat this challenge tests", which refused the whole action). No possession of a quality means level 0,
    so if something you own boosts it the level is 0 plus what you wear; if nothing you own touches it
    (Luck, say) the challenge is left at the percentage the game shows and the result says
    "Not counted: X". `planFor` no longer blocks on it.
  - **Legibility.** The result panel brings its own background and ink (`EO_PANEL_CSS`, from `UI`), and
    every line repeats the ink, so it reads the same on a white action as on a dark one (reported
    2026-09-26: light text on white was barely readable). It is hidden while empty. The test checks a
    WCAG contrast of at least 7 between the two, not merely that they differ.
  - **The token** is sent to `api.fallenlondon.com` only and never logged or put in a message.
  - `tests/ux-equipment-optimizer.test.mjs` pins all of it with values from the capture. The open
    questions (unequip, combined stats, second chances, other challenge categories) are in
    `okf/fallen-london/open-questions.md`; settle one there before relying on it here. **Confirmed working
    in-game by the author (2026-09-26)** on real actions, including the in-page route, the Use/Equip
    popup and the unreadable-level case. Not yet reported on: Undo, Dismiss, filling an empty slot, the
    API-and-reload fallback, and the phone layout.
  - **Saved-outfit shortcuts** (`ux-enhancers.js` 3.13; requirements in
    `docs/superpowers/specs/2026-11-24-saved-outfit-shortcuts-requirements.md`, plan in
    `docs/superpowers/plans/2026-11-24-saved-outfit-shortcuts.md`). **Nothing here has been verified in the real game yet**; the author's
    check list is in the spec's section 0.
    - `chooseOutfit(plan, outfits, lastUsed)` picks the outfit: one named for the single stat (game name
      or code, via `STAT_CODES`/`statCode`), else a temp that holds the stat set, else a temp to store
      into (a free `tempN` first, else the least recently used, read from `TEMP_USED_KEY`
      `fl-ux-temp-used` in localStorage). Only temp outfits are ever written to: `parseTemp` reads a name
      as a temp when it is `temp` (any case) followed by the end of the name, a digit or a capital letter
      ("Tempest", "Temple Club" are not temps). A stat code, once released, never changes: saved names
      depend on it.
    - `storeInTemp` writes the worn items into the target temp: whenever the target's name carries a key
      (its own key included, on a hit), it first renames the target to a free name (`freeTempName`), then
      `POST /api/outfit/save`, then renames it to the key (`temp` + codes, at most 20 chars). Before it
      runs, the storylet re-read after the swaps must show the action unlocked; otherwise nothing is
      saved or renamed and the run switches back.
      On the page route (no API switch, no API swaps) a store or hit stays on Possessions after the
      swaps (`applyOutfit`'s `stay`) and renames and saves with the game's own pencil / check form and
      save button (`renameOnPage`, `saveOnPage`, via `eoPageOps`), so the dropdown shows the new name
      with no reload; the first step the page does not take (a save button already disabled counts as
      one) and every later step of that store go through the API, and the run goes back to the story
      once at the end. Otherwise rename and save go through the API (the page may
      look stale until the game refetches). Not verified in the real game.
    - `switchOutfit` (page click) and `POST /api/outfit/change` (fallback). Every switch, forward,
      safety-net switch-back and Undo, is confirmed by the selected id from a fresh `GET /api/character/myself`.
      A page switch with the wrong id falls back to the API; once a run used the API, later switches in
      it go straight to the API.
    - **Safety net:** after a switch, `planFor` is given `guardFrom` (the branch and `/myself` before the
      switch), so requirements met in the outfit worn before stay guarded. A stat or hit outfit is switched
      back when the action is locked or missing in it, or when the best chance reachable from it (the
      plan's `after` if it changes something, else the shown chance) is below the chance before. Any
      switched-to outfit (a store too) is switched back when the re-read after the swaps shows the action
      locked. A switch-back sets the one-shot sessionStorage flag `fl-ux-equip-calc`, so the next press on
      that branch runs the plain calculation; a failed switch-back keeps the undo record and sets no flag.
    - **Unsaved changes:** the button asks for a second tap before any switch
      (`wrap.dataset.flUxEoConfirm`).
    - **Look (`eoButtonCss`):** the button sits left of the game's button in `.storylet__buttons` and
      takes the game button's computed shape (`flex:0 0 auto`; the row gets `flex-wrap:wrap` if it had
      none). It always SHOWS left of the game's button with an 8 px gap (`eoPlaceLeftOf`): in a
      reversed flex row or beside a Go floated right it goes after Go in the markup (and floats right too).
      The result panel is the row's next sibling. Undo and Dismiss take the game button's
      height, which may be under 44 px on a phone.
    - **`outfit-emptier`** (`outfitEmptier`): an "Empty outfit" button on Possessions. It is one of the
      game's own round icon buttons, built from the captured star/edit/save markup
      (`button.buttonlet-container` > `span.buttonlet.fa-stack.fa-lg.buttonlet-enabled` > `fa-circle` +
      `fa-trash` + a visually hidden "Empty outfit"), placed right after the game's last button beside the
      dropdown; rename mode (no game buttons) removes it. The result line sits under the whole
      `.outfit-controls` box, outside its grid (a full-size text button there broke the layout, reported
      2026-11-24). It unequips through the API, one call at a time, then reloads the page once: a click
      makes the game refetch `/plan` and the 350 KB `/myself` after every item (about 1.2 s each), an
      API unequip takes about 0.2 s. Temps only are saved (a keyed one is renamed to a free
      name first). The result is kept in sessionStorage `fl-ux-empty-result` across the reload. R3.5
      deviation: the reason shows on tap; the button is never disabled in advance. No Undo for it.
    - **"Empty all temp outfits"** (3.16, same `outfit-emptier` switch): a round icon built like the trash can, but
      red with a warning sign (asked 2026-12-26), right-aligned on its own line under the outfit box, first
      in `EMPTY_CLASS`. Not in the game's row: on a phone four icons already cut the dropdown to "Nigh…". The first tap only reads (`planEmptyAll`), lists the temps and asks; it warns when the
      worn non-temp outfit has unsaved changes, which the first switch drops. "Yes" runs `runEmptyAll`: per
      temp `POST /outfit/change`, a fresh `/myself` that must show it selected (`/outfit/save` names no
      outfit, so a missed switch would save over another one), unequip, rename if keyed, save; then the
      first outfit is selected again and the page reloads once. The first failure stops the run. No Undo.
      **Not verified in-game.**
