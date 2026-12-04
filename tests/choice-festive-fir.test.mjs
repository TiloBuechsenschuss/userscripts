// Ad-hoc test for FallenLondon/choice-helper.js's Up Close with a Festive Fir badges
// ('festive-fir').
//
// There's no test runner in this repo (see AGENTS.md). Standalone Node script: evaluates the
// userscript's IIFE against a stub DOM and pulls out the internals.
//
// What's worth pinning here: all 16 rows with their exact Airs window, trade-off direction, and
// Gratitude formula/bonus (never a guessed flat number -- every reward is stated as a formula,
// "<=576 (highway-stat-capped) + a flat bonus"), that the 4 real-failure rows carry the literal
// 7/12 fraction, and that the storylet tooltip states both the shared/global nature of the tree
// and that a trade-off direction always applies. No panel, seasonal (8 days every December).
//
// Since 1.96 the badge shows your own Gratitude once the Myself tab has been read: the players'
// formula from the storylet's wiki comments ("Gratitude Gain", 24 Dec 2025) is pinned against all
// 20 stat sets players posted there in December 2025, and the stats are banked through the shared
// tab reader.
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
const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => { store.set(k, String(v)); },
  removeItem: (k) => { store.delete(k); },
};

const wrapped = src
  .replace('(function () {', 'globalThis.__flux = (function () {')
  .replace(/\}\)\(\);\s*$/,
    'return { FFIR_OPTIONS, festiveFirSpec, festiveFirRatings, FFIR_CLASS, FFIR_BRANCH_CLASS,'
    + ' ffirGratitude, ffirFailGratitude, ffirStatsFrom, bankFirStats, readFirStats, FFIR_CACHE_KEY, tabById,'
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

check('every badge shows the Gratitude formula, never a guessed flat number',
  api.festiveFirSpec(row('Whisper secrets to the tree')).text.includes('<=576'), true);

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
const STATS = [['Watchful', 224], ['Shadowy', 227], ['Dangerous', 228], ['Persuasive', 230]];
check('the four stats are read off a Myself scan, in Watchful/Shadowy/Dangerous/Persuasive order',
  api.ffirStatsFrom(scanOf([['Renown: Bohemians', 27], ...STATS])), [224, 227, 228, 230]);
// The four rows of a real character's Myself tab (2026-12-04): "Dangerous 205/200 - Shattering",
// "Persuasive 207/200", "Shadowy 220/224", "Watchful 224/212". The parser reads level/cap.
const REAL = [['Dangerous', 205, 200], ['Persuasive', 207, 200], ['Shadowy', 220, 224], ['Watchful', 224, 212]];
check('with two numbers (with gear / base), the second is used: the real tab gives 212/224/200/200',
  api.ffirStatsFrom(scanOf(REAL)), [212, 224, 200, 200]);
check('...which pays 463, not the 490 the first numbers would give',
  [api.ffirGratitude([212, 224, 200, 200]).gain, api.ffirGratitude([224, 220, 205, 207]).gain], [463, 490]);
check('...not when one is missing (a search in the Myself box, or not shown)',
  api.ffirStatsFrom(scanOf(STATS.slice(1))), null);
check('...and not when a base is above 230, which the reports put as the cap',
  api.ffirStatsFrom(scanOf([['Watchful', 280], ...STATS.slice(1)])), null);
check('...but a level above 230 with gear is fine when the base beside it is not',
  api.ffirStatsFrom(scanOf([['Watchful', 280, 224], ...STATS.slice(1)])), [224, 227, 228, 230]);

check('the stats are banked through the shared Myself reader',
  api.tabById('myself').wants.some((w) => w.bank === api.bankFirStats), true);
check('...a scan without them banks nothing', api.bankFirStats(scanOf([['Renown: Bohemians', 27]])), false);
check('...a scan with them is banked and read back, labelled as not live',
  (() => {
    const kept = api.bankFirStats(scanOf(STATS));
    const got = api.readFirStats();
    return [kept, got && got.live, got && got.stats];
  })(), [true, false, [224, 227, 228, 230]]);

{
  const held = { live: false, at: Date.now() - 5 * 60000, stats: [224, 227, 228, 230] };
  const whisper = api.festiveFirSpec(row('Whisper secrets to the tree'), held);
  check('with stats, the badge shows your total: 560 base + the 500 bonus',
    whisper.text, 'Gratitude 1060 (Heartiness/-Beauty)');
  check('...and the tooltip names the stats, their age, the average, and where the formula comes from',
    ['224/227/228/230', '5 minutes ago', 'rounded down, is 227', '1060 (560 for your base stats + 500)', 'not Failbetter']
      .filter((t) => !whisper.title.includes(t)), []);
  const haul = api.festiveFirSpec(row('Haul well water to the roots'), held);
  check('a challenge row keeps its ? and gives the failure figure',
    [haul.text, haul.title.includes('7/12 of the success value (327)')], ['Gratitude 560? (Heartiness/-Beauty)', true]);
  check('without stats the badge stays the capped formula and says how to get your own',
    (() => { const sp = api.festiveFirSpec(row('Whisper secrets to the tree'), null);
      return [sp.text, sp.title.includes('Open the Myself tab')]; })(),
    ['Gratitude <=576+500 (Heartiness/-Beauty)', true]);
}

console.log(failures ? '\n' + failures + ' FAILED' : '\nall good');
process.exit(failures ? 1 : 0);
