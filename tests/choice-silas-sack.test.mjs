// Ad-hoc test for FallenLondon/choice-helper.js's 'silas-sack' feature: Silas the Showman's sack and
// the Gift from Mr Sacks (new at Christmas 2026, 15-22 December).
//
// There's no test runner in this repo (see AGENTS.md). Standalone Node script: evaluates the
// userscript's IIFE against a stub DOM and pulls out the internals.
//
// What's pinned here:
//  - the tables' shape: twelve cards, each raising one holiday quality and lowering another, every
//    such pair exactly once; ten options over four storylets, none of them another Christmas feature's;
//  - the three recipients' items add up to the 12.50 Echoes the badge states;
//  - the badge words, and that the Favour ends the badge of every row that has one;
//  - the curse is in the tooltip wherever you take or hold the Gift;
//  - the wiring: options under their own storylet only, cards in the hand, a recycled node cleared.
//
// Figures come from the storylet, option and card pages on fallenlondon.wiki, fetched through the
// API on 2026-12-15.
//
//   node tests/choice-silas-sack.test.mjs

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
let stage = { storylet: [], branch: [], hand: [] };
const fakeDoc = {
  body: makeEl('body'),
  querySelectorAll: (sel) => (sel.includes('storylet-root__heading') ? stage.storylet
    : sel.includes('branch__title') ? stage.branch
      : sel.includes('small-card__body') ? stage.hand : []),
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
    'return { SILAS_OPTIONS, SILAS_CARDS, SILAS_STORYLETS, SILAS_QUALITIES, silasSpec, silasCardSpec,'
    + ' silasStoryletSpec, silasSackRatings, SILAS_CLASS, SILAS_BRANCH_CLASS, SILAS_CARD_CLASS, XMAS_STORYLETS,'
    + ' SACKS_DAYS, normalizeName, FEATURES, BADGE_CLASS }; })();');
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

const count = (rows, f) => rows.reduce((o, e) => { o[f(e)] = (o[f(e)] || 0) + 1; return o; }, {});
const opt = (name) => api.SILAS_OPTIONS.find((e) => e.name === name);
const card = (name) => api.SILAS_CARDS.find((c) => c.name === name);

check('options per storylet', count(api.SILAS_OPTIONS, (e) => e.storylet),
  { 'Holiday Cheer with Silas the Showman': 5, 'Buried by Christmas Gifts': 1, 'All Topsy-Turvy!': 1,
    'Giving the Gift of Yuletide Joy': 3 });
check('every option is under a storylet the feature watches, and none is another Christmas feature\'s',
  [api.SILAS_OPTIONS.filter((e) => !api.SILAS_STORYLETS.includes(e.storylet)).length,
    api.SILAS_STORYLETS.filter((s) => api.XMAS_STORYLETS.includes(s) || api.SACKS_DAYS.includes(s))], [0, []]);
check('twelve cards: each of the four qualities is raised by three and lowered by three',
  [api.SILAS_CARDS.length, count(api.SILAS_CARDS, (c) => c.up), count(api.SILAS_CARDS, (c) => c.down)],
  [12, { chimney: 3, soot: 3, hurricane: 3, snow: 3 }, { snow: 3, soot: 3, hurricane: 3, chimney: 3 }]);
check('...and every raise/lower pair happens exactly once, never the same quality twice',
  [new Set(api.SILAS_CARDS.map((c) => c.up + c.down)).size, api.SILAS_CARDS.filter((c) => c.up === c.down).length], [12, 0]);
const gifts = api.SILAS_OPTIONS.filter((e) => e.gift);
check('each recipient\'s items add up to the 12.50 Echoes its badge states',
  gifts.map((e) => [Math.round(e.items.reduce((n, i) => n + i[1] * i[2], 0) * 100) / 100, /\(12\.5 E\)/.test(e.badge)]),
  [[12.5, true], [12.5, true], [12.5, true]]);

// --- badge words --------------------------------------------------------------

check('payments and the free visit',
  ['Morelways 1872', "Prisoner's Honey", 'Rats on a String', 'Enquire about his sack'].map((n) => api.silasSpec(opt(n)).text),
  ['Morelways −10 (1 E)', 'Honey −50 (1 E)', 'Rats −100 (1 E)', 'free visit · Dubious Testimony ×1']);
check('recipients: the items, then the Favour',
  gifts.map((e) => api.silasSpec(e).text),
  ['Lesser Self ×5 (12.5 E) · Favours: Urchins +1', 'Favour in High Places ×1 (12.5 E) · Favours: Constables +1',
    'Prayer ×25 · Terror ×10 · Testimony ×10 (12.5 E) · Favours: Bohemians +1']);
check('cards: the quality raised, the one lowered, the item',
  ['TO: Engelbert', 'TO: A Delicious Friend', 'TO: That Wretched Malcontent'].map((n) => api.silasCardSpec(card(n)).text),
  ['Soot +10 · Snow −5 · Plaque ×1–3', 'Snow +10 · Chimney −5 · Memory of Light ×1–2?', 'Chimney +10 · Snow −5 · Silk ×65–141?']);
check('the text alone tells all twelve cards apart',
  new Set(api.SILAS_CARDS.map((c) => api.silasCardSpec(c).text)).size, 12);
check('the curse and its deadline are in the tooltip wherever you take or hold the Gift',
  [api.silasSpec(opt('Enter the sack')).title, api.silasSpec(opt('Seize a gift from the sack')).title,
    api.silasStoryletSpec(api.normalizeName('Holiday Cheer with Silas the Showman')).title,
    api.silasStoryletSpec(api.normalizeName('Giving the Gift of Yuletide Joy')).title]
    .map((t) => t.includes('cursed') && t.includes('25 December')), [true, true, true, true]);

// --- wiring -------------------------------------------------------------------

check('an option is badged under its own storylet only, with the wiki\'s "(Silas)" or without',
  ['Holiday Cheer with Silas the Showman', 'Somewhere Else Entirely'].map((s) => {
    const heads = ['Morelways 1872', 'Morelways 1872 (Silas)'].map(heading);
    const root = heading(s);
    stage = { storylet: [root], branch: heads, hand: [] };
    api.silasSackRatings();
    return [text(root, api.SILAS_CLASS), ...heads.map((h) => text(h, api.SILAS_BRANCH_CLASS))];
  }),
  [['Silas · until 22 Dec', 'Morelways −10 (1 E)', 'Morelways −10 (1 E)'], [null, null, null]]);
check('a card in the hand is badged, and a node reused for another card is cleared',
  (() => {
    const h = heading('TO: Engelbert');
    stage = { storylet: [], branch: [], hand: [h] };
    api.silasSackRatings();
    const first = text(h, api.SILAS_CARD_CLASS);
    h.childNodes[0].nodeValue = 'A drunk';
    h.textContent = 'A drunk';
    api.silasSackRatings();
    return [first, text(h, api.SILAS_CARD_CLASS)];
  })(), ['Soot +10 · Snow −5 · Plaque ×1–3', null]);
check('registered and filed under Seasonal',
  (api.FEATURES.find((f) => f.name === 'silas-sack') || {}).group, 'Seasonal');

console.log(failures ? '\n' + failures + ' FAILED' : '\nall good');
process.exit(failures ? 1 : 0);
