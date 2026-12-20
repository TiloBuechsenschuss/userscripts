// Ad-hoc test for FallenLondon/choice-helper.js's Zailing the Unterzee card
// ratings.
//
// There's no test runner in this repo (see AGENTS.md). This is a standalone
// Node script: it reads the userscript, evaluates its IIFE against a stub DOM
// (empty, so the initial scan() finds nothing) and pulls out the internals.
//
// What's worth pinning here, all of it either transcribed data that is
// invisibly wrong until you've spent actions on it, or a rule a plausible
// "tidy-up" would quietly invert:
//
//  - The numbers. ZEE_CARDS is a transcription of ~80 wiki pages; the cases
//    below are the ones a captain actually leans on (the free -5, the card
//    that hands you a whole leg, the safe line through the Snares).
//  - bestZeeLine's ranking: cheapest Troubled Waters first, more progress only
//    as the tie-break. Turn that round and the badge starts recommending "You
//    have places to be" in the Snares -- half an action saved for six change
//    points, in the deadliest water in the game.
//  - And the exception inside that rule: a LUCK option is ranked on its
//    expected value, because the wiki gives both outcomes and the odds. A Spit
//    of Land's island stop buys one point on a success and costs eight on a
//    failure; ranked on the -1 alone the badge would talk you into it.
//  - bestZeeLine ignores options behind a `need` or behind piracy, because a
//    badge that quotes a line you can't take is worse than no badge. When a
//    card has nothing BUT gated lines it says so instead of going silent.
//  - The badge's marks: ? for a challenge's success value, the speed marks,
//    and the relief arrow, which answers a different question from the number
//    beside it ("is there a line here that buys Troubled Waters back?").
//  - Prefix matching, for the two piracy cards Fallen London titles after your
//    quarry's ship.
//  - The strictZee gate on "The Sound of Wings" -- the one card name Fallen
//    London reuses in eight other places.
//  - The option badges on an opened card: one star per card and it is
//    bestZeeLine's; and for an option the table lacks, the wiki reader -- its
//    parse of real option pages, the fetch round trip against a stubbed
//    fetch (only the missing pages are asked for), the disambiguation filter,
//    and silence when the wiki cannot be reached.
//
// Numbers come from Zailing (Guide) and the individual card/option pages on
// fallenlondon.wiki.
//
//   node tests/choice-zailing.test.mjs

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(join(here, '..', 'FallenLondon', 'choice-helper.js'), 'utf8');

// --- stub DOM --------------------------------------------------------------

function makeEl(tag) {
  const el = {
    tagName: (tag || 'span').toUpperCase(),
    nodeType: 1,
    className: '',
    title: '',
    textContent: '',
    style: { cssText: '' },
    dataset: {},
    childNodes: [],
    children: [],
    parentNode: null,
    appendChild(child) {
      child.parentNode = this;
      this.childNodes.push(child);
      this.children.push(child);
      return child;
    },
    remove() {
      const p = this.parentNode;
      if (!p) return;
      p.childNodes = p.childNodes.filter((n) => n !== this);
      p.children = p.children.filter((n) => n !== this);
      this.parentNode = null;
    },
    // Enough of after() for the option badges: insert right behind this node
    // in its parent, with nextElementSibling derived from the same list.
    after(node) {
      const p = this.parentNode;
      if (!p) throw new Error('after() on a detached node');
      if (node.parentNode) node.remove();
      node.parentNode = p;
      const i = p.children.indexOf(this);
      p.children.splice(i + 1, 0, node);
      p.childNodes.splice(p.childNodes.indexOf(this) + 1, 0, node);
    },
    get nextElementSibling() {
      const p = this.parentNode;
      if (!p) return null;
      return p.children[p.children.indexOf(this) + 1] || null;
    },
    addEventListener() {},
    querySelector(sel) {
      const cls = sel.replace(/^\./, '');
      return this.children.find((c) => String(c.className).split(/\s+/).includes(cls)) || null;
    },
  };
  el.classList = {
    contains: (c) => String(el.className).split(/\s+/).includes(c),
  };
  return el;
}

// The screen-reader greeting FL puts on every page. `area` drives what
// currentArea() reads, so the zee gate can be exercised from here. `null`
// stands for a greeting that can't be read at all.
let area = 'The Sea of Voices';
let domQuery = {};
const fakeDoc = {
  body: makeEl('body'),
  // Selector -> nodes, so a test can put an opened card on the page.
  querySelectorAll: (sel) => domQuery[sel] || [],
  querySelector: (sel) => {
    if (sel.includes('.welcome') && area != null) {
      const h1 = makeEl('h1');
      h1.textContent = "It's TheFairUnknown! Welcome to " + area + ', delicious friend!';
      return h1;
    }
    return null;
  },
  getElementById: () => null,
  createElement: (tag) => makeEl(tag),
  createTextNode: (t) => ({ nodeType: 3, nodeValue: String(t), text: String(t) }),
  addEventListener() {},
};
class FakeObserver { observe() {} }

// The wiki, as far as this suite is concerned: title -> wikitext. Every
// request is recorded, and nothing ever reaches the network.
let wikiPages = {};
const wikiAsked = [];
globalThis.fetch = (url) => {
  const titles = decodeURIComponent(/titles=([^&]*)/.exec(url)[1]).split('|');
  wikiAsked.push(titles);
  const pages = titles.map((t) => (wikiPages[t] != null
    ? { title: t, revisions: [{ slots: { main: { content: wikiPages[t] } } }] }
    : { title: t, missing: true }));
  return Promise.resolve({ ok: true, json: () => Promise.resolve({ query: { pages } }) });
};
const settle = () => new Promise((r) => setTimeout(r, 0));

const wrapped = src
  .replace('(function () {', 'globalThis.__flux = (function () {')
  .replace(/\}\)\(\);\s*$/,
    'return { ZEE_CARDS, ZEE_ROUTES, ZEE_REGIONS, ZEE_MENACES, ZEE_WINDS, ZEE_PORTS,'
    + ' SPITE_CARDS, normalizeName, lookupZeeCard, zeeCardFor, bestZeeLine, zeeHasBetterGated,'
    + ' zeeBadgeSpec, zeeColor, zeeProgScore, zeeTwScore, zeeTwWord, zeeSpeedWord, inZee,'
    + ' attachBadge, ZEE_CLASS, ZEE_FLAG, ZEE_URGENT_COLOR, ZEE_GATED_MARK, SPITE_CLASS,'
    + ' SPITE_FLAG, FEATURES, PANELS, renderZailingPanel, zeeHandRows, zeeTwShort, zeeOptionFor,'
    + ' zeeOptionSpec, zeeCardRatings, ZEE_BEST_MARK, ZEE_OPTION_CLASS, ZEE_OPTION_FLAG,'
    + ' zeeOptionHits, zeeWikiParse, zeeWikiCardOptions, zeeWikiSpec, zeeWikiOption, ZEE_WIKI_MARK }; })();');
const fn = new Function(
  'document', 'MutationObserver', 'requestAnimationFrame', 'getComputedStyle', 'console',
  wrapped + '\nreturn globalThis.__flux;');
const api = fn(fakeDoc, FakeObserver, () => {}, () => ({ position: 'relative' }), console);

let failures = 0;
function check(label, got, expected) {
  const g = JSON.stringify(got);
  const e = JSON.stringify(expected);
  const ok = g === e;
  if (!ok) failures++;
  console.log((ok ? 'PASS' : 'FAIL'), '|', label);
  if (!ok) console.log('   expected:', e, '\n   got:     ', g);
}
const card = (name) => api.lookupZeeCard(name);
const badge = (name) => api.zeeBadgeSpec(card(name));
const line = (name) => api.bestZeeLine(card(name));

// --- the table is well formed ----------------------------------------------

check('every card names at least one region and a frequency',
  api.ZEE_CARDS.filter((c) => !c.where || !c.where.length || !c.freq).map((c) => c.name), []);

check('squashing punctuation collides no two card names',
  new Set(api.ZEE_CARDS.map((c) => api.normalizeName(c.prefix || c.name))).size,
  api.ZEE_CARDS.length);

check('every option has a Troubled Waters figure of some kind',
  api.ZEE_CARDS.flatMap((c) => c.opts)
    .filter((o) => typeof o.tw !== 'number' && !o.twText).length, 0);

check('progress is only ever a share of Zailing Speed, or the one flat 80',
  [...new Set(api.ZEE_CARDS.flatMap((c) => c.opts).map((o) => o.prog))].sort(),
  [0, 0.5, 1, 'flat80']);

check('only "urgent" is used for the black cards, and it matches the frequency',
  api.ZEE_CARDS.filter((c) => !!c.urgent !== (c.freq === 'High Urgency')).map((c) => c.name), []);

check('the eight black cards are the ones the guide lists',
  api.ZEE_CARDS.filter((c) => c.urgent).map((c) => c.name).sort(),
  ['A Blank Space on the Charts', 'A Growing Concern', 'A Worrying Appetite',
   'Cornering the (Bounty) at Last', 'Signs of Disloyalty', 'Signs of Pursuit',
   'Taking in Water', 'Zeeborne Pariahs']);

check('each of the six zee-threats names its own black card, and they are all real cards',
  api.ZEE_MENACES.map((m) => !!api.lookupZeeCard(m.card)), [true, true, true, true, true, true]);

check('no card is in both this table and the Crowds of Spite one, so no card can be badged twice',
  api.ZEE_CARDS.map((c) => api.normalizeName(c.name))
    .filter((n) => api.SPITE_CARDS.some((s) => api.normalizeName(s.name) === n)), []);

// --- the transcription -----------------------------------------------------
// Spot checks on the numbers a voyage is actually planned around. A typo in
// any of these is invisible in game until you have spent the actions.

check('the four routes are the guide\'s',
  api.ZEE_ROUTES.map((r) => [r.name, r.need]),
  [['Direct route', 80], ['Along the currents', 160],
   ['Through the Snares', 160], ['Against the currents', 220]]);

check('Zee Peril per region is the guide\'s',
  api.ZEE_REGIONS.map((r) => [r.name, r.peril]),
  [['Home Waters', 100], ["Shepherd's Wash", 110], ['Stormbones', 110],
   ['The Sea of Voices', 150], ['The Salt Steppe', 200], ['The Pillared Sea', 210],
   ['The Snares', 250]]);

check('Your False-Star is full speed and -5 for nothing',
  (() => { const o = line('Your False-Star').opt; return [o.tw, o.prog, !!o.ch, !!o.need]; })(),
  [-5, 1, false, false]);

check('the Giant of the Unterzee hands you a flat 80 for +5',
  (() => { const o = line('The Giant of the Unterzee').opt; return [o.tw, o.prog]; })(),
  [5, 'flat80']);

check('"Slow and steady" is the free, dry, half-speed line through the Snares',
  (() => { const o = line('Navigating the Snares').opt; return [o.text, o.tw, o.prog]; })(),
  ['Slow and steady does it', 0, 0.5]);

check('A Navigation Error costs nothing on a Watchful success and +8 on a failure',
  (() => {
    const o = card('A Navigation Error').opts[0];
    return [o.text, o.ch, o.tw, o.prog, o.fail];
  })(),
  ['Correct your course', 'Watchful vs Zee Peril', 0, 1, 'TW +8, half speed']);

check('A Spit of Land\'s island stop is the card page\'s -1, not the guide table\'s -2',
  card('A Spit of Land').opts.find((o) => o.text === 'Stop briefly at the island').tw, -1);

check('the wind cards are the three the guide names',
  api.ZEE_WINDS.map((w) => [w.name, w.card]),
  [['Southern Wind', 'The Light of the Mountain'],
   ['Northern Wind', 'A Wind from the North'],
   ['Eastern Wind', 'A Distant Gleam']]);

// --- the ports -------------------------------------------------------------

const port = (name) => api.ZEE_PORTS.find((p) => (p.as || p.name) === name);

check('the Pillared Sea and the Snares have no safe dock at all',
  api.ZEE_REGIONS.map((r) => r.name).filter((region) =>
    !api.ZEE_PORTS.some((p) => p.safe === true && p.regions.includes(region))),
  ['The Pillared Sea', 'The Snares']);

check('every port sits in a region the region table knows',
  api.ZEE_PORTS.flatMap((p) => p.regions)
    .filter((r) => !api.ZEE_REGIONS.some((x) => x.name === r)), []);

check('the safe docks are exactly the nine the guide ticks',
  // The whole point of the column: docking at one of these, and only one of
  // these, wipes Troubled Waters and every zee-threat.
  api.ZEE_PORTS.filter((p) => p.safe === true && !p.once).map((p) => p.as || p.name),
  ['London', 'Mutton Island', 'Port Carnelian', 'The Court of the Wakeful Eye', 'Abbey Rock',
   'Apis Meet', 'The Chapel of Lights', 'Polythreme', "Khan's Heart"]);

check('and the two one-time places that also reset are kept out of that list',
  api.ZEE_PORTS.filter((p) => p.safe === true && p.once).map((p) => p.as || p.name),
  ['The Approach to the Mountain', 'Avid Horizon (NORTH)']);

check('a port that resets nothing is false, and a place that is not a dock is null',
  // Three claims, three values. Folding the last two together would sell
  // Gaider's Mourn as a harbour and the crocodile grounds as a port.
  [port('Godfall').safe, port('Feral Crocodile Hunting Grounds').safe,
   port('London').safe],
  [false, null, true]);

check('Port Cecil and Tanah-Chook keep the guide table’s cross, with the conflict recorded',
  api.ZEE_PORTS.filter((p) => /sort key says safe/.test(p.note || ''))
    .map((p) => [p.as || p.name, p.safe]),
  [['Port Cecil', false], ['The Tomb Colonies (Tanah-Chook)', false]]);

check('a port with no requirement at all says so with null, not an empty string',
  [port('London').unlock, port('Mutton Island').unlock, port("Hunter's Keep").unlock],
  [null, null, null]);

check('the two Fate-locked destinations are marked',
  api.ZEE_PORTS.filter((p) => p.fate).map((p) => p.as || p.name),
  ['Apis Meet', 'The Tomb Colonies (Tanah-Chook)']);

check('the lifeberg grounds are listed in all three regions they drift through',
  port('Lifeberg Hunting Grounds').regions,
  ["Shepherd's Wash", 'The Sea of Voices', 'The Salt Steppe']);

check('the science islands are the three the voyages feature badges',
  api.ZEE_PORTS.filter((p) => /Voyage of Scientific Discovery/.test(p.unlock || ''))
    .map((p) => p.as || p.name),
  ['Bullbone Island', 'Corpsecage Island', 'Grunting Fen']);

// --- picking the line the badge speaks for ---------------------------------

check('the cheaper Troubled Waters wins even when it is the slower line',
  // Steam on by: +2 at full speed. Hail: -2 at half speed. The speed mark on
  // the badge is what admits the cost.
  (() => { const o = line('Meeting a Local Steamer').opt; return [o.text, o.tw, o.prog]; })(),
  ['Hail the steamer to exchange news', -2, 0.5]);

check('the Snares are read the way the guide reads them',
  // Six change points for half an action, at Zee Peril 250, is not a bargain.
  (() => { const o = line('Navigating the Snares').opt; return [o.text, o.tw, o.prog]; })(),
  ['Slow and steady does it', 0, 0.5]);

check('at equal Troubled Waters the faster line wins',
  // Both of Sighting a Lifeberg's free lines are free; only one of them is
  // full speed, and it is the second one listed.
  (() => { const o = line('Sighting a Lifeberg').opt; return [o.text, o.tw, o.prog]; })(),
  ['Zail quickly past the lifeberg', 0, 1]);

check('a gated line is not the tie-break winner either',
  (() => { const o = line('Passing a Lightship').opt; return [o.text, o.tw, o.prog]; })(),
  ['Zail on', 0, 1]);

check('the headline names the menaces too, so a cheap line is not read as a free one',
  // Becalmed's cheapest line is 0 Troubled Waters and 1-4 Nightmares.
  badge('Becalmed').title.includes('no Troubled Waters, half Zailing Speed, Nightmares +1-4'), true);

check('a coin flip is ranked on both its outcomes, not on the half it advertises',
  // Stop briefly at the island: -1 on a success, +8 on a failure, 50/50 -- so
  // it loses to a flat +1 despite quoting the better number.
  (() => { const o = line('A Spit of Land').opt; return [o.text, o.tw, o.prog]; })(),
  ['Steam on by', 1, 1]);

check('and the expected value is the arithmetic the wiki supports',
  [api.zeeTwScore({ ch: 'Luck 50%', tw: -1, twFail: 8 }),
   api.zeeTwScore({ ch: 'Luck 70%', tw: 2, twFail: 4 }),
   // No odds to work with: a stat challenge keeps its success value.
   api.zeeTwScore({ ch: 'Shadowy vs Zee Peril', tw: 4 }),
   // No size recorded at all: neutral, never invented.
   api.zeeTwScore({ tw: null, twText: 'Troubled Waters set to 5' })],
  [3.5, 2.6, 4, 0]);

check('a line behind an item is never the one quoted',
  // "Make ready to dive" is -2 at full speed but wants Zubmersibility.
  line('The Killing Wind').opt.text, 'Outrun the storm front');

check('piracy lines are left out even when they are the strongest',
  line('A Corvette of Her Majesty\'s Navy').opt.text, 'Exchange pleasantries via semaphore');

check('a card with nothing but gated lines still answers, and admits it',
  (() => { const b = line('A Bounty Upon Your Head'); return [b.gated, !!b.opt]; })(),
  [true, true]);

check('a card with an unconditional line is not marked gated',
  line('A Navigation Error').gated, false);

check('the arrow marks a cheaper line the badge refused to quote',
  // A Zubmarine turns The Killing Wind from a bad coin flip into -2 at full
  // speed; nothing gated is cheaper than the Snares' free, dry, slow line.
  [api.zeeHasBetterGated(card('The Killing Wind'), line('The Killing Wind').opt),
   api.zeeHasBetterGated(card('Navigating the Snares'), line('Navigating the Snares').opt)],
  [true, false]);

// --- the badge -------------------------------------------------------------

check('a plain, free, full-speed line is its Troubled Waters and its progress',
  badge('Your False-Star').text, 'TW -5 · full speed');

check('a challenge\'s success value is marked with a question mark',
  badge('A Hazard to Shipping').text, 'TW +2 · full speed?');

check('a card whose best free line is free, but whose best line is not, gets both marks',
  // Correct your course: a Watchful success for nothing. A False-Star of your
  // Own would make the same card -5.
  badge('A Navigation Error').text, 'TW 0 · full speed? ' + api.ZEE_GATED_MARK);

check('half speed is said in words',
  badge('Crossing Paths').text, 'TW -2 · ½ speed');

check('and so is a cheaper line hiding behind an item',
  badge('The Killing Wind').text, 'TW +4 · full speed? ' + api.ZEE_GATED_MARK);

check('the flat-80 line says it is a flat 80, not a share of your speed',
  badge('The Giant of the Unterzee').text, 'TW +5 · +80 flat?');

check('a line that makes no progress at all says so',
  badge('A Growing Concern').text.includes('· no progress'), true);

check('a Troubled Waters level or direction is never printed as a change',
  [api.zeeTwShort({ tw: null, twText: 'Troubled Waters set to 5' }),
   api.zeeTwShort({ tw: null, twText: 'Troubled Waters set to 0' }),
   api.zeeTwShort({ tw: null, twText: 'Troubled Waters falls by an amount the wiki does not record' }),
   api.zeeTwShort({ tw: null, twText: 'Troubled Waters up by an unrecorded amount' }),
   api.zeeTwShort({ tw: 2, twRange: '+2-3' })],
  ['=5', '=0', '↓', '↑', '+2-3']);

check('every option in the table has a short Troubled Waters figure the badge can print',
  api.ZEE_CARDS.flatMap((c) => c.opts).filter((o) => api.zeeTwShort(o) === '→').map((o) => o.text), []);

check('black cards take the sinister colour whatever their numbers say',
  api.ZEE_CARDS.filter((c) => c.urgent).map((c) => api.zeeBadgeSpec(c).color),
  new Array(8).fill(api.ZEE_URGENT_COLOR));

check('the colour ramp reads as a cost',
  [api.zeeColor(-5), api.zeeColor(0), api.zeeColor(2), api.zeeColor(4), api.zeeColor(6),
   api.zeeColor(9)].length, 6);

check('an unrecorded Troubled Waters change never renders as a number',
  api.zeeTwWord({ tw: null, twText: 'Troubled Waters set to 5', prog: 0 }),
  'Troubled Waters set to 5');

check('a recorded range is quoted as a range, not as its first number',
  api.zeeTwWord({ tw: 2, twRange: '+2-3', prog: 1 }), 'Troubled Waters +2-3 CP');

check('the tooltip carries every option on the card, not just the chosen one',
  card('A Navigation Error').opts
    .every((o) => badge('A Navigation Error').title.includes(o.text)), true);

check('the tooltip says an urgent card is urgent',
  badge('Signs of Pursuit').title.includes('URGENT'), true);

// --- name matching ---------------------------------------------------------

check('punctuation and case don\'t matter',
  ['Rats in the hold', 'RATS IN THE HOLD', '  rats in the hold  '].map((n) => !!card(n)),
  [true, true, true]);

check('the two bounty cards match on the words in front of the ship\'s name',
  [card('A Sighting of the Screaming Nun').name, card('Cornering the Screaming Nun at Last').name],
  ['A Sighting of the (Bounty)', 'Cornering the (Bounty) at Last']);

check('a prefix match needs the whole prefix, not a shared opening word',
  card('A Sighting'), null);

check('a card from anywhere else in London is not ours',
  [card('A Stroll around the Hill'), card(''), card(null), card(undefined)],
  [null, null, null, null]);

// --- the area gate ---------------------------------------------------------
// Weaker than the Crowds of Spite gate on purpose: the zee region names are a
// guess at what the greeting says, so the gate only ever confirms, and just
// one card leans on it.

check('exactly one card is gated on the area',
  api.ZEE_CARDS.filter((c) => c.strictZee).map((c) => c.name), ['The Sound of Wings']);

area = 'The Sea of Voices';
check('a zee region reads as at zee', api.inZee(), true);
check('and the gated card is badged there', !!api.zeeCardFor('The Sound of Wings'), true);

area = 'Veilgarden';
check('somewhere in London does not read as at zee', api.inZee(), false);
check('so the reused card name is left alone', api.zeeCardFor('The Sound of Wings'), null);
check('but every other card is still badged, because the table is the real scope',
  !!api.zeeCardFor('A Navigation Error'), true);

area = null;
check('an unreadable greeting is not taken for a zee region', api.inZee(), false);
check('and the gated card stays unbadged rather than guessing',
  api.zeeCardFor('The Sound of Wings'), null);
area = 'The Sea of Voices';

// --- drawing and redrawing -------------------------------------------------

const draw = (host, name) => {
  const found = api.zeeCardFor(name);
  api.attachBadge(host, {
    cls: api.ZEE_CLASS,
    flag: api.ZEE_FLAG,
    value: name,
    spec: found ? api.zeeBadgeSpec(found) : null,
    place: 'append',
  });
};

const host = makeEl('div');
draw(host, 'Your False-Star');
check('a card in the table gets one badge', host.children.map((c) => c.textContent), ['TW -5 · full speed']);

draw(host, 'Your False-Star');
check('re-running the scan does not stack a second badge', host.children.length, 1);

// React reuses the container node when you play a card, so a stale badge on a
// new card is the failure mode this guards.
draw(host, 'Navigating the Snares');
check('the same container reused for another card is redrawn',
  host.children.map((c) => c.textContent), ['TW 0 · ½ speed']);

draw(host, 'A Stroll around the Hill');
check('and reused for a card we know nothing about, it is cleared', host.children.length, 0);

// Two features decorating one element must not fight over one flag.
const shared = makeEl('div');
draw(shared, 'Your False-Star');
api.attachBadge(shared, {
  cls: api.SPITE_CLASS, flag: api.SPITE_FLAG, value: 'Your False-Star',
  spec: { text: 'X', color: '#000', title: 'other feature' }, place: 'append',
});
check('a second feature\'s badge lands beside ours, not instead of it',
  shared.children.map((c) => c.textContent), ['TW -5 · full speed', 'X']);

// --- one badge per option, on the opened card ------------------------------

const opt = (cardName, title) => api.zeeOptionFor(card(cardName), title);
const optBadge = (cardName, title) => api.zeeOptionSpec(card(cardName), opt(cardName, title));

check('an option badge says what that option does, in the card badge\'s own words',
  [optBadge('Navigating the Snares', 'You have places to be').text,
   optBadge('A Spit of Land', 'Stop briefly at the island').text],
  // The island stop quotes its -1 success; the card badge ranks it on the
  // coin flip's expected value, which is why it is not the starred line.
  ['TW +6 · full speed?', 'TW -1 · ½ speed?']);

check('the line the card badge speaks for is starred, and only that one',
  card('Navigating the Snares').opts
    .filter((o) => api.zeeOptionSpec(card('Navigating the Snares'), o).text.startsWith(api.ZEE_BEST_MARK))
    .map((o) => o.text),
  ['Slow and steady does it']);

check('on every card with options, exactly one is starred, and it is bestZeeLine\'s',
  api.ZEE_CARDS.filter((c) => c.opts.length).filter((c) => {
    const starred = c.opts.filter((o) => api.zeeOptionSpec(c, o).text.startsWith(api.ZEE_BEST_MARK));
    return starred.length !== 1 || starred[0] !== api.bestZeeLine(c).opt;
  }).map((c) => c.name), []);

check('the starred option\'s text is the card badge\'s, apart from the star and the ▾',
  api.ZEE_CARDS.filter((c) => c.opts.length).filter((c) => {
    const best = api.bestZeeLine(c).opt;
    const o = api.zeeOptionSpec(c, best).text.replace(api.ZEE_BEST_MARK + ' ', '');
    return api.zeeBadgeSpec(c).text.replace(' ' + api.ZEE_GATED_MARK, '') !== o;
  }).map((c) => c.name), []);

check('a gated line is badged but never starred, and its tooltip says why',
  (() => {
    const s = optBadge('The Killing Wind', 'Make ready to dive');
    return [s.text.startsWith(api.ZEE_BEST_MARK), /Needs something you may not have/.test(s.title)];
  })(),
  [false, true]);

check('a piracy line says it is piracy',
  /piracy line/.test(optBadge('A Bounty Upon Your Head', 'Evade them!').title), true);

check('an option\'s tooltip carries its failure and its menaces',
  (() => { const s = optBadge('Navigating the Snares', 'You have places to be').title;
    return [s.includes('Mutinous Whispers'), s.includes('failure: TW +14, half speed, Groaning Hull')]; })(),
  [true, true]);

check('a bracket that is part of the real title is matched literally, not as a fill-in',
  // "(8 FATE)" is in the game's title; carouselMatcher only wildcards its
  // named placeholders.
  [opt('A Wily Zailor', '"I\'ll be in my bunk." (8 FATE)') != null,
   opt('A Wily Zailor', '"I\'ll be in my bunk." (9 FATE)')],
  [true, null]);

check('matching ignores case and punctuation',
  [opt('Navigating the Snares', 'SLOW AND STEADY DOES IT'), opt('Navigating the Snares', 'Slow and steady does it.')]
    .map((o) => o && o.text), ['Slow and steady does it', 'Slow and steady does it']);

check('a title the card does not have gets nothing',
  [opt('Navigating the Snares', 'Zail on'), opt('Navigating the Snares', ''), api.zeeOptionFor(null, 'Zail on')],
  [null, null, null]);

check('a title two options share gets nothing rather than one of two claims',
  // Passing a Lightship: the Zee-Ztory trade and the piracy chase are both
  // "Stop and exchange news", with different numbers.
  opt('Passing a Lightship', 'Stop and exchange news'), null);

check('and that is the only such title in the table',
  api.ZEE_CARDS.filter((c) => c.opts.some((o) => api.zeeOptionFor(c, o.text) !== o)).map((c) => c.name),
  ['Passing a Lightship']);


// --- options the table lacks, read off the wiki ------------------------------
// Fixtures are the real pages' wikitext (2026-11-24), descriptions trimmed.

const BLIND_NAVIGATORS = `{{Incomplete|Exact menace gain values}}
{{Action
|Icon = blindnavigators.png
|From Card title = A Navigation Error
|ID = 280220
|Description = One of them unrolls a chart. When you examine it, the paper is blank.
|Unlocked with = {{Unlock|Blind Navigators}}
|BroadQuality = Watchful
|BroadDiff = 100
|Challenge information = The difficulty is equal to your {{Use|Zee Peril|Type=Math}} level. The above is the level for {{IL|Home Waters}}.
|Success title = Clear-sighted
|Success description = Yes. Of course! This is the way.
}}
*{{Success Increase|Watchful}}
*{{Gain|Map Scrap|8 x}}
*{{Loss|Troubled Waters|2 CP}}
*{{Loss|Nightmares|-3 CP}}
*{{ZailingProgress}}
*{{Gain|Time Spent at Zee|1 x|hidden=yes}}

{{Failure
|Failure title = What ''is'' this place?
|Failure description = The Navigators might know where they're going, but you still don't.
}}
*{{Failure Increase|Watchful}}
*{{Gain|Map Scrap|4 x}}
*{{Gain|Nightmares|1-? CP}}
*{{ZailingProgress|2}}
*{{Gain|Time Spent at Zee|1 x|hidden=yes}}`;

const FEARLESS_RAT = `{{Fate
|Icon = rat.png
|From Card title = Navigating the Snares
|ID = 279503
|Description = It's clinging to a stalagmite!
|Unlocked with = {{Unlock|Passing the Plate Around}}
|Locked with = {{Lock|Alms for Eligius|7}}
|NarrowQuality = Zeefaring
|NarrowDiff = 12
}}
* {{Gain|Word of the Tender Mercy|1 x|cap=1}}
* {{Gain|Alms for Eligius|1 x}}
* {{ZailingProgress|2}}
* {{Gain|Time Spent at Zee|1 x|hidden=yes}}

{{Fate Result
|Result = failure
}}`;

const ISLAND_HERE = `{{Action
|Icon = Drownie.png
|From Card title = A Blank Space on the Charts
|ID = 247844
|Description = An island big enough to be inhabited.
|LuckChallenge = 50
|Success title = A deeper song
|Success description = The song […] No! […]
|Success summary = You only regain your senses when the island disappears from your sight.}}

*{{Gain|Creeping Fear|message=Terror grips your vessel.|now=1}}
*{{Loss|Troubled Waters|-5 CP}}

{{Failure
|Failure title = All gone forever
|Failure description = The island is gone.}}

*{{Gain|Creeping Fear|now=1|message=Terror grips your vessel.}}
*{{Loss|Troubled Waters|now=4 - Calm Seas|special message=occurrence}}
*{{Gain|Nightmares|+3 CP}}
*{{Loss|Zailing...|60 x}}`;

const PILGRIMAGE_STEAM_ON = `{{Action
|Icon = generic_unterzee2.png
|From Storylet title = Bearing Witness to a Pilgrimage
|ID = 258947
|Description = You have business to attend to.
|Success title = Out of sight and mind
}}
*{{Gain|Troubled Waters|+4 CP}}
*{{Gain|Zailing...|({{Use|Zailing Speed}})}}
*{{Gain|Time Spent at Zee|1 x|hidden=yes}}`;

const wp = (t) => api.zeeWikiParse(t);
const brief = (e) => [e.tw.short, e.prog.short];

check('the wiki reader takes a challenge, a TW loss with no sign, and full speed off a page',
  (() => { const e = wp(BLIND_NAVIGATORS); return [e.ch, brief(e.success), e.success.tw.n, brief(e.failure)]; })(),
  ['Watchful vs Zee Peril', ['-2', 'full speed'], -2, ['0', '½ speed']]);

check('"Success Increase" and "Failure Increase" are effects, not section markers',
  wp(BLIND_NAVIGATORS).success.other, ['Map Scrap 8 x', 'Nightmares -3 CP']);

check('and it says the page is incomplete when the page says so',
  wp(BLIND_NAVIGATORS).incomplete, 'Exact menace gain values');

check('a Fate option: its narrow challenge, its gates, and a failure the wiki leaves blank',
  (() => { const e = wp(FEARLESS_RAT);
    return [e.fate, e.ch, e.unlock, e.lock, brief(e.success), e.failure]; })(),
  [true, 'Zeefaring 12', 'Passing the Plate Around', 'Alms for Eligius 7', ['0', '½ speed'], null]);

check('a Luck challenge, and a failure that SETS Troubled Waters and takes progress away',
  (() => { const e = wp(ISLAND_HERE); return [e.ch, brief(e.success), brief(e.failure)]; })(),
  ['Luck 50%', ['-5', 'no progress'], ['=4', '-60 progress']]);

check('a level is never given a number to be coloured or ranked by',
  wp(ISLAND_HERE).failure.tw.n, null);

check('"(Zailing Speed)" as a Zailing... gain is full speed',
  brief(wp(PILGRIMAGE_STEAM_ON).success), ['+4', 'full speed']);

check('a page that is not an option page is no reading at all',
  [wp('{{Social Actions\n|Icon = Bat.png\n}}'), wp(''), wp(null)], [null, null, null]);

check('a card page\'s Option list gives each option\'s page and the title the game shows',
  api.zeeWikiCardOptions(`{{Card
|Option1 = There's an island here
|Option2 = Steam on by (Spit of Land){{!}}Steam on by
|Option3 = Confront it (Unterzee){{!}}Confront it}}`),
  [{ page: "There's an island here", shown: "There's an island here" },
   { page: 'Steam on by (Spit of Land)', shown: 'Steam on by' },
   { page: 'Confront it (Unterzee)', shown: 'Confront it' }]);

(() => {
  const e = wp(BLIND_NAVIGATORS);
  e.page = 'Take direction from your Blind Navigators';
  e.shown = 'Take direction from your Blind Navigators';
  const s = api.zeeWikiSpec(card('A Navigation Error'), e);
  check('a wiki badge says it is one, carries the challenge "?", and is never starred',
    [s.text, s.text.includes(api.ZEE_BEST_MARK)], [api.ZEE_WIKI_MARK + ' TW -2 · full speed?', false]);
  check('its tooltip names the page it was read from and says nobody checked it by hand',
    [s.title.includes('“Take direction from your Blind Navigators”'), /not checked by hand/.test(s.title),
     s.title.includes('Failure: no Troubled Waters, half Zailing Speed')], [true, true, true]);
})();

// The whole walk, against an opened card on a stub page.
function heading(cls, text) {
  const parent = makeEl('div');
  const el = makeEl('h2');
  el.className = cls;
  el.childNodes.push({ nodeType: 3, nodeValue: text });
  el.textContent = text;
  parent.appendChild(el);
  return el;
}
const optBadges = (head) => head.parentNode.children
  .filter((c) => String(c.className).includes(api.ZEE_OPTION_CLASS)).map((c) => c.textContent);

let root = heading('storylet-root__heading', 'Navigating the Snares');
let branches = ['Slow and steady does it', 'You have places to be', 'Something the table lacks']
  .map((t) => heading('branch__title', t));
domQuery = { '.storylet-root__heading': [root], '.branch__title': branches };
api.zeeCardRatings();
check('opening a zee card badges each option the table knows',
  branches.map(optBadges),
  [[api.ZEE_BEST_MARK + ' TW 0 · ½ speed'], ['TW +6 · full speed?'], []]);
check('and the opened card keeps its own badge',
  root.parentNode.children.filter((c) => String(c.className).includes(api.ZEE_CLASS + ' ')
    || String(c.className).endsWith(api.ZEE_CLASS)).map((c) => c.textContent),
  ['TW 0 · ½ speed']);

api.zeeCardRatings();
check('re-running the scan does not stack option badges', branches.map((b) => optBadges(b).length), [1, 1, 0]);

// React recycles the branch nodes for the next storylet.
root.childNodes[0].nodeValue = 'A Stroll around the Hill';
api.zeeCardRatings();
check('a storylet that is not a zee card clears the option badges', branches.map((b) => optBadges(b).length), [0, 0, 0]);

root.childNodes[0].nodeValue = 'The Sound of Wings';
branches[0].childNodes[0].nodeValue = 'Full power to the engines!';
area = 'Veilgarden';
api.zeeCardRatings();
check('the strictZee card\'s options wait for a zee greeting, like the card does',
  optBadges(branches[0]).length, 0);
area = 'The Sea of Voices';
api.zeeCardRatings();
check('and are badged once the greeting says zee', optBadges(branches[0]).length, 1);

// A title the table lacks goes to the wiki: the card's page for its Option
// list, then ONLY the pages of options the table does not carry.
wikiPages = {
  'A Navigation Error': `{{Card
|location = Zailing the Unterzee
|Option1 = Correct your course
|Option2 = Take direction from your Blind Navigators}}`,
  'Take direction from your Blind Navigators': BLIND_NAVIGATORS,
};
wikiAsked.length = 0;
root.childNodes[0].nodeValue = 'A Navigation Error';
branches = ['Correct your course', 'Take direction from your Blind Navigators']
  .map((t) => heading('branch__title', t));
domQuery = { '.storylet-root__heading': [root], '.branch__title': branches };
api.zeeCardRatings();
check('while the wiki is being read, the unknown option has no badge yet',
  optBadges(branches[1]), []);
await settle();
api.zeeCardRatings();
check('once it lands, the unknown option is badged from its page',
  optBadges(branches[1]), [api.ZEE_WIKI_MARK + ' TW -2 · full speed?']);
check('and the table option keeps its table badge',
  optBadges(branches[0]).length === 1 && !optBadges(branches[0])[0].startsWith(api.ZEE_WIKI_MARK), true);
check('only the card page and the missing option\'s page were asked for',
  wikiAsked, [['A Navigation Error'], ['Take direction from your Blind Navigators']]);
api.zeeCardRatings();
await settle();
check('and nothing is fetched again for the same card', wikiAsked.length, 2);

// A disambiguation page: only the embedded page whose card is AT ZEE counts.
wikiPages = {
  'A Khaganian Patrol Vessel': `{{Disambig}}
{{Embed|A Khaganian Patrol Vessel (Elsewhere){{!}}A Khaganian Patrol Vessel|(a made-up namesake elsewhere)}}
{{Embed|A Khaganian Patrol Vessel (Corsair){{!}}A Khaganian Patrol Vessel|(With {{IL|Corsair's Colours}} 2)}}`,
  'A Khaganian Patrol Vessel (Elsewhere)': `{{Card
|location = Cave of the Nadir
|Option1 = Hide}}`,
  'A Khaganian Patrol Vessel (Corsair)': `{{Card
|location = Zailing the Unterzee
|Option1 = Man the cannons!
|Option2 = Hide in the hold}}`,
  'Hide': PILGRIMAGE_STEAM_ON,
  'Hide in the hold': PILGRIMAGE_STEAM_ON,
};
wikiAsked.length = 0;
root.childNodes[0].nodeValue = 'A Khaganian Patrol Vessel';
branches = ['Hide', 'Hide in the hold'].map((t) => heading('branch__title', t));
domQuery = { '.storylet-root__heading': [root], '.branch__title': branches };
api.zeeCardRatings();
await settle();
api.zeeCardRatings();
check('a disambiguation page is followed to its zee card only, never to a namesake elsewhere',
  [optBadges(branches[0]), optBadges(branches[1])],
  [[], [api.ZEE_WIKI_MARK + ' TW +4 · full speed']]);
check('and the namesake\'s option page is never even fetched',
  wikiAsked.flat().includes('Hide'), false);

// A wiki that cannot be reached leaves the option unbadged, and says nothing.
const realFetch = globalThis.fetch;
globalThis.fetch = () => Promise.reject(new Error('offline'));
root.childNodes[0].nodeValue = 'Rats in the hold';
branches = ['Bear witness to a midnight ritual'].map((t) => heading('branch__title', t));
domQuery = { '.storylet-root__heading': [root], '.branch__title': branches };
api.zeeCardRatings();
await settle();
api.zeeCardRatings();
check('an unreachable wiki leaves the option unbadged', optBadges(branches[0]), []);
check('because the read failed, not because it was never tried',
  api.zeeWikiOption(card('Rats in the hold'), 'Bear witness to a midnight ritual').state, 'failed');
globalThis.fetch = realFetch;
domQuery = {};

// --- the panel -------------------------------------------------------------
// The panel is a few hundred hand-built nodes; building it here is the only
// way to catch a typo in one of them without loading the live site.

const panel = api.renderZailingPanel();

function walk(node, out) {
  out.push(node);
  for (const child of node.children || []) walk(child, out);
  return out;
}
const nodes = walk(panel, []);

check('the panel builds', !!panel && nodes.length > 300, true);

const rows = nodes.filter((n) => n.dataset && n.dataset.zeeSearch);

check('every card reaches the table',
  api.ZEE_CARDS.filter((c) => !rows.some((r) =>
    r.dataset.zeeSearch.startsWith(c.name.toLowerCase() + ' '))).map((c) => c.name), []);

const portRows = nodes.filter((n) => n.dataset && n.dataset.zeePort);

check('every port reaches the ports table, and the lifebergs reach it three times',
  portRows.length, api.ZEE_PORTS.length + 2);

check('the ports table lists a region’s safe docks under that region',
  // Docking is the only way back to Calm Seas, so the table you read while a
  // voyage is going wrong is "what is safe, near me".
  portRows.filter((r) => ['London', 'Mutton Island'].includes(r.dataset.zeePort)).length, 2);

check('and every region with cards of its own gets a heading',
  nodes.filter((n) => n.dataset && n.dataset.zeeGroup).length, 8);

check('a card drawn in several named regions is listed under each of them',
  // The point of the grouping is that you read your own region's block.
  rows.filter((r) => r.dataset.zeeSearch.startsWith('the ebb and flow of regret ')).length, 7);

check('but a card drawn everywhere is listed once, under "anywhere"',
  rows.filter((r) => r.dataset.zeeSearch.startsWith('submerge ')).length, 1);

check('the search index reaches option text, not just the card name',
  nodes.some((n) => n.dataset && n.dataset.zeeSearch
    && n.dataset.zeeSearch.includes('zubmersibility')), true);

check('with an empty hand the panel says so rather than showing a blank list',
  api.zeeHandRows().length, 0);

// --- the extension points --------------------------------------------------

check('the zee ratings are registered alongside the other features',
  api.FEATURES.map((f) => f.name),
  ['tab-capture', 'spite-card-ratings', 'zee-card-ratings', 'zee-map-regions',
    'fotz-card-ratings', 'fotz-depth-control', 'fotz-supplication', 'port-carnelian',
    'scientific-voyages', 'university-laboratory', 'lab-investigations', 'arbor',
    'lb-industries', 'menace-eradication', 'vertiginous-horticulture',
    'forgotten-quarter', 'cat-and-mouse', 'season-in-soup', 'long-dead-god', 'engaged-in-a-case',
    'sunken-embassy', 'law-furnace', 'prelapsarian-museum', 'on-a-heist', 'spider-symposium', 'short-stories',
    'flash-lays', 'social-actions', 'cave-of-the-nadir', 'empress-court', 'breeding-monsters', 'mahogany-hall', 'master-classes',
    'sixth-coil', 'rat-market', 'boxful-of-intrigue', 'underclay', 'hunting-bees',
    'featuring-tales-university', 'term-passing', 'trade-in-reputations', 'savage-cobbles', 'publishing-newspaper',
    'war-of-assassins', 'wars-of-illusion', 'foreign-posting', 'temple-club', 'attending-party', 'missing-woman',
    'wilmots-business', 'brawling-dockers', 'assembling-skeleton', 'professional-activities', 'hearts-game',
    'hunters-keep', 'mutton-island', 'venderbight',
    'godfall', 'maze-garden', 'promenade', 'port-cecil', 'zee-beasts',
    'chessboard', 'parabolan-hunting', 'oneiropomp', 'sacroboscan', 'parabolan-war', 'cubs-education', 'parabolan-camp',
    'piracy', 'irem', 'khaganian-intrigue', 'helicon-house', 'jericho-library',
    'canal-cruising', 'barristering', 'magistracy-diving', 'railway-board', 'deciphering',
    'disappearing', 'cover-identities', 'moonlit-woods', 'painting-balmoral',
    'church-in-the-wild', 'law-hunting', 'moulin-expeditions', 'writing-monograph', 'kitchen-artists',
    'alchemy-station-viii', 'cornelius', 'clay-highwayman',
    'hurling', 'chthonic-communication', 'digging-hurlers', 'marigold-station',
    'airs-of-london', 'the-hunt-is-on', 'running-battle', 'casing', 'fascinating', 'inspired', 'investigating', 'someone-is-coming', 'hellworm', 'risen-burgundy', 'station-developments', 'city-of-the-tracklayers', 'station-statues', 'menace-locations', 'iron-republic', 'firmament', 'discordant-studies', 'plaster-face', 'ecdysis', 'midnight-trade', 'high-sancta', 'moon-miser-herding', 'sous-catacombs', 'upon-a-red-stage', 'to-make-a-moth', 'scaling-quartz', 'rattus-faber', 'tower-of-eyes', 'feast-of-the-rose', 'festive-fir', 'cheery-man-constable', 'time-in-bed', 'burning-city', 'university-creatures', 'clay-quarters', 'mutually-agreed-divorce', 'hallowmas-visitor', 'hallowmas-masques', 'clathermont-tattoo', 'shifting-streets', 'candlefinder-canvassing', 'candlefinder-flit', 'on-the-trail', 'christmas-card', 'christmas', 'mr-sacks', 'silas-sack', 'watchmakers-hill-airs', 'opportunity-for-profit', 'alleys-of-spite', 'flit-and-its-king', 'bones-in-river', 'chandleress-complaint', 'relickers', 'the-stacks', 'the-marrow', 'spending-secrets', 'philosofruits', 'whisker-ways', 'flute-street']);

check('the Zailing panel is in the launcher menu',
  api.PANELS.map((p) => p.id), ['zailing', 'port-carnelian', 'scientific-voyages', 'fruits-of-the-zee', 'university-laboratory', 'bone-market', 'economy', 'spending-secrets', 'philosofruits', 'whisker-ways', 'hallowmas', 'christmas', 'airs-of-london']);

console.log(failures ? '\n' + failures + ' FAILURE(S)' : '\nAll checks passed.');
process.exit(failures ? 1 : 0);
