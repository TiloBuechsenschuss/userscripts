// Ad-hoc test for FallenLondon/choice-helper.js's Christmas features: 'christmas' (the pail,
// the Tears, SNOWBOUND!, Penstock's Wicket, the Sundered Sea, Snowballs on the Green, Mr Treats
// and Explore the Festive Season) and 'mr-sacks' (the Twelve Days of Mr Sacks), and the
// Christmas panel.
//
// There's no test runner in this repo (see AGENTS.md). Standalone Node script: evaluates the
// userscript's IIFE against a stub DOM and pulls out the internals.
//
// What's pinned here:
//  - the tables' shape: every pail option uses the pail, no two rows in one storylet share a
//    title once punctuation is gone (they would both go unbadged), aliases included;
//  - the Taste of Lacre arithmetic: caps, "only at N or below", a Luck challenge's expected
//    value with its failure branch, the Boar's 5-15 window, the Tears' one-in-five, and the
//    Noman's price by the January date;
//  - the badge words, including that the text alone tells a gain, a spend and an outgrown
//    option apart (colour is never the only carrier), and the faction tail;
//  - the guide's cross-checks for Mr Sacks: uncapped Taste of Lacre without Fate on Days 2, 5,
//    8, 11 and 12, and Connected: The Masters 10 CP at most without Fate;
//  - the wiring: an option is badged only under its own storylet; a Day's heading matches with
//    and without the wiki's "Day N: "; your banked Taste of Lacre reaches the badge;
//  - the panel builds, for this Christmas and for a January that still belongs to it.
//
// Figures come from the option pages, Christmas (Guide) and 12 Days of Mr Sacks (Guide) on
// fallenlondon.wiki, fetched through the API on 2026-12-01.
//
//   node tests/choice-christmas.test.mjs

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
    // Unlike the other suites, this one DOES exercise `after()`: Port Carnelian
    // is the first feature to share a selector with another (`.branch__title`,
    // with the Fruits of the Zee supplication badges), so where a badge lands
    // in the run of siblings after a heading is now load-bearing.
    after(node) {
      const p = this.parentNode;
      if (!p) return;
      const at = p.children.indexOf(this) + 1;
      node.parentNode = p;
      p.children.splice(at, 0, node);
      p.childNodes.splice(p.childNodes.indexOf(this) + 1, 0, node);
    },
    addEventListener() {},
    // `characterName()` and the background-refresh frame both go through
    // getAttribute, and a stub without it throws out of the banking path.
    attributes: {},
    getAttribute(name) {
      return Object.prototype.hasOwnProperty.call(this.attributes, name)
        ? this.attributes[name] : null;
    },
    setAttribute(name, value) { this.attributes[name] = String(value); },
    querySelector(sel) {
      const cls = sel.replace(/^\./, '');
      return this.children.find((c) => String(c.className).split(/\s+/).includes(cls)) || null;
    },
  };
  el.classList = {
    contains: (c) => String(el.className).split(/\s+/).includes(c),
  };
  // Derived rather than stored, so `after()` above cannot leave it stale.
  Object.defineProperty(el, 'nextElementSibling', {
    get() {
      const p = el.parentNode;
      return p ? p.children[p.children.indexOf(el) + 1] || null : null;
    },
  });
  return el;
}

// The screen-reader greeting FL puts on every page. `area` drives what
// currentArea() reads, so the strict gate can be exercised from here. `null`
// stands for a greeting that can't be read at all.
let area = 'Port Carnelian';
// The headings a scan finds, keyed by the selector that asks for them, so the
// whole `port-carnelian` pass can be run over the markup Fallen London really
// renders rather than only its pure parts.
let stage = { storylet: [], branch: [] };
const fakeDoc = {
  body: makeEl('body'),
  querySelectorAll: (sel) => (sel.includes('storylet-root__heading') ? stage.storylet
    : sel.includes('branch__title') ? stage.branch : []),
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

// The cash-out calculator reads your purse off the Myself tab and banks it, so
// this suite needs somewhere to bank it to. A plain Map is enough.
const store = new Map();
const fakeStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => { store.set(k, String(v)); },
  removeItem: (k) => { store.delete(k); },
};

// Timers are stubbed to no-ops so the background refresh can be exercised
// without a hidden frame's 20-second poll keeping the process alive. The
// refresh promise then simply never settles, which is exactly what a test that
// only counts whether the frame was BOOKED wants.
const noTimer = () => 0;
const frameCount = () => fakeDoc.body.children.filter((el) => el.tagName === 'IFRAME').length;

const wrapped = src
  .replace('(function () {', 'globalThis.__flux = (function () {')
  .replace(/\}\)\(\);\s*$/,
    'return { XMAS_OPTIONS, XMAS_STORYLETS, SACKS_OPTIONS, SACKS_DAYS, XM_SEASONS, xmSeason, xmTolEffect,'
    + ' xmNomanCost, xmasSpec, xmasStoryletSpec, sacksSpec, sacksStoryletSpec, xmasRatings, mrSacksRatings,'
    + ' xmPailAdvice, bankXmQualities, readXmQualities, renderChristmasPanel, XMAS_BRANCH_CLASS, XMAS_CLASS,'
    + ' SACKS_BRANCH_CLASS, SACKS_CLASS, FFIR_OPTIONS, HALLOWMAS_OPTIONS, CHRISTMAS_CARD_OPTION, normalizeName,'
    + ' PANELS, FEATURES, BADGE_CLASS, CAROUSEL_COLOR_PROGRESS, CAROUSEL_COLOR_PAYOUT, CAROUSEL_COLOR_NEUTRAL }; })();');
const fn = new Function(
  'document', 'MutationObserver', 'requestAnimationFrame', 'getComputedStyle', 'console',
  'localStorage', 'setInterval', 'setTimeout', 'clearInterval', 'clearTimeout',
  wrapped + '\nreturn globalThis.__flux;');
const api = fn(fakeDoc, FakeObserver, () => {}, () => ({ position: 'relative' }), console,
  fakeStorage, noTimer, noTimer, () => {}, () => {});

let failures = 0;
function check(label, got, expected) {
  const g = JSON.stringify(got);
  const e = JSON.stringify(expected);
  const ok = g === e;
  if (!ok) failures++;
  console.log((ok ? 'PASS' : 'FAIL'), '|', label);
  if (!ok) console.log('   expected:', e, '\n   got:     ', g);
}

const key = api.normalizeName;
const PAIL = 'A Pail of So-Called Snow';
const row = (storylet, name) => api.XMAS_OPTIONS.find((e) => e.storylet === storylet && e.name === name);
const sacks = (day, name) => api.SACKS_OPTIONS.find((e) => e.day === day && e.name === name);
const at = (iso) => new Date(iso);

function heading(text) {
  const parent = makeEl('div');
  const el = makeEl('h2');
  el.childNodes.push({ nodeType: 3, nodeValue: text });
  el.textContent = text;
  parent.appendChild(el);
  return el;
}
const badgeOf = (head, cls) => {
  for (let n = head.nextElementSibling; n && n.classList.contains(api.BADGE_CLASS); n = n.nextElementSibling) {
    if (n.classList.contains(cls)) return n;
  }
  return null;
};
const text = (head, cls) => { const b = badgeOf(head, cls); return b && b.textContent; };

// --- the tables ---------------------------------------------------------------

const perStorylet = (rows) => {
  const out = {};
  rows.forEach((e) => { out[e.storylet] = (out[e.storylet] || 0) + 1; });
  return out;
};
check('Christmas rows per storylet',
  perStorylet(api.XMAS_OPTIONS),
  { 'A Pail of So-Called Snow': 14, 'Use your Tears of the Bazaar': 1, 'SNOWBOUND!': 4, "Penstock's Wicket": 4,
    'A Sundered Sea': 14, 'Snowballs on the Green': 4, "'MR TREATS' RATWORK EMPORIUM!'": 5,
    'Explore the Festive Season': 5 });

check('Mr Sacks rows per day', api.SACKS_DAYS.map((d, i) => api.SACKS_OPTIONS.filter((e) => e.day === i + 1).length),
  [7, 7, 6, 13, 8, 8, 10, 5, 8, 7, 8, 6]);

check('every pail option uses the pail; the Tears do not', [
  api.XMAS_OPTIONS.filter((e) => e.storylet === PAIL && e.pail !== -1).map((e) => e.name),
  row('Use your Tears of the Bazaar', 'Warm your Tears of the Bazaar').pail,
], [[], undefined]);

function collisions(rows) {
  const seen = {};
  const out = [];
  rows.forEach((e) => {
    [e.name].concat(e.aliases || []).forEach((n) => {
      const k = key(e.storylet) + '|' + key(n);
      if (seen[k] && seen[k] !== e) out.push(e.storylet + ': ' + n);
      seen[k] = e;
    });
  });
  return out;
}
check('no two rows in one storylet share a title once punctuation is gone (both would go unbadged)',
  [collisions(api.XMAS_OPTIONS), collisions(api.SACKS_OPTIONS)], [[], []]);

check('every Christmas row is under a storylet the feature watches',
  api.XMAS_OPTIONS.filter((e) => !api.XMAS_STORYLETS.includes(e.storylet)).map((e) => e.name), []);

check('no Christmas storylet is another feature\'s (Festive Fir, Christmas cards, Hallowmas visitors)',
  [api.FFIR_OPTIONS, api.HALLOWMAS_OPTIONS, [api.CHRISTMAS_CARD_OPTION]].flat()
    .filter((e) => api.XMAS_STORYLETS.includes(e.storylet) || api.SACKS_DAYS.includes(e.storylet)).map((e) => e.name),
  []);

// --- Taste of Lacre arithmetic -----------------------------------------------------

const fx = (name, t, storylet) => api.xmTolEffect(row(storylet || PAIL, name), t);
check('the Monocle gives +3 only at 5 or below: +3 at 5 (to 8), nothing at 6',
  [fx('Examine it through your Semiotic Monocle', 5).value, fx('Examine it through your Semiotic Monocle', 6).capped],
  [3, true]);
check('a cap stops the gain at the cap: Dip a soul +1 at 4, nothing at 5',
  [fx('Dip a soul in it', 4).value, fx('Dip a soul in it', 5).capped], [1, true]);
check('Eat it, unread: 30% of +2 and 70% of +1 is ≈1.3',
  fx('Eat it', null).expected, 1.3);
check('Eat it at 0: its failure needs Taste of Lacre 1 already, so only the success counts (≈0.6)',
  fx('Eat it', 0).expected, 0.6);
check('Eat it at 4: success is cut to +1 by its cap of 5, failure is past its cap of 3 (≈0.3)',
  fx('Eat it', 4).expected, 0.3);
check('Mix it with an old wine pays on failure too, to 3: ≈1 unread, ≈0.4 at 3, nothing at 6',
  [fx('Mix it with an old wine', null).expected, fx('Mix it with an old wine', 3).expected,
    fx('Mix it with an old wine', 6).capped],
  [1, 0.4, true]);
check('the Boar shows only between 5 and 15: outgrown at 4 and 16, +1 at 15',
  [fx('Feed it to a Wild Boar', 4).capped, fx('Feed it to a Wild Boar', 16).capped, fx('Feed it to a Wild Boar', 15).value],
  [true, true, 1]);
check('the Tears: +1 four times in five, +2 the fifth (≈1.2), nothing above 10',
  [fx('Warm your Tears of the Bazaar', 10, 'Use your Tears of the Bazaar').expected,
    fx('Warm your Tears of the Bazaar', 11, 'Use your Tears of the Bazaar').capped],
  [1.2, true]);
check('an option with no Taste of Lacre in it has none to show',
  fx('Dispose of it', 3).kind, 'none');

check('the Noman\'s price: 4 until the 5th of January, ~0.8 a day after, 15 at most, changing at 9:00 UTC',
  [api.xmNomanCost(at('2026-12-20T12:00:00Z')), api.xmNomanCost(at('2027-01-05T10:00:00Z')),
    api.xmNomanCost(at('2027-01-10T08:59:00Z')), api.xmNomanCost(at('2027-01-10T09:00:00Z')),
    api.xmNomanCost(at('2027-01-19T10:00:00Z')), api.xmNomanCost(at('2027-01-28T10:00:00Z'))],
  [4, 4, 7, 8, 15, 15]);

// --- badge words ---------------------------------------------------------------------

const badge = (storylet, name, t, now) => api.xmasSpec(row(storylet, name), t, now).text;
check('pail badges, Taste of Lacre unread',
  ['Examine it through your Semiotic Monocle', 'Dip a soul in it', 'Eat it', 'Mix it with an old wine',
    'Feed it to a Wild Boar', 'Dispose of it', 'The Oracle of the Lintel'].map((n) => badge(PAIL, n, null)),
  ['ToL +3? (at ≤5)', 'ToL +1 (to 5)', 'ToL ≈1.3 (to 5)', 'ToL ≈1 (to 6) · Favours: The Great Game +1?',
    'ToL +1?', 'Nightmares −3 · no ToL', 'ToL −1 → a Destiny']);
check('at your level the badge is what it pays you, and an outgrown option says so in words',
  [badge(PAIL, 'Examine it through your Semiotic Monocle', 6), badge(PAIL, 'Eat it', 4),
    badge(PAIL, 'Dip a soul in it', 2)],
  ['ToL +0 ✗ (you have 6)', 'ToL ≈0.3', 'ToL +1']);
check('the text alone tells a gain, an outgrown option and a spend apart, whatever the colour',
  [badge(PAIL, 'Dip a soul in it', 2), badge(PAIL, 'Dip a soul in it', 5), badge('A Sundered Sea', 'The Way to the Pit', 5)]
    .map((s) => (/✗/.test(s) ? 'outgrown' : /ToL −/.test(s) ? 'spend' : /ToL \+|ToL ≈/.test(s) ? 'gain' : '?')),
  ['gain', 'outgrown', 'spend']);
check('...and the colours follow: progress, neutral, payout',
  [api.xmasSpec(row(PAIL, 'Dip a soul in it'), 2).color, api.xmasSpec(row(PAIL, 'Dip a soul in it'), 5).color,
    api.xmasSpec(row('A Sundered Sea', 'The Way to the Pit'), 5).color],
  [api.CAROUSEL_COLOR_PROGRESS, api.CAROUSEL_COLOR_NEUTRAL, api.CAROUSEL_COLOR_PAYOUT]);
check('snowdrift badges, with the faction tail; the 50/50 one names both and never adds them',
  ['Clear the path yourself', 'Pay urchins to clear the path', 'Clear the paths of others, then your own',
    'An unexpected volunteer'].map((n) => badge('SNOWBOUND!', n, null)),
  ['Pail +1 · 5 actions', 'Pail +1 · Favours: Urchins −1',
    'Pail +1 · Favours: Tomb-Colonies +1 or The Church +1', 'Fate 30: ToL +1 · Fur Robe']);
check('...and its tooltip says "never both"',
  api.xmasSpec(row('SNOWBOUND!', 'Clear the paths of others, then your own'), null).title.includes('never both'), true);
check('Sea badges say what the Taste of Lacre buys; the Noman\'s is today\'s price',
  [badge('A Sundered Sea', 'The Way to the Pit', null), badge('A Sundered Sea', 'The Way to an Honour', null),
    badge('A Sundered Sea', 'Fulfil your promise to the Dockers', null),
    badge('A Sundered Sea', 'The Noman', null, at('2027-01-10T10:00:00Z'))],
  ['ToL −3 → Old Newgate Cellars', 'ToL −9 → Spire-Emporium', 'ToL −5 → Dreadful Surmise · Favours: The Docks +3',
    'ToL −8 → a Noman']);
check('Mr Treats and the hub carry the Fate price',
  [badge("'MR TREATS' RATWORK EMPORIUM!'", 'Enquire about the dancing shoes', null),
    badge("'MR TREATS' RATWORK EMPORIUM!'", 'Place an order for a pair of sparkling gloves', null),
    badge('Explore the Festive Season', 'Accept a house call from Penstock', null)],
  ['Fate 12: Metronomic Pumps (Boots)', 'Fate 12: Looking-Glass Gloves (Gloves)', 'Fate 30: Frosted Debenture']);

const sk = (day, name) => api.sacksSpec(sacks(day, name)).text;
check('Mr Sacks badges: Taste of Lacre, Masters CP and pails first, then the faction tail',
  [sk(2, "Mr Sacks! Would you care for a little of the '68?"), sk(2, 'Mr Sacks! Take this pail of... snow?'),
    sk(12, 'Take advantage of the situation'), sk(12, 'Assist the wreck of Sacks'),
    sk(7, 'Mr Sacks, London is the crucible of desires'), sk(4, 'Assist the Duchess'),
    sk(11, 'Launch a ratty rescue'), sk(10, 'Mr Sacks! Take this little work of the wind!')],
  ['ToL +1 · Masters +1 CP', 'ToL +1 (to 7) · Pail −1', 'ToL +1 · Masters −1 CP · Pail +1', 'Masters +3 CP',
    'Masters +1 CP · Favours: Revolutionaries −1 · Favours: The Docks −1', 'Fate 12: ToL +2 · Cantigaster Venom',
    'Fate: Bedraggled, Forlorn Fox · Favours: Criminals +3 · Renown: Criminals +3 CP', 'Parabola-Linen ×1 ★']);
check('"Take my best regards!" is four different options on four days',
  [1, 2, 3, 10].map((d) => sk(d, 'Mr Sacks! Take my best regards!')),
  ['Subtle +1 CP', 'Nightmares −2 · Subtle +1', 'Subtle +1 CP', 'Subtle +1 CP']);

check('Day 4, off the option pages: the investigation\'s Favour, and last year\'s can be replayed without Fate',
  [sk(4, 'Discourse with devils'), sk(4, 'Stick with what you know!'), sk(4, 'Keep your plans to yourself')],
  ['Fate 12: ToL +1 · Pail +1 · The Rose Giveth Its Verses · Favours: Hell +1', 'last investigation again, no Fate',
    'no investigation']);

// --- the guide's cross-checks for Mr Sacks -------------------------------------------

check('uncapped Taste of Lacre without Fate falls on Days 2, 5, 8, 11 and 12 (the guide: +5 in all)',
  [...new Set(api.SACKS_OPTIONS.filter((e) => !e.fate && e.tol > 0 && e.cap == null).map((e) => e.day))],
  [2, 5, 8, 11, 12]);
check('Connected: The Masters without Fate is 10 CP at most, the best option each day (the guide\'s total)',
  api.SACKS_DAYS.map((d, i) => Math.max(0, ...api.SACKS_OPTIONS.filter((e) => e.day === i + 1 && !e.fate)
    .map((e) => e.masters))).reduce((a, b) => a + b, 0),
  10);
check('eleven investigations on Day 4, each with its Fate price and the guide\'s Taste of Lacre',
  api.SACKS_OPTIONS.filter((e) => e.inv).map((e) => [e.inv, e.fate, e.tol]),
  [['Tomb-Colonists', 12, 0], ['Bohemians', 8, 1], ['Hell', 12, 1], ['Criminals', 12, 1], ['Rubbery Men', 12, 1],
    ['Duchess', 12, 2], ['Widow', 12, 2], ['Docks', 12, 2], ['Benthic', 8, 3], ['Revolutionaries', 8, 1],
    ['Urchins', 8, 1]]);
check('the three Sea-finished investigations give 7 on their day and the Sea takes 5: 2 net, as Day 4 says',
  [sacks(6, 'Lure it out of sight as the Duchess suggested').tol, sacks(7, 'Invite him into your parlour as the Widow suggested').tol,
    sacks(9, '"Get off my d__n window, apparition!"').tol, row('A Sundered Sea', 'Fulfil your promise to the Duchess').tol],
  [7, 7, 7, -5]);

// --- wiring -------------------------------------------------------------------------

check('an option is badged under its own storylet only ("Take the air" is not the Sea\'s anywhere else)',
  (() => {
    const air = heading('Take the air');
    stage = { storylet: [heading('A Sundered Sea')], branch: [air] };
    api.xmasRatings();
    const under = text(air, api.XMAS_BRANCH_CLASS);
    stage = { storylet: [heading('Somewhere Else Entirely')], branch: [air] };
    api.xmasRatings();
    const elsewhere = text(air, api.XMAS_BRANCH_CLASS);
    stage = { storylet: [], branch: [] };
    return [under, elsewhere];
  })(),
  ['ToL −1 → Direful Reflection 50%', null]);

check('your banked Taste of Lacre reaches the badges (and the storylet heading is labelled)',
  (() => {
    api.bankXmQualities({ values: new Map([['Putting the Pieces Together: the Taste of Lacre', { level: 6 }]]),
      filtered: false });
    const root = heading(PAIL);
    const mono = heading('Examine it through your Semiotic Monocle');
    stage = { storylet: [root], branch: [mono] };
    api.xmasRatings();
    const out = [text(root, api.XMAS_CLASS), text(mono, api.XMAS_BRANCH_CLASS), api.readXmQualities().tol];
    stage = { storylet: [], branch: [] };
    return out;
  })(),
  ['Pail', 'ToL +0 ✗ (you have 6)', 6]);

check('the game\'s own spelling, "The Taste of Lacre" with a capital, is read (a real Myself tab, 2026-12-15)',
  (() => {
    api.bankXmQualities({ values: new Map([['Putting the Pieces Together: The Taste of Lacre', { level: 9 }]]),
      filtered: false });
    const got = api.readXmQualities().tol;
    api.bankXmQualities({ values: new Map([['Putting the Pieces Together: the Taste of Lacre', { level: 6 }]]),
      filtered: false });
    return got;
  })(), 9);

check('a filtered Myself tab banks nothing (absent no longer means 0)',
  api.bankXmQualities({ values: new Map(), filtered: true }), false);

check('a Day of Mr Sacks is recognised with and without the wiki\'s "Day N: "',
  (() => {
    const out = [];
    for (const title of ['Day 2: A Genial Visit from Mr Sacks?', 'A Genial Visit from Mr Sacks?']) {
      const root = heading(title);
      const opt = heading('Mr Sacks! Take my best regards!');
      stage = { storylet: [root], branch: [opt] };
      api.mrSacksRatings();
      out.push([text(root, api.SACKS_CLASS), text(opt, api.SACKS_BRANCH_CLASS)]);
    }
    stage = { storylet: [], branch: [] };
    return out;
  })(),
  [['Mr Sacks · Day 2', 'Nightmares −2 · Subtle +1'], ['Mr Sacks · Day 2', 'Nightmares −2 · Subtle +1']]);

check('both features are registered and filed under Seasonal',
  ['christmas', 'mr-sacks'].map((n) => (api.FEATURES.find((f) => f.name === n) || {}).group),
  ['Seasonal', 'Seasonal']);

// --- the panel ----------------------------------------------------------------------

check('the panel is registered under Seasonal, follows the feature, and renders with renderChristmasPanel',
  api.PANELS.filter((p) => p.id === 'christmas')
    .map((p) => [p.group, p.follows && p.follows.id, p.render === api.renderChristmasPanel]),
  [['Seasonal', 'christmas', true]]);

check('the season: January still belongs to last December; a year with no entry says so',
  [api.xmSeason(at('2026-12-01T12:00:00Z')).year, api.xmSeason(at('2027-01-20T12:00:00')).stale,
    api.xmSeason(at('2027-12-02T12:00:00')).stale],
  [2026, false, true]);

check('2026: twelve dates, from the announcement',
  [api.XM_SEASONS[0].timeline.length, api.XM_SEASONS[0].timeline[0][0], api.XM_SEASONS[0].timeline.slice(-1)[0][0]],
  [12, '1 December', '29 January']);

check('the guide\'s order for pails, by the Taste of Lacre you hold',
  [null, 0, 4, 5, 6, 8, 12].map((t) => api.xmPailAdvice(t).split(' ').slice(0, 3).join(' ')),
  ['Read your Taste', 'Examine it through', 'Dip a soul', 'Examine it through', 'At the Wicket,', 'Warm your Tears',
    'Feed it to']);

function panelText(now) {
  const root = api.renderChristmasPanel(null, now);
  let out = '';
  let rows = 0;
  (function walk(el) {
    if (!el) return;
    if (el.nodeType === 3) { out += el.nodeValue; return; }
    if (el.tagName === 'TR') rows++;
    for (const child of el.childNodes || []) walk(child);
  })(root);
  return { text: out, rows };
}
check('the whole panel builds, with every section and your banked Taste of Lacre',
  (() => {
    const { text: t, rows } = panelText(at('2026-12-01T12:00:00Z'));
    return [rows > 60, ['Christmas 2026', 'Dates — 2026', 'Silas the Showman', 'Not on the wiki yet',
      'What a pail does', 'The Sundered Sea', 'The Twelve Days of Mr Sacks', 'Investigating Mr Sacks',
      'Fate equipment', 'Next pail, by the guide: At the Wicket', 'Day 12']
      .filter((x) => !t.includes(x))];
  })(),
  [true, []]);
check('...and in December 2027, with no entry, it says the dates are 2026\'s',
  panelText(at('2027-12-02T12:00:00')).text.includes('No entry for this Christmas yet'), true);

console.log(failures ? '\n' + failures + ' FAILED' : '\nall good');
process.exit(failures ? 1 : 0);
