# Fallen London: architecture

The single-page app, selectors, what the scripts share, the tab reader, badge and panel plumbing, `carouselRatings`, faction results.

> Split out of [`AGENTS.md`](../../../AGENTS.md) on 2026-12-13, word for word. "Above", "below" and "this file" may
> refer to text that now sits in a neighbouring file; search `docs/dev/` for the name.

**Fallen London** is a different animal from the other two: a **single-page React app**.
There are no per-page URLs to `@match` — everything happens under `fallenlondon.com/*`, and
the game swaps storylets, branches and results into the DOM client-side without any page
navigation. Two consequences:

- A one-shot `document-idle` pass (the KoL/TH model) misses anything drawn after load.
  Scripts must re-scan on DOM changes — see `wiki-links.js`, which runs once and then on a
  debounced `MutationObserver(document.body, {childList, subtree})`, relying on a per-element
  `data-*` flag to stay idempotent across the repeated passes. The flag holds the name the "W" was
  drawn for (since 0.11): React rewrites the same `<h1>` when an option leads from one opened storylet
  into the next, which wipes the badge but not the flag.
- `wiki-links.js`'s selectors are verified against real HTML. The wiki-link helper is confirmed
  (the wiki is MediaWiki behind Anubis, which challenges `Special:Search` at difficulty 6 -- a
  wait of many seconds -- but lets `/wiki/Title` and `api.php` through). So links go straight to
  `/wiki/Title`, and `resolveWikiLinks()` asks `api.php?action=query&titles=...&redirects=1` which
  names are not pages and re-points only those at the `Special:Search?...&go=Go` fallback. The
  block (`wikiHref`, `wikiSearchHref`, `wikiTag`, `resolveWikiLinks`) is duplicated in
  `wiki-links.js`, `choice-helper.js` and `ux-enhancers.js`; keep the three identical, and never
  build a bare `Special:Search` link. A storylet title shows up three ways, all badged: in a list
  it's `<h2 class="... storylet__heading">` inside `.media.storylet`; atop an opened storylet it's
  `<h1 class="... storylet-root__heading">` inside `.media--root`; and each opportunity card in hand,
  which has two layouts. In the compact (small-media) layout the card title is a bare
  `<h2 class="media__heading ...">` reached by scoping `.hand .small-card__body .media__heading`
  (the bare `.media__heading` alone would also hit the "Opportunity deck" label and storylet
  headings, so the `.hand` scope is what keeps it to in-hand cards). In the full-width layout the
  card is image-only with no heading — the title lives solely in `.hand__image`'s `alt`/`aria-label`
  — so it's handled by a separate `linkHandCards()` that reads that attribute and overlays a badge in
  the card corner (rather than the text-append path). The text selectors that go through `addBadge`
  live in one `TITLE_SELECTORS` array. Two things are deliberately NOT matched: the unscoped
  `.media__heading` (reused all over the SPA — would over-badge), and `.branch__title`, the per-choice
  titles inside an opened storylet (they're choices, not articles — left unlinked by request).
- **Two FL scripts share one feature-registry design, and they were one file until
  `ux-enhancers.js` 3.0** (split 2026-09-13, on request). `ux-enhancers.js` is the grab-bag of
  quality-of-life tweaks — the `launcher`, the **Factions** panel and its "use" button — and
  `choice-helper.js` is **advice on what storylets and cards do**: every rating badge
  (`spite-card-ratings`, `zee-card-ratings`, the `fotz-*` features, `port-carnelian`,
  `scientific-voyages`, `university-laboratory`, `arbor`, `lb-industries`, `menace-eradication`,
  `vertiginous-horticulture`, `forgotten-quarter`, `cat-and-mouse`, `season-in-soup`,
  `long-dead-god`, `engaged-in-a-case`, `sunken-embassy`, `law-furnace`, `prelapsarian-museum`,
  `on-a-heist`, `spider-symposium`, `short-stories`, `flash-lays`, `social-actions`,
  `cave-of-the-nadir`, `empress-court`, `breeding-monsters`, `mahogany-hall`, `master-classes`,
  `sixth-coil`, `rat-market`, `boxful-of-intrigue`, `underclay`, `hunting-bees`,
  `featuring-tales-university`, `term-passing`, `trade-in-reputations`, `savage-cobbles`,
  `publishing-newspaper`, `war-of-assassins`, `wars-of-illusion`, `foreign-posting`, `temple-club`)
  and the reference panel built on each one's table (Zailing, Port Carnelian, Scientific Voyages,
  Fruits of the Zee, University Laboratory; `arbor` and the carousels have none, by request). The rule that decided where each thing
  went: **a panel goes where its table's badge goes**, because the two are one transcription. The
  Factions panel's `!` pips stayed in UX Enhancers — they are about your possessions, not about
  a storylet. The in-page dive-depth control went with the badges it exists to feed.
  Both are the counterpart of `KingdomOfLoathing/ux-enhancers.js` —
  but note **what a feature is scoped by differs**. KoL is server-rendered, so each of its
  features declares the `.php` path it belongs to and runs once; FL has one URL and no
  navigation, so a feature here is scoped by *the markup it finds* and is re-run on the debounced
  observer. Adding one: write an idempotent `run()` that bails when its markup is absent, add a
  `{ name, run }` entry to `FEATURES`, and give it **its own badge class and dataset flag** so
  two features can decorate the same element without fighting over one flag.
  The whole procedure for adding a badge feature — where a badge may go, how to source and shape
  the table, which of the three gate strengths the evidence entitles you to, the tests, and the
  other suites that break the moment you touch the registry — is a skill:
  `.claude/skills/adding-fallen-london-features/SKILL.md`, with a `check.mjs` beside it that
  audits `choice-helper.js`'s wiring. The step before it — turning a linked wiki guide into
  choices and a plan — is `.claude/skills/planning-a-fallen-london-guide-feature/SKILL.md`, with
  batch wiki fetch/extract scripts; its one fixed rule is that **whether a guide gets a panel
  behind ⚙ UX is always the user's decision**, asked as its own question.
  **What the two share, and how.** A userscript has no imports, so every helper both need — `h`,
  `wikiLink`, `normalizeName`/`itemKey`, `UI`/`TH`/`TD`, the Myself and Possessions scrapes,
  `loadCache`/`saveCache`, `loadInFrame`, the auto-refresh toggle — is **carried in both files,
  byte for byte**, and `fl-shared-helpers.test.mjs` fails on any declaration the two have in
  common that has drifted, bar a short list that differs on purpose and says why. Fix a shared
  helper in both files or that test tells you. What they share at **run time** goes through the
  page, since both are `@grant none` and so see the page's own `window`:
  - **`window.__flUxPanels`** (`PANEL_REGISTRY`). Choice Helper pushes its `PANELS` onto it at
    load; UX Enhancers' menu lists its own `PANELS` and then the registry's, **re-synced every
    time the menu opens**, so which script loads first does not matter. Without UX Enhancers the
    badges all still work and the panels have no menu to be in.
  - **`fl-ux-shared-frame`** (`FRAME_EVENT`). A background refresh boots the whole SPA in a hidden
    frame, and before the split one boot of `/myself` banked the Factions, festival and Port
    Carnelian numbers together. Each script runs its own copy of the tab reader (next item), which
    banks only its own features — and `shareFrame` hands the frame's document to the other script
    from inside `extract`, the only moment it still exists (the listener runs synchronously, before
    `loadInFrame` removes the frame). The other script banks it through `bankSharedFrame` for every
    feature of its own that wants that tab and redraws its open panel; `fl-ux-tabs` (below) then
    says the tab was just read, so its own automatic refresh has nothing to do. `SCRIPT_ID` is how
    a script ignores its own event.
  - **The tab reader** (Choice Helper 1.87, UX Enhancers 3.11; "shared: reading the tabs",
    byte-identical in both files). One engine for everything read off a tab, replacing a
    `refreshBackgroundState` per script that listed every feature's bank function by hand (and a
    separate `refreshAgents` only Hallowmas called). A **source** is a tab —
    `tabSource(id, { path, read, loaded, sig, fresh, retry })`; both scripts register `myself` and
    `possessions` in the shared block, Choice Helper adds `agents`. A feature **wants** a source —
    `wantTab(id, bank, failed)`, written beside the feature's own bank function — and `bank(got)` is
    handed every reading of that tab, however it was taken. `captureTabs` (the `tab-capture` feature,
    first in each `FEATURES`, no switch) banks a tab when its `sig` changes and redraws the open panel
    then, and again when the tab goes off screen so "live" turns into an age: **this is what makes
    walking onto Myself or Possessions with a panel open update the panel** (before 1.87 the tab was
    banked and the panel kept the old reading until reopened). `refreshTabs(force)` reads each wanted
    tab off the page if it is on screen, else loads it in a hidden frame, sequentially, in
    registration order (Myself, Possessions, Agents); `force` (every Refresh button, through
    `refreshTabsNow`) loads them all, an automatic refresh only those `tabDue` — not read within
    `fresh` and not tried within `retry`, both a minute for Myself and Possessions and an hour for
    Agents (`AGENTS_FRESH_MS` / `AGENTS_RETRY_MS`: otherwise every automatic refresh would boot a
    third SPA for one panel's question). The read and tried times are in `fl-ux-tabs`, shared by both
    scripts, and a load marks its tab tried **before** it starts, so the other script does not load the
    same tab at the same moment. A refresh is a **queue** (`tabQueue`, `tabLoading`; Choice Helper 1.88,
    UX Enhancers 3.12): each tab is banked and the panel redrawn the moment it lands, a Refresh pressed
    mid-run adds what is not already queued or loading to the same run, and **walking onto a tab the
    refresh has queued or is loading takes it out** — `captureTabs` drops it from the queue, or calls the
    `stop()` that `loadInFrame`'s new `control` argument hands back, and the run goes straight on to
    the next tab; a stopped frame is not a failed read. A panel takes part with
    `autoRefreshTabs(ctx, stale, tabs)` in its render — which is also what registers it as the panel to
    redraw (`watchTabs`) — and `tabs` names what it shows: its answer (`tabPending`) is true only while
    one of those is still on its way, so a panel that reads Myself stops saying "Refreshing…" and
    offers Refresh again as soon as Myself is in, while the Agents tab is still loading for
    Hallowmas. (Reported after 1.87: the Myself figures were already banked as they landed, but every
    panel kept saying "Refreshing…", with its button disabled, until Agents had finished or timed out.)
    `tabsChanged` defers the
    redraw and a `schedule()` to a microtask, so a capture mid-scan does not rebuild the panel under
    it. A new feature that reads a tab adds one `wantTab` call, and nothing else: no list to extend.
    `tests/fl-tab-reading.test.mjs` pins it. A redraw rebuilds the panel body, so a filter typed into
    a panel's search box is lost when a reading lands — as it always was when a refresh landed.
  - **The launcher's ids** (`fl-ux-launcher`, `fl-ux-launcher-button`). The depth control docks
    behind the button by finding it by id (`launcherDockHost`). A **cross-file contract**: change
    them in both scripts or not at all.
  **The shared show/hide switches** are a third thing all three FL scripts co-own, and the
  counterpart of KoL's `tm-kol-ui-settings`. Each carries a copy of the code between
  `// --- BEGIN tm-fl-ui-settings` and `// --- END tm-fl-ui-settings ---`; the copies must stay
  **byte-identical** (`tests/fl-ui-settings.test.mjs` checks it). Settings live in `localStorage`
  key `tm-fl-hidden-ui` as `{ "<scriptId>.<featureId>": true }` (script ids `wiki`, `ux`, `choice`,
  `menu`), hidden-only, and each script lists what it can switch in `window.__flUiFeatures`. A
  `FEATURES` entry with a `group` is switchable; `scan` skips it when hidden, `keep()` still
  runs, and `off()` removes what it drew. Badges need no `off`: `attachBadge` records the feature
  that drew each one. **A new `choice-helper.js` feature must be filed in `FEATURE_GROUPS`**, or
  `fl-ui-settings.test.mjs` fails. Contract: `okf/fallen-london/hide-ui-settings.md`.
  Storage keys and badge classes kept their `fl-ux-` names through the split on purpose: a
  returning player's caches are still found under the keys they were banked with, and nothing
  about a class name is visible to anyone.
  Shared plumbing in `choice-helper.js` worth reusing rather than re-deriving: `makeBadge`/`attachBadge` (badge
  described as a pure `{text, color, title}` spec, drawn by shared code), `headingName`, and
  `eachCardName`, which walks all three shapes an opportunity card's name takes. Those three
  selectors (`.hand__card-container` + `.hand__image`'s `alt`, `.hand .small-card__body
  .media__heading`, `.storylet-root__heading`) are **shared with `wiki-links.js`**, so the two
  files rise and fall together — if a selector moves, fix it in both.
  Three things about the badge plumbing are deliberate and load-bearing. **A badge sits beside a
  heading, never inside it**, because `wiki-links.js` derives its wiki title from the heading's
  `textContent`; conversely `headingName()` skips `.fl-wiki-link` children and anything carrying
  the shared `.fl-ux-badge` class, so a heading already wearing a "W" (or another feature's
  badge) still reads as the plain name. That pair is what makes the two scripts load-order
  independent, and `wiki-links.js` owns a card's **top-right** corner while this one takes the
  top-left. **`attachBadge`'s flag stores the value it drew for, not a boolean**: React reuses a
  `.hand__card-container` node for the next card when you play one, so a boolean would leave the
  old card's badge on the new card — a changed value redraws, and a `null` spec clears it.
  **An `'after'` badge is cleared by walking the whole run of badges following the host**, not
  just `nextElementSibling` (2026-09-09, with `port-carnelian`). Two features can now badge one
  heading — `fotz-supplication` and `port-carnelian` both walk `.branch__title` — and since
  `host.after()` inserts *immediately* after the host, the badge drawn second ends up nearer the
  heading than the one drawn first. Checking only the immediate sibling then fails to find the
  feature's own stale badge and leaves two of them behind on a reused node. The walk stops at the
  first non-badge sibling and removes only the one carrying that feature's class, so clearing one
  feature's badge still never touches the other's. `choice-port-carnelian.test.mjs` pins all three of
  those, and the stale-badge one fails against the old single-sibling check.
  **The `title` also opens on tap** (added 2026-09-04, on a report that it was unreachable on a
  phone). A badge's whole argument lives in its `title`, and on a touch screen a `title` is
  invisible: there is no hover, and a long press raises the text-selection menu instead — so on
  a phone the challenges, the option lists and the Sights bands simply were not readable.
  `makeBadge` therefore keeps `title` for the desktop hover and *also* binds a tap that opens
  the same text as a fixed, `pre-wrap` panel (`showTip`/`hideTip`, one `#fl-ux-tip` at a time,
  placed under the badge or above it when the bottom of the screen is nearer). Three things
  there are load-bearing. **The tap must not reach the card**: on the wide hand layout the badge
  is positioned over `.hand__card-container`, and a click that got through *plays the card* — an
  action spent for good on a tap meant to read a tooltip — so `click` is stopped and defaulted
  and `pointerdown`/`mousedown`/`touchstart` are stopped too (passively; they only ever stop
  propagation), which works because React listens at its own root rather than on the node.
  **The dismissal handler is capture-phase and exempts badges**, or it would clear `tipAnchor`
  before the badge's own handler could see that the tip being opened is the one already open,
  and a second tap on the same badge could never close it. **That stopped propagation is also
  why the launcher's outside-click handler is capture-phase**: on the bubble it never saw a
  badge tap at all, so the menu stayed open behind one. `pruneTip` runs at the top of `scan` so
  a panel whose badge React has since re-rendered away goes with it rather than hanging over an
  unrelated card, and a scroll or resize closes it rather than chasing the anchor.
  **Both dismissal handlers must also ignore events from inside the panel itself** (fixed
  2026-09-16, on a report that the panel closed the moment it was clicked or scrolled). The
  panel is `overflow:auto` under a 60vh cap, so any tooltip longer than that has to be scrolled
  to be read — and the capture-phase `click` exempted only badges while the `scroll` listener
  was capture-phase on `window`, which sees a scroll in *any* container. So the panel's own
  scrollbar click and its own scrolling both closed it, and every long tooltip was unreadable
  past the cap. `fromTip(e)` — `e.target.closest('#' + TIP_ID)` — now guards both; page scroll,
  resize, Escape and an outside click still dismiss. `overscroll-behavior:contain` on the panel
  stops a wheel or drag that reaches the END of it from chaining into the page, since that
  would scroll the page and close it. `fl-badge-tip.test.mjs` is the regression test. **Confirmed
  in-game by the author on 2026-09-04**, phone included — so, unusually for this repo, the
  placement and the swallowed tap are known to work rather than merely reasoned about.
  A feature that wants a screen rather than a decoration registers a **panel** instead: the
  `launcher` feature mounts a "⚙ UX" button whose menu is built from UX Enhancers' own `PANELS`
  registry followed by whatever `choice-helper.js` has put on `window.__flUxPanels`
  (`{ id, icon, label, group, hint, render }`, `render(ctx)` called fresh on every open so a live panel
  never has to invalidate a cache). A menu entry needs an `id` and a `render`; a registry entry
  whose `id` the menu already holds is not listed twice. **The menu is grouped** (added 2026-10-14,
  `MENU_GROUPS`, `menuGroups`): a heading each for General (Factions, Zailing, Economy), Activities
  (Port Carnelian, Scientific Voyages, University Laboratory, Bone Market, Spending Secrets, Philosofruits) and
  Seasonal (Fruits of the Zee, Hallowmas); a panel with no or an unknown `group` goes under Other,
  and Settings stays last on its own. Entries stand two to a row and the menu scrolls inside the room
  beside the button (2026-12-20, UX Enhancers 3.15), since one to a row had outgrown the window. A Seasonal panel the player has **marked running** lifts out
  of its group to the top, under "In season". The mark is manual (changed 2026-10-17, UX Enhancers
  3.8): Settings opens with a "Festivals running" box, one "<label> is running" checkbox per
  Seasonal panel, all off by default, stored as an id list in `localStorage`
  (`fl-ux-running-festivals`, `runningFestivals` / `setFestivalRunning`). It replaced a per-panel
  date window, because festival dates shift every year (2026's Hallowmas opened days after its
  window did) and the game's own switch is a world quality no page shows. The box is UX
  Enhancers' own (`renderSettingsPanel` wraps the shared view), so the Account page's copy of the
  settings goes without it. **Not verified in-game:** the group headings' and the festivals box's
  look on a phone.
  Every panel's sticky header carries a **fullscreen** button beside its close button, and the
  choice is **remembered** in `localStorage` (`fl-ux-panel-fullscreen`), so a long panel opens at
  full size every time rather than needing the button pressed again (added 2026-09-06). The
  popover is sized to hang off the launcher button, which is right for a lookup table and wrong
  for the festival checklist — several screens of it in a 660px box. Two things there are
  load-bearing. Fullscreen is **`position:fixed`, not a move in the DOM**: the launcher root is
  itself fixed and carries no transform or filter, so a fixed child is measured against the
  viewport and steps out of the root's flex column on its own, leaving the docked button, the
  menu and the placement code untouched. And the two shapes are **one style patch each**
  (`PANEL_FULLSCREEN_CSS` / `PANEL_WINDOWED_CSS`) rather than a set of ad-hoc assignments, so
  every property fullscreen sets is given a value again on the way back — the three exceptions
  are `margin`/`maxWidth`/`maxHeight`, which `applyLauncherStack` owns and re-applies on the next
  placement, and which it now **skips while fullscreen** or the 660px cap would go straight back
  on. A test pins that key coverage, since a property added to one patch and not the other leaves
  the panel stuck half-fullscreen.

  `lb-industries`, `menace-eradication` and `vertiginous-horticulture` (2026-09-14, no panels, by
  request) are three early carousels that deal no opportunity cards, and they stand on one shared
  piece of plumbing, **`carouselRatings`**: each feature hands it its storylet names, a
  `carouselIndex` of its option table and two pure spec functions, and it badges every storylet
  heading the feature has a summary for, plus the options of the feature's storylet that is **open**
  (`.storylet-root__heading`) — looked up only within that storylet (`carouselLookup`), never by name
  alone, since *Make bobbins*, *Stalk silently* and *Treat the soil* could be anywhere. Wiki titles
  with the placeholders `(growth)`, `(growth type)` or `(work leader)` match any words in that place
  (`carouselMatcher`), because the game fills them in ("Water your mandrakes"); no other bracket
  does. A figure after `?` is what a **failure takes back**, shown only when it takes progress away;
  `▼` uses something up. Arbor predates the plumbing and keeps its own.

  **Faction results are always on the badge, after it** (2026-09-17, on request, and step 5 of the
  adding-fallen-london-features skill). Any `Renown:` or `Favours:` an option gives or takes is a
  row field `factions: [[quality, change], ...]`, and every feature's badge text is
  `withFactions(core, e)` — the feature's own badge, then ` · Favours: Society +1` and so on
  (`factionText`; a change may be a number, a `[lo, hi]` range or a word like `−all`). They are never
  in the tooltip alone and never folded into a payout tag: Boxful's `+ Criminals favour`, Master-Classes'
  `Rubbery Favour ×1`, Mahogany Hall's `Tomb-Colonies ×1` and `2 factions`, Nadir's `Favours ×3` and
  `Revolutionaries ×7`, Breeding Monsters' `+ Hell` and the Temple Club's `Society Favour →` all moved
  out of the core text. Tables that transcribe a payout as one list of pairs split it with
  `splitFactions`. Port Carnelian computes its ending's Favours from the purse
  (`pcCashFactions`): none at the cap, `+1?` when the cap is unread, and `❖` stays as the 0-Echo
  mark. A *Favour in High Places* is an item, not a faction, and a Renown in `needs` is a
  requirement, not a result — neither goes there. Every suite whose table has faction rows pins them.

- **The Agents tab (`/agents`)** is read by Choice Helper's `readAgents` (captured 2026-10-21; the whole
  structure is in `okf/fallen-london/agents-tab.md`). Agents are not items and carry no `data-quality-id`, so
  this tab is the only place that lists them. `#agents` holds `.agents-header` (whose `N/M Active Plots` span is
  the sign the list is drawn), a react-select filter (`.agent-filter-group`, its value in an emotion-hashed
  `…-singleValue` div: anything but `All` means agents may be hidden), then one `.working-agent` per agent out on
  a plot (name in `span.agent-header`, plot in a `.branch__title`, `146/250: 104 actions before your agent returns`
  in `.working-agent-elapsed-actions`) and one `.free-agent` per agent at home (name in `h2.agent-header`). The
  name element's TAG differs between the two, so select on the class. The plot heading is a `.branch__title`,
  so every option-badging feature walks it (harmlessly: no table holds a plot name), and its name is read with
  `headingName`. Banked in `fl-ux-agents` by `bankAgents`, the `agents` source of the tab reader (captured by
  `tab-capture` when the tab is on screen, `agentsSig`). It is a third SPA boot, so an automatic refresh loads
  it at most once an hour (`AGENTS_FRESH_MS`); a Refresh press loads it every time. A failed read is banked as
  `failedAt` beside the last good one (`bankAgentsFailed`) and retried after an hour.
- **Refreshing the Factions panel: `fetch` does not work, and that is settled.** Fallen London is
  client-rendered — `GET /myself` returns a ~4.7KB shell whose `#root` holds a loading splash and
  no quality list (checked against the live site, not assumed). So the tab reader (`refreshTabs`) uses a
  hidden off-screen **iframe** instead: point it at the route, let the app boot inside it, poll
  `contentDocument` until the markup appears, then read it. It's off-screen rather than
  `display:none` because a `display:none` iframe may skip layout and never run the app. The two
  routes load sequentially (two SPA boots at once is a lot of work), each extractor waits for
  markup that is actually *complete* — a faction quality present, >20 possessions — so a
  half-rendered page can't bank a page of false zeroes, and everything is behind a 20s timeout
  whose failure path is "no refresh", never a wrong number. This is **confirmed working in-game**
  (2026-09-02) — keep every guard regardless; they are what make the failure mode "the panel you
  already had" rather than a wrong number.
  Both scripts carry **`@noframes`** (and so does the loader), so neither boots a second copy of
  itself inside that iframe. Auto-refresh is on by default, throttled by `stateIsFresh` (skip if
  under a minute old), and switchable off in the panel — `fl-ux-auto-refresh`. Panels get a
  `ctx.rerender()` that rebuilds only the body, so a refresh landing doesn't flicker the header
  or lose scroll position.

## Item names and HTML in names

- **An item name from the wiki is not the item name in the game.** Every table in
  `FallenLondon/choice-helper.js` and `FallenLondon/ux-enhancers.js` takes an item's name from
  its **wiki page title**, which keeps the leading
  article — *A Faceted Decanter of Drownie Effluvia*, *An Inquisitive Lamp-cat*, *The Seal of
  St Joshua*. Fallen London's own Possessions `aria-label` **drops it**: the captured markup
  reads `Scrimshander Carving Knife`, not *A Scrimshander Carving Knife*. Compare the two with
  `normalizeName` and they are different items, which is exactly the bug reported 2026-09-10 —
  the checklist called a Decanter missing that was in the player's hold.
  Use **`itemKey`**, not `normalizeName`, anywhere an item name meets the possessions map. It
  is `normalizeName` plus a leading `a`/`an`/`the`, and it is applied on **both** sides — the
  map is keyed by it and every lookup goes through it — so it does not matter which side
  carries the article. It never reduces a name to nothing, so an item called *The* keeps its
  name.
  `normalizeName` stays as it was for **card and storylet** names, where a leading "A" is part
  of a title the game and the wiki agree on (*A Reef of Wrecks*) and dropping it would only
  invite a collision. Both the Fruits of the Zee and factions suites pin that no two names in
  their tables collapse onto each other under `itemKey`; add the same check to a new table.
  A change to the key means the two item caches must be **version-bumped** (`ITEMS_KEY`,
  `COUNTS_KEY`, now `v: 2`), or a returning player reads a cache filed under keys nothing
  looks up any more.
- **Never match game text by case.** The tables take names from the wiki, and the game's capitals differ: Myself says
  *Putting the Pieces Together: The Taste of Lacre*, the wiki *the Taste of Lacre*, and an exact lookup read a level of 9
  as 0 (reported 2026-12-15). Use `sameName(a, b)` for two names and `qualityIn(scan, name)` for a quality off a
  `readQualities()` scan; both are shared helpers, carried in both scripts. A pass over all lookups that day moved the
  remaining exact ones over: every Myself read, the cards of the High Sancta, Moon-Miser Herding, the Sous Catacombs and
  Upon a Red Stage, the Agents filter and the Airs outcome line. **Left exact on purpose:** an outfit's name in the
  equipment optimizer (the player's own words, compared with the game's own list), the API's enum values
  (`BasicAbility`, `Unlocked`) and the wiki's page titles. `fl-name-matching.test.mjs` fails on a new `values.get`.
- **Fallen London writes HTML into the names it hands you**, so `normalizeName` strips tags
  (`TAG_RE`) before it squashes anything. A festival ship's Possessions label italicises its
  class: the attribute holds `&lt;i&gt;Obstinate&lt;/i&gt;-class Cruiser`, the HTML parser
  decodes it, and `getAttribute` returns real tags. Squashing that does not remove them, it
  **dissolves** them — the brackets and slash go, their letters stay behind as words, and
  `<i>Obstinate</i>-class Cruiser` keys as `i obstinate i class cruiser`. A ship the player was
  wearing read as un-owned (reported 2026-09-10, with the capture). Only a real `</?tag …>` is
  taken, never any pair of angle brackets, so prose containing `a < b > c` keeps its words.
  The corollary for any new scrape: **never hand a raw attribute to a matcher and assume it is
  text.** It is whatever the game decided to put there.
