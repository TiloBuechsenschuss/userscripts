# Choice Helper: Firmament features

Feature notes for the Firmament group.

> Split out of [`AGENTS.md`](../../../AGENTS.md) on 2026-12-13, word for word. "Above", "below" and "this file" may
> refer to text that now sits in a neighbouring file; search `docs/dev/` for the name.

  **Plaster Face** (`plaster-face`, `PF_OPTIONS`, on the `pq*` helper; no panel by decision): Seeking the Meaning of the
  Plaster Face (Guide), the Big Rat story in the Flit. 67 options, 4 cards. It runs on Seeking the Meaning of the
  Plaster Face (`Plaster`, 0 to 20), Having Rodentine Minions Investigate... (`HRMI`, 5 to move on), Serenity of the
  Plaster Face (the higher, the easier for the rats), Sympathetic about Ratly Concerns (`SaRC`) and the optional
  prelude quality (`Inv`). **The badge** is what the option does to them, in the other progress features’
  vocabulary: `HRMI +3 (60%) · fail Serenity −4`, `Plaster → 6? · fail Serenity +10`, `Plaster → 20 · SaRC +3 ·
  Piece of Rostygold ×2000`. `Plaster → N` is the level the step sets, worked out from the storylet that follows (the
  pages say only “sets”); a test checks that every level from 0 to 9 has a step and the endings set 15 or 20. The
  tooltip has the page’s warning (a failed rat is lost), the requirement and the guide’s advice (the Bandit is
  quickest, then the Disgraced, then the Talker, and the Talker is the cheap one). **Guide against pages:** *Who
  Controls the Face?* asks a narrow Serenity 6 where the guide says 7, and every ending pays 1 Fate in the guide where
  the page lists none. **Left out:** what Running Battle owns (the five options of *Gather your forces against the Big
  Rat*, the purchase in the Alliance, the two Ambush options). The step order comes from the storylets’ own unlock
  levels on the quality’s wiki page.

  **Firmament** (`firmament`, `FIR_OPTIONS`, on the `pq*` helper; WP-10 part 2, no panel by decision, spoilers on
  purpose): the nine-part Roof story, played once, whose choices set qualities that later parts read. The badge is
  what the option sets **in the guide’s own words**: `+Duchess 1 · Tyranny =3` (`+` gives, `−` takes, `=` sets, `→`
  raises to), `Vulgatis =2`, `+Flammier`, `no reputation change`, `narrative only`. The crew’s favour qualities are
  abbreviated (Duchess, Dawnseeker, Shepherd, Summer, Valentine, Service). A `⚠` marks the lines the guide itself is
  unsure of (“needs confirmed”, “appears to”, a hidden quality) and the tooltip says the story can be played only once.
  158 options, all nine parts and the prologue. **How it was built:** a link in the guide counts only when its wiki
  page is an option (it has a *From* storylet or card) AND the guide says what it does; the guide’s sentence is the
  tooltip. Effect clauses were compressed by a script and then hand-corrected (the overrides are the labels in the
  table). **Traps:** the wiki files some storylets as *Firmament: A Choice of Commissions*, so the storylet keeps the
  prefix and an alias function finds it under the game’s bare heading; where two options share a title the guide’s
  display text is the game title, not the page title. **Added 2026-09-30:** *Enter the catacombs* and *Look for the
  Performer* (the two options the guide only named as steps) and *Resolve to remove only one memory*, and the guide’s four
  Immanence endings in the tooltips of the three options that feed them (Reveal what you have seen, Keep your peace, and
  that one); 161 options. **Left out:** the requirement lists that open each part, the Victor in Burgundy table (it turns on
  the two progress qualities, and the three *Conclude the hunt* options are filed with parentheticals, *Duchess Lead*, *Duke
  Lead*, *Duke and Duchess equal*, that the game probably does not show, so they could not be told apart by title), and the
  parts other guides own (the Stacks, Ecdysis, the Kinetoculus, the High Sancta, Risen Burgundy, the Sous Catacombs, the
  Midnight Trade, Upon a Red Stage), all still open in TODO.

  **Discordant Studies** (`discordant-studies`, `HS_OPTIONS`, on the `pq*` helper; WP-10 part 3, no panel by decision,
  spoilers on purpose): The Hurlers (Guide), Discordant Studies - Costs and Rewards and Deeper Discordant Studies,
  the road from the Encampment to Steward of the Discordance 10. **The badge** is what the option raises, to which
  level, in the guide’s order of play: `Knowledge → 2 · Cold Comfort → 5`, `Trust → 0` for the Steward’s Trust it
  spends. A test walks it: Crystalline Knowledge climbs 1 to 6 and Cold Comfort 3 to 7 in step order, each step
  needing the level below it. The tooltip has the step number, the requirements and the guide’s remarks; on the four
  options of Deeper Discordant Studies it carries the guide’s tiers **in its order, Hint 1, Hint 2, then the
  answer**, so a reader can stop after the hint, and the first deep step carries the Costs and Rewards guide’s
  figures. 19 options. **Traps:** the wiki numbers pages the game shows under one title (*Discuss the Hurlers 2*,
  *Approach the Anchoress 2*); *Open your eyes* is ONE title at two levels (into the castle at Crystalline Knowledge
  3 to 6, the final seal at 7), so one entry that says so. **Left out:** Digging in the Hurlers and Hurling (their own
  features), ripping out the Discordant Law (Digging’s), the Discordant Law comparison (three laws, not an option),
  and the castle’s cards, which the Costs and Rewards guide tabulates by picture so their titles are unknown.
