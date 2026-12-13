# ToDo — Done

Moved out of `TODO.md` 2026-09-29.

Fallen London:
  Carousels: https://fallenlondon.wiki/wiki/Guides#Location-Specif  Sorted by each guide's {{Audience}} stage, in the order of
  h  https://fallenlondon.wiki/wiki/Template:Audience (top is earlier in the game);
  within a stage by area [in brackets], as the Guides page sorts locations
  (ignoring "The"); within an area, the original list's order first, then
  additions from the wiki. A guide the wiki files under two areas is under the
  first.
  "(implemented)" = already in FallenLondon/choice-helper.js.
  "(works)" = tested in game and working

  Fate-locked (same order: stage, then area):
    - https://fallenlondon.wiki/wiki/House_of_Chimes_(Guide) (Early MYN) [The House of Chimes] (considered, nothing to badge: Fate-locked, the wiki records option pictures not titles, see docs/superpowers/research/2026-09-29-fate-locked-guides.md)
    - https://fallenlondon.wiki/wiki/Shroom-Hopping_(Guide) (Early MYN) [Watchmaker's Hill] (considered, nothing to badge: Fate-locked, the wiki records option pictures not titles, see docs/superpowers/research/2026-09-29-fate-locked-guides.md)
    - https://fallenlondon.wiki/wiki/Flute_Street_(Guide) (Late MYN) [Flute Street] (implemented, reopened 2026-12-13 at the user's request: `flute-street`, matched by picture until the titles are read off the game, gated on the Flute Street greeting, which is not confirmed; see docs/superpowers/research/2026-09-29-fate-locked-guides.md §8)
    - https://fallenlondon.wiki/wiki/Sinning_Jenny%27s_Finishing_School_(Guide) (Late MYN) [Ladybones Road] (considered, nothing to badge: Fate-locked, the wiki records option pictures not titles, see docs/superpowers/research/2026-09-29-fate-locked-guides.md)
    - https://fallenlondon.wiki/wiki/Upwards_(Guide) (Mid PoSI) [The Forgotten Quarter] (considered, nothing to badge: Fate-locked, the wiki records option pictures not titles, see docs/superpowers/research/2026-09-29-fate-locked-guides.md)
    - https://fallenlondon.wiki/wiki/The_Whisker-Ways_(Guide) (Late PoSI) [The Whisker-Ways] (considered, nothing to badge: Fate-locked, the wiki records option pictures not titles, see docs/superpowers/research/2026-09-29-fate-locked-guides.md)
    - https://fallenlondon.wiki/wiki/Apis_Meet_(Guide) (Early Zailing) [Apis Meet] (considered, nothing to badge: Fate-locked, the wiki records option pictures not titles, see docs/superpowers/research/2026-09-29-fate-locked-guides.md)
    - https://fallenlondon.wiki/wiki/Tanah-Chook_(Guide) (Early Zailing) [Tanah-Chook] (considered, nothing to badge: Fate-locked, the wiki records option pictures not titles, see docs/superpowers/research/2026-09-29-fate-locked-guides.md)
    - https://fallenlondon.wiki/wiki/Tending_the_Colossus_(Guide) (Early Zailing) [Zailing the Unterzee] (considered, nothing to badge: Fate-locked, the wiki records option pictures not titles, see docs/superpowers/research/2026-09-29-fate-locked-guides.md)
    - https://fallenlondon.wiki/wiki/Tales_of_the_Tabernacle_(Guide) (Early Zailing) [Zailing the Unterzee] (considered, nothing to badge: Fate-locked, the wiki records option pictures not titles, see docs/superpowers/research/2026-09-29-fate-locked-guides.md)
    - https://fallenlondon.wiki/wiki/Philosofruits_(Guide) (Mid Zailing) [Mangrove College] (reopened 2026-10-07 at the user's request: `philosofruits`, matched by picture until the titles are read off the game, gated on the Wisp-Ways greeting; see docs/superpowers/research/2026-09-29-fate-locked-guides.md §7) (works: matching by picture, for hand cards and for storylet options, tested in game 2026-10-07, choice-helper 1.50; card titles still being filled in, see docs/philosofruits/cards.md)

  Reference (not carousels: overviews, progress qualities, shops; same order):
  Analysed 2026-09-24; work packages in the plan for these guides (progress-quality
  helper, THiO + Running Battle first, Casing, Fascinating + Inspired, Investigating,
  Someone Is Coming, real carousels, statues + economy panel, menace locations,
  Iron Republic / Hurlers / Firmament).
    - https://fallenlondon.wiki/wiki/Dramatic_Tension_(Guide) (Early PoSI) [progress quality] (nothing new: covered by War of Assassins, Missing Woman, Wilmot's End)
    - https://fallenlondon.wiki/wiki/Railway_(Guide) (Early Railway) [Railway overview] (overview: covered by railway-board; steel per station goes in the economy panel)
    - https://fallenlondon.wiki/wiki/Railway_Beginning_(Guide) (Early Railway) [Railway overview] (overview: covered by railway-board and university-laboratory)
    - https://fallenlondon.wiki/wiki/Bessemer_Steel_Ingot_(Guide) (Early Railway) [Railway overview] (sources are all implemented; steel per station goes in the economy panel)
    - https://fallenlondon.wiki/wiki/Hinterland_Scrip-Making (Early Railway) [Railway overview] (re-ranks activities already badged; nothing new)

  Airs of London storylets (no guide): storylets and cards with options the
  Airs of London unlock or retitle. From Category:The_Airs_of_London (353 pages,
  options unlocked at an Airs range) and Category:The_Airs_of_London_Text_Uses
  (43 pages, title or text changes with the Airs), fetched 2026-09-17, grouped by
  the storylet each option page names. [N unlock, M text] counts those pages;
  most first. "(in choice-helper)" = a feature already badges that storylet.
  Other places have their own Airs categories (list=allcategories&acprefix=Airs).
  An option that the Airs RETITLE needs its other titles as aliases or it goes
  unbadged: that rule, the pass run over every Airs category on 2026-09-17 and
  what it found are in the skill, adding-fallen-london-features, step 5.
  Implemented 2026-09-24 (`airs-of-london`, not yet tested in game): the six core
  Name storylets, now under Implemented -- Opportunism in Spite, Life on
  Ladybones Road, Business on Watchmaker's Hill, Dabble in the Great Game, Working
  for the Widow and the Honey-Dens -- plus the storylets their redirecting options open. Duelling the
  Black Ribbon and Hunting Dangerous Prey went to `running-battle` and
  `the-hunt-is-on` (2026-09-24). The rest were worked through 2026-09-28
  (docs/superpowers/plans/2026-09-28-airs-of-london-remainder.md) and moved under
  Implemented, each marked built or considered. The four Relicker cards (Unfinished
  Business x4) were done 2026-09-29 as `relickers`. Still open: reading the current
  Airs off the unlock tooltip (needs a DOM capture).

  Implemented (grouped as above; the Airs storylets are those an existing feature badges):
    Early MYN:
      - https://fallenlondon.wiki/wiki/Arbor_(Guide) [Arbor, of the Roses] (implemented)
      - https://fallenlondon.wiki/wiki/L._B._Industries_(Guide) [The Blind Helmsman] (implemented)
      - https://fallenlondon.wiki/wiki/The_Crowds_of_Spite_(Guide) [The Crowds of Spite] (implemented) (works)
      - https://fallenlondon.wiki/wiki/Department_of_Menace_Eradication_(Guide) [Dept. of Menace Eradication] (implemented)
      - https://fallenlondon.wiki/wiki/Vertiginous_Horticulture_(Guide) [The Flit] (implemented)
      - https://fallenlondon.wiki/wiki/Forgotten_Quarter_Expeditions_(Guide) [The Forgotten Quarter] (implemented)
      - https://fallenlondon.wiki/wiki/Cat_and_Mouse_(Guide) [Ladybones Road, Wolfstack Docks] (implemented)
      - https://fallenlondon.wiki/wiki/The_Mind_of_a_Long-Dead_God_(Guide) [The Mind of a Long-Dead God] (implemented)
      - https://fallenlondon.wiki/wiki/Engaged_in_a_Case_(Guide) [Moloch Street] (implemented)
      - https://fallenlondon.wiki/wiki/The_Sunken_Embassy_(Guide) [Moloch Street] (implemented)
      - https://fallenlondon.wiki/wiki/Law-Furnace_(Guide) [Moloch Street] (implemented)
      - https://fallenlondon.wiki/wiki/The_Prelapsarian_Museum_(Guide) [The Museum of Prelapsarian History] (implemented)
      - https://fallenlondon.wiki/wiki/On_a_Heist_(Guide) [On a Heist] (implemented)
      - https://fallenlondon.wiki/wiki/The_Spider_Symposium_(Guide) [The Singing Mandrake] (implemented)
      - https://fallenlondon.wiki/wiki/The_Season_in_Soup_(Guide) [Spite] (implemented)
      - https://fallenlondon.wiki/wiki/Short_Stories_(Guide) [Your Activities] (implemented)
      - https://fallenlondon.wiki/wiki/Flash_Lays_(Guide) [Your Activities] (implemented)
      - https://fallenlondon.wiki/wiki/Social_Actions_(Guide) [Your Social Engagements] (implemented)

    Late MYN:
      - https://fallenlondon.wiki/wiki/Cave_of_the_Nadir_(Guide) [Cave of the Nadir] (implemented)
      - https://fallenlondon.wiki/wiki/Artistry_in_the_Empress%27_Court_(Guide) [The Empress' Court] (implemented)
      - https://fallenlondon.wiki/wiki/Breeding_Monsters_(Guide) [The Labyrinth of Tigers] (implemented)
      - https://fallenlondon.wiki/wiki/Tales_of_Mahogany_Hall_(Guide) [Mahogany Hall] (implemented)
      - https://fallenlondon.wiki/wiki/Master-Classes_in_Etiquette_(Guide) [Mahogany Hall] (implemented)
      - https://fallenlondon.wiki/wiki/The_Rat_Market_(Guide) [The Rat Market] (implemented)
      - https://fallenlondon.wiki/wiki/Patrolling_The_Sixth_Coil_(Guide) [The Sixth Coil] (implemented)
      - https://fallenlondon.wiki/wiki/A_Boxful_of_Intrigue_(Guide) [Spite] (implemented)
      - https://fallenlondon.wiki/wiki/Underclay_(Guide) [Spite] (implemented)
      - https://fallenlondon.wiki/wiki/Featuring_in_the_Tales_of_the_University_(Guide) [The University] (implemented)
      - https://fallenlondon.wiki/wiki/Hunting_Bees_in_Old_Newgate_(Guide) [The University] (implemented)
      - https://fallenlondon.wiki/wiki/Term_Passing..._(Guide) [The University] (implemented)

    Early PoSI:
      - https://fallenlondon.wiki/wiki/A_Trade_in_Reputations_(Guide) [A Trade in Reputations] (implemented)
      - https://fallenlondon.wiki/wiki/Riding_the_Savage_Cobbles_(Guide) [Concord Square] (implemented)
      - https://fallenlondon.wiki/wiki/Publishing_a_Newspaper_(Guide) [Doubt Street] (implemented)
      - https://fallenlondon.wiki/wiki/Fighting_a_War_of_Assassins_(Guide) [The Flit, The Forgotten Quarter] (implemented)
      - https://fallenlondon.wiki/wiki/Embroiled_in_the_Wars_of_Illusion_(Guide) [The Flit, Mahogany Hall] (implemented)
      - https://fallenlondon.wiki/wiki/Working_toward_a_Foreign_Posting_(Guide) [The Foreign Office] (implemented)
      - https://fallenlondon.wiki/wiki/The_Temple_Club_(Guide) [The Temple Club] (implemented)
      - https://fallenlondon.wiki/wiki/Attending_a_Party_(Guide) [Veilgarden] (implemented)
      - https://fallenlondon.wiki/wiki/Searching_out_a_Missing_Woman_(Guide) [Wilmot's End] (implemented)
      - https://fallenlondon.wiki/wiki/Doing_Business_in_Wilmot%27s_End_(Guide) [Wilmot's End] (implemented)

    Mid PoSI:
      - https://fallenlondon.wiki/wiki/Brawling_with_Dockers_(Guide) [The Blind Helmsman] (implemented)
      - https://fallenlondon.wiki/wiki/Assembling_a_Skeleton_(Guide) [The Bone Market] (implemented)
      - https://fallenlondon.wiki/wiki/University_Laboratory_(Guide) [University Laboratory] (implemented) (works)
      - https://fallenlondon.wiki/wiki/Professional_Activities_(Guide) [Your Activities] (implemented)

    Late PoSI:
      - https://fallenlondon.wiki/wiki/Hearts%27_Game_(Guide) [Watchmaker's Hill] (implemented)

    Early Parabola:
      - https://fallenlondon.wiki/wiki/The_Chessboard_(Guide) [The Chessboard] (implemented)
      - https://fallenlondon.wiki/wiki/Parabolan_Hunting_(Guide) [Parabolan Base-Camp] (implemented)
      - https://fallenlondon.wiki/wiki/Oneiropomp_(Guide) [Viric Jungle] (implemented)
      - https://fallenlondon.wiki/wiki/The_Sacroboscan_Calendar_(Guide) [The Waswood] (implemented)

    Late Parabola:
      - https://fallenlondon.wiki/wiki/Parabolan_War_(Guide) [The Dolorous Pavilion] (implemented)
      - https://fallenlondon.wiki/wiki/A_Cub%27s_Education_(Guide) [The Dome of Scales] (implemented)

    Early Zailing:
      - https://fallenlondon.wiki/wiki/Port_Carnelian_(Guide) [Heartscross House] (implemented) (works)
      - https://fallenlondon.wiki/wiki/Time_Passing_at_Hunter%27s_Keep_(Guide) [Hunter's Keep] (implemented)
      - https://fallenlondon.wiki/wiki/Time_Passing_on_Mutton_Island_(Guide) [Mutton Island] (implemented)
      - https://fallenlondon.wiki/wiki/Venderbight_(Guide) [The tomb-colony of Venderbight] (implemented)
      - https://fallenlondon.wiki/wiki/Zailing_(Guide) [Zailing the Unterzee] (implemented) (works)
      - https://fallenlondon.wiki/wiki/Embarking_on_a_Voyage_of_Scientific_Discovery_(Guide) [Zailing the Unterzee] (implemented) (works)

    Mid Zailing:
      - https://fallenlondon.wiki/wiki/Pilgrimages_in_Godfall_(Guide) [Aeschaven] (implemented)
      - https://fallenlondon.wiki/wiki/The_Maze-Garden_(Guide) [The Maze-Garden] (implemented)
      - https://fallenlondon.wiki/wiki/Polythremic_Promenade_(Guide) [Polythreme Streets] (implemented)
      - https://fallenlondon.wiki/wiki/Port_Cecil_(Guide) [Port Cecil] (implemented)
      - https://fallenlondon.wiki/wiki/Hunting_the_Beasts_of_the_Zee_(Guide) [Zailing the Unterzee] (implemented)

    Late Zailing:
      - https://fallenlondon.wiki/wiki/Piracy_(Guide) [Gaider's Mourn, Zailing the Unterzee] (implemented)
      - https://fallenlondon.wiki/wiki/Irem_(Guide) [Irem] (implemented)
      - https://fallenlondon.wiki/wiki/Khaganian_Intrigue_(Guide) [Khan's Heart] (implemented)

    Early Railway:
      - https://fallenlondon.wiki/wiki/Helicon_House_(Guide) [Helicon House] (implemented)
      - https://fallenlondon.wiki/wiki/Jericho_Library_(Guide) [Jericho Locks] (implemented)
      - https://fallenlondon.wiki/wiki/Canal_Cruising_in_Jericho_Locks_(Guide) [Jericho Locks] (implemented)
      - https://fallenlondon.wiki/wiki/Barristering_at_Evenlode_(Guide) [The Magistracy of the Evenlode] (implemented)
      - https://fallenlondon.wiki/wiki/Diving_in_the_Magistracy_(Guide) [The Magistracy of the Evenlode] (implemented)
      - https://fallenlondon.wiki/wiki/Railway_Board_(Guide) [Moloch Street] (implemented)

    Late Railway:
      - https://fallenlondon.wiki/wiki/Deciphering_(Guide) [Balmoral] (implemented)
      - https://fallenlondon.wiki/wiki/Disappearing_(guide) [Balmoral] (implemented)
      - https://fallenlondon.wiki/wiki/Cover_Identities_(Guide) [Balmoral] (implemented)
      - https://fallenlondon.wiki/wiki/Moonlit_Woods_(Guide) [Balmoral] (implemented)
      - https://fallenlondon.wiki/wiki/Painting_in_Balmoral_(Guide) [Balmoral] (implemented)
      - https://fallenlondon.wiki/wiki/A_Church_in_the_Wild_(Guide) [Burrow-Infra-Mump] (implemented)
      - https://fallenlondon.wiki/wiki/Law-Hunting_(Guide) [Marigold Station] (implemented)
      - https://fallenlondon.wiki/wiki/Moulin_Expeditions_(Guide) [Moulin] (implemented)
      - https://fallenlondon.wiki/wiki/Writing_a_Monograph_(Guide) [Moulin] (implemented)
      - https://fallenlondon.wiki/wiki/A_Kitchen_for_Artists_(Guide) [Station VIII] (implemented)
      - https://fallenlondon.wiki/wiki/Alchemy_at_Station_VIII_(Guide) [Station VIII] (implemented)
      - https://fallenlondon.wiki/wiki/Following_up_Rumours_of_Cornelius_(Guide) [no area; a Railway storyline] (implemented)
      - https://fallenlondon.wiki/wiki/The_Tale_of_the_Clay_Highwayman_(Guide) [no area; a Railway storyline] (implemented)

    Post-Railway:
      - https://fallenlondon.wiki/wiki/Hurling_(Guide) [Adulterine Castle] (implemented)
      - https://fallenlondon.wiki/wiki/Chthonic_Communication_(Guide) [The City of the Tracklayers, Your Activities] (no stage tag; placed by area) (implemented)
      - https://fallenlondon.wiki/wiki/Digging_in_the_Hurlers_(Guide) [The Hurlers] (implemented)
      - https://fallenlondon.wiki/wiki/Marigold_Station_(Guide) [Marigold Station] (implemented)

    Early Firmament:
      - https://fallenlondon.wiki/wiki/Ecdysis_(Guide) [Hallow's Throat] (implemented)
      - https://fallenlondon.wiki/wiki/The_Midnight_Trade_(Guide) [The Midnight Moon] (implemented)
      - https://fallenlondon.wiki/wiki/The_Stacks_(Guide) [The Stacks] (implemented as `the-stacks`, 2026-09-29; no panel: the deck, the
        book chooser and the finales; the two Fate-locked Cartographer cards are pictures on the wiki and are not badged; see
        docs/superpowers/research/2026-09-29-the-stacks.md)
      - https://fallenlondon.wiki/wiki/The_Kinetoculus_(Guide) [no area] (considered, nothing to
        badge: purely narrative, every emulsion costs the same 200 Stuivers and gives a fixed
        non-competing flavour item, no economic or comparable reward across the 16 lens/location
        combinations)

    Mid Firmament:
      - https://fallenlondon.wiki/wiki/The_High_Sancta_(Guide) [Zenith] (implemented; Sound of Wings
        burden cards in eight other locations are a follow-up, not badged here)
      - https://fallenlondon.wiki/wiki/Moon-Miser_Herding_(Guide) [Zenith] (implemented)
      - https://fallenlondon.wiki/wiki/The_Sous_Catacombs_(Guide) [no area] (implemented; gated by
        option-name match, not a heading -- the real donation-card heading is still unconfirmed)

    Late Firmament:
      - https://fallenlondon.wiki/wiki/The_Marrow_Behind_(Guide) [no area] (implemented as `the-marrow`, 2026-09-29; no panel: the Tale-paying card options, the story
        steps as labels and the forms as labels; the three "White as ..." cards, the shop and the exit are not; see
        docs/superpowers/research/2026-09-29-the-marrow-behind.md)
      - https://fallenlondon.wiki/wiki/Risen_Burgundy_(Guide) [Risen Burgundy] (no stage tag; card-based carousels, unlocked at Firmament 370; moved from Reference) (implemented; no panel; the whole deck is badged except the eighteen steeds on Whoso List to Hunt, the Weaver's investments and shop, the Ducal Mint, and The Sound of Wings (Burgundy))
      - https://fallenlondon.wiki/wiki/Upon_a_Red_Stage_(Guide) [Queeneater's Castle] (implemented)
      - https://fallenlondon.wiki/wiki/To_Make_a_Moth_(Guide) [Risen Burgundy] (no stage tag; placed with the Firmament's late content) (implemented; scoped strictly to the storylet's own 14-row table -- its menace-farming prerequisites are risen-burgundy's, not duplicated here)
      - https://fallenlondon.wiki/wiki/Scaling_the_Quartz_(Guide) [Stonegift] (implemented; badge is
        the base value at Momentum/Flexibility/Static Charge 0, not live-read; gated by trying all
        three guide-named storylet titles, the real one is still unconfirmed)

    Reference (not carousels):
      - https://fallenlondon.wiki/wiki/Seeking_the_Meaning_of_the_Plaster_Face_(Guide) [Big Rat storyline] (found 2026-09-24 while analysing Running Battle; its Running Battle options are already in `running-battle` -- skip those) (implemented as `plaster-face`; no panel: the investigation, the steps, the endings and the cards; Running Battle keeps its own options)
      - https://fallenlondon.wiki/wiki/Firmament_(Guide) (Early Railway) [Firmament overview] (implemented; no panel: the choices the guide says what they set; its sub-guides below stay separate)
      - https://fallenlondon.wiki/wiki/The_Hurlers_(Guide) (Post-Railway) [The Hurlers] (implemented as `discordant-studies`; no panel)
      - https://fallenlondon.wiki/wiki/Discordant_Studies_-_Costs_and_Rewards_(Guide) (Post-Railway) [The Hurlers] (implemented as `discordant-studies`: the costs are on the first deep step)
      - https://fallenlondon.wiki/wiki/Deeper_Discordant_Studies_(Guide) (no stage tag) [The Hurlers] (implemented as `discordant-studies`: the hints in order in the tooltip)
      - https://fallenlondon.wiki/wiki/Iron_Republic_Street_Map (Early Zailing) [Iron Republic Streets] (needs work; a day graph: badge = destination day) (implemented; no panel: the doors of every day)
      - https://fallenlondon.wiki/wiki/Menace_Locations_(Guide) (Early MYN) [Special] (implemented; no panel: the five places, the cards and the storylets)
      - https://fallenlondon.wiki/wiki/Statues_at_the_GHR_Stations_(Guide) (Early Railway) [Railway overview] (implemented; no panel: the ratings and card options; Balmoral, Station VIII and the Marigold story options are labels only)
      - https://fallenlondon.wiki/wiki/The_City_of_the_Tracklayers_(Guide) (Post-Railway) [The City of the Tracklayers] (implemented; no panel: the deck and its options; the four Fate-locked vignettes are not, their titles are not on the wiki)
      - https://fallenlondon.wiki/wiki/Railway_Station_Developments_(Guide) (Early Railway) [Railway overview] (implemented; no panel: 22 conversions whose pages name no storylet are not)
      - https://fallenlondon.wiki/wiki/Location-specific_cards_in_the_Hinterlands_(Guide) (Early Railway) [Railway overview] (considered, nothing to badge: a matrix of which card is dealt at which station)
      - https://fallenlondon.wiki/wiki/Hellworm_(Guide) (Early Railway) [Railway overview] (implemented; no panel: the 33-row milking table is not carried)
      - https://fallenlondon.wiki/wiki/Someone_Is_Coming_(Guide) (Early MYN) [progress quality] (implemented; the thirteen Conflict Cards are not)
      - https://fallenlondon.wiki/wiki/Investigating_(Guide) (Early MYN) [progress quality] (implemented)
      - https://fallenlondon.wiki/wiki/Seeking_(Guide) (Late MYN) [progress quality] (implemented: Wars of Illusion, and the card A new piece in the Game in `investigating`; not done: Making Your Name: Find a Tattooed Courier's contact)
      - https://fallenlondon.wiki/wiki/Fascinating_(Guide) (Early MYN) [progress quality] (implemented)
      - https://fallenlondon.wiki/wiki/Inspired_(Guide) (Early MYN) [progress quality] (implemented)
      - https://fallenlondon.wiki/wiki/Casing_(Guide) (Early MYN) [progress quality] (implemented) (2024 MYN rework: pages win)
      - https://fallenlondon.wiki/wiki/The_Hunt_is_On!_(Guide) (Early MYN) [progress quality] (implemented)
      - https://fallenlondon.wiki/wiki/Running_Battle_(Guide) (Early MYN) [progress quality] (OUTDATED: March 2024 MYN rework; option pages win) (implemented)
      - https://fallenlondon.wiki/wiki/Parabola_(Guide) (Late Parabola) [Parabolan Base-Camp] (implemented)

    Airs of London storylets (no guide):
      - https://fallenlondon.wiki/wiki/Hunting_Dangerous_Prey [6 unlock] (in choice-helper)
      - https://fallenlondon.wiki/wiki/Duelling_the_Black_Ribbon [5 unlock] (in choice-helper)
      - https://fallenlondon.wiki/wiki/Making_your_Name:_Duelling_the_Black_Ribbon [1 unlock] (in choice-helper)
      - https://fallenlondon.wiki/wiki/Vertiginous_Horticulture [12 unlock, 6 text] (in choice-helper)
      - https://fallenlondon.wiki/wiki/Dabble_in_the_Great_Game [14 unlock] (in choice-helper)
      - https://fallenlondon.wiki/wiki/Opportunism_in_Spite [13 unlock] (in choice-helper)
      - https://fallenlondon.wiki/wiki/Pursue_Your_Current_Case [13 unlock] (in choice-helper)
      - https://fallenlondon.wiki/wiki/The_Honey-Dens_of_Veilgarden [6 unlock] (in choice-helper)
      - https://fallenlondon.wiki/wiki/Intervene_in_a_Dockers%27_Brawl [3 unlock, 2 text] (in choice-helper)
      - https://fallenlondon.wiki/wiki/Working_for_the_Widow [5 unlock] (in choice-helper)
      - https://fallenlondon.wiki/wiki/Business_on_Watchmaker%27s_Hill [4 unlock] (in choice-helper)
      - https://fallenlondon.wiki/wiki/Life_on_Ladybones_Road [4 unlock] (in choice-helper)
      - https://fallenlondon.wiki/wiki/Visitors_in_the_Quad [4 unlock] (in choice-helper)
      - https://fallenlondon.wiki/wiki/Interdisciplinary_Research [3 unlock] (in choice-helper)
      - https://fallenlondon.wiki/wiki/Resolving_the_Matter_of_the_Stolen_Artefacts [3 unlock] (in choice-helper)
      - https://fallenlondon.wiki/wiki/A_card_game [1 unlock] (in choice-helper)
      - https://fallenlondon.wiki/wiki/Influence_the_Spirit_of_the_Age [1 text] (in choice-helper)
      - https://fallenlondon.wiki/wiki/Rely_on_F.F._Gebrandt [1 unlock] (in choice-helper)
      - https://fallenlondon.wiki/wiki/The_Inorganic_Sciences_Wing [1 text] (in choice-helper)
      - https://fallenlondon.wiki/wiki/The_Natural_History_Wing [1 text] (in choice-helper)
      - https://fallenlondon.wiki/wiki/The_Rewards_of_Intrigue [1 text] (in choice-helper)
      - https://fallenlondon.wiki/wiki/A_Bad_Case_of_Rattus_Faber [19 unlock] (implemented)
      - https://fallenlondon.wiki/wiki/The_Tower_of_Eyes:_Behind_Closed_Doors_at_a_Handsome_Townhouse [18 unlock] (implemented)
      - https://fallenlondon.wiki/wiki/The_Feast_of_the_Rose! [16 unlock] (implemented)
      - https://fallenlondon.wiki/wiki/Up_Close_with_a_Festive_Fir [16 unlock] (implemented)
      - https://fallenlondon.wiki/wiki/Coffee_with_the_Last_Constable [14 unlock] (implemented)
      - https://fallenlondon.wiki/wiki/A_drink_with_the_Cheery_Man [13 unlock] (implemented; same
        feature as Coffee with the Last Constable, the two halves of one storyline)
      - https://fallenlondon.wiki/wiki/Pursuing_a_Mutually-Agreed_Divorce [12 unlock] (implemented)
      - https://fallenlondon.wiki/wiki/The_Rewards_of_Ambition [12 text] (considered, nothing to
        badge: one-time post-Ambition epilogue clicks, reward is an unitemised "mix," the
        Airs-of-London variance is flavour text not option titles -- see
        docs/superpowers/research/2026-09-27-airs-of-london-group-b.md section 2)
      - https://fallenlondon.wiki/wiki/Time_in_bed [12 unlock] (implemented)
      - https://fallenlondon.wiki/wiki/A_Dream_of_a_Burning_City [9 unlock, 1 text] (implemented)
      - https://fallenlondon.wiki/wiki/Consider_your_Aquaria [8 unlock] (implemented)
      - https://fallenlondon.wiki/wiki/Search_your_Terraria [8 unlock] (implemented; same feature
        as Consider your Aquaria)
      - https://fallenlondon.wiki/wiki/The_Clay_Quarters_(Storylet) [8 unlock] (implemented)
      - https://fallenlondon.wiki/wiki/A_Jaunt_in_the_(Weather) [5 unlock, 2 text] (considered,
        nothing to badge: purely narrative, only sets a counter toward "Look up at the sky", no
        items or Stuiver anywhere in the chain -- see
        docs/superpowers/research/2026-09-27-airs-of-london-group-c.md section 1)
      - https://fallenlondon.wiki/wiki/Attract_a_Visitor_at_Hallowmas [7 unlock] (implemented)
      - https://fallenlondon.wiki/wiki/A_Jaunt_in_the_(Weather)_(The_Waswood) [5 unlock, 1 text]
        (considered, nothing to badge: purely narrative, only sets a counter toward "Indulge your
        doubts", no items or Stuiver anywhere in the chain -- see
        docs/superpowers/research/2026-09-27-airs-of-london-group-c.md section 3)
      - https://fallenlondon.wiki/wiki/A_long_conversation_with_the_Functionary [6 unlock]
        (considered, nothing to badge: every option, Airs-gated or not, is pure flavour text with
        no item/Stuiver/CP reward -- see
        docs/superpowers/research/2026-09-27-airs-of-london-group-c.md section 4)
      - https://fallenlondon.wiki/wiki/Investigate_Clathermont%27s_Tattoo_Parlour [6 unlock] (implemented)
      - https://fallenlondon.wiki/wiki/Shifting_Streets_(Storylet) [6 unlock] (implemented)
      - https://fallenlondon.wiki/wiki/Candlefinder:_Canvassing_the_Clay_Men [5 unlock] (implemented)
      - https://fallenlondon.wiki/wiki/Literary_Ambitions [5 unlock] (implemented; folded into the existing spider-symposium feature)
      - https://fallenlondon.wiki/wiki/On_the_Trail_(Storylet) [5 unlock] (implemented)
      - https://fallenlondon.wiki/wiki/Send_a_Christmas_Card [5 unlock] (implemented)
      - https://fallenlondon.wiki/wiki/Wolfstack_in_the_fog [4 unlock] (considered, nothing to
        badge: retired content, no longer in the game)
      - https://fallenlondon.wiki/wiki/The_Flit_and_its_King [3 unlock] (implemented)
      - https://fallenlondon.wiki/wiki/A_Neathy_Education [2 unlock] (implemented; folded into the existing someone-is-coming feature)
      - https://fallenlondon.wiki/wiki/Candlefinder:_Canvassing_the_Dockers [2 unlock] (considered,
        nothing to badge yet: one step of a larger "Candlefinder" investigation storyline nothing
        in this file touches -- needs its own dedicated research pass before badging any single
        location, same treatment Someone Is Coming and Menace Locations got -- see
        docs/superpowers/research/2026-09-27-airs-of-london-group-d.md section G)
      - https://fallenlondon.wiki/wiki/Candlefinder:_Canvassing_the_Servants [2 unlock] (considered,
        nothing to badge yet: same Candlefinder storyline as Canvassing the Dockers above)
      - https://fallenlondon.wiki/wiki/Duty_Calls [2 unlock] (implemented; folded into the existing someone-is-coming feature)
      - https://fallenlondon.wiki/wiki/Read_incoming_mail [2 text] (considered, nothing to badge:
        of 19 options only 2 mention Airs, both pure text-retitle on item-gated formula actions
        with no reward variance -- see
        docs/superpowers/research/2026-09-27-airs-of-london-group-d.md section H2)
      - https://fallenlondon.wiki/wiki/SNOWBOUND! [2 unlock] (considered, nothing to badge: a
        30-Fate one-off behind an item lock in a once-a-year seasonal card -- see
        docs/superpowers/research/2026-09-27-airs-of-london-group-d.md section H2)
      - https://fallenlondon.wiki/wiki/The_Alleys_of_Spite [2 unlock] (implemented)
      - https://fallenlondon.wiki/wiki/The_Usual_Glut_of_Weather [2 text] (considered, nothing to
        badge yet: pure retitle of "Take a stroll in the (Weather)"/storylet heading, per the
        skill's own step-5 precedent -- alias the day a feature reaches A Jaunt in the (Weather),
        not before)
      - https://fallenlondon.wiki/wiki/Visiting_the_Person_who_Was_your_Lover [2 unlock] (implemented; folded into the existing someone-is-coming feature)
      - https://fallenlondon.wiki/wiki/Visiting_the_Person_who_Was_your_Spouse [2 unlock] (implemented; folded into the existing someone-is-coming feature)
      - https://fallenlondon.wiki/wiki/A_Marksmanship_Competition_for_a_Prize_of_Jade! [1 unlock] (implemented)
      - https://fallenlondon.wiki/wiki/A_masked_revel_for_the_Feast_of_the_Rose! [1 unlock]
        (implemented; the "Cast aside your mask!" option is already inside the feast-of-the-rose
        feature's own "A masked revel!" redirect chain, not a second feature)
      - https://fallenlondon.wiki/wiki/A_Public_Lecture [1 text] (considered, nothing to badge: the
        /Fads subpage is a red herring, gated by Palaeontological Fads not Airs of London -- see
        docs/superpowers/research/2026-09-27-airs-of-london-group-d.md section H4)
      - https://fallenlondon.wiki/wiki/An_Invitation_to_the_Bazaar [1 text] (considered, nothing to badge: the success text is a variant table keyed to
        Airs bands, pure flavour with no reward variance -- see
        docs/superpowers/research/2026-09-27-airs-of-london-group-d.md section H3/H4)
      - https://fallenlondon.wiki/wiki/An_opportunity_for_profit [1 unlock] (implemented)
      - https://fallenlondon.wiki/wiki/Bones_in_the_River [1 unlock] (implemented)
      - https://fallenlondon.wiki/wiki/Celebrate_the_Feast_of_the_Exceptional_Rose! [1 unlock]
        (considered, nothing to badge: one clean option in a low-traffic annual event card, not
        worth a dedicated feature -- see
        docs/superpowers/research/2026-09-27-airs-of-london-group-d.md section H2)
      - https://fallenlondon.wiki/wiki/Deal_with_Unfinished_Men [1 unlock] (implemented)
      - https://fallenlondon.wiki/wiki/Donate_your_body_to_science_for_an_hour_or_two [1 unlock] (implemented)
      - https://fallenlondon.wiki/wiki/Fallen_London,_where_everything_is_as_it_should_be [1 text]
        (considered, nothing to badge: its one Airs-adjacent option is just a narrative link into
        the already-noted Usual Glut of Weather mechanic -- see
        docs/superpowers/research/2026-09-27-airs-of-london-group-d.md section H4)
      - https://fallenlondon.wiki/wiki/Guard_duty_at_the_Observatory [1 unlock] (implemented)
      - https://fallenlondon.wiki/wiki/Mrs_Gebrandt_asks_for_your_help [1 unlock] (retired: {{Retired}}
        on the wiki, a 2011 one-off)
      - https://fallenlondon.wiki/wiki/Perusal_of_Forgotten_Pages [1 text] (considered, nothing to
        badge: the Airs connection is cosmetic flavour text on a single fixed-reward action,
        redirect target is The Censored Census of 1862#Item Actions -- see
        docs/superpowers/research/2026-09-27-airs-of-london-group-d.md section H2)
      - https://fallenlondon.wiki/wiki/Provide_Training_at_the_Department_of_Menace_Eradication [1 unlock] (implemented)
      - https://fallenlondon.wiki/wiki/Rescue_Shipwrecked_Clay_Men [1 unlock] (implemented)
      - https://fallenlondon.wiki/wiki/Rob_a_drunk [1 unlock] (implemented: already covered by
        `someone-is-coming`'s existing "A furious and incoherent drunken rat" option -- its OTHER
        Airs-gated option's window is still unknown, a follow-up if full coverage is ever wanted --
        see docs/superpowers/research/2026-09-27-airs-of-london-group-d.md section A)
      - https://fallenlondon.wiki/wiki/The_Chandleress%27_Complaint [1 unlock] (implemented)
      - https://fallenlondon.wiki/wiki/The_Prussian_Salon [1 unlock] (not Airs of London: its
        options are gated by Airs of Ealing Gardens, a different randomiser -- likely a wiki
        miscategorisation; see docs/superpowers/research/2026-09-27-airs-of-london-group-d.md
        section B)
      - https://fallenlondon.wiki/wiki/The_Seeking_Road [1 unlock] (considered, nothing to badge:
        full page carries zero "Airs of London" mentions, every gate is Seeking Mr Eaten's Name
        content instead -- see docs/superpowers/research/2026-09-27-airs-of-london-group-d.md
        section H4)
      - https://fallenlondon.wiki/wiki/The_Usual_Glut_of_Weather_(The_Waswood) [1 text] (considered,
        nothing to badge yet: same pure-retitle case as The Usual Glut of Weather above -- alias
        the day a feature reaches A Jaunt in the (Weather) (The Waswood), not before)
      - https://fallenlondon.wiki/wiki/This_Morning%27s_Gazette [1 text] (considered, nothing to
        badge: full page carries zero "Airs of London" mentions -- see
        docs/superpowers/research/2026-09-27-airs-of-london-group-d.md section H4)
      - https://fallenlondon.wiki/wiki/The_Capering_Relicker_and_Gulliver_are_Outside_in_the_Street [2 unlock] (implemented as `relickers`)
      - https://fallenlondon.wiki/wiki/The_Coquettish_Relicker_and_Mathilde_are_Making_the_Rounds [2 unlock] (implemented as `relickers`)
      - https://fallenlondon.wiki/wiki/The_Curt_Relicker_and_Montgomery_are_Moving_Quietly_Past [2 unlock] (implemented as `relickers`)
      - https://fallenlondon.wiki/wiki/The_Shivering_Relicker_and_Pinnock_are_Trundling_By [2 unlock] (implemented as `relickers`)
      - https://fallenlondon.wiki/wiki/Work_in_your_Cabinet_Noir [1 text] (implemented: already
        covered by the existing `deciphering` and `disappearing` features -- see
        docs/superpowers/research/2026-09-27-airs-of-london-group-d.md section H3)


  Panels:
    - https://fallenlondon.wiki/wiki/Roof_Economy_(Guide) (Early Firmament) [Firmament overview] (implemented 2026-09-30 as the `economy` panel: no badge surface; see docs/superpowers/research/2026-09-30-economy.md)
    - https://fallenlondon.wiki/wiki/Stuiver_Grinding_(Guide) (Early Firmament) [Firmament overview] (implemented 2026-09-30 as the `economy` panel, together with steel per station, BSI sources, Hinterland Scrip an action and the statue table)

  Statues: the Marigold card's three all-statues and self-statue options (Statuesque Deviless, honey-dream, Reclaim the Inescapable
  Ubiquity) added to `station-statues` 2026-09-30.

  Menace Locations: Offer the Boatman a sacrifice (four options) added to `menace-locations` 2026-09-30; the Conflagration storylet was already
  badged by `parabola` (its old "left out" note was stale).

  Firmament: Enter the catacombs, Look for the Performer, Resolve to remove only one memory, and the Immanence endings in the tooltips of the options
  that feed them, added to `firmament` 2026-09-30 (161 options).

  Airs: the current Airs of London is read off the requirement icon's aria-label (captured 2026-09-30) and shown on the storylet heading and in tooltips.

# Done

Generic:
  - long `@description` tags → one short line, with the feature write-up in a block
    comment after `// ==/UserScript==` in every script and loader. Convention is in
    AGENTS.md, README.md and the two skills that touch metadata.

Kingdom of Loathing:
  - filter box items that can be used to get other items — the "pays out"
    checkbox on inventory.php, ux-enhancers 1.21. Verified in-game: filtering,
    packing, using an item while filtered, and unticking all behave.
  - sort those items by type — the "group by type" box under it, ux-enhancers
    1.22. Verified in-game: multi-use recipes / Meat / random yield / items,
    each under its own heading.
  - Black Rose Garden map — top-down map beside the 3D view on choice 1637, iotm.js
    1.35 (loader 1.55). Verified in-game by the author (2026-10-01): the map draws on
    load from an explored maze, the player arrow follows movement, the things table
    and legend table sit side by side beside the view and stay beside it at 125% zoom.
    Not reported on, so still unverified: Reset map, the earlier-day warning banner,
    and whether a fresh day's grid is complete before exploring (see
    okf/kingdom-of-loathing/open-questions.md).
  - Black Rose Garden go-to list — the game's own list of buttons to each point of
    interest (#rgpois, otherwise only reached with Tab Tab) shown on load; standalone 1.2,
    iotm.js 1.40 (loader 1.60). Verified in-game by the author (2026-10-05): the list
    shows and works.

  - Hide-UI settings — shared "Userscript settings" box on account.php plus a ⚙ button in
    the menu row, iotm.js 1.36 / quest-helper.js 2.2 (loader 1.56). Hides the IotM menu
    button and each IotM popup action, the Mer-kin button and the 8-Bit Realm box; kept in
    localStorage, shared across characters. Verified in-game by the author (2026-10-01):
    it works. Not reported on separately, so still unverified: the gear's fit in the menu
    row and the account.php placement fallback.

  - Bounty Hunter Hunter zone links — in questlog.php and the charpane's Current Quest
    list, the bounty's zone links to the map that holds it (Treasury -> Cobb's Knob),
    ux-enhancers 1.31 (loader 1.67). Verified in-game by the author (2026-10-19): it works.
    Only the zones of the bounties on hand were seen; the rest of the zone-to-map table
    is from KoLmafia's data and unclicked.

  - Baseball diamond done-for-today from adventure text — the IotM menu's Play Ball turns
    subdued when a choice, fight or adventure page says "That's all three innings you've
    got in you today" or "...your arm is done for today", iotm 1.41. Verified in-game by
    the author (2026-10-19): it works.

Fallen London:
  - "Optimize equipment" button beside every action with challenges — ux-enhancers
    3.4 (loader 0.54). Verified in-game by the author (2026-09-26): it works on real
    actions — it plans from the game's own API, makes the change by clicking through
    the Possessions tab and back with no page reload, handles an item whose click
    opens the Use/Equip popup, shows its result in a panel that is readable on a
    white action, and no longer refuses an action whose challenge level it cannot
    read ("Not counted: X"). Not reported on, so still unverified: Undo, Dismiss,
    filling an empty slot, the API-and-reload fallback, and the phone layout.


Fallen London feature switcher (done 2026-10-07; tested in game by the author 2026-10-07, wiki-links 0.10, ux-enhancers 3.6, choice-helper 1.52, loader 0.76):
  Settings under ⚙ UX with categories (London, Airs of London, Zailing, Parabola, Firmament, Railway & beyond, Seasonal, Menu entries), a search box, live switching, menu entries switchable on their own (a seasonal panel follows its festival feature), and a matching box on the Account page. Contract: okf/fallen-london/hide-ui-settings.md.

Kingdom of Loathing features (done 2026-10-07; tested in game by the author 2026-10-07, ux-enhancers 1.27, auto-combat 0.10, loader 1.64):
  - Mall store multibuy on mallstore.php: a checkbox and quantity per row and one "Buy checked" button; one confirm with the total, then buys row by row, stopping at the first short row.
  - Daily shopping list on mall.php: saved item + quantity rows, "+ perfect drinks" and "+ hi meins" quick-adds, "Buy list" plans the cheapest stores and shows one total. (An earlier stall after the first item was met with a timeout, one retry and per-item status; confirmed working afterwards.)
  - Rare-monster watch list: star banner and note on fight.php (rampaging adding machine built in), "watch" / "unwatch" links, Auto Combat stops with the fight left open, and the list edited under Userscript settings on account.php.
  - Ascension checklist on ascend.php: Interesting Coins (counted, coin shop link), blood cubic zirconia item skills (Blood Thinner, Spinal Tapas, Pheromone Cocktail), codpiece reminder, and a confirm on Ascend while a line is open.

Kingdom of Loathing Auto-Attack dropdown (done 2026-10-14; tested in game by the author 2026-10-14, ux-enhancers 1.30, auto-combat 0.12, loader 1.66):
  - Charpane "AA:" dropdown with account.php's Auto-Attack choices (off, weapon, skills, macros): shows the current setting in the expanded and compact charpanes, sits on one line with Auto Combat's button, a pick saves (matches account.php?tab=combat), "refresh list" picks up a new macro, and it still appears without auto-combat.
  - "Show Auto-Attack dropdown in the charpane" switch in account.php's Userscript settings hides and restores it without a reload.
