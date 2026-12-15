// Ad-hoc test: Fallen London names are matched whatever their capitals (AGENTS.md, "Rules that
// break things when missed").
//
// The game's capitals are not the wiki's: Myself says "Putting the Pieces Together: The Taste of
// Lacre", the wiki "the Taste of Lacre", and an exact lookup read a level of 9 as 0 (reported
// 2026-12-15). Every name below is therefore fed in upper case.
//
// There's no test runner in this repo (see AGENTS.md). Standalone Node script: evaluates the
// userscript's IIFE against a stub DOM and pulls out the internals.
//
//   node tests/fl-name-matching.test.mjs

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
    'return { qualityIn, sameName, pcFromQualities, PC_QUALITIES, labFromQualities, LAB_QUALITIES, fotzFromQualities,'
    + ' FOTZ_QUALITIES, ctdFromQualities, CTD_QUALITIES, phfFromQualities, PHF_QUALITIES, wwFromQualities, WW_QUALITIES,'
    + ' xmQualitiesFrom, XM_QUALITIES, hmSpiritFrom, HM_SPIRIT_QUALITY, ffirMaxFrom, ffirBaseFromApi, FFIR_STATS,'
    + ' lookupHighSanctaCard, HIGH_SANCTA_CARDS, lookupSousOption, SOUS_BONES, SOUS_FORGO, moonMiserRatings,'
    + ' MOON_MISER_GOLD, MOON_MISER_RISKY, MOON_MISER_CLASS, MOON_MISER_BRANCH_CLASS, redStageRatings,'
    + ' RED_STAGE_HAZARD, RED_STAGE_CARD_CLASS, BADGE_CLASS }; })();');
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

const loud = (s) => s.toUpperCase();
const scanOf = (names) => ({ values: new Map(names.map((n) => [loud(n), { quality: loud(n), level: 7, cap: 200 }])), filtered: false });
const levels = (o) => [...new Set(Object.values(o))];

check('qualityIn: exact, other capitals, absent', (() => {
  const scan = { values: new Map([['A Name: The Thing', { level: 9 }]]), filtered: false };
  return [api.qualityIn(scan, 'A Name: The Thing').level, api.qualityIn(scan, 'a name: the thing').level,
    api.qualityIn(scan, 'Another Name') === undefined];
})(), [9, 9, true]);

check('every reader of the Myself tab finds its qualities', [
  levels(api.pcFromQualities(scanOf(api.PC_QUALITIES))),
  levels(api.labFromQualities(scanOf(api.LAB_QUALITIES))),
  levels(api.fotzFromQualities(scanOf(api.FOTZ_QUALITIES))),
  levels(api.ctdFromQualities(scanOf(api.CTD_QUALITIES))),
  levels(api.phfFromQualities(scanOf(api.PHF_QUALITIES.map((q) => q[1])))),
  levels(api.wwFromQualities(scanOf(api.WW_QUALITIES.map((q) => q[1])))),
  levels(api.xmQualitiesFrom(scanOf(Object.values(api.XM_QUALITIES)))),
  [api.hmSpiritFrom(scanOf([api.HM_SPIRIT_QUALITY]))],
], [[7], [7], [7], [7], [7], [7], [7], [7]]);
check('the stats, off Myself and off the API', [
  api.ffirMaxFrom(scanOf(api.FFIR_STATS)),
  api.ffirBaseFromApi({ possessions: [{ possessions: api.FFIR_STATS.map((n) => (
    { name: loud(n), category: 'BasicAbility', equippable: false, level: 150 })) }] }),
], [[200, 200, 200, 200], [150, 150, 150, 150]]);

check('High Sancta cards and Sous Catacombs options', [
  api.HIGH_SANCTA_CARDS.filter((c) => api.lookupHighSanctaCard(loud(c.name)) !== c).length,
  api.SOUS_BONES.filter((c) => api.lookupSousOption(loud(c.name)) !== c).length,
  api.lookupSousOption(loud(api.SOUS_FORGO.name)) === api.SOUS_FORGO,
], [0, 0, true]);

check('Moon-Miser cards, a risky option under its card, and the Red Stage hazard cards', (() => {
  const gold = heading(loud(api.MOON_MISER_GOLD[0].name));
  stage = { storylet: [gold], branch: [] };
  api.moonMiserRatings();
  const risky = api.MOON_MISER_RISKY[0];
  const opt = heading(loud(risky.option));
  stage = { storylet: [heading(loud(risky.card))], branch: [opt] };
  api.moonMiserRatings();
  const hazard = heading(loud(api.RED_STAGE_HAZARD[0].name));
  stage = { storylet: [hazard], branch: [] };
  api.redStageRatings();
  return [!!text(gold, api.MOON_MISER_CLASS), !!text(opt, api.MOON_MISER_BRANCH_CLASS),
    !!text(hazard, api.RED_STAGE_CARD_CLASS)];
})(), [true, true, true]);

// Only qualityIn itself may ask the map directly.
check('no quality is read off a scan with values.get outside qualityIn',
  ['choice-helper.js', 'ux-enhancers.js'].map((f) => readFileSync(join(here, '..', 'FallenLondon', f), 'utf8')
    .split(/\r?\n/).filter((l) => /scan\.values\.get\(/.test(l) && !/^\s*\/\//.test(l)).map((l) => l.trim())),
  [['const exact = scan.values.get(name);'], ['const exact = scan.values.get(name);']]);

console.log(failures ? '\n' + failures + ' FAILED' : '\nall good');
process.exit(failures ? 1 : 0);
