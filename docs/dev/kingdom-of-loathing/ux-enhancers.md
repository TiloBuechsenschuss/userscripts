# Kingdom of Loathing: ux-enhancers.js

The KoL catch-all script: its registry and its features.

> Split out of [`AGENTS.md`](../../../AGENTS.md) on 2026-12-13, word for word. "Above", "below" and "this file" may
> refer to text that now sits in a neighbouring file; search `docs/dev/` for the name.

- `ux-enhancers.js` **is no longer just small tweaks** — it is the KoL catch-all, eleven
  features over thirteen pages, and five former standalone scripts live in it. The registry is
  what makes that survivable, so keep using it: a feature is a `{ name, path, run }` entry and
  nothing runs outside one. Two rules follow from the merges.
  **Everything absorbed became a registry entry, never a top-level statement.** `sell-sort.js`
  was straight-line code that ran on eval; it is wrapped in `sellSort()` now, because code
  spliced in at the top level would sit outside the per-feature try/catch and one throw would
  take the other ten features down with it.
  **One feature is one page.** A script that spanned several became several entries over one
  set of shared helpers — the six `wiki-*` entries, and two each for the inventory and charpane
  pairs — so each page pays only for what it can actually draw, and each half keeps its own
  idempotency guard rather than one bailing and silencing the other.
  Names collided once the scopes merged, and the renames are load-bearing: `bossStatus()`
  returns `{level, equippedIds}` and never throws, `healStatus()` returns `{hp, mp, pwd}` and
  does — same original name, opposite error contract, **do not re-merge them**. Also
  `makeHealButton` (the plain `makeButton` builds a KoL `<input class=button>`),
  `buildEquipOptimizer` (`build` is far too generic here), and `addHealButton`.
  **`#tm-charpane-heal` is a cross-frame API**: `auto-mine.js` reaches into the charpane and
  clicks it when a mining run hits its HP floor. Renaming it silently breaks mining runs.
  **`skillz.php` hides skills that would do nothing right now** — at full HP it leaves out
  Cannelloni Cocoon and the other heals. So the shared sessionStorage copy of that page, most
  often cached at full HP, must never feed the heal button: `runHeal` calls
  `fetchSkillsDoc(true)` to re-read it on every click. The max buttons may keep using the cache.
  Two separate collapse-all implementations live here on purpose — the autosell one mirrors
  KoL's `sellstuff` cookie, the inventory one `inventory`; different cookies and different
  section markup, so they are not interchangeable.
  Historically it was the catch-all for unrelated small tweaks. It's a `FEATURES` registry of
  `{ name, path, run }`, each entry scoped to its own pathname and each `run` wrapped in a
  try/catch so one broken feature can't take the others down — add a tweak as an entry, not as
  a new file, and add its page to `@match`. Two features so far. The Hermit one buys clovers
  one at a time because the page never says how many are left, stopping when a trade stops
  producing an item.
  The other guards **A Beer Garden** on `campground.php`: barley and hops grow 3/day, but the
  fancy bottles and labels — the Let's Brew! currency, and the only reason to wait — don't
  drop at all until **day 2**, and the game asks nothing before a harvest. So the crop gets a
  tooltip with its yield, an outline when it's short of two days, and a `confirm()` on the way
  past. That interception is a **document-level capture listener**, deliberately: a listener
  on the link itself would run *after* any inline `onclick` KoL put there, because handlers at
  the target fire in registration order and the page's own were registered while it parsed.
  Catching it on the way down and calling `stopPropagation()` means the click never reaches
  the link; the confirmed retry is let through by a `data-` flag.
  Days of growth are read from the crop artwork (`beergarden<N>.gif`, N taken as the day) and
  that mapping is **unverified against a live campground** — so every step of the feature
  **fails open**: unreadable number, unrecognised crop or no harvest link and it does nothing
  at all. Keep it that way. A guard that fires on the wrong crop, or blocks a ripe harvest, is
  worse than no guard, and this is the one script here that stands between the player and an
  irreversible click.
  The third feature is **mall bulk buying** on `mall.php`: a `[buy all]` action per store row
  and a "Buy N" row per item that walks stores cheapest-first. It's the only thing in this
  repo that spends **Meat**, which is gone for good, so the rules are stricter than elsewhere.
  No purchase URL is *built*: each store row's `a.buysome` carries a `rel` that is already a
  complete purchase URL ending in `&quantity=` (pwd included), so a purchase is that string
  with a number appended — which is what keeps this working if KoL changes the parameters.
  Two page facts drive the arithmetic and are easy to get wrong: a store's usable amount is
  its stock **capped by its daily limit** (one row in the sample has 555,831 in stock and a
  1/day limit), and a row with **no buy links at all** is how the page renders a store whose
  daily limit you've already used — those are skipped, not planned against. The limit column
  is the one cell with no class of its own, so it's found by content *after* skipping the
  classed cells, or a store named "5 / day deals" would shadow it and silently cap every
  purchase. Runs are strictly sequential (each buy changes stock and Meat), and what was
  bought is **measured from `api.php`, not read out of the purchase response**. That is the
  important bit, and it was learned the hard way: the first version parsed the `ajax=1`
  response for "You acquire", which that response doesn't reliably say, so a completed
  purchase came back as *"Bought nothing — no purchase went through. Your Meat is
  untouched."* — a confident, false claim about someone's Meat. `runPlan` now diffs
  `api.php?what=inventory` (an object of `itemId -> count`, where a missing key is a true 0)
  and `what=status`'s `meat`; both shapes are verified against KoLmafia's `ApiRequest` /
  `InventoryManager`, since the wiki documents no api.php. Three consequences to preserve:
  `acquiredCount` returns **null** for an unrecognised response — distinct from 0, which is a
  real "nothing was bought" — and is only a fallback for when api.php is unreachable;
  `runPlan` returns `bought`/`spent` as **null** when unmeasurable, and no caller may read a
  null as zero; and `purchaseSummary` must never assert a fact it wasn't given — with no
  measurement it says it couldn't tell and to go check, which is the honest answer. The
  per-step inventory re-read is also what makes stopping early correct. Buying too little is
  recoverable; the other direction isn't.
  `planPurchase`/`describePlan`/`purchaseSummary` are DOM-free so the money arithmetic is
  unit-tested. "Buy N" always confirms with the total, the average and a check against your
  Meat; `[buy all]` deliberately doesn't (the quantity and total are on the button itself)
  *except* above `MALL_CONFIRM_MEAT`, which catches the joke-priced stores.
  The fourth feature adds a **`[mall]` action** to every item on `inventory.php`, styled as
  one of the page's own bracketed actions and searching the Mall for that exact item. Two
  things carry it. The search term is the item's name **in quotes** — KoL's item matcher
  reads a quoted string as an exact name and anything else as a substring, so an unquoted
  `poppy` would drag in every item with poppy in its name (`mall.php?justitems=0&pudnuggler=…`,
  the same endpoint KoLmafia's `MallSearchRequest` posts to). And the link is suppressed for
  **untradeable** items, read as `t=0` off the item table's own `rel` — the flag the page's
  right-click menu gates "Stock in Mall" on — while an unparseable `rel` still gets the link,
  since a search that finds nothing is cheaper than a link that mysteriously isn't there.
  This is the one KoL feature here with a `MutationObserver`: inventory sections are
  collapsed and only fetch their items by AJAX when opened, and using or buying something
  splices the item back in, so a single pass would miss most of the page. It's debounced and
  a per-table `data-` flag makes each item a no-op on later passes, which is also what keeps
  our own inserts from looping the observer.
  The fifth feature restores the **monster aggravation device** line on `charpane.php`. KoL
  links your device there with its current setting, but *only while the dial is above 0* —
  the line disappears exactly when you want to click it. Which device you have follows the
  moon sign's **zone, not its stat** (`MOON_SIGN_DEVICE`): Mongoose/Wallaby/Vole → the
  detuned radio, Platypus/Opossum/Marmot → the Canadian MCD, Wombat/Blender/Packrat → the
  Annoy-o-Tron, Bad Moon → Heartbreaker's Hotel. Platypus is a *Muscle* sign in *Canadia*,
  so a stat-based shortcut would misroute a third of players. The labels and hrefs in
  `MCD_DEVICES` are KoL's own, copied from real charpane HTML (KoLmafia's charpane test
  fixtures), and the injected line uses the game's markup for whichever pane is showing —
  so it reads as native and still parses for anything else scraping the pane. The value is
  hardcoded **0** rather than looked up: KoL hides the line precisely when the dial is 0, so
  its absence *is* the reading. The two panes are told apart by whether the PvP row's second
  cell holds a `<b>` count (compact) or an icon plus `<span class=black>` (expanded).
  In the expanded pane the line is inserted *above* the run of `<br>`s already sitting before
  the nudge block, so that existing gap falls below it, and a matching gap is opened above —
  one `<br>` after a block element (which already ends the line) and the full gap after inline
  content. That looks fussy but both shapes occur in real charpanes, and without it the
  restored line sits flush against whatever is above.
  The sign comes from `api.php?what=status`'s `sign`, cached in `localStorage` per character
  for a day — and refreshed for free whenever KoL *is* drawing the line, since the label
  names the device. An unknown or absent sign injects nothing at all. The feature only ever
  adds a link; it never sets the dial. Note the registry's `run()` also `.catch`es a
  returned promise now, because this feature is async and try/catch alone would let a
  rejection escape.
  The sixth feature marks the **Daily Dungeon's free-skip options** on `choice.php`. Each
  obstacle room has one button that gets you past for no adventure, drawn exactly like the
  ones that don't: the door room (692) takes **Pick-O-Matic lockpicks** or the **Platinum
  Yendorian Express Card**, the trap room (693) an **eleven-foot pole** or an equipped
  **candy cane sword cane**, and the two chest rooms (690 room 5, 691 room 10) offer **Go
  through the boring door** with a **Ring of Detect Boring Doors** equipped, which skips three
  rooms at the cost of that chest's item. The marked button gets a green outline plus a line
  saying what it costs — a `title` would do, but this is a page you read on a phone too, and
  the reason has to be legible *before* the click.
  Two decisions carry it. **Matching is on the button's label, never on the option number**:
  the label is what the player is reading, so a marker can't end up on a button that says
  something else, whereas an option number drifted by a KoL change could put the green outline
  on **Try the doorknob** (springs the trap, up to 3 adventures) or **Proceed forward
  cautiously** (half your maximum HP, not reduced by resistance) — the two options this
  feature exists to steer away from. A drifted *label* simply matches nothing, and matching
  nothing is already the normal case, since KoL only renders these options when you have the
  item. And **`Use a skeleton key` is deliberately not in the table**: it also passes for no
  adventure, but the key breaks most times, so it isn't free in the sense the green says.
  Because the label is the key, **another script rewriting it breaks the match** — and one
  does. `adventure-choices.js` annotates these same four rooms (`DisplaySpoilers()` does
  `inputs[n].value += " -- " + spoiler` on every submit button), and neither script declares
  `@run-at`, so which reads the label first is undecidable and the marker simply vanished
  whenever adventure-choices won the race. `ddLabel` therefore cuts the annotation off before
  comparing: at `" -- "` (adventure-choices', including its debug `" -- buttonID = N."`) and at
  `" ["` (KoL's own bracketed suffix — adventure-choices cuts that one too, for the same
  reason). The clash is one-directional: this feature only sets `style` and inserts a `<div>`,
  and adventure-choices reads `getElementsByTagName('input')`, so it cannot be broken in return.
  The match itself stays **exact, against a list of wordings** (`labels`), and must not be
  loosened into a substring sweep: the chest rooms carry **Pry off a loose panel with your candy
  cane sword**, which any `includes('candy cane sword')` would paint green — and that option
  costs an adventure. A wording KoL renders differently gets appended to `labels`; that is why
  the sword cane is listed under both `use your candy cane sword` and `...sword cane`.
  The labels and choice numbers are the wiki's and are **unverified against a live dungeon**;
  `ddLabel`/`ddSkipFor` are DOM-free so the table is unit-tested — including every dangerous
  option under an adventure-choices annotation.
