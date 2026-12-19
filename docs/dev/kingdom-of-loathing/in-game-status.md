# Kingdom of Loathing: newer features and what is unconfirmed

Features added to `ux-enhancers.js` from 1.25 on, with what has and has not been seen in game.

> Split out of [`AGENTS.md`](../../../AGENTS.md) on 2026-12-13, word for word. "Above", "below" and "this file" may
> refer to text that now sits in a neighbouring file; search `docs/dev/` for the name.

**KoL `ux-enhancers.js` 1.25 added four features** (captures: `ascend.php`, `mallstore.php`,
`shop.php?whichshop=interesting`, all 2026-10-07):

- **Mall store multibuy** (`mallstore.php`). The store page is one `form[name=mallbuy]` with a
  `whichitem` radio per row (`value="<itemId>.<price>"`), so KoL itself buys one item type per
  click. A checkbox and quantity per row plus a "Buy checked" button; each row is turned into an
  `offer` shaped like `parseOfferRow`'s (`parseStoreRow`) and bought with the same `planPurchase` /
  `runPlan`. The only difference is `buyFrom`: an offer with `postFields` replays the form's hidden
  inputs (`pwd`, `whichstore`, `buying`) as a POST with `whichitem` and `quantity` swapped in, rather
  than the mall search's `rel` URL. The reply is a whole page, so the inventory delta is still the
  only thing believed. **A short or unmeasurable row stops the whole basket** — out of Meat or stock
  means buying on is not safe. The page does not say how much of a "Limit 1 / day" has been used, so
  the confirm carries that caveat.
- **Daily shopping list** (`mall.php`). `tm-kol-mall-daily-list` holds `[{ name, qty }]`
  (`cleanDailyList` drops anything else). "Buy list" runs the exact-name search
  (`mallSearchUrl`) per row in the background, parses it with `parseItemTable`, and takes the table
  whose name matches exactly (`pickItemByName` — never the first table, since a wrong item costs
  Meat). One `describeBasket` confirm for the whole list. A row not found is skipped and named, not
  silently dropped.
- **Rare-monster watch list** (`fight.php` + `auto-combat.js` 0.10). See
  `okf/kingdom-of-loathing/rare-monsters.md`. The two scripts carry a byte-identical block
  (`tm-kol-rare-monsters`), pinned by `tests/kol-rare-monsters.test.mjs`. The list is edited under "Userscript settings" on `account.php` (a fieldset `ux-enhancers` in the shared `#tm-kol-settings` panel; this script does not carry the shared block, so it finds the panel by id or builds it alike). Auto Combat checks round 1
  only and stops with the fight left open.
- **Auto-Attack dropdown** (`charpane.php`, ux-enhancers 1.29+). An "AA:" select with account.php's
  Auto-Attack choices. Wiring is KoL's own, **verified** against KoLmafia (`AccountRequest`,
  `AutoAttackCommand`, fixture `test_account_tab_combat.html`): the current value is api.php's
  `flag_config.autoattack` ("0" off, "1" weapon, a skill id, or a `99…` macro id); the list is
  account.php?tab=combat's `select[name=autoattack]`, cached per character in
  `tm-kol-autoattack-options:<name>` for 6 h or until the current value isn't in it; a change is
  POSTed as `am=1&pwd&action=autoattack&value&ajax=1` and then confirmed by re-reading api.php,
  not by the reply. The select sits in a wrapper div **`#tm-charpane-lastadv-tools`** that is a
  contract with `auto-combat.js` (0.12+): whichever script runs first makes it at the
  last-adventure spot, the other joins it (Auto's button always first), so both share a line in
  either load order. Rename that id in both scripts or neither.
  Hideable (1.30): ux-enhancers carries only `kolUiLoad`/`kolUiHidden`/`kolUiSetHidden` of the
  shared hide-UI contract (not the marked block, which needs `getButtonRow()`), listed in
  `UX_HIDEABLE` and drawn as "Show …" checkboxes at the top of its account.php fieldset (now titled
  "KoL UX Enhancers", rare monsters below). The id is `ux-enhancers.autoattack`; the charpane
  listens for `storage` and hides the box or builds it without a reload.
- **Familiar equipment dropdown** (`familiar.php`, ux-enhancers 1.32; the button that came with
  it is gone since 1.33, see below). One generated table, `FAM_EQUIP_MODS` (item id -> KoLmafia's
  `modifiers.txt` string, for every item `items.txt` types as `familiar`, with bookkeeping keys
  dropped), generated at KoLmafia commit `e03570da5c83`; regenerate it, don't hand-edit it. Which
  familiar an item belongs to comes from the page's own `fams` attribute, not from a table.
  **Cross-checked** against the KoL wiki's Familiar Equipment page (its source, 2026-10-30).
  `FAM_EQUIP_NOTE` is hand-written from the wiki: a shortened note for 40 items KoLmafia lists no
  modifier for, shown only when `FAM_EQUIP_MODS` has nothing. The wiki is **wrong** on two
  numbers, checked against the in-game item descriptions (2026-10-30): pewter candlestick is +10
  lbs and penguin-smacking club +15 familiar damage, as KoLmafia has them (the wiki says +5 for
  both).
  **familiar.php** keeps two copies of the item dropdown. `#shower` is the visible
  `select[name=whichitem]` and `#grower` a hidden twin. jQuery-ready copies shower -> grower, and
  the page's `changer()` copies grower -> shower and drops options whose `fams` doesn't name the
  picked familiar. Both copies are by innerHTML, so the feature sorts **both** selects and the order
  and labels survive whichever page step runs after it (checked in a browser with the page's own
  script, the userscript run before jQuery-ready and after load). The label guard is the
  `data-tm-fe` attribute, which is copied along. The option's `name` attribute is broken on an
  apostrophe (`name="Li" l="" businessman=""`), so sorting uses the text.
  **The own-item button is gone** (1.33, on request: the reordering is enough). 1.32 had a
  button above `form[name=famequip]` that equipped the current familiar's own item.
  **The not-owned line** (1.34, `#tm-fam-own-item`, the id the button had) took its place: when
  the current familiar's own item is neither worn nor held, a line above `form[name=famequip]`
  reads "Own item not owned: <name> [mall]", the link being the inventory feature's
  `mallSearchUrl` exact search; an untradeable item reads "(not tradeable)" instead. It brings
  back `FAM_OWN_ITEM` (familiar id -> [item id, name, tradeable], from `familiars.txt` and
  `items.txt`'s `t` access flag; matched the wiki for all 197 familiars on both lists and the
  capture's eight `fams`) and `FAM_OWN_ALT` (either pet rock disguise, both untradeable; the line
  names both). Worn comes from api.php `status` (`familiar`, `equipment.familiarequip`), held from
  the page's own dropdowns (the union of `#shower` and `#grower`, which list every piece of
  familiar equipment in the inventory). Either unreadable means no line, never "not owned" on a
  guess. **Not yet run in the live game** (the dropdown included).
- **Ascension checklist** (`ascend.php`). One `form[name=ascend]` (an Ascend button plus the
  "confirm" and "seriously" checkboxes); a panel goes above it and a `submit` listener asks while a
  line is open. Coins are counted by *name* off the inventory tabs (`inventoryCountByName`) because
  neither the coin shop page nor the wiki gives the coin's item id — **assumed**: that
  `inventory.php?which=3|1|2` renders its items in full (`table.item`, `b.ircm`, `(N)`); an
  unreadable count shows `?`, never "none left". The blood cubic zirconia skills (*BCZ: Create Blood
  Thinner*, *Prepare Spinal Tapas*, *Craft a Pheromone Cocktail* — not Heartstone skills) are cast
  with `runskillz.php`; each cast is sent and a `no|reason` reply stops the loop, but **assumed**:
  that is how a refusal reads on that route. Casts and codpiece gems are manual ticks, kept in
  `tm-kol-ascend-checklist` per character and per `ascensions` count (the day stands in when
  api.php gives none). The codpiece line only links to the decoration screen
  (`inventory.php?action=docodpiece`): that page is choice 1588, and fetching it from here would
  put the player into a choice adventure.
  1.28 added lines for adventures left, stomach and liver room, burning out a Chef-/Bartender-in-the-box
  (furnishings are lost at the Gash; wiki-verified) and the Daily Checklist's unticked tasks (read from
  `tm-kol-daily-checklist`: a list whose `date` is not today counts every live task open). **Verified** against a captured `api.php?what=status` (2026-10-07): `name`, `ascensions`, `adventures`,
  `full` and `drunk` exist (as strings); there is **no maximum** for either, so the room lines use the usual
  limits (15 full, 14 drunk) and say so -- a bigger stomach reads as full too early, which the skip tick covers.
  An unreadable value shows `?` and is never open. Stomach, liver and adventures have a
  "skip" tick for characters who cannot eat or drink. The 14 wiki ultra-rares are rare-monster built-ins,
  so Auto Combat stops for them in every zone mode.

**`standalone/crimbo26-helper.js` 0.1** (2026-12-16) is **confirmed working in game** overall (author, 2026-12-16);
the separate ways a run ends were not reported one by one. Page facts:
`okf/kingdom-of-loathing/crimbo26-labyrinth.md`. The page after "Pick them Up" has not been captured: the
script expects KoL's usual "You acquire" line there and stops the run without one, so if a run
ends with "no item from ..." after a pickup that did work, adjust `parseGains`.
Gem veins (0.3, 2026-12-18) are **not tried in game yet**. Their heading and room names were read from the saved
labyrinth page; the page of a vein itself has not been captured, so its title, button and gem text come from the
wiki. If a run ends with "unexpected page at ..." at a vein, look at `parseVein`.
The "Place filter" box (0.5, 2026-12-19) is **not tried in game yet**.
The map highlighter (0.6) is **confirmed working in game** overall (author, 2026-12-19); single functions were not
reported one by one. Before that it ran in headless Edge on the saved map page with
made-up rooms and stubbed requests: marks line up at every zoom, vanish when a place is spent, and survive a reload.
The room finder and the drops table (0.4, 2026-12-18) are **not tried in game yet**. Rooms come from
`c26acc().fight`, whose shape was read from the saved page; monsters and drops come from the wiki.
