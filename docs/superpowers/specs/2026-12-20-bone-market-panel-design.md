# Bone Market panel: design

Status: approved by the author on 2026-12-20, with the weekly qualities set by hand. Host: `FallenLondon/choice-helper.js` 1.108, next to the
existing `assembling-skeleton` badges.

**Intent.** Open one panel and see what the skeleton in progress is worth right now, which buyer pays best for
it, and which bones are in hand with what each one adds.

**Behaviour.** A "Bone Market" entry in the ⚙ UX menu, with three sections:

- **Skeleton.** Value in pennies, Antiquity, Amalgamy, Menace, Theology, Implausibility, the skulls, limbs and
  tails still needed, the declared type, and Bone Market Exhaustion. Shows the age of the reading and a Refresh
  button.
- **Buyers.** All 15 regular buyers and the 5 occasional ones, sorted by total Echoes for this skeleton. Each
  row has the primary and secondary reward, the Echo total, the Exhaustion the sale adds and the Shadowy
  difficulty. A buyer who will not buy stays listed below the rest, with the reason in words. A lack in the player's own
  Respectable, Dreaded, Bizarre or Suspicion only marks the buyer, since an outfit or a busker mends it. An undeclared
  skeleton shows what each buyer would pay at its present value, marked "not declared yet".
- **Parts.** Every bone in `SKEL_BONES` by slot: count held, pennies, attributes from failure to success,
  challenge and note. A text filter and an "only what I hold" switch.

- **Changed 2026-12-20 (author).** A part goes by its own name and links its wiki page. With no skeleton in
  progress the buyers are still listed, by their terms, to plan by.

**Data.**

- Skeleton qualities, Exhaustion, Respectable, Dreaded, Bizarre and Suspicion come from the Myself tab through
  `wantTab('myself', ...)`. Counts come from the existing Possessions cache (`loadCounts`).
- An absent quality is 0 only when the tab's search box was empty. Otherwise it is unknown and shown as a dash.
- Payout formulas come from each buyer's option page, not the guide's table. They include the weekly
  Fluctuations variants (power 2.1 in place of 2, +0.5 on the other attribute, or +1) and the Exhaustion gain.
- The Zoological Mania Bonus is a hidden quality on the wiki. The panel derives it: 10% or 15% of the value, only
  when the declared type (`Skeleton in Progress`) matches the week's mania.
- The three weekly qualities are world qualities and are not on the Myself tab (author, 2026-12-20). The player
  sets each in a dropdown in the panel: Fluctuations, Zoological Mania, Occasional Buyer. The choice is
  remembered and expires on Tuesday at 11:00 UTC. With nothing picked, no weekly bonus is counted and the panel
  says so.
- Echo prices come from the item pages. Items the Bazaar does not buy use the guide's presumed value, marked "≈".
  An item with neither is listed without a price and the total is marked as incomplete.

**Approaches.**

- Live only (chosen by the author): computes from the skeleton as it stands; the parts are a reference table.
- Live plus planning: add and remove parts in the panel. Deferred; "live is enough for now".
- Optimiser that searches for the best build: rejected as much larger, and the Bone Market Solver exists.

**Non-goals.** No planning, no recipes, no recommendation of a bone or a type. The Trifling Diplomat, the
Balmoral Dumbwaiter and the Carpenter's Granddaughter are left out, since they are not options on Seeking Buyers.

**Builder's calls.** The calculation is a pure function from the skeleton and the week to a list of buyer rows,
so it can be tested without a page. The panel reuses `SKEL_BONES` and `SKEL_BUYERS`, extended rather than copied.
Occasional buyers get badges as well, since they join the same table. State is carried by words and marks, never
by colour alone. Rows wrap on a phone and nothing depends on hover.

**Unverified in-game.** Whether Myself shows the skeleton qualities under their wiki names, and how the game rounds a payout the wiki gives no rounding for.
