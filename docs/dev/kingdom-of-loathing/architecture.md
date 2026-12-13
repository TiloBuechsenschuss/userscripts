# Kingdom of Loathing: architecture

Frames, `pwd`, `choice.php`, the shared menu button row and hide-UI switches, and which script hosts what.

> Split out of [`AGENTS.md`](../../../AGENTS.md) on 2026-12-13, word for word. "Above", "below" and "this file" may
> refer to text that now sits in a neighbouring file; search `docs/dev/` for the name.

**Kingdom of Loathing** is **frameset-based**. The UI is split across `topmenu`/`awesomemenu`,
`charpane`, and `mainpane` frames. Two things follow:

- State you need may live in a *sibling frame* — see `iotm.js` `getPwd()`, which probes
  inputs, page globals, links, `top.frames['charpane']`, and inline script text in turn.
- Any action-triggering request needs the player's **`pwd` hash** appended; without it the
  server rejects the request. Navigate `top.frames['mainpane']` to show results, or `fetch`
  with `credentials: 'same-origin'` to fire silently.
- **`choice.php` is shared by every choice adventure.** A script matching it must identify the
  specific choice before injecting anything — gate on the hidden `whichchoice` value (e.g.
  `iotm.js` only acts when `input[name="whichchoice"][value="1588"]`, the Eternity Codpiece
  decoration screen, is present). `iotm.js` also shows the pattern for applying several
  form submissions in one go: replay each slot's `Replace` form as a sequential
  `fetch(... credentials:'same-origin')` POST, then `location.reload()` once so the server stays
  authoritative about item availability rather than trusting the stale page. Because those POSTs
  are what *change* availability, a multi-step action must not pre-filter its plan against the
  page (a gem mounted in the wrong slot looks unavailable everywhere else); `planMrStore` instead
  emits a removal phase first, then the mounts. Only the Replace option (`option=1`) is hardcoded
  — the remove action's option value and fields are read off the slot's own form and replayed. Named gem setups
  are persisted in `localStorage` under `tm-codpiece-setups`. Gems are bucketed into the panel's
  filter categories by **matching text in the `<option>` label**, never by item ID; the Mr. Store
  (IotM) bucket therefore matches each gem by its item name *or* its enchantment, since it isn't
  verified in-game which of the two KoL renders there.
- **Driving a page's own widget: click it, do not write its inputs.** The Hell's Bell Choir
  workshed (`iotm.js`, choice 1643) keeps its arrangement in a closure variable and only copies it
  into the hidden `#hbvalue` input when its own `render()` runs, so setting `#hbvalue` would
  desync the bells, the lock-in label and what is submitted. The planner instead calls `.click()`
  on the `.hbbell` buttons that differ (`hbClicks`), which runs the page's own toggle. It never
  submits; the player presses "Lock in". Page facts: `okf/kingdom-of-loathing/hells-bells.md`.
- **The shared menu button row** (`#tm-kol-menu-btns`) is a piece of markup two scripts
  co-own: `daily-checklist.js`, `iotm.js` and (for the settings gear, `order:3`) `quest-helper.js`
  each carry an identical copy of `getButtonRow()`,
  and whichever runs first creates it. Each button claims a fixed slot with CSS **`order`**
  (checklist 1, IotM 2), which is what makes the left-to-right arrangement independent of load
  order. The container is a plain flex row, which is what the menu frame has room for — two
  buttons side by side. The copies must stay byte-identical: edit one and the layout starts
  depending on which script loaded first. Each also has a text-mode-topmenu fallback
  that inserts its button after the other's (by id) or after the plain `edit` link when
  `#fixedawesome` isn't there at all.
  **The menu frame is small, and it filled up.** A third and fourth button ran off its right
  edge, and stacking them into a 2x2 block only traded that for a row too tall for the frame, so
  `auto-combat.js` and `quest-helper.js` moved theirs to the **charpane** instead, each under
  the sidebar block it belongs to — Auto under Last Adventure, Mer-kin under Current Quest.
  Both hang off KoL's own markup, taken from KoLmafia's charpane fixtures
  (`test_charpane_basic.html` / `test_charpane_compact.html`), and both cover the *compact*
  and *expanded* panes, which are laid out differently: the quest block is `#nudgeblock` in
  both, but "Last Adventure:" is its own `<center>` only in the expanded pane — compact hangs
  the zone off the stats table's `Adv:` row in a `#lastadvmenu` hover menu, so the button goes
  after that table instead. Every placement falls through to a last resort that always works,
  because an unrecognised charpane should still get a usable button rather than none. Note the
  charpane is **rebuilt on most turns**, so a charpane button must be re-injected on every load
  (the id guard makes that a no-op) and must own no state.

- **The shared hide-UI switches** are a second piece of markup/code several scripts co-own.
  `iotm.js` and `quest-helper.js` each carry a copy of the block between
  `// --- BEGIN tm-kol-ui-settings` and `// --- END tm-kol-ui-settings ---`; the copies must stay
  **byte-identical** (`tests/kol-ui-settings.test.mjs` checks it, and the three `getButtonRow()`
  copies it depends on). Settings live in `localStorage` key `tm-kol-hidden-ui` as
  `{ "<scriptId>.<featureId>": true }` — only *hidden* features are stored, so a new feature
  defaults to shown — shared across characters. `account.php` gets one `#tm-kol-settings` panel
  (first script to run creates it, the rest add a fieldset by id) and the menu row gets one
  `#tm-kol-settings-btn` gear (`order:3`). A switch flipped on account.php reaches the menu and
  charpane frames through the `storage` event, so they update without a reload. To add a script:
  paste the block, call `kolUiSettingsSection` on `account.php` and `kolUiSettingsGear` in the
  menu (plus a `getButtonRow()` copy), and gate each piece of UI on `kolUiHidden`. Hiding must hide
  UI only, never bookkeeping (quest-helper's clue harvest keeps running). The panel is appended
  as the last child of `account.php`'s body (below KoL's own settings), and the script scrolls to it
  itself when the URL hash is `#tm-kol-settings`.
- **KoL has been consolidated down to nine scripts.** There is no module system here — a
  `.js` file is a self-contained IIFE — so the only way two features can share a helper is to
  live in the same file. Eight standalone scripts were folded into three hosts. Do not split
  them back apart, and when you touch one, check whether the shared piece is what you are
  actually changing. The procedure for doing either direction is a skill:
  `.claude/skills/merging-userscripts/SKILL.md`.
  - `ux-enhancers.js` — the big one, and now **most of KoL by page count**: eleven features
    over thirteen pages. It absorbed `sell-sort.js`, `boss-aggro-warn.js`, `wiki-links.js`,
    `equip-optimize.js` (which had already taken `inventory-collapse.js`) and
    `charpane-heal.js` (which had already taken `skills-cast-max.js`). See its own entry below
    for what that means for the registry.
  - `auto-mine.js` — the engine/advisor **and** the mine tile highlight (was
    `mine-sparkle-highlight.js`). The two are gated *separately* and that is the point: the
    advisor and its Start button need mine 6 and a readable grid, the highlight commits nothing
    and runs on `mining.php` and `mine.php` alike. So the highlight keeps its own detection (a
    sparkle is an `<img>` whose `src` or `alt` says so, inside an `<a href="mining.php...">`)
    rather than borrowing `readTilesFromDoc`, which needs KoL's `alt='<Name> (col,row)'` grid
    labels. The highlight paints the `<img>`; `paintAdvice` paints the `<td>` — different
    elements, so the route and target stay legible on top of the highlight.
  - `iotm.js` and `daily-checklist.js` were considered and deliberately **left as two files**,
    so the co-owned `#tm-kol-menu-btns` row above stays exactly as documented: two
    `getButtonRow()` copies that must not drift, and CSS `order` rather than DOM order.

  Absorbed files were **deleted**, not stubbed, and dropped from
  `all-in-one/kingdom-of-loathing.js`'s `@require` list. Anyone who installed one standalone
  keeps their last-fetched copy running until they remove it, so every absorbed feature keeps
  the element id it guarded on and is harmless if a stale copy is also present. README's
  **"Merged / removed scripts"** table is where a user finds out where their script went; every
  removal adds a row.
