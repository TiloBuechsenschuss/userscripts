// ==UserScript==
// @name         KoL Crimbo 26 Helper
// @author       Tilo
// @namespace    https://github.com/TiloBuechsenschuss
// @downloadURL  https://raw.githubusercontent.com/TiloBuechsenschuss/userscripts/refs/heads/main/KingdomOfLoathing/standalone/crimbo26-helper.js
// @version      0.6
// @description  Picks up all gem piles, or mines all gem veins, of one element in Crimbo 2026's Endless Hell Labyrinth. Filters places, finds rooms, highlights on the map.
// @match        https://www.kingdomofloathing.com/crimbo26.php*
// @match        https://kingdomofloathing.com/crimbo26.php*
// @grant        none

// ==/UserScript==

/*
 * KoL Crimbo 26 Helper
 *
 * Adds a "Gem collector" box to the top of the Endless Hell Labyrinth's list of places (the page's
 *   "Accessible Mode"; the box is not shown in Map Mode). Pick piles or veins, pick an element,
 *   say how many adventures to spend at most, press Start: it visits every matching place in the
 *   list once, presses "Pick them Up" or "Mine the Vein" where the game offers it, and goes on.
 * Veins also come without an element (diamonds). A vein's element is worked out from its room's
 *   name, and checked against the gems named on its page before mining. A name that fits several
 *   elements is visited to find out, which costs nothing; the list then says "up to" that many.
 * Giant veins are left alone. An infernal chisel you own is used up by the game at the next vein.
 * A pile that needs more resistance than you have is skipped and costs nothing. The summary names
 *   the lowest resistance a skipped pile asked for.
 * The run ends when every place has been tried, the maximum is spent, you are out of adventures, or
 *   you press Stop. An empty maximum means "no limit". Adventures are measured, not guessed.
 * It also stops, and says why, when a page is not one it knows, when a fight starts, or when a
 *   pickup brings no item.
 * It works in the background. Stay on the labyrinth page: leaving or reloading it ends the run.
 * It equips, casts and buys nothing. Put your resistance gear, or your mining pick, on first.
 * Piles: confirmed working against the live page, overall (2026-12-16). Not reported one by one:
 *   the separate ways a run ends. Veins (0.3): not tried in game yet.
 *
 * Below it, a "Place filter" box, folded until you click its title; it remembers whether it was
 *   open. Pick any kind of place the labyrinth lists (giant veins, tubs, whiteboards, ...) and an
 *   element or "No element": it lists the places whose room has a name of that element, with the
 *   labyrinth's own links. A few adjectives (Grody, Ruined, Yawning) belong to two elements; the
 *   room's second word settles those. "Ruined Evil" and "Yawning Evil" rooms fit both Spooky and No
 *   element, so they are listed under both and marked. Not tried in game yet (0.5).
 *
 * Below that, a "Room finder" box, folded in the same way. Type the first letters of a room's three
 *   words, in the order of the name: "RLQ" finds every open "The R... L... Quarry". "?" stands for
 *   any letter. The letters name the room's three monsters, and the last one its drop; both are
 *   shown above the rooms. A room's link is the labyrinth's own: it starts a fight there and costs
 *   an adventure.
 * "All drops" at the end of that box is the whole table: location, item, what the item does.
 *   Not tried in game yet (0.4).
 *
 * In Map Mode, a "Highlight" button sits next to "View Whole Map". Tick "Dig through" or any kind of
 *   place, as many as you like, and the map marks them, each kind with its own shape. "Room element"
 *   narrows the places, not the dig targets. From close up the marked room also gets a frame.
 * The choice is remembered. Places that are used up and targets that are dug lose their mark within
 *   seconds; new ones appear after "Refresh", or after a visit to Accessible Mode.
 *   Confirmed working against the live page, overall (0.6, 2026-12-19).
 *
 * This is a STANDALONE script: it lives alone in KingdomOfLoathing/standalone/, is not part of the
 *   all-in-one loader, and has no on/off setting -- installing it is what turns it on.
 */

(function () {
  'use strict';

  // The page's facts are in okf/kingdom-of-loathing/crimbo26-labyrinth.md.
  // Same order as the inventory optimizer's element picker in ux-enhancers.js.
  const ELEMENTS = ['Hot', 'Cold', 'Spooky', 'Stench', 'Sleaze'];
  const NO_ELEMENT = 'None';
  const VEIN_ELEMENTS = ELEMENTS.concat(NO_ELEMENT);
  const GEMS = {
    ruby: 'Hot', rubies: 'Hot', sapphire: 'Cold', hematite: 'Spooky', emerald: 'Stench',
    amethyst: 'Sleaze', diamond: NO_ELEMENT
  };
  // A room is "The <adjective> <noun> <location>"; adjective and noun tell the element. The lists
  // are the page's own WORDS (<element>_1 and _2; "physical" is no element).
  const ROOM_WORDS = {
    Hot: [
      'ashen blazing charred diabolical exothermic fiery gas-Fired hot ignited jungle-Hot kindled lava-Soaked molten nuclear overheated pyroclastic qibli-Temperature red-Hot scalding tandoori unquenchable volcanic white-Hot xerothermic yellow-Hot zoroastrian',
      'arson blaze conflagration dutch-Oven eruption flame gasoline heatstroke ignition jet-Fuel kerosene lava magma napalm oven pyre quicklime radiation sauna thermite uranium volcano woodfire xylophone-Burning yule-Log zinc-Smelting'],
    Cold: [
      'arctic boreal chilling deep-Frozen endothermic frigid glacial hypothermic icy j\u00f6kulhlaupian klondikesque low-Temperature mid-Winter nippy overcooled polar quite-Cold refrigerated snowy tundral unheated very-Cold winter xenon-Cooled yakhch\u0101l-Temperature zero-Degree',
      'avalanche bone-Chilling cryogenics dry-Ice evaporative-Cooling frost glacier hoarfrost ice j\u00f6kulhlaup kelvin(0) leg-Freezing mistral numbing overcooling permafrost quick-Freeze refrigerator snow torpor unwarming vein-Freezing winter xylophone-Chilling yeti\'s zamboni'],
    Spooky: [
      'abandoned bloodstained creepy dreadful eldritch frightening ghoulish haunted ill-omened jinxed keening lightless macabre nightmarish ominous paranormal quaking ruined sinister terrifying uncanny voodoo witchy x-Rayed-Bones yawning zombie',
      'apparition bone corpse death evil funeral grave hag\'s idolatry jack-O-Lantern knucklebone lich\'s mortuary necromancer\'s occult poltergeist quiet(Eerily) revenant\'s shadow terror undead vampire\'s wraith xenoglossia yellowed-Bone zombie'],
    Stench: [
      'acrid bilious contaminated dirty effluvious feculent grody hurl-Inducing impure jungle-Scented kimchi-Scented leprous miasmatic noisome odoriferous putrescent queasiness-Inducing rancid stinking toxic unclean vile worm-Ridden xylene-Stinking yeasty zoo-Scented',
      'armpit belch crud dung effluent flatus gunk halitosis ichor jenkem kitchen-Waste latrine manure nausea odor putrefaction queasiness rot stink trash urine vomit waste xenocoprophagy yuckiness zymurgy'],
    Sleaze: [
      'adulterous burlesque clandestine deviant embarrassing fetishistic greasy hedonistic indecent juicy kinky lurid moist naughty oleaginous profane quasi-Pornographic raunchy sordid tawdry unwholesome venal wanton x-Rated yielding zipperless',
      'aphrodisiac butter courtesan\'s debauchery exploitation fishnet grease hookup innuendo jiggle kissing lubrication makeout nudity oleomargarine pomade quivering reprobate\'s sebum triglyceride underwear va-Va-Va-Voom waterbed xenophile\'s yak-Butter zoot-Suit'],
    None: [
      'awful bestial calamitous detestable evil fiendish grody horrible insufferable junk-Cluttered karmic loathsome malignant nasty obscene pernicious quiet ruined scary terrible uninviting vexatious wretched x-Shaped yawning zero-Fun',
      'angst blood culling demon evil flensing ghoul horror injustice judgment kitsch ligament murder non-Pleasant oblivion prison quisling\'s rending sacrifice torture ugliness vivisection wasting x-Ray yucky-Looking zealot\'s']
  };
  const roomWords = (text) => text.toLowerCase().trim().split(/\s+/);
  const ROOM_WORD_SETS = VEIN_ELEMENTS.map((element) =>
    ROOM_WORDS[element].map((list) => new Set(roomWords(list))));
  // By letter: the monster, then the location and its drop.
  // Source: https://wiki.kingdomofloathing.com/Endless_Hell_Labyrinth, read 2026-12-18.
  const LETTERS = {
    A: ['Anti-Angel', 'Abattoir', 'Hell nostril', 'combat item: sniff'],
    B: ['Balor', 'Bordello', 'sinful perfume', 'potion: +9 Sleaze Resistance'],
    C: ['Cerebrerus', 'Casino', 'abandoned beer', 'EPIC booze, potency 1'],
    D: ['Darned Soul', 'Dungeon', 'rickety shackles', 'potion: -100 Monster Level'],
    E: ['Evisceratee', 'Edifice', 'desk flask', 'EPIC booze, potency 1'],
    F: ['Fleshpile', 'Fortress', 'model fortress', 'potion: +300 Damage Absorption'],
    G: ['Grasper', 'Gazebo', 'charred bunting', 'potion: +9 Cold Resistance'],
    H: ['Headstack', 'Henge', 'stophenge', 'potion: +200% Combat Initiative'],
    I: ['Incubus Driver', 'Igloo', 'ice cube from Hell', 'potion: +9 Hot Resistance'],
    J: ['Judge of Souls', 'Jail', 'delousing powder', 'combat item: instakill'],
    K: ["Kleptocrat's Soul", 'Kiosk', 'Hell newspaper', 'potion: +300% Weapon and Spell Damage'],
    L: ['Liquefied Soul', 'Library', 'pamphlet of banishing', 'combat item: banish'],
    M: ['Manhandler', 'Museum', 'old infernal key', 'opens an old infernal lockbox (Vault)'],
    N: ['Nega-Cherub', 'Nursery', 'accursed fruit', "good food, size 1; for Lilith's pudding"],
    O: ['Old Soul', 'Orphanage', 'unused birthday cupcake', 'EPIC food, size 1'],
    P: ['Pitre\u00e2me', 'Prison', 'warm toilet hooch', 'EPIC booze, potency 1'],
    Q: ['Quisling Souls', 'Quarry', 'infernal chisel', 'more gems from your next Gem Vein'],
    R: ['Roaster', 'Restaurant', 'tortured egg', 'EPIC food, size 1'],
    S: ['Succubusker', 'Spire', 'infernal lightning rod', 'combat item: restores all MP'],
    T: ['Torturebot', 'Theater', 'slightly-burned popcorn', 'EPIC food, size 1'],
    U: ['Unwashed Soul', 'Undercroft', 'twice-burned ashes', 'potion: +9 Spooky Resistance'],
    V: ['Void Cook', 'Vault', 'old infernal lockbox', 'Hell gems; needs an old infernal key (Museum)'],
    W: ['Wretched Soul', 'Windmill', 'accursed flour', "for Lilith's pudding"],
    X: ['Xylophone Demon', 'Xylophone-Store', 'infernal xylophone mallet', 'combat item: swaps in another monster'],
    Y: ['Yodeler', 'Yurt', 'ultraconcentrated patchouli oil', 'potion: +9 Stench Resistance'],
    Z: ['Zippergut', 'Ziggurat', 'blood of the damned', 'potion: +300% Max HP']
  };
  const MAX_ROOMS_SHOWN = 100;
  const ROOMS_ID = 'tm-crimbo26-rooms';
  const ROOMS_PREFS_KEY = 'tm-crimbo26-rooms';
  const FILTER_ID = 'tm-crimbo26-filter';
  const FILTER_PREFS_KEY = 'tm-crimbo26-filter';
  const HIGHLIGHT_ID = 'tm-crimbo26-highlight';
  const HIGHLIGHT_PREFS_KEY = 'tm-crimbo26-highlight';
  const PREFS_KEY = 'tm-crimbo26-piles';
  const PANEL_ID = 'tm-crimbo26-piles';
  const REQUEST_DELAY_MS = 300;
  const REFRESH_MS = 2000;

  // === Reading pages (regex over text, so the tests need no DOM) ========

  function decode(text) {
    return String(text).replace(/&quot;/g, '"').replace(/&#0?39;/g, "'")
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
  }

  function plainText(html) {
    return decode(String(html)
      .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
  }

  // One attribute of a tag, quoted either way or not at all; null when absent.
  function attr(tag, name) {
    const m = new RegExp('\\s' + name + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))', 'i').exec(tag);
    if (!m) return null;
    return decode(m[1] !== undefined ? m[1] : m[2] !== undefined ? m[2] : m[3]);
  }

  // What a visited place turned out to be (the title and button tell piles from veins):
  //   { kind: 'pickup', fields, cost }  the button is live; fields is what its form posts
  //   { kind: 'blocked', needs }        the greyed-out button, which sits in no form
  //   { kind: 'gone' }                  the labyrinth itself came back instead of the place
  //   { kind: 'unknown' }               anything else
  function parsePlace(html, title, button) {
    const page = String(html || '');
    if (!new RegExp('>\\s*(?:A )?' + title + '\\s*<', 'i').test(page)) {
      return { kind: /\sid=["']?(?:accintro|bartitle)\b/i.test(page) ? 'gone' : 'unknown' };
    }
    const forms = page.match(/<form\b[\s\S]*?<\/form>/gi) || [];
    for (const form of forms) {
      if (!/choice\.php/i.test(attr(form.match(/<form\b[^>]*>/i)[0], 'action') || '')) continue;
      const fields = {};
      let label = null;
      (form.match(/<input\b[^>]*>/gi) || []).forEach((tag) => {
        const type = (attr(tag, 'type') || '').toLowerCase();
        if (type === 'submit') label = attr(tag, 'value');
        else if (attr(tag, 'name')) fields[attr(tag, 'name')] = attr(tag, 'value') || '';
      });
      if (!button.test(label || '')) continue;
      if (!fields.pwd || !fields.whichchoice || !fields.option) continue;
      const cost = /\((\d+)\)/.exec(label);
      return { kind: 'pickup', fields: fields, cost: cost ? Number(cost[1]) : 0 };
    }
    const needs = /requires\s+([\d,]+)\s+\w+\s+resistance/i.exec(plainText(page));
    if (needs) return { kind: 'blocked', needs: Number(needs[1].replace(/,/g, '')) };
    return { kind: 'unknown' };
  }

  function parsePile(html, element) {
    return parsePlace(html, 'Pile of ' + element + ' Gems', /^\s*Pick them up/i);
  }

  // As parsePlace, plus { kind: 'other', element } for a vein of a different element. A live
  // vein whose gems the page does not name is 'unknown': never mine on a guess.
  function parseVein(html, element) {
    const found = parsePlace(html, 'Gem Vein', /^\s*Mine the vein/i);
    if (found.kind !== 'pickup') return found;
    const gem = /\bHell (rubies|ruby|sapphire|hematite|emerald|amethyst|diamond)s?\b/i
      .exec(plainText(html));
    if (!gem) return { kind: 'unknown' };
    const actual = GEMS[gem[1].toLowerCase()];
    return actual === element ? found : { kind: 'other', element: actual };
  }

  // The elements a room's name allows. Both words must fit; failing that (a word the page has
  // since changed) either one; failing that the name says nothing, so every element.
  // Remembered by name: the list has thousands of veins and is counted every few seconds.
  const knownRooms = new Map();
  function roomElements(name) {
    let elements = knownRooms.get(name);
    if (!elements) {
      const words = roomWords(String(name || '').replace(/^The /, ''));
      const hits = ROOM_WORD_SETS.map((sets) =>
        sets.filter((set, n) => set.has(words[n])).length);
      const best = Math.max(...hits);
      elements = VEIN_ELEMENTS.filter((element, n) => hits[n] === best);
      knownRooms.set(name, elements);
    }
    return elements;
  }

  // The "You acquire ..." lines of a reply, as text.
  function parseGains(html) {
    return (String(html || '').match(/You acquire[\s\S]{0,300}?<\/b>(?:\s*\(\d+\))?/gi) || [])
      .map(plainText);
  }

  // The maximum field: blank is no limit (null), a whole number from 1 is itself,
  // anything else is undefined, which Start refuses.
  function parseMax(text) {
    const t = String(text).trim();
    if (!t) return null;
    return /^\d+$/.test(t) && Number(t) >= 1 ? Number(t) : undefined;
  }

  function pilesOf(data, element) {
    return (data && data.poi && data.poi['Pile of ' + element + ' Gems']) || [];
  }

  // The elements of the room a place is in. Guard towers and portals carry their own title in
  // front of the room's name: "<title>, in The Red-Hot Lava Jail".
  function placeElements(place) {
    return roomElements(place.t.replace(/^.*, in (?=The )/, ''));
  }

  // The places under one of the page's headings whose room fits the element.
  function placesOf(data, heading, element) {
    return ((data && data.poi && data.poi[heading]) || [])
      .filter((place) => placeElements(place).indexOf(element) >= 0);
  }

  // Giant veins have a heading of their own, "Giant Vein of Gems".
  function veinsOf(data, element) {
    return placesOf(data, 'Gem Vein', element);
  }

  // === Rooms by their letters ===========================================

  // "r l q" is "RLQ"; null unless it is three letters or "?".
  function parseLetters(text) {
    const letters = String(text).replace(/\s+/g, '').toUpperCase();
    return /^[A-Z?]{3}$/.test(letters) ? letters : null;
  }

  function initials(name) {
    return name.replace(/^The /, '').split(' ').map((word) => word.charAt(0).toUpperCase()).join('');
  }

  // The open rooms with these letters. The page's fight list is keyed by first letter.
  function roomsOf(data, letters) {
    const fight = (data && data.fight) || {};
    const pattern = new RegExp('^' + letters.replace(/\?/g, '.') + '$');
    const keys = letters.charAt(0) === '?' ? Object.keys(fight).sort() : [letters.charAt(0)];
    return keys.reduce((all, key) =>
      all.concat((fight[key] || []).filter((room) => pattern.test(initials(room.n)))), []);
  }

  // "Monsters: Roaster, Liquefied Soul, Quisling Souls · Drop: infernal chisel (...)"
  function lettersText(letters) {
    const monsters = letters.split('').map((c) => (c === '?' ? 'any' : LETTERS[c][0]));
    const last = LETTERS[letters.charAt(2)];
    return 'Monsters: ' + monsters.join(', ') +
      (last ? ' · Drop: ' + last[2] + ' (' + last[3] + ')' : '');
  }

  // === Highlights on the map ============================================

  const DIG = 'Dig through';
  const ANY_ELEMENT = 'Any';
  // Each ticked kind holds a slot, and the slot gives its shape and colour. The shape tells kinds
  // apart; 8 shapes and 7 colours share no factor, so 56 slots all differ.
  // Shapes are outlines in a box from -1 to 1.
  const ring = (n, radius, turn) => Array.from({ length: n }, (_, k) => {
    const angle = (turn + k / n) * 2 * Math.PI;
    return [radius(k) * Math.sin(angle), -radius(k) * Math.cos(angle)];
  });
  const PLUS = [[-0.35, -1], [0.35, -1], [0.35, -0.35], [1, -0.35], [1, 0.35], [0.35, 0.35],
    [0.35, 1], [-0.35, 1], [-0.35, 0.35], [-1, 0.35], [-1, -0.35], [-0.35, -0.35]];
  const SHAPES = [
    [[0, -1], [1, 0], [0, 1], [-1, 0]],
    ring(20, () => 0.9, 0),
    [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]],
    [[0, -1], [1, 0.8], [-1, 0.8]],
    PLUS,
    ring(10, (k) => (k % 2 ? 0.45 : 1.1), 0),
    [[0, 1], [1, -0.8], [-1, -0.8]],
    PLUS.map(([x, y]) => [(x - y) * 0.75, (x + y) * 0.75])
  ];
  const MARK_COLORS = ['#ffd400', '#00d5ff', '#ff8c1a', '#ffffff', '#4d8dff', '#ff7ad9', '#b89bff'];
  const FRAME_FROM = 64; // pixels per room; from here on the game draws rooms in detail

  // The entries one highlight choice stands for. The element is the room's.
  function targetsOf(data, kind, element) {
    if (!data) return [];
    if (kind === DIG) return [].concat(...Object.values(data.dig || {}));
    return element === ANY_ELEMENT ? (data.poi && data.poi[kind]) || [] : placesOf(data, kind, element);
  }

  // Ticks or unticks a kind; the others keep their slots.
  function toggleSlot(slots, kind) {
    const next = slots.slice();
    const at = next.indexOf(kind);
    if (at >= 0) next[at] = null;
    else if (next.indexOf(null) >= 0) next[next.indexOf(null)] = kind;
    else next.push(kind);
    return next;
  }

  // A mark's width: thousands in view are drawn small, a handful large enough to find.
  function markSize(inView, roomPx) {
    const least = inView > 3000 ? 4 : inView > 300 ? 8 : 13;
    return Math.max(least, Math.min(22, roomPx * 0.5));
  }

  function drawMark(ctx, slot, x, y, size) {
    ctx.beginPath();
    SHAPES[slot % SHAPES.length].forEach((point, n) => {
      ctx[n ? 'lineTo' : 'moveTo'](x + point[0] * size / 2, y + point[1] * size / 2);
    });
    ctx.closePath();
    ctx.fillStyle = MARK_COLORS[slot % MARK_COLORS.length];
    if (size >= 7) {
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#000';
      ctx.stroke();
    }
    ctx.fill();
  }

  const KINDS = {
    piles: { label: 'Gem piles', one: 'pile', elements: ELEMENTS, places: pilesOf, parse: parsePile },
    veins: { label: 'Gem veins', one: 'vein', elements: VEIN_ELEMENTS, places: veinsOf, parse: parseVein }
  };

  function elementName(element) {
    return element === NO_ELEMENT ? 'No element' : element;
  }

  // "Hot (12)", or "Hot (up to 12)" when a place in the count may be of another element.
  function countText(element, count, unsure) {
    return elementName(element) + ' (' + (unsure ? 'up to ' : '') + count + ')';
  }

  function optionText(kind, data, element) {
    if (!data) return elementName(element);
    const places = kind.places(data, element);
    return countText(element, places.length,
      kind === KINDS.veins && places.some((p) => placeElements(p).length > 1));
  }

  // === The run ==========================================================
  // `io` is everything that touches the outside, so the tests can drive this:
  //   adventures()      -> adventures left, from api.php
  //   visit(place)      -> the place's page: { url, text }
  //   pick(fields)      -> the reply to the place's form: { url, text }
  //   leave()           -> what the game's own close button requests
  //   listed(place)     -> whether the labyrinth still lists the place
  //   stopped()         -> whether Stop was pressed
  //   report(run, line) -> show progress, and a log line if there is one
  async function runPlaces(places, kind, element, max, io) {
    const run = {
      total: places.length, tried: 0, picked: 0, blocked: 0, gone: 0, other: 0, used: 0,
      lowestNeed: null, reason: ''
    };
    const num = (v) => {
      const n = v == null || v === '' ? NaN : Number(v);
      if (!Number.isFinite(n)) throw new Error('could not read your adventures from api.php');
      return n;
    };
    const end = (reason) => { run.reason = reason; io.report(run); return run; };

    let left = num(await io.adventures());
    for (const place of places) {
      if (io.stopped()) return end('stopped by you');
      if (left <= 0) return end('no adventures left');
      if (max != null && run.used >= max) return end('maximum reached');

      const where = place.t + ' (' + place.xy + ')';
      if (!io.listed(place)) {
        run.tried++;
        run.gone++;
        io.report(run, '– ' + where + ': no longer listed');
        continue;
      }
      const page = await io.visit(place);
      if (/\/fight\.php/i.test(page.url)) return end('you are in a fight');
      const found = kind.parse(page.text, element);
      if (found.kind === 'unknown') {
        return end('unexpected page at ' + where + ': ' + plainText(page.text).slice(0, 160));
      }
      run.tried++;
      if (found.kind === 'gone') {
        run.gone++;
        io.report(run, '– ' + where + ': not there any more');
        continue;
      }
      if (found.kind === 'other') {
        await io.leave();
        run.other++;
        io.report(run, '– ' + where + ': other element (' + elementName(found.element) + ')');
        continue;
      }
      if (found.kind === 'blocked') {
        await io.leave();
        run.blocked++;
        if (run.lowestNeed == null || found.needs < run.lowestNeed) run.lowestNeed = found.needs;
        io.report(run, '✘ ' + where + ': needs ' + found.needs + ' resistance');
        continue;
      }

      // Never begin a pickup the limits do not cover, nor one after Stop.
      const reason = io.stopped() ? 'stopped by you'
        : found.cost > left ? 'not enough adventures left'
          : max != null && run.used + found.cost > max ? 'maximum reached' : null;
      if (reason) {
        run.tried--;
        await io.leave();
        return end(reason);
      }

      const reply = await io.pick(found.fields);
      // Per-pickup difference, clamped: eating during a run must not give turns back.
      const now = num(await io.adventures());
      run.used += Math.max(0, left - now);
      left = now;
      if (/\/fight\.php/i.test(reply.url)) return end('a fight started at ' + where);
      const gains = parseGains(reply.text);
      await io.leave();
      if (!gains.length) {
        return end('no item from ' + where + ': ' + plainText(reply.text).slice(0, 160));
      }
      run.picked++;
      io.report(run, '✔ ' + where + ': ' + gains.join(', '));
    }
    return end('every ' + kind.one + ' tried');
  }

  function summary(run, max) {
    return run.used + (max != null ? ' / ' + max : '') + ' adventures · ' +
      run.tried + ' / ' + run.total + ' tried · ' + run.picked + ' collected' +
      (run.blocked ? ' · ' + run.blocked + ' need more resistance' : '') +
      (run.lowestNeed != null ? ' (lowest: ' + run.lowestNeed + ')' : '') +
      (run.other ? ' · ' + run.other + ' of another element' : '') +
      (run.gone ? ' · ' + run.gone + ' gone' : '');
  }

  // === The page =========================================================

  function labyrinth() {
    return typeof window.c26acc === 'function' ? window.c26acc() : null;
  }

  async function request(url, options) {
    const res = await fetch(url, Object.assign(
      { credentials: 'same-origin', cache: 'no-store' }, options));
    if (!res.ok) throw new Error('HTTP ' + res.status + ' for ' + url.split('?')[0]);
    return res;
  }
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function pageIo(kind, element, stopped, report) {
    const page = async (url, options) => {
      await sleep(REQUEST_DELAY_MS);
      const res = await request(url, options);
      return { url: res.url, text: await res.text() };
    };
    return {
      adventures: async () =>
        (await (await request('api.php?what=status&for=tm-crimbo26')).json()).adventures,
      visit: (place) => page(place.h),
      pick: (fields) => page('choice.php', { method: 'POST', body: new URLSearchParams(fields) }),
      leave: () => request('crimbo26.php?action=leave'),
      listed: (place) => kind.places(labyrinth(), element).some((p) => p.i === place.i),
      stopped: stopped,
      report: report
    };
  }

  function loadPrefs(key) {
    try { return JSON.parse(localStorage.getItem(key)) || {}; } catch (e) { return {}; }
  }
  function savePrefs(key, prefs) {
    try { localStorage.setItem(key, JSON.stringify(prefs)); } catch (e) { /* no storage */ }
  }

  // A box that is folded until opened; its title bar is the switch.
  function foldingPanel(make, id, title, open) {
    const panel = make('details', 'border:1px solid blue;margin:8px 0;font-size:13px');
    panel.id = id;
    panel.open = !!open;
    panel.appendChild(make('summary',
      'background:blue;color:#fff;font-weight:bold;text-align:center;padding:3px;cursor:pointer',
      title));
    return panel;
  }

  // The "Place filter" box, and the function that brings it up to date.
  function placeFilter(make) {
    const prefs = loadPrefs(FILTER_PREFS_KEY);
    let heading = prefs.heading || 'Giant Vein of Gems';
    const panel = foldingPanel(make, FILTER_ID, 'Place filter', prefs.open);
    const body = make('div', 'padding:6px 8px');
    panel.appendChild(body);

    const controls = make('div', 'display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center');
    body.appendChild(controls);
    const addSelect = (text) => {
      const label = make('label', '', text);
      const select = make('select');
      label.appendChild(select);
      controls.appendChild(label);
      return select;
    };
    const addOption = (select, value, text) => {
      const option = make('option', '', text);
      option.value = value;
      select.appendChild(option);
    };
    const headingSelect = addSelect('Place: ');
    const elementSelect = addSelect('Element: ');
    VEIN_ELEMENTS.forEach((element) => addOption(elementSelect, element, elementName(element)));
    if (VEIN_ELEMENTS.indexOf(prefs.element) >= 0) elementSelect.value = prefs.element;

    const count = make('div', 'margin-top:4px;font-weight:bold');
    count.setAttribute('role', 'status');
    const list = make('ul', 'max-height:16em;overflow:auto');
    body.appendChild(count);
    body.appendChild(list);

    // Redraws only what changed, so an open dropdown or a focused link is left alone.
    let drawnHeadings = '';
    let drawn = '';
    const update = () => {
      if (!panel.open) return;
      const data = labyrinth();
      if (!data) {
        count.textContent = 'The labyrinth is still loading.';
        return;
      }
      // The chosen heading stays in the dropdown even when its last place is gone.
      const headings = Object.keys(data.poi);
      if (headings.indexOf(heading) < 0) headings.push(heading);
      headings.sort();
      if (headings.join('|') !== drawnHeadings) {
        drawnHeadings = headings.join('|');
        headingSelect.textContent = '';
        headings.forEach((name) => addOption(headingSelect, name, name));
        headingSelect.value = heading;
      }
      Array.from(elementSelect.options).forEach((option) => {
        const found = placesOf(data, heading, option.value);
        const text = countText(option.value, found.length,
          found.some((place) => placeElements(place).length > 1));
        if (option.textContent !== text) option.textContent = text;
      });

      const places = placesOf(data, heading, elementSelect.value);
      const key = heading + '|' + elementSelect.value + '|' + places.map((place) => place.i).join();
      if (key === drawn) return;
      drawn = key;
      count.textContent = !places.length ? 'None in the list right now.'
        : places.length + (places.length === 1 ? ' place' : ' places');
      const items = document.createDocumentFragment();
      places.forEach((place) => {
        const item = make('li');
        const link = make('a', '', place.t);
        link.href = place.h;
        item.appendChild(link);
        const elements = placeElements(place);
        item.appendChild(make('span', 'color:#555', ' at ' + place.xy +
          (elements.length > 1 ? ' · ' + elements.map(elementName).join(' or ') : '')));
        items.appendChild(item);
      });
      list.textContent = '';
      list.appendChild(items);
    };
    const save = () => savePrefs(FILTER_PREFS_KEY,
      { heading: heading, element: elementSelect.value, open: panel.open });
    const changed = () => {
      if (headingSelect.value) heading = headingSelect.value;
      save();
      update();
      list.scrollTop = 0;
    };
    headingSelect.addEventListener('change', changed);
    elementSelect.addEventListener('change', changed);
    panel.addEventListener('toggle', () => { save(); update(); });
    update();
    return { panel: panel, update: update };
  }

  // The "Room finder" box, and the function that brings its results up to date.
  function roomFinder(make) {
    const panel = foldingPanel(make, ROOMS_ID, 'Room finder', loadPrefs(ROOMS_PREFS_KEY).open);
    const body = make('div', 'padding:6px 8px');
    panel.appendChild(body);

    const label = make('label', '', 'Three letters: ');
    const input = make('input', 'width:5em;text-transform:uppercase');
    input.type = 'text';
    input.autocomplete = 'off';
    input.placeholder = 'RLQ';
    label.appendChild(input);
    body.appendChild(label);
    body.appendChild(make('span', 'color:#555', ' ? = any letter'));
    const about = make('div', 'margin-top:4px');
    const count = make('div', 'margin-top:4px;font-weight:bold');
    count.setAttribute('role', 'status');
    const list = make('ul', 'max-height:16em;overflow:auto');
    [about, count, list].forEach((el) => body.appendChild(el));

    // Redraws only when something changed, so a focused link keeps its focus.
    let drawn = '';
    const update = () => {
      if (!panel.open) return;
      const letters = parseLetters(input.value);
      const data = letters && labyrinth();
      const rooms = data ? roomsOf(data, letters) : [];
      const key = !letters ? (input.value.trim() ? 'incomplete' : '')
        : data ? letters + rooms.map((room) => room.i).join() : 'loading';
      if (key === drawn) return;
      drawn = key;
      about.textContent = letters ? lettersText(letters) : '';
      list.textContent = '';
      if (!data) {
        count.textContent = letters ? 'The labyrinth is still loading.'
          : key ? 'Type three letters, or ? for any.' : '';
        return;
      }
      count.textContent = !rooms.length ? 'No open room has these letters.'
        : rooms.length + (rooms.length === 1 ? ' room' : ' rooms') +
          (rooms.length > MAX_ROOMS_SHOWN ? ', first ' + MAX_ROOMS_SHOWN + ' shown' : '');
      rooms.slice(0, MAX_ROOMS_SHOWN).forEach((room) => {
        const item = make('li');
        const link = make('a', '', room.t);
        link.href = room.h;
        link.title = 'Fight here (1 adventure)';
        item.appendChild(link);
        item.appendChild(make('span', 'color:#555', ' at ' + room.xy + ' · ' +
          roomElements(room.n).map(elementName).join(' or ')));
        list.appendChild(item);
      });
    };
    input.addEventListener('input', update);
    panel.addEventListener('toggle', () => {
      savePrefs(ROOMS_PREFS_KEY, { open: panel.open });
      update();
    });

    body.appendChild(make('div', 'margin-top:6px;font-weight:bold', 'All drops'));
    const table = make('table', 'font-size:13px;border-collapse:collapse');
    const row = (tag, cells) => {
      const tr = make('tr');
      cells.forEach((text) => tr.appendChild(make(tag,
        'text-align:left;vertical-align:top;padding:2px 8px 2px 0;border-bottom:1px solid #ccc', text)));
      table.appendChild(tr);
    };
    row('th', ['Location', 'Drop', 'What it does']);
    Object.keys(LETTERS).forEach((letter) => row('td', LETTERS[letter].slice(1)));
    body.appendChild(table);
    return { panel: panel, update: update };
  }

  // The "Highlight" button of Map Mode, its menu, and the marks, which are on a canvas of their own:
  // the game repaints its canvas from scratch.
  function mapHighlighter(make) {
    const all = document.getElementById('all');
    const map = document.getElementById('cv');
    const needed = ['c26acc', 'c26setacc', 'c26roombox', 'c26open', 'c26spent', 'c26dugcount'];
    if (!all || !map || needed.some((name) => typeof window[name] !== 'function')) return;

    const prefs = loadPrefs(HIGHLIGHT_PREFS_KEY);
    let slots = Array.isArray(prefs.slots)
      ? prefs.slots.map((kind) => (typeof kind === 'string' ? kind : null)) : [];
    let element = VEIN_ELEMENTS.indexOf(prefs.element) >= 0 ? prefs.element : ANY_ELEMENT;

    const canvas = make('canvas',
      'position:absolute;inset:0;width:100%;height:100%;pointer-events:none');
    map.insertAdjacentElement('afterend', canvas);
    const ctx = canvas.getContext('2d');

    const button = make('button', 'margin-left:4px', 'Highlight');
    button.type = 'button';
    button.id = HIGHLIGHT_ID;
    button.className = 'button';
    button.title = 'mark dig targets and places on the map';
    button.setAttribute('aria-expanded', 'false');
    all.insertAdjacentElement('afterend', button);
    all.parentNode.style.flexWrap = 'wrap'; // one button more than a phone's width holds

    // In the map's box and not in the bar, so that it fits a phone's screen.
    const menu = make('div', 'position:absolute;right:6px;top:6px;z-index:4;background:#fff;' +
      'border:1px solid blue;padding:6px 8px;font-size:13px;max-width:calc(100% - 30px);' +
      'max-height:calc(100% - 50px);overflow:auto;box-sizing:border-box;display:none');
    const top = make('div', 'display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center');
    const elementLabel = make('label', '', 'Room element: ');
    const elementSelect = make('select');
    [ANY_ELEMENT].concat(VEIN_ELEMENTS).forEach((name) => {
      const option = make('option', '', elementName(name));
      option.value = name;
      elementSelect.appendChild(option);
    });
    elementSelect.value = element;
    elementLabel.appendChild(elementSelect);
    const refresh = make('button', '', 'Refresh');
    refresh.type = 'button';
    refresh.className = 'button';
    refresh.title = 'look for new targets';
    top.appendChild(elementLabel);
    top.appendChild(refresh);
    const list = make('div', 'margin-top:4px');
    menu.appendChild(top);
    menu.appendChild(list);
    canvas.insertAdjacentElement('afterend', menu);

    const isOpen = () => menu.style.display !== 'none';
    const wanted = () => slots.some((kind) => kind);
    // Room positions are parsed once per reading; `targets` is per slot.
    let targets = [];
    let readPoi = null;
    let drawn = '';

    const isLeft = (kind, place) => {
      if (kind === DIG) return !window.c26open(place.i);
      const at = place.xy.split(',');
      return !window.c26spent(Number(at[0]), Number(at[1]));
    };

    const collect = () => {
      const data = labyrinth();
      readPoi = data && data.poi;
      targets = slots.map((kind) => (kind ? targetsOf(data, kind, element) : []).map((place) => {
        const at = place.xy.split(',');
        return { place: place, x: Number(at[0]), y: Number(at[1]) };
      }));
      drawn = '';
    };

    // The game builds its lists only as it enters Accessible Mode. Going there and back within one
    // task paints nothing. False while the rooms are still loading.
    const read = () => {
      const data = labyrinth();
      if (data && data.on) return true;
      if (!window.c26dugcount()) return false;
      const focused = document.activeElement;
      try { window.c26setacc(true); } finally { window.c26setacc(false); }
      if (focused && focused !== document.activeElement && focused.focus) focused.focus();
      return !!labyrinth();
    };

    const fillList = () => {
      const data = labyrinth();
      list.textContent = '';
      if (!data) {
        list.textContent = 'The labyrinth is still loading.';
        return;
      }
      // A ticked kind stays in the list when its last place is gone.
      const kinds = Object.keys(data.poi);
      slots.forEach((kind) => {
        if (kind && kind !== DIG && kinds.indexOf(kind) < 0) kinds.push(kind);
      });
      [DIG].concat(kinds.sort()).forEach((kind) => {
        const row = make('label', 'display:flex;gap:6px;align-items:center;padding:3px 0;cursor:pointer');
        const box = make('input', 'margin:0');
        box.type = 'checkbox';
        box.checked = slots.indexOf(kind) >= 0;
        const sample = make('canvas', 'width:16px;height:16px;flex:none');
        sample.width = sample.height = 32;
        const drawSample = () => {
          const g = sample.getContext('2d');
          g.setTransform(2, 0, 0, 2, 0, 0);
          g.clearRect(0, 0, 16, 16);
          const slot = slots.indexOf(kind);
          if (slot >= 0) drawMark(g, slot, 8, 8, 11);
        };
        drawSample();
        box.addEventListener('change', () => {
          slots = toggleSlot(slots, kind);
          drawSample();
          save();
          collect();
          run();
        });
        const count = targetsOf(data, kind, element).filter((place) => isLeft(kind, place)).length;
        row.appendChild(box);
        row.appendChild(sample);
        row.appendChild(make('span', '', kind + ' (' + count + ')'));
        list.appendChild(row);
      });
    };
    const save = () => savePrefs(HIGHLIGHT_PREFS_KEY, { slots: slots, element: element });

    const draw = () => {
      const ratio = window.devicePixelRatio || 1;
      const width = map.clientWidth;
      const height = map.clientHeight;
      if (!width || !height) return;
      const key = window.c26roombox(0).concat(width, height, ratio).join();
      if (key === drawn) return;
      drawn = key;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      targets.forEach((list, slot) => {
        if (!list.length) return;
        // One room's place on the screen gives everyone's.
        const box = window.c26roombox(list[0].place.i);
        const room = box[2];
        const left = box[0] - list[0].x * room;
        const up = box[1] - list[0].y * room;
        const shown = list.filter((t) => {
          const x = left + t.x * room;
          const y = up + t.y * room;
          return x > -room - 12 && y > -room - 12 && x < width + 12 && y < height + 12 &&
            isLeft(slots[slot], t.place);
        });
        const size = markSize(shown.length, room);
        shown.forEach((t) => {
          const x = left + t.x * room;
          const y = up + t.y * room;
          if (room < FRAME_FROM) {
            drawMark(ctx, slot, x + room / 2, y + room / 2, size);
            return;
          }
          // Close up: a frame, and the mark in the corner, clear of the room's own pictures.
          [['#000', 6], [MARK_COLORS[slot % MARK_COLORS.length], 3]].forEach(([color, line]) => {
            ctx.strokeStyle = color;
            ctx.lineWidth = line;
            ctx.strokeRect(x + 4, y + 4, room - 8, room - 8);
          });
          drawMark(ctx, slot, x + 8 + size / 2, y + 8 + size / 2, size);
        });
      });
    };

    // Follows the map frame by frame, but only while something is ticked.
    let following = false;
    const frame = () => {
      draw();
      following = wanted();
      if (following) requestAnimationFrame(frame);
    };
    const run = () => {
      if (following) return;
      following = true;
      requestAnimationFrame(frame);
    };
    const update = () => {
      if (!isOpen() && !wanted()) return;
      const data = labyrinth();
      if (!data && !read()) return;
      if (labyrinth().poi !== readPoi) {
        collect();
        if (isOpen()) fillList();
      }
      drawn = ''; // places may have been used up
      if (wanted()) run();
    };

    const setOpen = (open) => {
      menu.style.display = open ? '' : 'none';
      button.setAttribute('aria-expanded', String(open));
      if (!open) return;
      update();
      fillList();
    };
    button.addEventListener('click', () => setOpen(!isOpen()));
    refresh.addEventListener('click', () => {
      read();
      collect();
      fillList();
    });
    elementSelect.addEventListener('change', () => {
      element = elementSelect.value;
      save();
      collect();
      fillList();
    });
    // The map moves on arrow keys unless they come from an <input>; the dropdown needs them.
    menu.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') { setOpen(false); button.focus(); }
      ev.stopPropagation();
    });
    setInterval(update, REFRESH_MS);
    update();
  }

  function init() {
    // Only the labyrinth page has this; the place pages crimbo26.php also serves do not.
    const acc = document.getElementById('acc');
    if (!acc || document.getElementById(PANEL_ID)) return;

    const make = (tag, css, text) => {
      const el = document.createElement(tag);
      if (css) el.style.cssText = css;
      if (text) el.textContent = text;
      return el;
    };
    const prefs = loadPrefs(PREFS_KEY);
    const panel = make('div', 'border:1px solid blue;margin:8px 0;font-size:13px');
    panel.id = PANEL_ID;
    panel.appendChild(make('div',
      'background:blue;color:#fff;font-weight:bold;text-align:center;padding:3px', 'Gem collector'));
    const body = make('div', 'padding:6px 8px');
    panel.appendChild(body);

    const controls = make('div', 'display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center');
    body.appendChild(controls);
    const kindLabel = make('label', '', 'Collect: ');
    const kindSelect = make('select');
    Object.keys(KINDS).forEach((key) => {
      const option = make('option', '', KINDS[key].label);
      option.value = key;
      kindSelect.appendChild(option);
    });
    if (KINDS[prefs.kind]) kindSelect.value = prefs.kind;
    kindLabel.appendChild(kindSelect);
    controls.appendChild(kindLabel);

    const elementLabel = make('label', '', 'Element: ');
    const select = make('select');
    // Only veins come without an element, so the choices depend on the kind.
    const fillElements = (wanted) => {
      const elements = KINDS[kindSelect.value].elements;
      select.textContent = '';
      elements.forEach((element) => {
        const option = make('option', '', elementName(element));
        option.value = element;
        select.appendChild(option);
      });
      select.value = elements.indexOf(wanted) >= 0 ? wanted : elements[0];
    };
    fillElements(prefs.element);
    elementLabel.appendChild(select);
    controls.appendChild(elementLabel);

    const maxLabel = make('label', '', 'Max adventures: ');
    const maxInput = make('input', 'width:5em');
    maxInput.type = 'text';
    maxInput.inputMode = 'numeric';
    maxInput.placeholder = 'no limit';
    maxInput.value = prefs.max || '';
    maxLabel.appendChild(maxInput);
    controls.appendChild(maxLabel);

    const button = make('button', '', 'Start');
    button.type = 'button';
    button.className = 'button';
    controls.appendChild(button);

    const status = make('div', 'margin-top:4px;font-weight:bold');
    status.setAttribute('role', 'status');
    body.appendChild(status);
    const logBox = make('div', 'margin-top:4px;max-height:10em;overflow:auto;display:none');
    body.appendChild(logBox);

    let running = false;
    let stopRequested = false;

    // The page loads its places after us and keeps them current by itself.
    const refreshCounts = () => {
      const data = labyrinth();
      const kind = KINDS[kindSelect.value];
      Array.from(select.options).forEach((option) => {
        const text = optionText(kind, data, option.value);
        if (option.textContent !== text) option.textContent = text;
      });
    };
    refreshCounts();
    const filter = placeFilter(make);
    const finder = roomFinder(make);
    setInterval(() => { refreshCounts(); filter.update(); finder.update(); }, REFRESH_MS);
    kindSelect.addEventListener('change', () => {
      fillElements(select.value);
      refreshCounts();
    });

    const start = async () => {
      const kind = KINDS[kindSelect.value];
      const element = select.value;
      const max = parseMax(maxInput.value);
      if (max === undefined) {
        status.textContent = 'Max adventures must be a whole number from 1, or empty for no limit.';
        return;
      }
      const data = labyrinth();
      if (!data) {
        status.textContent = 'The labyrinth is still loading. Try again in a moment.';
        return;
      }
      const places = kind.places(data, element).slice();
      if (!places.length) {
        status.textContent = 'No ' + kind.label.toLowerCase() + ' in the list for: ' +
          elementName(element) + '.';
        return;
      }
      savePrefs(PREFS_KEY, { kind: kindSelect.value, element: element, max: maxInput.value.trim() });
      running = true;
      stopRequested = false;
      button.textContent = 'Stop';
      kindSelect.disabled = select.disabled = maxInput.disabled = true;
      logBox.textContent = '';
      logBox.style.display = '';
      status.textContent = 'Starting…';

      let last = '';
      const report = (run, line) => {
        last = summary(run, max);
        status.textContent = last;
        if (!line) return;
        logBox.appendChild(make('div', '', line));
        logBox.scrollTop = logBox.scrollHeight;
      };
      let reason;
      try {
        reason = (await runPlaces(places, kind, element, max,
          pageIo(kind, element, () => stopRequested, report))).reason;
      } catch (error) {
        reason = 'error: ' + (error && error.message ? error.message : error);
      }
      status.textContent = 'Finished: ' + reason + (last ? ' — ' + last : '');
      running = false;
      button.textContent = 'Start';
      button.disabled = false;
      kindSelect.disabled = select.disabled = maxInput.disabled = false;
      // The game's own pile pages do this; ours never ran in a frame.
      try { top.charpane.location.href = 'charpane.php'; } catch (e) { /* no charpane */ }
    };

    button.addEventListener('click', () => {
      if (!running) { start(); return; }
      stopRequested = true;
      button.disabled = true;
      button.textContent = 'Stopping…';
    });

    acc.insertBefore(finder.panel, acc.firstChild);
    acc.insertBefore(filter.panel, acc.firstChild);
    acc.insertBefore(panel, acc.firstChild);
    mapHighlighter(make);
  }

  init();
})();
