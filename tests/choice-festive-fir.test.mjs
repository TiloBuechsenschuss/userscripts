// Ad-hoc test for FallenLondon/choice-helper.js's Up Close with a Festive Fir badges
// ('festive-fir').
//
// There's no test runner in this repo (see AGENTS.md). Standalone Node script: evaluates the
// userscript's IIFE against a stub DOM and pulls out the internals.
//
// What's worth pinning here: all 16 rows with their exact Airs window, trade-off direction, and
// Gratitude bonus (never a guessed flat number -- without your stats every reward is a bound,
// "<=" the top base 576 plus the bonus), that the 4 real-failure rows carry the literal
// 7/12 fraction, and that the storylet tooltip states both the shared/global nature of the tree
// and that a trade-off direction always applies. No panel, seasonal (8 days every December).
//
// Since 1.96 the badge shows your own Gratitude: the players' formula from the storylet's wiki
// comments ("Gratitude Gain", 24 Dec 2025) is pinned against all 20 stat sets players posted there
// in December 2025. Since 1.98 the base stats come from GET /api/character/myself (`level`), asked
// for while the storylet is open, and until then the stats' maximums off the Myself tab give an
// upper bound ("<="): Myself shows the level with gear and the maximum, never the base. Since 1.99
// the badge leads with the bonus over your base ("+500") and, before it, ▼ when items are used up.
//
// Numbers come from Up Close with a Festive Fir on fallenlondon.wiki, fetched through the API on
// 2026-09-27 -- see docs/superpowers/research/2026-09-27-airs-of-london-group-a.md section 4.
//
//   node tests/choice-festive-fir.test.mjs

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(join(here, '..', 'FallenLondon', 'choice-helper.js'), 'utf8');

function makeEl(tag) {
  const el = {
    tagName: (tag || 'span').toUpperCase(), nodeType: 1, className: '', title: '', textContent: '',
    style: { cssText: '' }, dataset: {}, childNodes: [], children: [], parentNode: null,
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
    after(node) {
      const p = this.parentNode;
      if (!p) return;
      node.parentNode = p;
      p.children.splice(p.children.indexOf(this) + 1, 0, node);
      p.childNodes.splice(p.childNodes.indexOf(this) + 1, 0, node);
    },
    addEventListener() {},
    querySelector(sel) {
      const m = /^([a-z]+)?(?:\.([\w-]+))?$/.exec(sel);
      return this.children.find((c) => (!m[1] || c.tagName === m[1].toUpperCase())
        && (!m[2] || String(c.className).split(/\s+/).includes(m[2]))) || null;
    },
  };
  el.classList = { contains: (c) => String(el.className).split(/\s+/).includes(c) };
  Object.defineProperty(el, 'nextElementSibling', {
    get() {
      const p = el.parentNode;
      return p ? p.children[p.children.indexOf(el) + 1] || null : null;
    },
  });
  return el;
}

function makeHeading(text) {
  const parent = makeEl('div');
  const el = makeEl('h2');
  el.childNodes.push({ nodeType: 3, nodeValue: text });
  el.textContent = text;
  parent.appendChild(el);
  return el;
}

let roots = [];
let branches = [];
const fakeDoc = {
  body: makeEl('body'),
  querySelectorAll: (sel) => {
    if (sel === '.storylet-root__heading' || sel === '.storylet__heading, .storylet-root__heading') return roots;
    if (sel === '.branch__title') return branches;
    return [];
  },
  querySelector: () => null,
  getElementById: () => null,
  createElement: (tag) => makeEl(tag),
  createTextNode: (t) => ({ nodeType: 3, nodeValue: String(t), text: String(t) }),
  addEventListener() {},
};
class FakeObserver { observe() {} }
const store = new Map([['access_token', '"test-token"']]);
// The game's API, answering /api/character/myself with four stats (and one item that must be ignored).
const API_REPLY = { possessions: [
  { name: 'Hat', possessions: [{ name: 'Shadowy', category: 'Hat', equippable: true, level: 1, effectiveLevel: 1 }] },
  { name: 'Basic', possessions: [
    { name: 'Watchful', category: 'BasicAbility', equippable: false, level: 212, effectiveLevel: 224 },
    { name: 'Shadowy', category: 'BasicAbility', equippable: false, level: 221, effectiveLevel: 232 },
    { name: 'Dangerous', category: 'BasicAbility', equippable: false, level: 200, effectiveLevel: 205 },
    { name: 'Persuasive', category: 'BasicAbility', equippable: false, level: 200, effectiveLevel: 207 },
  ] },
] };
const fetched = [];
globalThis.fetch = (url, init) => {
  fetched.push([url, init.method, init.headers.Authorization]);
  return Promise.resolve({ status: 200, ok: true, json: () => Promise.resolve(API_REPLY) });
};
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => { store.set(k, String(v)); },
  removeItem: (k) => { store.delete(k); },
};

const wrapped = src
  .replace('(function () {', 'globalThis.__flux = (function () {')
  .replace(/\}\)\(\);\s*$/,
    'return { FFIR_OPTIONS, festiveFirSpec, festiveFirRatings, FFIR_CLASS, FFIR_BRANCH_CLASS,'
    + ' ffirGratitude, ffirFailGratitude, ffirMaxFrom, ffirBaseFromApi, bankFirStats, readFirStats, FFIR_CACHE_KEY,'
    + ' FFIR_BASE_KEY, tabById,'
    + ' FEAST_OPTIONS, TOWER_OF_EYES_OPTIONS, RATTUS_FABER_OPTIONS, AOL_OPTIONS, ECDYSIS_OPTIONS,'
    + ' MIDNIGHT_TRADE_OPTIONS, ZEE_CARDS, SPITE_CARDS, FOTZ_CARDS, LAB_CARDS, HIGH_SANCTA_CARDS,'
    + ' MOON_MISER_RISKY, MOON_MISER_GOLD, SOUS_BONES, RED_STAGE_MAIN, RED_STAGE_FINALE,'
    + ' RED_STAGE_HAZARD, MOTH_STEPS, QUARTZ_ACTIONS, PC_OPTIONS, VSD_OPTIONS,'
    + ' normalizeName, BADGE_CLASS, FEATURES }; })();');
const api = new Function(
  'document', 'MutationObserver', 'requestAnimationFrame', 'getComputedStyle', 'console',
  wrapped + '\nreturn globalThis.__flux;')(fakeDoc, FakeObserver, () => {}, () => ({ position: 'relative' }), console);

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
const row = (name) => api.FFIR_OPTIONS.find((e) => e.name === name);
const badgeOf = (head, cls) => {
  for (let n = head.nextElementSibling; n && n.classList.contains(api.BADGE_CLASS); n = n.nextElementSibling) {
    if (n.classList.contains(cls)) return n;
  }
  return null;
};
const text = (head, cls) => { const b = badgeOf(head, cls); return b && b.textContent; };
function allNames() {
  return [
    ...api.ZEE_CARDS.map((c) => c.name), ...api.SPITE_CARDS.map((c) => c.name), ...api.FOTZ_CARDS.map((c) => c.name),
    ...api.LAB_CARDS.map((c) => c.name), ...api.HIGH_SANCTA_CARDS.map((c) => c.name),
    ...api.MOON_MISER_RISKY.flatMap((e) => [e.card, e.option]), ...api.MOON_MISER_GOLD.map((e) => e.name),
    ...api.SOUS_BONES.map((e) => e.name),
    ...api.RED_STAGE_MAIN.map((e) => e.name), ...api.RED_STAGE_FINALE.map((e) => e.name), ...api.RED_STAGE_HAZARD.map((e) => e.name),
    ...api.MOTH_STEPS.map((e) => e.name), ...api.QUARTZ_ACTIONS.map((e) => e.name),
    ...api.RATTUS_FABER_OPTIONS.map((e) => e.name), ...api.TOWER_OF_EYES_OPTIONS.map((e) => e.name),
    ...api.FEAST_OPTIONS.map((e) => e.name),
    ...api.AOL_OPTIONS.map((e) => e.name), ...api.ECDYSIS_OPTIONS.map((e) => e.name), ...api.MIDNIGHT_TRADE_OPTIONS.map((e) => e.name),
    ...api.PC_OPTIONS.flatMap((p) => [p.name, p.branch || '']), ...api.VSD_OPTIONS.flatMap((v) => [v.storylet, v.branch]),
  ].map(key);
}

check('16 rows', api.FFIR_OPTIONS.length, 16);

check('without your stats every badge is a bound from the top base 576, never a guessed flat number',
  api.FFIR_OPTIONS.every((e) => api.festiveFirSpec(e).text.includes('Gratitude <=' + (576 + e.bonus))), true);

// Since 1.99: the bonus over your base Gratitude leads the badge, and ▼ before it when items are used up.
const USES = ['Whisper secrets to the tree', 'Hang baubles of scintillack', 'Fertilise the soil',
  'Release a cloud of scarabs', 'Plant peppercaps in the root system', 'Impale a Parabolan Orange-Apple',
  'Treat the bark with amber', 'Adorn the boughs with candles'];
check('the eight options whose pages {{Loss}} their items are the ones marked as using them',
  api.FFIR_OPTIONS.filter((e) => e.uses).map((e) => e.name), USES);
check('...and only they lead with ▼',
  api.FFIR_OPTIONS.filter((e) => api.festiveFirSpec(e).text.startsWith('▼ ')).map((e) => e.name), USES);
check('Plant peppercaps: ▼, then +500, then the total',
  api.festiveFirSpec(row('Plant peppercaps in the root system')).text, '▼ +500 Gratitude <=1076 (Heartiness/-Beauty)');
check('an option that only needs its item: the bonus leads, no ▼',
  api.festiveFirSpec(row('Ferry some state-sanctioned sunlight')).text, '+100 Gratitude <=676 (Heartiness/-Beauty)');
check('a challenge row has no bonus to lead with',
  api.festiveFirSpec(row('Haul well water to the roots')).text, 'Gratitude <=576? (Heartiness/-Beauty)');
check('the tooltip says "Uses up" for a used item and "Needs" for a kept one (it used to say "Also gives")',
  [api.festiveFirSpec(row('Plant peppercaps in the root system')).title.includes('Uses up: Hand-picked Peppercaps x10.'),
    api.festiveFirSpec(row('Take inspiration from the very best')).title.includes("Needs: Murgatroyd's Patented Fungal Christmas 'Tree'."),
    api.FFIR_OPTIONS.some((e) => api.festiveFirSpec(e).title.includes('Also gives'))],
  [true, true, false]);

check('a spot-checked row: trade-off direction, bonus, and challenge shape',
  (() => { const e = row('Adjust the sentiment balance of the soil');
    return [e.airs, e.gain, e.loss, e.bonus, e.ch.stat, e.ch.narrow, e.realFailFraction]; })(),
  [[0, 25], 'Heartiness', 'Beauty', 0, 'Kataleptic Toxicology', true, true]);

check('the 4 rows with a real challenge all carry the literal 7/12 fail fraction',
  ['Adjust the sentiment balance of the soil', 'Haul well water to the roots',
    'Rearrange existing decorations', 'Sneak up on thieving urchins']
    .every((n) => row(n).realFailFraction === true && api.festiveFirSpec(row(n)).title.includes('7/12')),
  true);

check('every row states its trade-off direction on the badge itself, not just the tooltip',
  api.FFIR_OPTIONS.every((e) => api.festiveFirSpec(e).text.includes(e.gain) || api.festiveFirSpec(e).text.includes('/')),
  true);

check('with automatic loading off, an open storylet does not ask the game',
  (() => {
    store.set('fl-ux-auto-refresh', '0');
    branches = [];
    roots = [makeHeading('Up Close with a Festive Fir')];
    api.festiveFirRatings();
    roots = [];
    store.delete('fl-ux-auto-refresh');
    return fetched.length;
  })(), 0);

check('the storylet tooltip states the shared/global nature of the tree',
  (() => {
    branches = [];
    roots = [makeHeading('Up Close with a Festive Fir')];
    api.festiveFirRatings();
    const b = badgeOf(roots[0], api.FFIR_CLASS);
    roots = [];
    return b && b.title.toLowerCase().includes('shared') && b.title.toLowerCase().includes('global');
  })(), true);

check('no Festive Fir name is in another feature\'s table',
  (() => { const others = allNames();
    return api.FFIR_OPTIONS.map((e) => e.name).filter((n) => others.includes(key(n))); })(), []);

check('the feature is registered', api.FEATURES.some((f) => f.name === 'festive-fir'), true);

// --- your own Gratitude, from your base stats ---------------------------------------------

// Every stat set and figure players posted under the storylet's wiki page, December 2025.
const REPORTS = [
  [[230, 230, 230, 230], 576], [[229, 229, 229, 229], 571], [[215, 200, 200, 224], 463],
  [[139, 137, 165, 200], 270], [[72, 99, 62, 91], 97], [[51, 80, 55, 82], 80],
  [[200, 203, 200, 177], 387], [[150, 118, 200, 138], 243], [[125, 116, 200, 115], 214],
  [[98, 98, 200, 133], 197], [[224, 227, 228, 230], 560], [[122, 110, 122, 133], 170],
  [[117, 98, 104, 105], 134], [[120, 100, 104, 106], 137], [[152, 140, 149, 151], 235],
  [[203, 159, 200, 170], 339], [[203, 159, 200, 174], 342], [[228, 228, 228, 228], 565],
  [[228, 228, 230, 228], 565], [[230, 228, 230, 228], 571],
];
check('the formula gives every reported figure (20 stat sets)',
  REPORTS.filter(([st, want]) => api.ffirGratitude(st).gain !== want).map(([st]) => st.join('/')), []);
check('...rounding the average down: 228/228/230/228 averages 228.5 and got 228\'s 565',
  api.ffirGratitude([228, 228, 230, 228]), { average: 228, gain: 565 });
check('the pieces meet at 100, 150 and 190',
  [100, 150, 190].map((s) => api.ffirGratitude([s, s, s, s]).gain), [120, 240, 360]);
check('a failure pays 7/12, rounded, as reported (576→336, 279→163, 387→226, 243→142, 197→115, 137→80)',
  [576, 279, 387, 243, 197, 137].map(api.ffirFailGratitude), [336, 163, 226, 142, 115, 80]);

const scanOf = (pairs, filtered) => ({
  values: new Map(pairs.map(([q, level, cap]) => [q, { quality: q, level, cap: cap == null ? null : cap }])),
  filtered: !!filtered });
// The four rows of a real character's Myself tab (2026-12-04): "Dangerous 205/200 - Shattering",
// "Persuasive 207/200", "Shadowy 220/224", "Watchful 224/212". The parser reads level/cap. The first
// number is the level WITH gear (the same Shadowy reads 300/224 in that player's Shadowy outfit), the
// second the stat's maximum; their Small Mercies sidebar split Shadowy as 221 + 11 gear, maximum 224.
const REAL = [['Dangerous', 205, 200], ['Persuasive', 207, 200], ['Shadowy', 220, 224], ['Watchful', 224, 212]];
check('Myself gives the maximums, in Watchful/Shadowy/Dangerous/Persuasive order: the real tab, 212/224/200/200',
  api.ffirMaxFrom(scanOf([['Renown: Bohemians', 27], ...REAL])), [212, 224, 200, 200]);
check('...never the first number, which includes gear (Shadowy 300/224 in a Shadowy outfit)',
  api.ffirMaxFrom(scanOf([['Shadowy', 300, 224], ...REAL.filter(([n]) => n !== 'Shadowy')])), [212, 224, 200, 200]);
check('...nothing when a stat shows no maximum, or one is missing, or above 230',
  [api.ffirMaxFrom(scanOf(REAL.map(([n, l]) => [n, l]))), api.ffirMaxFrom(scanOf(REAL.slice(1))),
    api.ffirMaxFrom(scanOf([['Watchful', 240, 240], ...REAL.slice(0, 3)]))], [null, null, null]);

check('the API reply gives the base levels, not the levels with gear, and ignores items',
  api.ffirBaseFromApi(API_REPLY), [212, 221, 200, 200]);
check('...nothing from a reply without them', api.ffirBaseFromApi({ possessions: [] }), null);
check('the maximums are an upper bound: 463 for the real tab against 457 for the base from the API',
  [api.ffirGratitude([212, 224, 200, 200]).gain, api.ffirGratitude([212, 221, 200, 200]).gain], [463, 457]);

check('the maximums are banked through the shared Myself reader',
  api.tabById('myself').wants.some((w) => w.bank === api.bankFirStats), true);
check('...a scan without them banks nothing', api.bankFirStats(scanOf([['Renown: Bohemians', 27]])), false);
check('...a scan with them is banked and read back as maximums, not live',
  (() => {
    const kept = api.bankFirStats(scanOf(REAL));
    const got = api.readFirStats();
    return [kept, got && got.kind, got && got.live, got && got.stats];
  })(), [true, 'max', false, [212, 224, 200, 200]]);

{
  const held = { kind: 'max', live: false, at: Date.now() - 5 * 60000, stats: [212, 224, 200, 200] };
  const whisper = api.festiveFirSpec(row('Whisper secrets to the tree'), held);
  check('with the maximums, the badge is an upper bound: <= 463 + the 500 bonus',
    whisper.text, '▼ +500 Gratitude <=963 (Heartiness/-Beauty)');
  check('...and the tooltip says they are maximums, their age, and that the exact figure comes from the game',
    ['maximums', '212/224/200/200', '5 minutes ago', 'does not show the base', 'at most 963', 'not Failbetter']
      .filter((t) => !whisper.title.includes(t)), []);
  const base = { kind: 'base', live: false, at: Date.now() - 2 * 60000, stats: [224, 227, 228, 230] };
  const exact = api.festiveFirSpec(row('Whisper secrets to the tree'), base);
  check('with the base from the game, the badge is exact: 560 + 500',
    [exact.text, exact.title.includes('1060 (560 for your base stats + 500)'), exact.title.includes('from the game 2 minutes ago')],
    ['▼ +500 Gratitude 1060 (Heartiness/-Beauty)', true, true]);
  const haul = api.festiveFirSpec(row('Haul well water to the roots'), base);
  check('a challenge row keeps its ? and gives the failure figure',
    [haul.text, haul.title.includes('7/12 of the success value (327)')], ['Gratitude 560? (Heartiness/-Beauty)', true]);
  check('without stats the badge is bounded by the top base 576',
    api.festiveFirSpec(row('Whisper secrets to the tree'), null).text, '▼ +500 Gratitude <=1076 (Heartiness/-Beauty)');
  check('a failed request is named in the tooltip while there is no base',
    api.festiveFirSpec(row('Whisper secrets to the tree'), held, 'Not signed in.').title.includes('Could not read your base stats from the game: Not signed in.'),
    true);
}

// The storylet-tooltip check above opened the storylet, which asked the game once.
await new Promise((r) => setTimeout(r, 0));
check('opening the storylet asked the game for /api/character/myself once, with the page token',
  fetched, [['https://api.fallenlondon.com/api/character/myself', 'GET', 'Bearer test-token']]);
check('...and the base from the reply is what the badges use now, ahead of the Myself maximums',
  (() => { const got = api.readFirStats(); return got && [got.kind, got.stats]; })(), ['base', [212, 221, 200, 200]]);
check('...and it is not asked again within the hour',
  (() => {
    roots = [makeHeading('Up Close with a Festive Fir')];
    api.festiveFirRatings();
    roots = [];
    return fetched.length;
  })(), 1);

console.log(failures ? '\n' + failures + ' FAILED' : '\nall good');
process.exit(failures ? 1 : 0);
