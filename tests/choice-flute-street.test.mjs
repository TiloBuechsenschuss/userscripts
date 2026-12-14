// Ad-hoc test for FallenLondon/choice-helper.js's Flute Street badges.
//
// There's no test runner in this repo (see AGENTS.md). This is a standalone
// Node script: it reads the userscript, evaluates its IIFE against a stub DOM
// and pulls out the internals.
//
// What's worth pinning here: the table against the guide's, every badge text,
// the three different claims a failure can make, and that an option is matched
// by its storylet's picture AND its own, only under the Flute Street greeting.
//
//   node tests/choice-flute-street.test.mjs

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(join(here, '..', 'FallenLondon', 'choice-helper.js'), 'utf8');

// --- stub DOM (copied from choice-philosofruits.test.mjs) -----------------
//
// It needs `closest()`, descendant `querySelector` and `after()`, since a
// picture is found by walking from a heading up to its branch and back down.

function matchesSimple(el, simple) {
  if (!el || el.nodeType !== 1) return false;
  const m = /^([a-z0-9]*)((?:[.#][\w-]+)*)$/i.exec(simple);
  if (!m) throw new Error('stub cannot parse selector: ' + simple);
  if (m[1] && el.tagName !== m[1].toUpperCase()) return false;
  const parts = m[2].match(/[.#][\w-]+/g) || [];
  return parts.every((p) => (p[0] === '#' ? el.id === p.slice(1)
    : String(el.className).split(/\s+/).includes(p.slice(1))));
}

function matches(el, sel) {
  return sel.split(',').some((one) => {
    const chain = one.trim().split(/\s+/);
    if (!matchesSimple(el, chain[chain.length - 1])) return false;
    let i = chain.length - 2;
    for (let a = el.parentNode; a && i >= 0; a = a.parentNode) {
      if (matchesSimple(a, chain[i])) i--;
    }
    return i < 0;
  });
}

function descendants(root) {
  const out = [];
  (function walk(n) {
    for (const c of n.children) { out.push(c); walk(c); }
  })(root);
  return out;
}

function makeEl(tag, cls, attrs, kids) {
  const el = {
    tagName: (tag || 'span').toUpperCase(),
    nodeType: 1,
    id: '',
    className: cls || '',
    title: '',
    style: { cssText: '' },
    dataset: {},
    childNodes: [],
    children: [],
    parentNode: null,
    attributes: Object.assign({}, attrs || {}),
    appendChild(child) {
      child.parentNode = this;
      this.childNodes.push(child);
      if (child.nodeType === 1) this.children.push(child);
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
    getAttribute(name) {
      return Object.prototype.hasOwnProperty.call(this.attributes, name) ? this.attributes[name] : null;
    },
    setAttribute(name, value) { this.attributes[name] = String(value); },
    querySelectorAll(sel) { return descendants(this).filter((d) => matches(d, sel)); },
    querySelector(sel) { return this.querySelectorAll(sel)[0] || null; },
    closest(sel) {
      for (let a = this; a && a.nodeType === 1; a = a.parentNode) if (matches(a, sel)) return a;
      return null;
    },
  };
  el.classList = { contains: (c) => String(el.className).split(/\s+/).includes(c) };
  Object.defineProperty(el, 'nextElementSibling', {
    get() {
      const p = el.parentNode;
      return p ? p.children[p.children.indexOf(el) + 1] || null : null;
    },
  });
  Object.defineProperty(el, 'textContent', {
    get() { return el.childNodes.map((n) => (n.nodeType === 3 ? n.nodeValue : n.textContent)).join(''); },
    set(v) { el.childNodes = [{ nodeType: 3, nodeValue: String(v) }]; el.children = []; },
  });
  (kids || []).forEach((k) => el.appendChild(typeof k === 'string' ? { nodeType: 3, nodeValue: k } : k));
  return el;
}

const body = makeEl('body');
const fakeDoc = {
  body,
  querySelectorAll: (sel) => body.querySelectorAll(sel),
  querySelector: (sel) => body.querySelector(sel),
  getElementById: () => null,
  createElement: (tag) => makeEl(tag),
  createTextNode: (t) => ({ nodeType: 3, nodeValue: String(t) }),
  addEventListener() {},
};
class FakeObserver { observe() {} }
const store = new Map();
const fakeStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => { store.set(k, String(v)); },
  removeItem: (k) => { store.delete(k); },
};
const noTimer = () => 0;

const wrapped = src
  .replace('(function () {', 'globalThis.__flux = (function () {')
  .replace(/\}\)\(\);\s*$/,
    'return { FS_OPTIONS, FS_COLOR, FS_CLASS, FS_PRICE, FS_GUIDE_EPA, AOL_PRICE, LAB_INV_PRICES, fsEpa, fsOptionText, fsOptionSpec, fsFindRow, fluteStreetRatings,'
    + ' phfImageKey, FEATURES, FEATURE_GROUPS, PANELS }; })();');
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

const rows = api.FS_OPTIONS;
const row = (s, o) => rows.find((r) => r.storylet === s && r.image === o);
const tip = (s, o, seen) => api.fsOptionSpec(row(s, o), seen || '').title;

// --- the table -----------------------------------------------------------------

check('rows per stage, as the guide\'s Choices table',
  ['0–6', '7–8', '9'].map((s) => rows.filter((r) => r.stage === s).length), [5, 6, 12]);
check('no two rows share both pictures', new Set(rows.map((r) => r.storylet + '/' + r.image)).size, rows.length);
check('every picture is already a picture key',
  rows.filter((r) => api.phfImageKey(r.image) !== r.image || api.phfImageKey(r.storylet) !== r.storylet), []);
check('every row pays something past TP 6, and nothing before',
  rows.filter((r) => (r.gives.length + r.cp.length + (r.clears ? 1 : 0) > 0) !== (r.stage !== '0–6')), []);

// --- the badge -------------------------------------------------------------------

check('TP 0–6: every option says +2 TP and nothing else',
  rows.filter((r) => r.stage === '0–6').map(api.fsOptionText), Array(5).fill('+2 TP?'));
check('TP 7–8: what it gives, then its EPA', rows.filter((r) => r.stage === '7–8').map(api.fsOptionText), [
  'Hint ×145? · 1.45 EPA', 'Rubbery Skull ×1? · Secret ×5 · Clue ×35 · Shapeling Arts +1 CP · ≈32.0 EPA',
  'Helical Thighbone ×1? · Secret ×5 · ≈1.75 EPA',
  '2nd City Relic ×2? · 3rd City Relic ×4 · 4th City Relic ×10 · 1.20 EPA', 'Clue ×70? · 1.40 EPA', 'Hint ×140? · 1.40 EPA']);
check('TP 9: what it gives, what it spends, its EPA, a Favour last', rows.filter((r) => r.stage === '9').map(api.fsOptionText), [
  'Clue ×300 · 6.00 EPA', 'Deep Amber ×600 · Warm Amber ×1 · ≈6.05 EPA',
  'Unearthly Fossil ×1? · Secret ×5 · Clue ×7 · Implication ×2 · 5.89–8.39 EPA',
  'Secret ×5? · Implication ×2 · 5.75 EPA', 'Clue ×61? · Implication ×2 · 6.22 EPA',
  'Deep Amber ×200 · Whisper-Satin ×4 · 4.00 EPA · Favours: Rubbery Men +1', 'Rubbery Hound ×1? · −Foxfire ×100',
  'Direful Reflection ×1? · −Implication ×2 · −Secret ×1 · −Sudden Insight ×1 · ≤7.35 EPA',
  'Secret ×7? · Implication ×2 · 6.05 EPA',
  'Peculiar Enhancement +10 CP · −100 Fate', 'clears Weeping Scar · −10 Fate',
  'Underground Organ ×1 · Favours: Rubbery Men −7']);
check('"?" exactly on the challenges',
  rows.filter((r) => api.fsOptionText(r).includes('?') !== (r.watchful != null)), []);

// --- EPA ----------------------------------------------------------------------------

const P = api.FS_PRICE;
check('every item a row gives or spends has a price entry, priced or not',
  [...new Set(rows.flatMap((r) => r.gives.concat(r.spends)).map((p) => p[0]))]
    .filter((n) => n !== 'Fate' && !P[n]), []);
check('every price entry is exactly one claim', Object.keys(P)
  .filter((n) => ['e', 'scrip', 's', 'none'].filter((k) => P[n][k] != null).length !== 1), []);
check('the skull: 125 Scrip at 0.5 is the 62.5 Echoes the wiki states',
  [P['Rubbery Skull'].scrip * 0.5, P['Rubbery Skull'].stated, api.fsEpa(row('amber', 'rubberdog')).actions], [62.5, 62.5, 2]);
check('Bazaar prices agree with the other tables that carry the same item', Object.keys(P).filter((n) => P[n].e != null)
  .filter((n) => (api.AOL_PRICE[n] != null && api.AOL_PRICE[n] !== P[n].e)
    || (api.LAB_INV_PRICES[n] && api.LAB_INV_PRICES[n].e != null && api.LAB_INV_PRICES[n].e !== P[n].e)), []);
check('an EPA on exactly the rows that give only priced items',
  rows.filter((r) => / EPA/.test(api.fsOptionText(r)) !== (r.gives.length > 0
    && r.gives.every((p) => P[p[0]] && P[p[0]].none == null))).map((r) => r.image), []);
check('the EPA sits before the Favour', rows.filter((r) => r.factions.length && / EPA/.test(api.fsOptionText(r)))
  .map((r) => / EPA · Favours: /.test(api.fsOptionText(r))), [true]);
check('"≈" on exactly the rows that go through Scrip or Stuivers',
  rows.filter((r) => /≈/.test(api.fsOptionText(r))).map((r) => r.image), ['rubberdog', 'bone13', 'succubus']);
check('"≤" only where an unpriced item is spent',
  rows.filter((r) => /≤/.test(api.fsOptionText(r))).map((r) => r.image), ['declaim']);
check('tooltip: the sum item by item, the skull without the skull, the guide\'s figure', [
  tip('amber', 'rubberdog').includes('Rubbery Skull ×1: ≈62.5 Echoes: traded for 125 Nightsoil'),
  tip('amber', 'rubberdog').includes('÷ 2 actions, the trade included.'),
  tip('amber', 'rubberdog').includes('Already holding a Rubbery Skull (you can hold only one): 1.45 EPA.'),
  tip('rubberdog', 'declaim').includes('−Sudden Insight ×1: no price (no sale price listed), not subtracted.'),
  tip('amberhouse', 'empresschild').includes('Raw EPA for the activity as a whole: 2.45.'),
], [true, true, true, true, true]);
check('tooltip: no EPA says why', [
  tip('rubberdog', 'demeter').includes('No EPA: Rubbery Hound has no Echo price (a Fate companion, not sold).'),
  tip('door', 'amberhouse').includes('EPA'), tip('device', 'device').includes('EPA'),
], [true, false, false]);

function lum(hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
check('every row has a colour white text reads on (contrast 4.5+)',
  rows.filter((r) => !(1.05 / (lum(api.FS_COLOR[r.kind]) + 0.05) >= 4.5)), []);
check('the text alone tells the Fate rows',
  rows.filter((r) => (r.kind === 'fate') !== / Fate/.test(api.fsOptionText(r))), []);

// --- the tooltip -------------------------------------------------------------------

check('tooltip: full names and the +2 TP the badge leaves out',
  tip('amber', 'rubberdog').includes('Success: Rubbery Skull ×1, Appalling Secret ×5, Cryptic Clue ×35, '
    + 'Shapeling Arts +1 CP, Time Passing in Flute Street +2 CP.'), true);
check('tooltip: the challenge', tip('amber', 'bone13').includes('Broad Watchful 220, certain at 367'), true);
check('tooltip: a failure with a menace, without one, and one not recorded', [
  tip('amberhouse', 'empresschild').includes('Failure: Time Passing in Flute Street +1 CP, Wounds +1 CP.'),
  tip('fluke', 'rubberyman3').includes('Failure: Time Passing in Flute Street +1 CP.'),
  tip('device', 'eyebrow').includes('Failure: not recorded by the guide.'),
], [true, true, true]);
check('tooltip: the Reflection needs two Secrets and takes one', [
  tip('rubberdog', 'declaim').includes('Costs: Extraordinary Implication ×2, Appalling Secret ×1, Sudden Insight ×1.'),
  tip('rubberdog', 'declaim').includes('Appalling Secret ×2'),
], [true, true]);
check('tooltip: only the organ leaves TP alone',
  rows.filter((r) => api.fsOptionSpec(r, '').title.includes('does not reset TP')).map((r) => r.image), ['cavelake']);
check('tooltip: an untitled row quotes what the game shows',
  tip('door', 'amberhouse', 'Knock').includes('The game shows “Knock”: that is the title to copy into FS_OPTIONS.'), true);

// --- the gate and the matching ------------------------------------------------------

function greet(area) {
  body.children.filter((c) => c.id === 'accessible-sidebar').forEach((c) => c.remove());
  if (area == null) return;
  const side = makeEl('div', 'accessible-sidebar u-visually-hidden', {}, [
    makeEl('h1', 'welcome', {}, ["It's TheFairUnknown! Welcome to " + area + ', delicious friend!']),
  ]);
  side.id = 'accessible-sidebar';
  body.appendChild(side);
}
function storylet(name, image, options) {
  return makeEl('div', 'tab-content__bordered-container', {}, [
    makeEl('div', 'media media--root', {}, [
      makeEl('div', 'media__left', {}, [makeEl('img', '', { src: '//images.fallenlondon.com/icons/' + image + '.png' })]),
      makeEl('div', 'media__body', {}, [makeEl('h1', 'media__heading storylet-root__heading', {}, [name])]),
    ]),
  ].concat(options.map((o) => makeEl('div', 'media branch media--branch', {}, [
    makeEl('div', 'media__left branch__left', {}, [
      makeEl('img', 'media__object small-card__image', { src: '//images.fallenlondon.com/icons/' + o[1] + '.png' })]),
    makeEl('div', 'media__body branch__body', {}, [
      makeEl('h2', 'media__heading heading heading--3 branch__title', {}, [o[0]])]),
  ]))));
}
function stage(node) {
  body.children.filter((c) => c.id !== 'accessible-sidebar').forEach((c) => c.remove());
  if (node) body.appendChild(node);
}
const badges = () => body.querySelectorAll('.' + api.FS_CLASS).map((b) => b.textContent);

greet('Flute Street');
stage(storylet('S', 'Amber', [['A', 'rubberdogsmall'], ['B', 'bone13small'], ['Leave', 'handstopsmall']]));
api.fluteStreetRatings();
api.fluteStreetRatings();
check('under the greeting: both options once each, an unlisted one nothing', badges(),
  ['Rubbery Skull ×1? · Secret ×5 · Clue ×35 · Shapeling Arts +1 CP · ≈32.0 EPA', 'Helical Thighbone ×1? · Secret ×5 · ≈1.75 EPA']);
greet('Wolfstack Docks');
api.fluteStreetRatings();
check('elsewhere: cleared', badges(), []);
greet(null);
api.fluteStreetRatings();
check('no greeting read: nothing', badges(), []);

greet('Flute Street');
stage(storylet('S', 'fluke', [['A', 'whispered_secret']]));
api.fluteStreetRatings();
const onFluke = badges();
stage(storylet('S', 'rubberyman3', [['A', 'whispered_secret']]));
api.fluteStreetRatings();
check('one option picture on two storylets: each its own row', [onFluke, badges()],
  [['Secret ×5? · Implication ×2 · 5.75 EPA'], ['Hint ×140? · 1.40 EPA']]);
stage(storylet('S', 'unknown', [['A', 'whispered_secret']]));
api.fluteStreetRatings();
check('an unknown storylet picture: nothing', badges(), []);

row('door', 'amberhouse').title = 'Knock on the door';
check('a filled-in title wins over the pictures, and the pictures alone no longer match',
  [api.fsFindRow('Knock on the door', 'x', 'y').image, api.fsFindRow('Other', 'door', 'amberhouse')], ['amberhouse', null]);
row('door', 'amberhouse').title = null;

check('registered once, filed under London, no panel',
  [api.FEATURES.filter((f) => f.name === 'flute-street').length, api.FEATURE_GROUPS.London.includes('flute-street'),
    api.PANELS.some((p) => p.id === 'flute-street')], [1, true, false]);

console.log(failures ? failures + ' FAILED' : 'All passed');
process.exitCode = failures ? 1 : 0;
