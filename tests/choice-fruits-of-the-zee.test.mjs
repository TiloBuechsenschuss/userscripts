// Ad-hoc test for FallenLondon/choice-helper.js's Fruits of the Zee Festival
// card ratings and collection checklist.
//
// There's no test runner in this repo (see AGENTS.md). This is a standalone
// Node script: it reads the userscript, evaluates its IIFE against a stub DOM
// and pulls out the internals.
//
// What's worth pinning here, all of it somewhere a plausible "tidy-up" would
// quietly produce a wrong number on a card:
//
//  - The per-depth Favour table. Every value on a Fruits of the Zee card
//    depends on Full Fathom Five, and the whole point of the badge is to quote
//    the right one. A Cabin-Fragment pays 50 at depth 1 and 400 at depth 5;
//    A Shattered Prow offers the Pocket Watch at 2-4 and the Scrimshander
//    Knife only at 5. At any KNOWN depth a card must offer exactly one claim,
//    which is what lets the badge be a single number.
//  - The depth-unknown badge shows a RANGE and never a single figure it can't
//    justify -- and the range is trimmed by the floor the hand proves, never
//    collapsed to a guess.
//  - The three ownership marks are three distinct states. A card offering
//    something you lack gets a star, one offering only things you hold gets a
//    tick, and one whose ownership can't be established gets a dash. Merging
//    the last two would tell someone who has never opened Possessions that
//    they already own the year's prize.
//  - The Sights at the Festival -> coral variant mapping, which is the single
//    most useful fact the panel carries and is transcribed from five option
//    pages rather than the guide's summary table (they disagree on order).
//  - The collection arithmetic: what counts towards "missing N of M" and what
//    deliberately does not (Fate items, ships, the consolation Amber).
//  - No Fruits of the Zee card name collides with a Crowds of Spite or a
//    Zailing one. All three features take a card's top-left corner, so a
//    collision would be two badges fighting over one spot.
//
// The numbers come from Fruits of the Zee Festival (Guide), its /Item
// Comparison subpage, and the individual card and option pages on
// fallenlondon.wiki.
//
//   node tests/choice-fruits-of-the-zee.test.mjs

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
    value: '',
    style: { cssText: '' },
    dataset: {},
    attrs: {},
    childNodes: [],
    children: [],
    parentNode: null,
    nextElementSibling: null,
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
    // Real, not a no-op: `attachBadge`'s heading path hangs the badge on the
    // heading's next sibling, so a stub that swallowed this would let a
    // badge-that-never-lands pass.
    after(node) {
      const p = this.parentNode;
      if (!p) return;
      node.parentNode = p;
      p.childNodes.splice(p.childNodes.indexOf(this) + 1, 0, node);
      p.children.splice(p.children.indexOf(this) + 1, 0, node);
    },
    get nextElementSibling() {
      if (!this.parentNode) return null;
      const i = this.parentNode.children.indexOf(this);
      return i >= 0 ? this.parentNode.children[i + 1] || null : null;
    },
    // Recorded rather than swallowed: the badges bind a tap handler whose
    // whole job is to keep the click off the card underneath, and a stub that
    // dropped the listener would let that regress silently.
    listeners: {},
    addEventListener(type, fn) {
      (this.listeners[type] = this.listeners[type] || []).push(fn);
    },
    dispatch(type, ev) {
      (this.listeners[type] || []).forEach((fn) => fn(ev));
      return ev;
    },
    setAttribute(k, v) { this.attrs[k] = v; },
    getAttribute(k) { return Object.prototype.hasOwnProperty.call(this.attrs, k) ? this.attrs[k] : null; },
    // Understands the three shapes choice-helper.js actually asks for:
    // `.a-class`, `[an-attribute]` and `tag[an-attribute]`.
    querySelector(sel) {
      const m = /^([a-z]+)?(?:\.([\w-]+))?(?:\[([^\]=]+)\])?$/.exec(sel);
      if (!m) throw new Error('stub querySelector cannot parse: ' + sel);
      return this.children.find((c) => (
        (!m[1] || c.tagName === m[1].toUpperCase())
        && (!m[2] || String(c.className).split(/\s+/).includes(m[2]))
        && (!m[3] || c.getAttribute(m[3]) != null)
      )) || null;
    },
    querySelectorAll() { return []; },
  };
  el.classList = { contains: (c) => String(el.className).split(/\s+/).includes(c) };
  return el;
}

// A quality on the Myself tab, in the shape choice-helper.js reads: the alt is
// the key and the visible text glues the level onto it.
function qualityLi(name, level, cap) {
  const li = makeEl('li');
  li.className = 'quality-item';
  const img = makeEl('img');
  img.attrs.alt = name;
  li.appendChild(img);
  const span = makeEl('span');
  span.className = 'quality-item__name';
  span.textContent = name + ' ' + level + (cap ? '/' + cap : '');
  li.appendChild(span);
  return li;
}

// An item on Possessions: [data-quality-id] wrapping an aria-label whose first
// semicolon-field is the name, with "× N" only when N > 1.
function ownedEl(name, count) {
  const root = makeEl('div');
  root.attrs['data-quality-id'] = '1';
  const inner = makeEl('div');
  inner.attrs['aria-label'] = name + (count > 1 ? ' × ' + count : '') + '; a description';
  root.appendChild(inner);
  return root;
}

// The OTHER shape a possession takes, and it is not the same one: a piece of
// equipment -- in the equip drawer, which is the only place a spare weapon,
// hat or pair of boots appears -- carries no "× N" in its aria-label at all,
// and states the count solely in a `.js-item-value` span beside it. Verbatim
// from a real Possessions tab (2026-09-06).
function equipmentEl(name, count) {
  const root = makeEl('div');
  root.attrs['data-quality-id'] = '2';
  const inner = makeEl('div');
  inner.attrs['aria-label'] = name + '; Watchful +3; a description';
  root.appendChild(inner);
  const value = makeEl('span');
  value.className = 'js-item-value icon__value';
  value.textContent = String(count);
  root.appendChild(value);
  return root;
}

// An ACCOMPLISHMENT on the Myself tab. It carries no number anywhere: FL
// renders the name and stops, trailing space and all (captured 2026-09-06).
function accomplishmentLi(name) {
  const li = makeEl('li');
  li.className = 'quality-item';
  const img = makeEl('img');
  img.attrs.alt = name;
  li.appendChild(img);
  const span = makeEl('span');
  span.className = 'quality-item__name';
  span.textContent = name + ' ';
  li.appendChild(span);
  return li;
}

// A storylet branch, in the shape captured from the live game (2026-09-03):
//
//   <div class="media branch media--branch" data-branch-id="259494">
//     <div class="media__body branch__body"><div>
//       <h2 class="media__heading heading heading--3 branch__title">…</h2>
//
// Only the heading and its parent matter here — the badge is hung after the
// heading, so it needs a real parent to land in.
function branchHeading(title) {
  const body = makeEl('div');
  const head = makeEl('h2');
  head.className = 'media__heading heading heading--3 branch__title';
  head.childNodes.push({ nodeType: 3, nodeValue: title });
  body.appendChild(head);
  return head;
}

let qualityLis = [];
let ownedEls = [];
let branchHeadings = [];
let storyletHeadings = [];
// The two places FL states the area, both verbatim from real captures: the
// screen-reader block's one-sentence greeting, and — new, from the wide
// layout's sidebar (2026-09-03) — an element holding the area on its own.
let area = 'Mutton Island';
let visibleArea = null;
const store = new Map();
const session = new Map();

const fakeDoc = {
  body: makeEl('body'),
  querySelectorAll(sel) {
    if (sel === 'li.quality-item') return qualityLis;
    if (sel === '[data-quality-id]') return ownedEls;
    if (sel === '.branch__title') return branchHeadings;
    if (sel === '.storylet-root__heading') return storyletHeadings;
    return [];
  },
  querySelector(sel) {
    if (sel === 'input.input--item-search') return null;
    if (sel.includes('/profile/')) {
      const a = makeEl('a');
      a.attrs.href = '/profile/TheFairUnknown';
      return a;
    }
    if (sel === '.welcome__current-area') {
      if (visibleArea == null) return null;
      const p = makeEl('p');
      p.className = 'heading heading--2 welcome__current-area';
      p.textContent = visibleArea;
      return p;
    }
    if (sel.includes('.welcome') && area != null) {
      const h1 = makeEl('h1');
      h1.textContent = "It's TheFairUnknown! Welcome to " + area + ', delicious friend!';
      return h1;
    }
    return null;
  },
  // Answers for the tap-to-read panel only. Widening it would change what
  // the launcher's own mount sees during this file's evaluation, which is not
  // what is under test here.
  getElementById: (id) => (id === 'fl-ux-tip'
    ? fakeDoc.body.children.find((c) => c.id === id) || null
    : null),
  createElement: (tag) => makeEl(tag),
  createTextNode: (t) => ({ nodeType: 3, nodeValue: String(t), text: String(t) }),
  addEventListener() {},
};
class FakeObserver { observe() {} }
function fakeStore(map) {
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: (k) => { map.delete(k); },
  };
}

const wrapped = src
  .replace('(function () {', 'globalThis.__flux = (function () {')
  .replace(/\}\)\(\);\s*$/,
    'return { FOTZ_CARDS, FOTZ_CORALS, FOTZ_BANDS, FOTZ_TREASURES, FOTZ_EQUIPMENT,'
    + ' FOTZ_STALL, FOTZ_SHIPS, FOTZ_FATE_ITEMS, FOTZ_BRIDE_ITEMS, FOTZ_QUALITIES,'
    + ' FOTZ_STATS, FOTZ_SUPPLICATION, fotzDevotionLadder, fotzActionsToDevotion,'
    + ' FOTZ_SUPPLICATION_OTHER, lookupFotzBranch, fotzBranchSpec, fotzSupplicationBranches,'
    + ' fotzDiveAdvice, FOTZ_DIVE_PLAN, FOTZ_FAVOUR_RUN, pruneTip,'
    + ' FOTZ_MARK_NEED, FOTZ_MARK_DONE, FOTZ_MARK_UNSURE, FOTZ_CLASS,'
    + ' lookupFotzCard, fotzOptionsAt, fotzBadgeSpec, fotzMissingFrom, fotzColor,'
    + ' FOTZ_FAVOUR_COLORS, FOTZ_INK, FOTZ_COLOR_NEED, FOTZ_COLOR_HELD, FOTZ_COLOR_UNSURE,'
    + ' fotzCollection, fotzLedger, readFotzState, fotzHoldings, captureTabs, itemKey,'
    + ' FOTZ_ECONOMY,'
    + ' fotzUniquesByDepth, fotzSplitUniques,'
    + ' fotzSetDepth, fotzDepth, fotzDepthFloor, fotzReadDepth, depthSourceText,'
    + ' FOTZ_READ_FRESH_MS, showDepthControl, nextDepthChoice, fotzDepthControls,'
    + ' readPossessionCounts, itemCountFromLabel,'
    + ' normalizeName, SPITE_CARDS, ZEE_CARDS, FEATURES, PANELS,'
    + ' inFotzArea, inDiveArea, fotzWhere, forgetStaleDepth, fotzCardRatings,'
    + ' currentArea }; })();');
const fn = new Function(
  'document', 'MutationObserver', 'requestAnimationFrame', 'getComputedStyle', 'console',
  'URLSearchParams', 'localStorage', 'sessionStorage', 'location', 'Event',
  wrapped + '\nreturn globalThis.__flux;');
const api = fn(fakeDoc, FakeObserver, () => {}, () => ({ position: 'relative' }), console,
  URLSearchParams, fakeStore(store), fakeStore(session),
  { pathname: '/', assign() {} }, class {});

let failures = 0;
function check(label, got, expected) {
  const g = JSON.stringify(got);
  const e = JSON.stringify(expected);
  const ok = g === e;
  if (!ok) failures++;
  console.log((ok ? 'PASS' : 'FAIL'), '|', label);
  if (!ok) console.log('   expected:', e, '\n   got:     ', g);
}

const card = (name) => api.lookupFotzCard(name);

// --- the card table --------------------------------------------------------

check('twelve diving cards plus the storylet at the bottom',
  [api.FOTZ_CARDS.filter((c) => !c.storylet).length,
    api.FOTZ_CARDS.filter((c) => c.storylet).map((c) => c.name)],
  [12, ['Her Fivefold Symmetry']]);

// Six, not five. A Graveyard of Derelict Debris turned up unbadged in a real
// hand (2026-09-03), and the guide had gained it between the transcription and
// then — which is the argument for re-reading the source rather than trusting
// a copy of it, and for counting here rather than spot-checking.
check('the six coral cards are the six corals, one each',
  api.FOTZ_CARDS
    .filter((c) => c.opts.some((o) => o.coral))
    .map((c) => [c.name, c.opts[0].coral]),
  [
    ['A Reef of Wrecks', 'Grasping Coral'],
    ['A Rusting Anchor', 'Gorgonian Reef-Rock'],
    ['Among the Deep-Fish', 'Barnacled Headpiece'],
    ['An Obscured Glitter', 'Spinebound Oddity'],
    ['Old Wounds', 'Pedestrian Polyp'],
    ['A Graveyard of Derelict Debris', 'Rust-Eaten Ration'],
  ]);

check('every coral names a card that is in the card table, and there are six of each',
  [api.FOTZ_CORALS.every((c) => api.FOTZ_CARDS.some((card) => card.name === c.card)),
    api.FOTZ_CORALS.length],
  [true, 6]);

check('every coral card names a coral that exists in FOTZ_CORALS',
  api.FOTZ_CARDS.every((c) => c.opts.every((o) => !o.coral
    || api.FOTZ_CORALS.some((coral) => coral.coral === o.coral))), true);

check('every card option names an equipment item that exists in FOTZ_EQUIPMENT',
  api.FOTZ_CARDS.every((c) => c.opts.every((o) => !o.item
    || api.FOTZ_EQUIPMENT.some((e) => e.name === o.item))), true);

check('FOTZ_EQUIPMENT and the card table agree on which card and which depths',
  api.FOTZ_EQUIPMENT.map((e) => {
    const from = api.FOTZ_CARDS.find((c) => c.opts.some((o) => o.item === e.name));
    const opt = from.opts.find((o) => o.item === e.name);
    return [e.name, from.name === e.card, String(opt.depths) === String(e.depths)];
  }),
  [
    ['A Cured Jillyfleur Cloak', true, true],
    ['Wrecking Boots', true, true],
    ['Nuncian Pocket Watch', true, true],
    ['Semi-Automated Mary Lloyd', true, true],
    ['A Faceted Decanter of Drownie Effluvia', true, true],
    ['Scrimshander Carving Knife', true, true],
  ]);

// --- the per-depth Favour table -------------------------------------------
//
// The heart of it. `fotzOptionsAt` at a known depth must always return exactly
// one claim, otherwise the badge has nothing to be.

const favourAt = (name, depth) => {
  const opts = api.fotzOptionsAt(card(name), depth, null);
  return opts.length === 1 ? opts[0].favour : opts.map((o) => o.favour);
};

check('A Cabin-Fragment pays 50/100/200/300/400 down the trench',
  [1, 2, 3, 4, 5].map((d) => favourAt('A Cabin-Fragment', d)),
  [50, 100, 200, 300, 400]);

check('Easy Pickings pays 100 then 150 then 300',
  [1, 2, 3, 4, 5].map((d) => favourAt('Easy Pickings', d)),
  [100, 150, 150, 300, 300]);

check('Unlucky Prisoner dips at depth 4, where the Shivs become a Skull',
  [1, 2, 3, 4, 5].map((d) => favourAt('Unlucky Prisoner', d)),
  [50, 100, 150, 125, 175]);

check('the Skull only turns up at depths 4 and 5',
  [1, 2, 3, 4, 5].map((d) => /Skull in Coral/
    .test(api.fotzOptionsAt(card('Unlucky Prisoner'), d, null)[0].gain)),
  [false, false, false, true, true]);

check('Tangled in the Rigging is Boots at 2-3 and the Mary Lloyd at 4-5',
  [1, 2, 3, 4, 5].map((d) => {
    const opts = api.fotzOptionsAt(card('Tangled in the Rigging'), d, null);
    return opts.length ? opts[0].item : null;
  }),
  [null, 'Wrecking Boots', 'Wrecking Boots',
    'Semi-Automated Mary Lloyd', 'Semi-Automated Mary Lloyd']);

check('A Shattered Prow gives up the Scrimshander Knife only at the bottom',
  [1, 2, 3, 4, 5].map((d) => {
    const opts = api.fotzOptionsAt(card('A Shattered Prow'), d, null);
    return opts.length ? [opts[0].item, opts[0].favour] : null;
  }),
  [null,
    ['Nuncian Pocket Watch', 150], ['Nuncian Pocket Watch', 150],
    ['Nuncian Pocket Watch', 150], ['Scrimshander Carving Knife', 400]]);

check('Well-Disguised Trinkets is the Cloak at 1-2 and the Decanter at 3-5',
  [1, 2, 3, 4, 5].map((d) => api.fotzOptionsAt(card('Well-Disguised Trinkets'), d, null)[0].item),
  ['A Cured Jillyfleur Cloak', 'A Cured Jillyfleur Cloak',
    'A Faceted Decanter of Drownie Effluvia', 'A Faceted Decanter of Drownie Effluvia',
    'A Faceted Decanter of Drownie Effluvia']);

check('a coral is claimable at every depth, for no Favour at all',
  [1, 2, 3, 4, 5].map((d) => {
    const opts = api.fotzOptionsAt(card('A Reef of Wrecks'), d, null);
    return [opts.length, opts[0].favour];
  }),
  [[1, 0], [1, 0], [1, 0], [1, 0], [1, 0]]);

check('at a known depth every card offers exactly one claim or none at all',
  api.FOTZ_CARDS.every((c) => [1, 2, 3, 4, 5]
    .every((d) => api.fotzOptionsAt(c, d, null).length <= 1)), true);

check('the two depth-2 cards and the bottom storylet are the gated ones',
  api.FOTZ_CARDS.filter((c) => c.min).map((c) => [c.name, c.min]),
  [['Tangled in the Rigging', 2], ['A Shattered Prow', 2], ['Her Fivefold Symmetry', 5]]);

// --- the badge -------------------------------------------------------------

const holdingAll = { has: () => true, bride: true, sig: 'all' };
const holdingNone = { has: () => false, bride: false, sig: 'none' };
const spec = (name, depth, holdings, floor) =>
  api.fotzBadgeSpec(card(name), depth, depth ? 'set' : null, floor || null, holdings);

check('at a known depth the badge is that depth\'s figure, flat',
  [1, 3, 5].map((d) => spec('A Cabin-Fragment', d, holdingNone).text),
  ['50', '200', '400']);

check('with no depth it shows the range and never a single guess',
  spec('A Cabin-Fragment', null, holdingNone).text, '50–400');

check('a floor the hand proves trims the range but does not collapse it',
  [spec('Easy Pickings', null, holdingNone).text,
    spec('Easy Pickings', null, holdingNone, 4).text],
  ['100–300', '300']);

check('the depth-unknown tooltip says so, and says where to set it',
  /Depth unknown[\s\S]*Fruits of the Zee/.test(spec('A Cabin-Fragment', null, holdingNone).title),
  true);

check('a treasure-only card carries no ownership mark at all',
  [spec('A Cabin-Fragment', 3, holdingNone).text,
    spec('A Cabin-Fragment', 3, holdingAll).text,
    spec('A Cabin-Fragment', 3, null).text],
  ['200', '200', '200']);

check('a card offering something you lack is starred',
  spec('A Shattered Prow', 5, holdingNone).text, api.FOTZ_MARK_NEED + '400 · item');

check('the same card is ticked once you have it',
  spec('A Shattered Prow', 5, holdingAll).text, api.FOTZ_MARK_DONE + '400 · item');

check('and it is a dash, not a tick, when Possessions have never been read',
  spec('A Shattered Prow', 5, null).text, api.FOTZ_MARK_UNSURE + '400 · item');

// A card offering a named piece of unique equipment used to read exactly like
// A Cabin-Fragment, which is only ever worth its Favour. It now carries the
// coral's label as well -- `400 · item (3)` -- so the figure, what it is and
// how many are already yours are all on the badge. The figure stays in FRONT,
// where every other card carries it, and stays in the tooltip: a spare IS its
// trade-in value, and the colour ramp has six steps, so it can separate 400
// from 100 but never 300 from 400.
{
  const holdingItems = {
    has: (n) => n === 'Scrimshander Carving Knife' || n === 'Wrecking Boots',
    count: (n) => (n === 'Scrimshander Carving Knife' ? 3 : (n === 'Wrecking Boots' ? 1 : 0)),
    bride: false,
    sig: 'items',
  };
  check('a unique item is labelled, with the spares you are sitting on in brackets',
    [spec('A Shattered Prow', 5, holdingItems).text,
      spec('Tangled in the Rigging', 2, holdingItems).text,
      spec('Well-Disguised Trinkets', 1, holdingItems).text],
    [api.FOTZ_MARK_DONE + '400 · item (3)', api.FOTZ_MARK_DONE + '100 · item (1)',
      api.FOTZ_MARK_NEED + '100 · item']);

  check('...but the colour is still the trade-in ramp, not a need/held flag',
    [spec('A Shattered Prow', 5, holdingItems).color,
      spec('Well-Disguised Trinkets', 1, holdingItems).color],
    [api.fotzColor(400), api.fotzColor(100)]);

  check('...and the Favour it trades for is still in the tooltip',
    /Pry free a Scrimshander Carving Knife — 400 Favour/
      .test(spec('A Shattered Prow', 5, holdingItems).title), true);

  check('a spare is called what it is: trade-in stock, priced',
    /you already have 3, so 2 of them are spare and worth 400 Favour each/
      .test(spec('A Shattered Prow', 5, holdingItems).title), true);

  check('one of a kind is just "one" — nothing spare about it',
    /Wrecking Boots — you already have one\./
      .test(spec('Tangled in the Rigging', 2, holdingItems).title), true);

  // With no depth two different items are in play, so one of their counts
  // would be a number picked out of a hat. The bracket spans them instead.
  check('with no depth the bracket spans the items the card could offer',
    spec('A Shattered Prow', null, holdingItems).text,
    api.FOTZ_MARK_NEED + '150–400 · item (0–3)');

  check('a currency-only card keeps its figure — there is nothing else to say',
    spec('A Cabin-Fragment', 5, holdingItems).text, '400');

  check('...and the figure leads, so a hand still scans as a column of numbers',
    [spec('A Cabin-Fragment', 5, holdingItems).text,
      spec('A Shattered Prow', 5, holdingItems).text]
      .every((t) => /^[^0-9]?[0-9]/.test(t)), true);
}

check('the three marks are three different glyphs',
  new Set([api.FOTZ_MARK_NEED, api.FOTZ_MARK_DONE, api.FOTZ_MARK_UNSURE]).size, 3);

check('a coral card is labelled rather than scored — it pays no Favour',
  [spec('A Reef of Wrecks', 2, holdingNone).text,
    spec('A Reef of Wrecks', 2, holdingAll).text],
  [api.FOTZ_MARK_NEED + 'coral', api.FOTZ_MARK_DONE + 'coral']);

// Every coral card otherwise wears an identical `★coral`, which flattens a
// real difference: a coral you have never seen and one you already have two of
// are not the same card to draw. Reported 2026-09-03 — A Graveyard of Derelict
// Debris and A Reef of Wrecks read the same with a Rust-Eaten Ration in hand.
{
  const holdingCorals = {
    has: () => false,
    count: (n) => (n === 'Rust-Eaten Ration' ? 1 : (n === 'Grasping Coral' ? 2 : 0)),
    bride: false,
    sig: 'corals',
  };
  // The mark is a TICK for the two you are carrying: one coral becomes one
  // item, so a coral in hand leaves nothing to dive for on that card even
  // before week two opens and lets you break it (2026-09-06). Only Old
  // Wounds, whose Pedestrian Polyp you have never seen, still wants a dive.
  check('a coral you are already holding is done, and the count still shows',
    [spec('A Graveyard of Derelict Debris', 2, holdingCorals).text,
      spec('A Reef of Wrecks', 2, holdingCorals).text,
      spec('Old Wounds', 2, holdingCorals).text],
    [api.FOTZ_MARK_DONE + 'coral (1)', api.FOTZ_MARK_DONE + 'coral (2)',
      api.FOTZ_MARK_NEED + 'coral']);

  check('...so two coral cards no longer read identically',
    spec('A Graveyard of Derelict Debris', 2, holdingCorals).text
      !== spec('A Reef of Wrecks', 2, holdingCorals).text, true);

  check('the tooltip says one coral is all it takes, since the three are the same item',
    /one is all it takes/.test(spec('A Reef of Wrecks', 2, holdingCorals).title), true);

  // A coral held once the item is already yours is not progress, it is spare.
  check('a coral held after the item is already yours is called spare',
    /spare, since you already have the item it becomes/
      .test(spec('A Reef of Wrecks', 2,
        { has: () => true, count: () => 2, bride: true, sig: 'done' }).title),
    true);
}

check('holdings with no count at all still produce a badge, just without the number',
  spec('A Reef of Wrecks', 2, holdingNone).text, api.FOTZ_MARK_NEED + 'coral');

check('a coral you need is gold and one you don\'t recedes',
  spec('A Reef of Wrecks', 2, holdingNone).color
    !== spec('A Reef of Wrecks', 2, holdingAll).color, true);

check('the Bride at the bottom of the trench is her own label',
  [spec('Her Fivefold Symmetry', 5, holdingNone).text,
    spec('Her Fivefold Symmetry', 5, holdingAll).text],
  [api.FOTZ_MARK_NEED + 'Bride', api.FOTZ_MARK_DONE + 'Bride']);

check('a card that offers nothing at this depth gets no badge',
  [spec('A Shattered Prow', 1, holdingNone),
    spec('Tangled in the Rigging', 1, holdingNone)],
  [null, null]);

// Reworked 2026-09-04: six dark bands could not separate the eight figures
// this festival pays, so 125 and 150 came out identical and so did 175 and
// 200 — two pairs of cards a hand could not be ranked by. "Adjacent steps
// differ" was the old check and it passed happily through both.
check('every Favour figure the card table pays has a colour of its own',
  (() => {
    const paid = [...new Set(api.FOTZ_CARDS
      .flatMap((c) => c.opts.map((o) => o.favour || 0))
      .filter((v) => v > 0))].sort((a, b) => a - b);
    const colours = paid.map((v) => api.fotzColor(v));
    return [paid.length, new Set(colours).size];
  })(), [8, 8]);

check('the ramp is still ordered — a bigger figure never reuses a smaller one’s colour',
  [50, 100, 125, 150, 175, 200, 300, 400].map((v) => api.fotzColor(v))
    .every((c, i, all) => all.indexOf(c) === i), true);

// The three states a card that pays no Favour at all can be in. Held and
// unsure have to be told apart from each other and from every figure on the
// ramp; "need" is deliberately the same gold as 400, because on a coral card
// it means the same thing and the badge reads "coral", never a number.
check('held and unsure are distinct from each other and from the whole ramp',
  (() => {
    const ramp = api.FOTZ_FAVOUR_COLORS.map((step) => step[1]);
    return [
      api.FOTZ_COLOR_HELD !== api.FOTZ_COLOR_UNSURE,
      ramp.includes(api.FOTZ_COLOR_HELD),
      ramp.includes(api.FOTZ_COLOR_UNSURE),
      api.FOTZ_COLOR_NEED === api.fotzColor(400),
    ];
  })(), [true, false, false, true]);

// The badges sit on Fallen London's dark card ARTWORK, which is what made the
// old dark ramp disappear into it. Every colour here is therefore light — and
// white text on a light background is no more readable than a dark badge on a
// dark card, so every Fruits of the Zee badge carries dark ink instead.
function luminance(hex) {
  const chan = (i) => {
    const v = parseInt(hex.substr(i, 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * chan(1) + 0.7152 * chan(3) + 0.0722 * chan(5);
}
function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
check('every badge colour is light, and readable against the ink it is drawn with',
  api.FOTZ_FAVOUR_COLORS.map((step) => step[1])
    .concat([api.FOTZ_COLOR_HELD, api.FOTZ_COLOR_UNSURE])
    .every((c) => contrast(c, api.FOTZ_INK) > 4.5 && contrast(c, '#ffffff') < 3.5), true);

check('and the spec hands that ink to makeBadge rather than leaving it white',
  api.fotzBadgeSpec(card('A Cabin-Fragment'), 5, 'set', null, holdingNone).ink,
  api.FOTZ_INK);

check('every card produces a usable badge at some depth',
  api.FOTZ_CARDS.every((c) => [1, 2, 3, 4, 5].some((d) => {
    const s = api.fotzBadgeSpec(c, d, 'set', null, holdingNone);
    return !!(s && s.text && s.color && s.title.includes(c.name));
  })), true);

check('a badge names what you are missing, by name',
  /Still missing: Scrimshander Carving Knife/
    .test(spec('A Shattered Prow', 5, holdingNone).title), true);

check('a coral badge spells out the Sights bands',
  /1–33 Gossamer Palms, 34–66 Mournclimber’s Wraps, 67–100 Loomweavers/
    .test(spec('A Reef of Wrecks', 2, holdingNone).title), true);

// --- what one claim would hand you ----------------------------------------

check('an unread Possessions list yields null, never an empty list',
  api.fotzMissingFrom(card('A Shattered Prow').opts[1], null), null);

// **Any one of the three finishes a coral.** The three versions of a coral
// item are mechanically identical — same slot, same stats, different name and
// description — so a second is a change of outfit, not a reward. Counting them
// as three put ten items nobody needs into the "missing" headline.
const oneVariant = { has: (n) => n === 'Gossamer Palms', bride: false, sig: 'one' };
check('holding one of the three finishes the coral outright',
  api.fotzMissingFrom(card('A Reef of Wrecks').opts[0], oneVariant), []);

check('...and it does not matter which of the three it is',
  ['Gossamer Palms', 'Mournclimber’s Wraps', 'Loomweavers'].map((v) =>
    api.fotzMissingFrom(card('A Reef of Wrecks').opts[0],
      { has: (n) => n === v, bride: false, sig: v }).length),
  [0, 0, 0]);

check('holding none of them leaves the slot outstanding, named once',
  api.fotzMissingFrom(card('A Reef of Wrecks').opts[0], holdingNone), ['Gloves']);

check('a variant from a DIFFERENT coral does not finish this one',
  api.fotzMissingFrom(card('A Reef of Wrecks').opts[0],
    { has: (n) => n === 'Peaceable Cowl', bride: false, sig: 'other' }),
  ['Gloves']);

check('a pure economy claim is never "missing" anything',
  api.fotzMissingFrom(card('A Cabin-Fragment').opts[0], holdingNone), []);

// --- the Sights at the Festival bands -------------------------------------

check('the three bands are 1-33, 34-66, 67-100 and name their traders',
  api.FOTZ_BANDS.map((b) => [b.lo, b.hi, b.trader]),
  [[1, 33, 'the Itinerant Zubmariner'],
    [34, 66, 'the Pirate-Poet'],
    [67, 100, 'the Enigmatic Angler']]);

check('the bands tile 1..100 with no gap and no overlap',
  api.FOTZ_BANDS.every((b, i) => (i === 0 ? b.lo === 1 : b.lo === api.FOTZ_BANDS[i - 1].hi + 1))
    && api.FOTZ_BANDS[api.FOTZ_BANDS.length - 1].hi === 100, true);

check('the coral variants are in Sights order, from the option pages',
  api.FOTZ_CORALS.map((c) => [c.coral, c.slot, c.variants]),
  [
    ['Barnacled Headpiece', 'Hat',
      ['Aria of Tranquillity', 'Crab-Clawed Tricorne', 'Peaceable Cowl']],
    ['Gorgonian Reef-Rock', 'Clothing',
      ['Concealing Skirt', 'Henchman’s Greatcoat', 'Obscurant’s Shawl']],
    ['Grasping Coral', 'Gloves',
      ['Gossamer Palms', 'Mournclimber’s Wraps', 'Loomweavers']],
    ['Pedestrian Polyp', 'Boots',
      ['Scrimshaw Sabatons', 'Bright-Buckled Boots', 'Riddlefisher’s Footsteps']],
    ['Spinebound Oddity', 'Adornment',
      ['‘Rosegate Blend’ Roll-ups', 'Mourning Locket', 'Justificande Cufflinks']],
    // Withheld until week two opened, then published 2026-09-10. Taken from
    // the option page (Offer the King your Rust-Eaten Ration), which states
    // the Sights band for each of the three outright.
    ['Rust-Eaten Ration', 'Luggage',
      ['Accomodating Oyster', 'Sentient Zee-Chest', 'Fateful Net']],
  ]);

check('all six corals are published now, so nothing is left guessing',
  api.FOTZ_CORALS.filter((c) => !c.variants).map((c) => c.coral), []);

check('every coral offers exactly three variants, and no variant is shared',
  [api.FOTZ_CORALS.every((c) => c.variants.length === 3),
    new Set(api.FOTZ_CORALS.flatMap((c) => c.variants)).size],
  [true, 18]);

// The Hoard's Fate prices, which come from the option pages rather than from
// the guide's Item Comparison table. The table is stale on two of these: it
// still says 30 for the Grasping Coral gloves where all three option pages say
// 10, and says nothing for the Gorgonian Reef-Rock clothing where the Hoard
// sells all three for 20. The Luggage is not in the Hoard at all, which is a
// null and not a 0 -- there is no Fate route to it, at any price.
check('the Hoard price of each coral, from the option pages and not the table',
  api.FOTZ_CORALS.map((c) => [c.coral, c.fate]),
  [['Barnacled Headpiece', 30], ['Gorgonian Reef-Rock', 20], ['Grasping Coral', 10],
    ['Pedestrian Polyp', 15], ['Spinebound Oddity', 20], ['Rust-Eaten Ration', null]]);

// --- the unpublished-coral path, which nothing in the table exercises now ---
//
// A coral whose three items have not been named yet is the NORMAL state of the
// festival's first week: this year's arrived that way and next year's will
// too. Nothing in the live table is in that state any more, so the path is
// driven here from a real coral temporarily pushed back into it -- otherwise
// it ships untested and breaks quietly twelve months from now.
{
  const ration = api.FOTZ_CORALS.find((c) => c.coral === 'Rust-Eaten Ration');
  const published = ration.variants;
  ration.variants = null;
  ration.pendingLabel = 'Luggage';
  ration.pending = 'Not published yet.';
  try {
    check('an unpublished coral is still listed, however much you already hold',
      api.fotzUniquesByDepth({ has: () => true, bride: true, sig: 'all-pending' })
        .map((row) => row.entries.map((e) => e.label)),
      [['Rust-Eaten Ration'], ['Rust-Eaten Ration'], ['Rust-Eaten Ration'],
        ['Rust-Eaten Ration'], ['Rust-Eaten Ration']]);

    check('...and it owes you a SLOT, not three names it cannot give',
      api.fotzUniquesByDepth({ has: () => false, bride: false, sig: 'none-pending' })[0]
        .entries.filter((e) => e.pending).map((e) => [e.label, e.missing]),
      [['Rust-Eaten Ration', ['Luggage']]]);
  } finally {
    ration.variants = published;
    delete ration.pendingLabel;
    delete ration.pending;
  }
}

// --- the trade-in values ---------------------------------------------------

check('the Fruit Market\'s treasure prices',
  api.FOTZ_TREASURES.map((t) => [t.name, t.favour]),
  [
    ['Witch-Stone', 10],
    ['Collection of Zee-Glass', 20],
    ['Salt-Smoothed Shiv', 50],
    ['Sodden Mass', 100],
    ['Skull in Coral', 125],
    ['Urchin Spine', 125],
    ['Long-Lost Zee Trunk', 200],
  ]);

check('trading a spare piece of equipment always pays more than buying one costs',
  api.FOTZ_EQUIPMENT.every((e) => e.favour > e.stall), true);

check('the equipment trade-in and stall prices',
  api.FOTZ_EQUIPMENT.map((e) => [e.name, e.favour, e.stall]),
  [
    ['A Cured Jillyfleur Cloak', 100, 50],
    ['Wrecking Boots', 100, 50],
    ['Nuncian Pocket Watch', 150, 75],
    ['Semi-Automated Mary Lloyd', 200, 100],
    ['A Faceted Decanter of Drownie Effluvia', 300, 150],
    ['Scrimshander Carving Knife', 400, 200],
  ]);

// --- reading how many you hold --------------------------------------------

check('"× N" is a count, and a bare name is one of it',
  ['Witch-Stone × 5; a pebble', 'Wrecking Boots; sturdy', 'Sodden Mass x 12; wet']
    .map((l) => api.itemCountFromLabel(l)),
  [5, 1, 12]);

check('an item listed twice counts once, at its highest count — never summed',
  (() => {
    ownedEls = [ownedEl('Wrecking Boots', 1), ownedEl('Wrecking Boots', 2)];
    const held = api.readPossessionCounts();
    ownedEls = [];
    return held.get('wrecking boots').count;
  })(), 2);

// ...but the label is not where equipment states it. Reported 2026-09-06: a
// character holding four Scrimshander Carving Knives was told they had no
// spares to trade in, because the aria-label of a piece of equipment carries
// no count and the span beside it was not being read.
check('a piece of equipment is counted off its own span, not off its label',
  (() => {
    ownedEls = [equipmentEl('Scrimshander Carving Knife', 4)];
    const held = api.readPossessionCounts();
    ownedEls = [];
    return held.get('scrimshander carving knife').count;
  })(), 4);

check('...so three of the four are spares, and the total says what they fetch',
  (() => {
    ownedEls = [equipmentEl('Scrimshander Carving Knife', 4)];
    const l = api.fotzLedger(api.readFotzState());
    ownedEls = [];
    return [l.spares.map((r) => [r.name, r.count, r.subtotal]), l.total];
  })(), [[['Scrimshander Carving Knife', 3, 1200]], 1200]);

// The equipped copy has neither a count in its label nor a span, and the
// drawer's span is the whole holding, so the "max, never summed" rule still
// has to hold across the two.
check('the one you are wearing is not added to the drawer\'s count',
  (() => {
    ownedEls = [ownedEl('Nuncian Pocket Watch', 1), equipmentEl('Nuncian Pocket Watch', 3)];
    const held = api.readPossessionCounts();
    ownedEls = [];
    return held.get('nuncian pocket watch').count;
  })(), 3);

check('no Possessions markup at all reads as null, not as "you own nothing"',
  api.readPossessionCounts(), null);

// --- the collection --------------------------------------------------------

// A character mid-festival: some Favour, Sights sitting in the Pirate-Poet's
// band, one Grasping Coral in hand, and a scattering of the collection held.
function setCharacter() {
  qualityLis = [
    qualityLi('Thalassic Favour', 260),
    qualityLi('Fivefold Devotion', 8),
    qualityLi('Sights at the Festival', 40),
    qualityLi('A Fruitless Harvest', 12),
  ];
  ownedEls = [
    ownedEl('Grasping Coral', 1),
    ownedEl('Gossamer Palms', 1),
    ownedEl('Wrecking Boots', 2),
    ownedEl('Witch-Stone', 10),
    ownedEl('Sodden Mass', 2),
    ownedEl('Long-Lost Zee Trunk', 1),
  ];
}
setCharacter();
const state = api.readFotzState();
const collection = api.fotzCollection(state);

// Six corals (ONE item each, not three), six dive items, six stall items and
// the Litter-Cyst. It was 28 while the three variants of each coral counted
// separately, which put ten items nobody needs into the headline.
check('the collection is one item per coral, plus the dive, stall and Bride items',
  [collection.total, collection.groups[0].corals.length,
    collection.groups[0].corals.every((c) => c.rows.length === 1)],
  [19, 6, true]);

// Every coral is ONE item -- any of its three -- so the newly published one
// joins the others rather than adding three names to the headline. Now that it
// has names, whether you hold it is a real question with a real answer, where
// before it could only be `null`.
check('the newly published coral is one item, and its ownership is now knowable',
  (() => {
    const entry = collection.groups[0].corals
      .find((c) => c.coral.coral === 'Rust-Eaten Ration');
    return [!!entry.pending, entry.rows.length, entry.rows[0].count, entry.rows[0].held];
  })(),
  [false, 1, true, false]);

check('and it still counts towards how many corals are worth diving for',
  // Five: this character holds a Gossamer Palms, which finishes the Grasping
  // Coral outright, and none of the other five corals' items.
  collection.coralsWanted, 5);

// The reported bug (2026-09-04): a coral sitting in your hold is one you have
// no reason to dive for again. One coral becomes one item and the three items
// are mechanically identical, so a second of the same kind is a duplicate of a
// duplicate — but `coralsWanted` only looked at the ITEMS, which in week one
// nobody has yet, so a diver carrying one of each was told three or more were
// missing and sent back to depth 1.
{
  const before = ownedEls;
  ownedEls = api.FOTZ_CORALS.map((c) => ownedEl(c.coral, 1));
  const carrying = api.fotzCollection(api.readFotzState());
  ownedEls = before;

  check('a coral already in your hold is not one to dive for again',
    carrying.coralsWanted, 0);

  check('...including the newest one, whose Luggage this character does not hold',
    carrying.groups[0].corals
      .filter((c) => c.coral.coral === 'Rust-Eaten Ration')
      .map((c) => [c.inHand, c.rows[0].held]),
    [[1, false]]);

  // Depth 1 is still right here, but for a REASON, and a different one: this
  // character has no Cured Jillyfleur Cloak, which is depths 1-2 and gone the
  // moment you dive past it. What has stopped is being held at depth 1 by
  // corals that are already in the hold.
  {
    const a = api.fotzDiveAdvice(
      { corals: carrying.coralsWanted, items: carrying.itemsWanted });
    check('...and depth 1 now stands on the shallow item, not on the corals',
      [a.stage, a.depth, a.corals, a.items], [1, 1, 0, ['A Cured Jillyfleur Cloak']]);
  }

  check('...so with the shallow item in hand too, the advice finally moves on',
    (() => {
      const before2 = ownedEls;
      ownedEls = api.FOTZ_CORALS.map((c) => ownedEl(c.coral, 1))
        .concat([ownedEl('A Cured Jillyfleur Cloak', 1)]);
      const next = api.fotzCollection(api.readFotzState());
      ownedEls = before2;
      const a = api.fotzDiveAdvice({ corals: next.coralsWanted, items: next.itemsWanted });
      return [a.stage, a.level, a.depth];
    })(), [2, 8, 2]);

  // Holding the coral is not holding the item: the checklist still wants it.
  check('...but the items themselves are still counted as missing',
    carrying.groups[0].corals.every((c) => c.rows[0].held !== true), true);
}

// --- the leading article -----------------------------------------------
//
// Reported 2026-09-10: the checklist said this character was missing "A
// Faceted Decanter of Drownie Effluvia" while their Possessions plainly held
// one. The tables take an item's name from its WIKI PAGE TITLE, which carries
// the leading article; Fallen London's own `aria-label` on the Possessions tab
// drops it. "a faceted decanter of drownie effluvia" and "faceted decanter of
// drownie effluvia" are two different keys, so the lookup missed.
//
// It is not one item's typo. The same table already spells the Scrimshander
// Carving Knife the game's way and the Jillyfleur Cloak the wiki's, and the
// faction and Renown items are transcribed from the wiki too, so the mismatch
// is a whole CLASS. `itemKey` closes it at the one boundary where the two
// vocabularies meet, in both directions, and nothing else changes.

check('an item name matches whether or not the leading article is there',
  [api.itemKey('A Faceted Decanter of Drownie Effluvia')
    === api.itemKey('Faceted Decanter of Drownie Effluvia'),
   api.itemKey('The Forsaken Crown of a Grand Devil')
    === api.itemKey('Forsaken Crown of a Grand Devil'),
   api.itemKey('An Inquisitive Lamp-cat') === api.itemKey('Inquisitive Lamp-cat')],
  [true, true, true]);

// It strips the article at the FRONT and nowhere else: "of a Grand Devil"
// keeps its own, and a name that is only an article is left alone rather than
// reduced to nothing.
check('and only the leading one is stripped',
  [api.itemKey('The Forsaken Crown of a Grand Devil'), api.itemKey('An Obscurant\u2019s Shawl'),
   api.itemKey('The')],
  ['forsaken crown of a grand devil', 'obscurant s shawl', 'the']);

check('no two names anywhere in these tables collapse onto each other',
  (() => {
    const names = [
      ...api.FOTZ_CORALS.flatMap((c) => [c.coral, ...(c.variants || [])]),
      ...api.FOTZ_TREASURES.map((t) => t.name),
      ...api.FOTZ_EQUIPMENT.map((e) => e.name),
      ...api.FOTZ_STALL.map((e) => e.name),
      ...api.FOTZ_SHIPS.map((e) => e.name),
      ...api.FOTZ_ECONOMY.map((e) => e.name),
      ...api.FOTZ_BRIDE_ITEMS.map((e) => e.name),
      ...api.FOTZ_FATE_ITEMS.map((e) => e.name),
    ];
    const keys = names.map(api.itemKey);
    return [names.length, new Set(keys).size];
  })(),
  (() => {
    const n = [
      ...api.FOTZ_CORALS.flatMap((c) => [c.coral, ...(c.variants || [])]),
      ...api.FOTZ_TREASURES.map((t) => t.name),
      ...api.FOTZ_EQUIPMENT.map((e) => e.name),
      ...api.FOTZ_STALL.map((e) => e.name),
      ...api.FOTZ_SHIPS.map((e) => e.name),
      ...api.FOTZ_ECONOMY.map((e) => e.name),
      ...api.FOTZ_BRIDE_ITEMS.map((e) => e.name),
      ...api.FOTZ_FATE_ITEMS.map((e) => e.name),
    ].length;
    return [n, n];
  })());

// The bug as reported, end to end: the game's own label, the wiki's own name.
{
  const before = ownedEls;
  ownedEls = [
    ownedEl('Faceted Decanter of Drownie Effluvia', 1),
    ownedEl('Scrimshander Carving Knife', 1),
  ];
  const own = api.fotzCollection(api.readFotzState());
  ownedEls = before;

  check('a Decanter the game labels without its article reads as held',
    own.groups.flatMap((g) => (g.rows || []))
      .filter((r) => r.name === 'A Faceted Decanter of Drownie Effluvia')
      .map((r) => r.held),
    [true]);

  check('...and the Knife, which the table already spells the game\'s way, still does',
    own.groups.flatMap((g) => (g.rows || []))
      .filter((r) => r.name === 'Scrimshander Carving Knife').map((r) => r.held),
    [true]);
}

// --- markup inside a name --------------------------------------------------
//
// Reported 2026-09-10, the same afternoon as the article: the festival ships
// were reading as un-owned by a player wearing one. Fallen London ITALICISES
// the class name inside the label, and writes the markup as entities in the
// attribute, so the HTML parser hands `getAttribute` real tags back:
//
//   aria-label="&lt;i&gt;Obstinate&lt;/i&gt;-class Cruiser; Dangerous +5; …"
//     -> "<i>Obstinate</i>-class Cruiser; Dangerous +5; …"
//
// `normalizeName` squashes every non-alphanumeric run to a space, so the tags
// did not vanish -- they DISSOLVED, leaving their letters behind as words:
// "i obstinate i class cruiser" against the table's "obstinate class cruiser".
// Stripping the tags before the squash is the fix, and it belongs in
// `normalizeName` rather than in the item path, because a tag's letters are
// markup wherever they turn up.

const SHIP_LABEL = '<i>Obstinate</i>-class Cruiser';

check('a name wearing markup normalises to the same key as the plain one',
  [api.normalizeName(SHIP_LABEL), api.itemKey(SHIP_LABEL)],
  ['obstinate class cruiser', 'obstinate class cruiser']);

// Only real tags go. The squash still owns everything else, so a stray angle
// bracket in prose cannot take the words around it with it.
check('and only a tag is stripped, not any pair of angle brackets',
  [api.normalizeName('Bottle of Broken Giant 1844'),
   api.normalizeName('a < b > c'),
   api.normalizeName('<b>The</b> <em>Widow</em>')],
  ['bottle of broken giant 1844', 'a b c', 'the widow']);

{
  const before = ownedEls;
  // The label verbatim from the capture, as the DOM hands it back: entities
  // decoded, the whole thing semicolon-separated.
  ownedEls = [ownedEl(SHIP_LABEL, 1)];
  const own = api.fotzCollection(api.readFotzState());
  ownedEls = before;

  check('the ship you are wearing reads as owned, italics and all',
    own.groups.find((g) => g.key === 'ships').rows
      .map((r) => [r.name, r.held]),
    [['Obstinate-class Cruiser', true], ['Ogedei-class Liner', false],
      ['Nyx-class Zubmersible', false], ['Il-Altun-class Yacht', false]]);
}

check('the ships and the Fate items are listed but never counted',
  collection.groups.filter((g) => g.key === 'ships' || g.key === 'fate')
    .every((g) => g.rows.every((r) => !r.count)), true);

check('the Amber does not count until the Litter-Cyst it replaces is yours',
  collection.groups.find((g) => g.key === 'bride').rows.map((r) => [r.name, r.count]),
  [['Weeping Litter-Cyst', true], ['Nodule of Fecund Amber', false]]);

// Seventeen, not sixteen-and-an-unknown: the Luggage having names makes the
// Rust-Eaten Ration a question with an answer, and the answer is that this
// character has not got it. Nothing about this festival is unknown now.
check('two held, seventeen still missing, and nothing left unknown',
  [collection.missing, collection.unknown], [17, 0]);

check('the two it knows you have are the ones on the Possessions list',
  collection.groups.flatMap((g) => (g.rows || g.corals.flatMap((c) => c.rows)))
    .filter((r) => r.held).map((r) => r.name),
  // "Gloves", not "Gossamer Palms": the Gossamer Palms it found finishes the
  // whole Grasping Coral, and the slot is what you actually gained.
  ['Gloves', 'Wrecking Boots']);

check('the variant it found is still shown, just not counted',
  collection.groups[0].corals.find((c) => c.coral.coral === 'Grasping Coral').which,
  ['Gossamer Palms']);

// This character holds a Grasping Coral AND a Gossamer Palms, so the Gloves
// are already done — a coral in hand with the item already yours is spare, not
// something to go and do.
check('a coral in hand is not "do this now" once its item is already yours',
  collection.ready.map((r) => r.name).includes('Gloves'), false);

// "Do this now" no longer waits on Sights sitting in a particular band: once
// ANY of the three finishes the coral, every band pays out something you
// haven't got, so holding the coral is the whole condition.
check('...but a coral in hand with none of its items is, whatever Sights says',
  [0, 40, 90].map((sights) => api.fotzCollection({
    values: new Map([['Sights at the Festival', sights]]),
    held: new Map([['grasping coral', { name: 'Grasping Coral', count: 1 }]]),
  }).ready.map((r) => r.name)),
  [['Gloves'], ['Gloves'], ['Gloves']]);

check('with 260 Favour the stall items you can afford are ready too',
  collection.ready.filter((r) => r.how.includes('Island Stalls')).map((r) => r.name),
  ['A Cured Jillyfleur Cloak', 'Nuncian Pocket Watch', 'Semi-Automated Mary Lloyd',
    'A Faceted Decanter of Drownie Effluvia', 'Scrimshander Carving Knife',
    'A Submerged Rector', 'Keelgraspers', 'Sun-Seared Silken Gloves', 'Inquisitive Lamp-cat',
    'The Forsaken Crown of a Grand Devil', 'Corpulent Carriage']);

check('...and on 60 Favour only the two 50-Favour items are within reach',
  api.fotzCollection({ values: new Map([['Thalassic Favour', 60]]), held: new Map() })
    .ready.map((r) => r.name),
  ['A Cured Jillyfleur Cloak', 'Wrecking Boots']);

check('the Sights reading picks out the Pirate-Poet\'s band',
  [collection.sights, collection.sightsBand], [40, 1]);

check('a spare Wrecking Boots is counted as a spare, not as a second item',
  collection.groups.find((g) => g.key === 'dive').rows
    .find((r) => r.name === 'Wrecking Boots').spare, 1);

// --- the ledger ------------------------------------------------------------

const ledger = api.fotzLedger(state);

check('treasures are totalled at the Fruit Market\'s prices',
  ledger.rows.map((r) => [r.name, r.count, r.subtotal]),
  [['Witch-Stone', 10, 100], ['Sodden Mass', 2, 200], ['Long-Lost Zee Trunk', 1, 200]]);

check('a spare piece of equipment is worth its trade-in value',
  ledger.spares.map((r) => [r.name, r.count, r.subtotal]),
  [['Wrecking Boots', 1, 100]]);

check('the total is the treasures plus the spares', ledger.total, 600);

// --- the Bride, which is an Accomplishment and not a number ----------------
//
// Reported 2026-09-06: someone who had already met the Pentamerous Bride was
// still being sent to the bottom of the trench for her. FL renders an
// Accomplishment as its name and nothing else -- no level, no cap -- and the
// quality reader demanded a number and dropped every one of them, so the
// festival's own scrape never saw the Bride at all.
check('an Accomplishment is read even though it states no level',
  (() => {
    qualityLis = [accomplishmentLi('Discovered: the Pentamerous Bride'),
      qualityLi('Thalassic Favour', 260)];
    ownedEls = [ownedEl('Witch-Stone', 1)];
    api.captureTabs();
    const state = api.readFotzState();
    const holdings = api.fotzHoldings();
    return [state.values.get('Discovered: the Pentamerous Bride'), holdings.bride];
  })(), [1, true]);

check('...and the storylet at the bottom drops out of what is left to dive for',
  (() => {
    const rows = api.fotzUniquesByDepth(api.fotzHoldings());
    qualityLis = [];
    ownedEls = [];
    store.clear();
    return rows.filter((row) => row.entries.some((e) => e.bride)).map((row) => row.depth);
  })(), []);

check('an unread Possessions list is admitted rather than totalled as zero',
  (() => {
    qualityLis = [];
    ownedEls = [];
    store.clear();
    const empty = api.fotzLedger(api.readFotzState());
    return [empty.known, empty.total];
  })(), [false, 0]);

// --- the collection with nothing read -------------------------------------

check('with no Possessions read, nothing is "missing" and everything is unknown',
  (() => {
    const blank = api.fotzCollection(null);
    return [blank.total, blank.missing, blank.unknown];
  })(), [19, 0, 19]);

// --- three features, one corner -------------------------------------------

check('no card name is in two of the three tables',
  (() => {
    const all = [
      ...api.SPITE_CARDS.map((c) => c.name),
      ...api.ZEE_CARDS.map((c) => c.name),
      ...api.FOTZ_CARDS.map((c) => c.name),
    ].map(api.normalizeName);
    return all.length - new Set(all).size;
  })(), 0);

check('squashing punctuation collides no two festival cards',
  new Set(api.FOTZ_CARDS.map((c) => api.normalizeName(c.name))).size, api.FOTZ_CARDS.length);

check('punctuation and case don\'t matter when matching a card name',
  ['Among the Deep-Fish', 'among the deep fish', 'AMONG THE DEEP-FISH!']
    .map((n) => !!api.lookupFotzCard(n)),
  [true, true, true]);

check('a card from anywhere else in London is not ours',
  api.lookupFotzCard('A Stroll around the Hill'), null);

check('exactly the two generic names are gated on knowing where you are',
  api.FOTZ_CARDS.filter((c) => c.strict).map((c) => c.name),
  ['Old Wounds', 'Easy Pickings']);

// --- the depth setting -----------------------------------------------------
//
// THREE sources now, and the order between them is the whole point:
//
//   quality  a live read off the markup on screen. It cannot be stale, so it
//            wins -- but Fallen London renders Full Fathom Five on the Myself
//            tab and nowhere near the diving screen, so it almost never fires.
//   set      what you said, in the panel or on the in-page control. It beats
//            the bank because you know you have just dived and the bank does
//            not.
//   read     what the last Myself scrape banked -- which is what opening the
//            panel goes and fetches -- and ONLY while it is inside
//            `FOTZ_READ_FRESH_MS`. Past that it is not a stale answer, it is a
//            wrong one: every successful dive changes the number.
//
// The expiry is the half most worth pinning. Dropping it would leave someone
// who dived six times an hour ago being told, in a confident single figure,
// what a card pays at a depth they left long since.

const FOTZ_CACHE_KEY = 'fl-ux-fotz';
const bankedBefore = store.get(FOTZ_CACHE_KEY);
function bankDepth(level, ageMs) {
  store.set(FOTZ_CACHE_KEY, JSON.stringify({
    v: 1,
    at: Date.now() - (ageMs || 0),
    character: 'TheFairUnknown',
    partial: false,
    values: { 'Full Fathom Five': level },
  }));
}
store.delete(FOTZ_CACHE_KEY);

check('the depth defaults to unknown',
  api.fotzDepth(), { depth: null, source: null, at: null });

check('setting it is remembered, and clearing it goes back to auto',
  (() => {
    api.fotzSetDepth(4);
    const set = api.fotzDepth();
    api.fotzSetDepth(null);
    const cleared = api.fotzDepth();
    return [set, cleared];
  })(),
  [{ depth: 4, source: 'set', at: null }, { depth: null, source: null, at: null }]);

check('a live Full Fathom Five beats what you set, because it cannot be stale',
  (() => {
    api.fotzSetDepth(2);
    qualityLis = [qualityLi('Full Fathom Five', 5)];
    const got = api.fotzDepth();
    qualityLis = [];
    api.fotzSetDepth(null);
    return got;
  })(),
  { depth: 5, source: 'quality', at: null });

check('a nonsense depth is refused rather than trusted',
  (() => {
    session.set('fl-ux-fotz-depth', '9');
    const got = api.fotzDepth();
    session.delete('fl-ux-fotz-depth');
    return got;
  })(), { depth: null, source: null, at: null });

check('a fresh Myself reading is used, and says so',
  (() => {
    bankDepth(3, 5000);
    const got = api.fotzDepth();
    store.delete(FOTZ_CACHE_KEY);
    return [got.depth, got.source, typeof got.at];
  })(), [3, 'read', 'number']);

check('what you set beats the banked reading, because you know you have dived',
  (() => {
    bankDepth(3, 5000);
    api.fotzSetDepth(5);
    const got = api.fotzDepth();
    api.fotzSetDepth(null);
    store.delete(FOTZ_CACHE_KEY);
    return got;
  })(), { depth: 5, source: 'set', at: null });

check('a banked reading past the freshness window is dropped, not shown stale',
  (() => {
    bankDepth(3, api.FOTZ_READ_FRESH_MS + 1000);
    const got = api.fotzDepth();
    store.delete(FOTZ_CACHE_KEY);
    return got;
  })(), { depth: null, source: null, at: null });

// The scrape writes 0 for a quality Fallen London did not render, and 0 is
// "not diving" rather than a depth.
check('a banked Full Fathom Five of 0 is not a depth',
  (() => {
    bankDepth(0, 1000);
    const got = api.fotzReadDepth();
    store.delete(FOTZ_CACHE_KEY);
    return got;
  })(), null);

check('every source words itself differently, and no source says how deep it is',
  [
    api.depthSourceText({ depth: 4, source: 'quality', at: null }, null),
    api.depthSourceText({ depth: 4, source: 'set', at: null }, null),
    api.depthSourceText({ depth: 4, source: 'read', at: Date.now() }, null),
    api.depthSourceText({ depth: null, source: null, at: null }, null),
    api.depthSourceText({ depth: null, source: null, at: null }, 2),
  ],
  ['read from Full Fathom Five: 4', 'set to 4', 'read off Myself moments ago: 4',
    'unknown', 'unknown, at least 2']);

if (bankedBefore == null) store.delete(FOTZ_CACHE_KEY);
else store.set(FOTZ_CACHE_KEY, bankedBefore);

// --- the in-page depth control ---------------------------------------------
//
// Two mounts, both gated on being in the Royal Approach: the badges are only
// ever wrong about a depth while you are down there, and `forgetStaleDepth`
// has already thrown a hand-set depth away by the time you are not.

check('the control is shown in the Royal Approach and nowhere else',
  (() => {
    const was = area;
    area = 'the Royal Approach';
    const diving = api.showDepthControl();
    area = 'Mutton Island';
    const ashore = api.showDepthControl();
    area = was;
    return [diving, ashore];
  })(), [true, false]);

// The one-button (mobile banner) form. Anything that is not a hand-set depth
// starts the cycle at 1 rather than stepping off a number you did not choose,
// and 5 wraps back to auto so there is always a way out of the override.
check('the one-button form cycles auto -> 1 .. 5 -> auto',
  [
    api.nextDepthChoice({ depth: null, source: null, at: null }),
    api.nextDepthChoice({ depth: 3, source: 'read', at: Date.now() }),
    api.nextDepthChoice({ depth: 1, source: 'set', at: null }),
    api.nextDepthChoice({ depth: 4, source: 'set', at: null }),
    api.nextDepthChoice({ depth: 5, source: 'set', at: null }),
  ],
  [1, 1, 2, 5, null]);

// --- Supplication on the Shore --------------------------------------------
//
// Week one's other half. All five options pay the same 4 CP, so the table is
// really a lookup from "which stat am I best at" to "which option" — and a
// wrong stat here sends someone down their worst attribute for a dozen
// actions, which is exactly the sort of transcription slip that is invisible
// in a diff.

check('the five supplication options, with their item and their attribute',
  api.FOTZ_SUPPLICATION.map((o) => [o.text, o.gain, o.stat]),
  [
    ['Construct toy boats to scuttle on the reef', 'Zee-Ztory', 'Shadowy'],
    ['Sacrifice landed victuals to the zee', 'Cryptic Clue', 'Watchful'],
    ['Gather flotsam for the King-in-Coral', 'Memory of Distant Shores', 'Watchful'],
    ['Perform in a Mutton Island mystery play', 'Maniac’s Prayer', 'Persuasive'],
    ['Assist in the preparation of a well-rite', 'Tale of Terror!!', 'Dangerous'],
  ]);

check('every attribute named has a glyph and a colour to render with',
  api.FOTZ_SUPPLICATION.every((o) => !!(api.FOTZ_STATS[o.stat]
    && api.FOTZ_STATS[o.stat].icon && api.FOTZ_STATS[o.stat].color)), true);

check('all four attributes are covered, so no stat leaves you without an option',
  Object.keys(api.FOTZ_STATS).filter((s) => !api.FOTZ_SUPPLICATION.some((o) => o.stat === s)),
  []);

// The pyramid. These are the numbers the guide's own optimum table is built
// on — it reads 5 (6 Act), 6 (8), 7 (9), 8 (11), 9 (14), 10 (16), 11 (19) —
// so the ladder is checked against the guide rather than against itself.
check('the Devotion ladder matches the guide, action for action',
  api.fotzDevotionLadder().map((r) => [r.level, r.cp, r.actions, r.dive]),
  [
    [5, 15, 4, 6],
    [6, 21, 6, 8],
    [7, 28, 7, 9],
    [8, 36, 9, 11],
    [9, 45, 12, 14],
    [10, 55, 14, 16],
    [11, 66, 17, 19],
  ]);

check('the minimum to dive at all is 4 actions, and the cap is 17',
  [api.fotzDevotionLadder()[0].actions,
    api.fotzDevotionLadder()[api.fotzDevotionLadder().length - 1].actions],
  [4, 17]);

check('counting up from where you already are costs only the difference',
  [api.fotzActionsToDevotion(0, 5), api.fotzActionsToDevotion(5, 8),
    api.fotzActionsToDevotion(8, 8), api.fotzActionsToDevotion(9, 5)],
  // 15 CP, then 36-15=21 CP, then nothing, and never a negative for going down
  [4, 6, 0, 0]);

check('an unknown Devotion asks for no actions rather than guessing at some',
  api.fotzActionsToDevotion(null, 10), 0);

// --- where to stop, and how deep to go -------------------------------------
//
// The plan is from a comment on the guide (cs-comment-99376, by the player
// whose Monte Carlo produced the Favour-per-action figures the guide quotes):
// four collecting stages in DEPTH ORDER, then a Favour grind. It replaced a
// ladder keyed on the coral count alone, which had nothing to say about the
// six dive-only items and, worse, kept sending a diver who already held every
// coral back to depth 1.
const ALL_DIVE_ITEMS = api.FOTZ_EQUIPMENT.map((e) => e.name);
const without = (...names) => ALL_DIVE_ITEMS.filter((n) => !names.includes(n));
const stageOf = (corals, items) => {
  const a = api.fotzDiveAdvice({ corals, items });
  return [a.stage, a.level, a.depth];
};

check('corals outstanding is stage 1 — Devotion 5, depth 1, dive cheap and often',
  stageOf(3, ALL_DIVE_ITEMS), [1, 5, 1]);

// The Cloak is depths 1-2, so it has to be collected while you are still
// shallow; a deeper dive throws it away for that dive. Ordering the stages by
// depth is what gets that right without a special case for it.
check('...and it stays stage 1 for the Jillyfleur Cloak alone, which is depths 1–2',
  stageOf(0, ['A Cured Jillyfleur Cloak']), [1, 5, 1]);

check('then the Boots and the Watch at Devotion 8, depth 2',
  stageOf(0, without('A Cured Jillyfleur Cloak')), [2, 8, 2]);

check('then the Mary Lloyd and the Decanter at Devotion 10, depth 4',
  stageOf(0, ['Semi-Automated Mary Lloyd', 'A Faceted Decanter of Drownie Effluvia']),
  [3, 10, 4]);

check('then the Scrimshander alone at Devotion 11, depth 5 — it is nowhere else',
  stageOf(0, ['Scrimshander Carving Knife']), [4, 11, 5]);

// The reported bug, in one line: one of every coral in hand and nothing left
// to collect used to read as "three or more corals missing", which is stage 1.
check('nothing left to collect is the Favour run, not another shallow dive',
  stageOf(0, []), [5, 9, null]);

check('...and it lays out all three Favour-run options, best first',
  api.fotzDiveAdvice({ corals: 0, items: [] }).alternatives
    .map((a) => [a.level, a.fpa]),
  [[9, 15.4], [10, 14.6], [11, 14.3]]);

check('an unread Possessions list counts as a Favour run rather than a guess',
  stageOf(null, []), [5, 9, null]);

check('every piece of advice explains itself, and names what it is waiting on',
  [[3, ALL_DIVE_ITEMS], [0, without('A Cured Jillyfleur Cloak')],
    [0, ['Scrimshander Carving Knife']], [0, []]]
    .every(([c, i]) => {
      const a = api.fotzDiveAdvice({ corals: c, items: i });
      return !!a.why && a.items.every((n) => a.why.includes(n));
    }), true);

// A stage that sent you to a depth its own items are not offered at would be
// worse than no advice at all.
check('every item a stage sends you for is claimable at that stage’s depth',
  api.FOTZ_DIVE_PLAN.every((plan) => plan.items.every((name) => {
    const opt = api.FOTZ_CARDS
      .reduce((all, c) => all.concat(c.opts), [])
      .find((o) => o.item === name);
    return !!opt && opt.depths[0] <= plan.depth && plan.depth <= opt.depths[1];
  })), true);

check('the four stages account for all six dive-only items, once each',
  api.FOTZ_DIVE_PLAN.reduce((all, p) => all.concat(p.items), []).sort(),
  ALL_DIVE_ITEMS.slice().sort());

check('the stages run shallow to deep, and the Devotion rises with them',
  api.FOTZ_DIVE_PLAN.every((p, i, all) => i === 0
    || (p.depth > all[i - 1].depth && p.level > all[i - 1].level)), true);

// --- what is still down there, by depth ------------------------------------
//
// A dive commits you to a depth and pays one reward, so "what am I missing"
// and "how deep should I go" are different questions. The one that costs
// people items is the second: some uniques are only SHALLOW, and diving past
// them throws them away for that dive.

const nothingHeld = { has: () => false, bride: false, sig: 'none' };
const everythingHeld = { has: () => true, bride: true, sig: 'all' };

check('currency-only cards never appear — they are the whole point of the filter',
  api.fotzUniquesByDepth(nothingHeld)
    .flatMap((row) => row.entries.map((e) => e.card))
    .filter((name) => ['A Cabin-Fragment', 'Easy Pickings', 'Unlucky Prisoner'].includes(name)),
  []);

check('the equipment turns up at exactly the depths the card table gives it',
  api.fotzUniquesByDepth(nothingHeld).map((row) => [
    row.depth,
    row.entries.filter((e) => !e.coral && !e.bride).map((e) => e.label),
  ]),
  [
    [1, ['A Cured Jillyfleur Cloak']],
    [2, ['Wrecking Boots', 'A Cured Jillyfleur Cloak', 'Nuncian Pocket Watch']],
    [3, ['Wrecking Boots', 'A Faceted Decanter of Drownie Effluvia', 'Nuncian Pocket Watch']],
    [4, ['Semi-Automated Mary Lloyd', 'A Faceted Decanter of Drownie Effluvia',
      'Nuncian Pocket Watch']],
    [5, ['Semi-Automated Mary Lloyd', 'A Faceted Decanter of Drownie Effluvia',
      'Scrimshander Carving Knife']],
  ]);

// Reported 2026-09-06: a character carrying all six corals was still being
// shown all six under "unique rewards still down there". One coral becomes one
// item and the three items are mechanically identical, so a coral in your hold
// has already paid out -- a second is a duplicate of a duplicate. Holding ONE
// is the whole condition, which is the rule the dive advice already used.
{
  const twoCorals = {
    has: () => false,
    count: (n) => (n === 'Grasping Coral' || n === 'Rust-Eaten Ration' ? 2 : 0),
    bride: false,
    sig: 'corals',
  };
  check('a coral you are already carrying is not still down there',
    api.fotzSplitUniques(api.fotzUniquesByDepth(twoCorals)).everywhere
      .map((e) => e.coral),
    ['Gorgonian Reef-Rock', 'Barnacled Headpiece', 'Spinebound Oddity',
      'Pedestrian Polyp']);

  check('...and holding all six leaves nothing but the equipment and the Bride',
    api.fotzUniquesByDepth({
      has: () => false, count: () => 1, bride: false, sig: 'all-corals',
    }).flatMap((row) => row.entries).filter((e) => e.coral), []);
}

check('the Bride is at the bottom and nowhere else',
  api.fotzUniquesByDepth(nothingHeld)
    .filter((row) => row.entries.some((e) => e.bride)).map((row) => row.depth),
  [5]);

// The mark that matters: this is the last depth you can still take it.
check('"last chance" lands on the depth an item drops out after',
  api.fotzUniquesByDepth(nothingHeld).flatMap((row) => row.entries
    .filter((e) => e.last && e.to < 5)
    .map((e) => [row.depth, e.label])),
  [
    [2, 'A Cured Jillyfleur Cloak'],
    [3, 'Wrecking Boots'],
    [4, 'Nuncian Pocket Watch'],
  ]);

check('and nothing is marked "last chance" at the bottom, where nothing is lost',
  api.fotzUniquesByDepth(nothingHeld)[4].entries.filter((e) => e.last && e.to < 5), []);

// No exceptions any more. While the Rust-Eaten Ration's Luggage was unnamed it
// could not be "held" at any holdings, so it stayed listed at every depth --
// which was the useful answer then and would be a lie now. The unpublished
// path is exercised above, on a coral pushed back into that state on purpose.
check('what you already hold drops out of every depth, with nothing left over',
  api.fotzUniquesByDepth(everythingHeld)
    .map((row) => row.entries.map((e) => e.label)),
  [[], [], [], [], []]);

check('holding one thing removes only that thing',
  (() => {
    const held = { has: (n) => n === 'Scrimshander Carving Knife', bride: false, sig: 'x' };
    return api.fotzUniquesByDepth(held)[4].entries.map((e) => e.label);
  })(),
  // depth 5, minus the Knife: the six corals, the Mary Lloyd, the Decanter, the Bride
  ['Grasping Coral', 'Gorgonian Reef-Rock', 'Barnacled Headpiece', 'Spinebound Oddity',
    'Pedestrian Polyp', 'Rust-Eaten Ration', 'Semi-Automated Mary Lloyd',
    'A Faceted Decanter of Drownie Effluvia', 'Discovered: the Pentamerous Bride']);

check('an unread Possessions list yields nothing, rather than "you need everything"',
  api.fotzUniquesByDepth(null).flatMap((row) => row.entries), []);

// The corals are at every depth, so listing them five times says nothing.
check('the corals are split off and stated once',
  (() => {
    const split = api.fotzSplitUniques(api.fotzUniquesByDepth(nothingHeld));
    return [
      split.everywhere.map((e) => e.label),
      split.byDepth.map((row) => row.entries.length),
    ];
  })(),
  [
    ['Grasping Coral', 'Gorgonian Reef-Rock', 'Barnacled Headpiece', 'Spinebound Oddity',
      'Pedestrian Polyp', 'Rust-Eaten Ration'],
    // and what is left per depth is the depth-specific stuff only
    [1, 3, 3, 3, 4],
  ]);

check('and nothing is flagged pending any more, all six being named',
  api.fotzUniquesByDepth(nothingHeld)[0].entries
    .filter((e) => e.pending).map((e) => e.label),
  []);

// One item per coral even now the names are known: the three are mechanically
// identical, so "×1 of 3 left" would be three ways of saying you own it.
check('a named coral still owes you one slot, not three names',
  api.fotzUniquesByDepth(nothingHeld)[0].entries
    .filter((e) => e.label === 'Rust-Eaten Ration').map((e) => e.missing),
  [['Luggage']]);

check('one variant in hand takes its coral off the list at every depth',
  (() => {
    const held = { has: (n) => n === 'Loomweavers', bride: false, sig: 'x' };
    const split = api.fotzSplitUniques(api.fotzUniquesByDepth(held));
    return [
      split.everywhere.some((e) => e.label === 'Grasping Coral'),
      split.everywhere.map((e) => e.label),
    ];
  })(),
  [false, ['Gorgonian Reef-Rock', 'Barnacled Headpiece', 'Spinebound Oddity',
    'Pedestrian Polyp', 'Rust-Eaten Ration']]);

check('and what a coral still owes you is one slot, not a list of names',
  (() => {
    const split = api.fotzSplitUniques(api.fotzUniquesByDepth(nothingHeld));
    return split.everywhere.find((e) => e.label === 'Grasping Coral').missing;
  })(),
  ['Gloves']);

// --- badging the branches in the game --------------------------------------
//
// The panel table is reference; this is the part you actually read while
// playing, and it is the only feature in the script that decorates a
// storylet's OPTIONS rather than cards. The markup is from a real capture
// (2026-09-03) — `h2.branch__title` inside `div.media.branch.media--branch`.
//
// It matters because you do not get to choose freely: every option is gated on
// a window of Airs of a Barren Zee, taking one re-rolls Airs, and so usually
// only two of the five are in front of you. "Which of these matches my best
// stat" is a question about the screen, not about the table.

check('the Airs window each option is offered in, from the five option pages',
  api.FOTZ_SUPPLICATION.map((o) => [o.stat, o.airs]),
  [
    ['Shadowy', '0–40'],
    ['Watchful', '20–60'],
    ['Watchful', '40–80'],
    ['Persuasive', '60–100'],
    ['Dangerous', '0–20 or 80+'],
  ]);

// The game showed its own requirement icons for two of these, and they agree
// with the wiki exactly — which is what makes the other three trustworthy.
// Verbatim from the capture:
//   "You unlocked this with Airs of a Barren Zee 88 (you needed 60-100)"
//   "You unlocked this with Airs of a Barren Zee 88 (you needed anything
//    outside of 21-79)"
check('the two windows the game stated itself match what was transcribed',
  [api.FOTZ_SUPPLICATION.find((o) => o.text.includes('mystery play')).airs,
    api.FOTZ_SUPPLICATION.find((o) => o.text.includes('well-rite')).airs],
  ['60–100', '0–20 or 80+']);

check('a supplication option is badged with the attribute it scales off',
  ['Construct toy boats to scuttle on the reef', 'Sacrifice landed victuals to the zee',
    'Perform in a Mutton Island mystery play', 'Assist in the preparation of a well-rite']
    .map((n) => api.fotzBranchSpec(api.lookupFotzBranch(n)).text),
  ['🗝 Shadowy', '👁 Watchful', '🎭 Persuasive', '⚔ Dangerous']);

check('and coloured by it, in the darker weight a filled badge needs',
  api.fotzBranchSpec(api.lookupFotzBranch('Sacrifice landed victuals to the zee')).color,
  api.FOTZ_STATS.Watchful.badge);

check('the two badge weights are different, or one of the two is illegible',
  Object.keys(api.FOTZ_STATS).every((s) => api.FOTZ_STATS[s].badge !== api.FOTZ_STATS[s].color),
  true);

check('the tooltip carries the item, the Devotion and the Airs window',
  (() => {
    const t = api.fotzBranchSpec(api.lookupFotzBranch('Gather flotsam for the King-in-Coral')).title;
    return [t.includes('Memory of Distant Shores'), t.includes('+4 CP'), t.includes('40–80')];
  })(), [true, true, true]);

check('the two branches that raise no Devotion are labelled, not scored',
  ['Speak to the Custodial Chef', 'Seek out one of the Fathomking’s servants']
    .map((n) => api.fotzBranchSpec(api.lookupFotzBranch(n)).text),
  ['free', '7 Fate']);

check('the Fate one says what it actually does, since 11 is otherwise 17 actions',
  /Devotion straight to 11/.test(
    api.fotzBranchSpec(api.lookupFotzBranch('Seek out one of the Fathomking’s servants')).title),
  true);

check('branch names match loosely, since the game may punctuate differently',
  [api.lookupFotzBranch('SPEAK TO THE CUSTODIAL CHEF'),
    api.lookupFotzBranch('Seek out one of the Fathomking\'s servants')]
    .map((o) => !!o),
  // note the second uses a straight apostrophe where the table has a curly one
  [true, true]);

check('an option from some other storylet is not ours',
  api.lookupFotzBranch('Go back'), null);

check('exactly the Chef is gated on knowing which storylet this is',
  api.FOTZ_SUPPLICATION.concat(api.FOTZ_SUPPLICATION_OTHER)
    .filter((o) => o.strict).map((o) => o.text),
  ['Speak to the Custodial Chef']);

// The DOM half, against the four branches the capture actually showed and the
// storylet heading above them — which the game prefixes, so it reads "Fruits
// of the Zee: Supplication on the Shore" rather than the wiki's title.
{
  storyletHeadings = [(() => {
    const head = makeEl('h1');
    head.className = 'media__heading heading heading--2 storylet-root__heading';
    head.childNodes.push({ nodeType: 3, nodeValue: 'Fruits of the Zee: Supplication on the Shore' });
    return head;
  })()];
  branchHeadings = [
    'Speak to the Custodial Chef',
    'Perform in a Mutton Island mystery play',
    'Assist in the preparation of a well-rite',
    'Seek out one of the Fathomking\'s servants',
  ].map(branchHeading);

  api.fotzSupplicationBranches();

  check('every branch on the captured storylet gets a badge, hung AFTER the heading',
    branchHeadings.map((head) => {
      const badge = head.nextElementSibling;
      return badge && badge.className.includes(api.FOTZ_CLASS + '-branch') ? badge.textContent : null;
    }),
    ['free', '🎭 Persuasive', '⚔ Dangerous', '7 Fate']);

  check('...and never inside it, so the heading still reads as the plain option name',
    branchHeadings.map((head) => head.children.length), [0, 0, 0, 0]);

  // It runs on every debounced DOM change, so a second pass must not stack up.
  api.fotzSupplicationBranches();
  api.fotzSupplicationBranches();
  check('running it again badges nothing twice',
    branchHeadings.map((head) => head.parentNode.children.length), [2, 2, 2, 2]);

  // --- reading a badge on a phone -----------------------------------------
  //
  // A `title` is invisible on a touch screen: no hover, and a long press
  // raises the selection menu instead. So the same text opens on TAP -- and
  // the tap must not reach the card underneath, which on the wide hand layout
  // sits directly below the badge and PLAYS when clicked. That is an action
  // spent for good on a tap meant to read a tooltip, so both halves are
  // pinned here.
  {
    const badge = branchHeadings[1].nextElementSibling;
    const fire = () => {
      const ev = { stopped: false, defaulted: false, target: badge,
        stopPropagation() { this.stopped = true; },
        preventDefault() { this.defaulted = true; } };
      badge.dispatch('click', ev);
      return ev;
    };
    const tip = () => fakeDoc.body.children.filter((c) => c.id === 'fl-ux-tip');

    check('the badge keeps its title, so the desktop hover is untouched',
      badge.title, api.fotzBranchSpec(
        api.lookupFotzBranch('Perform in a Mutton Island mystery play')).title);

    const first = fire();
    check('a tap opens the title as a panel', tip().length, 1);
    check('...carrying the whole tooltip, not a summary',
      tip()[0].textContent, badge.title);
    check('...and the tap is swallowed, so the card underneath is not played',
      [first.stopped, first.defaulted], [true, true]);

    fire();
    check('tapping the same badge again closes it', tip().length, 0);

    fire();
    check('...and a third tap opens it once more, never twice over',
      tip().length, 1);

    // React reuses these nodes: play a card and the badge the panel belongs to
    // is gone, leaving a panel hanging over something unrelated.
    badge.isConnected = false;
    api.pruneTip();
    check('a panel whose badge has been re-rendered away goes with it',
      tip().length, 0);
    badge.isConnected = undefined;

    // The three touch/pointer starts are stopped as well: anything bound to
    // one of those fires before a click ever happens.
    ['pointerdown', 'mousedown', 'touchstart'].forEach((type) => {
      const ev = { stopped: false, stopPropagation() { this.stopped = true; } };
      badge.dispatch(type, ev);
      check(type + ' is swallowed too, before any click can be synthesised',
        ev.stopped, true);
    });
  }

  // Away from the storylet, the Chef's generic name loses its badge while the
  // distinctive ones keep theirs.
  storyletHeadings = [];
  api.fotzSupplicationBranches();
  check('off the storylet, only the generic name goes unbadged',
    branchHeadings.map((head) => {
      const badge = head.nextElementSibling;
      return badge && badge.className.includes(api.FOTZ_CLASS + '-branch') ? badge.textContent : null;
    }),
    [null, '🎭 Persuasive', '⚔ Dangerous', '7 Fate']);

  branchHeadings = [];
}

// --- the panel actually builds --------------------------------------------
//
// Not a rendering test -- there is no layout engine here -- but the panel is a
// few hundred nodes of table built from every one of the readings above, and
// this is what catches a typo in the branch that only runs when a reading is
// missing. Both states are exercised: a character mid-festival, and one whose
// pages have never been read.

// The stub keeps `textContent` as a plain property, so read the tree the way
// it was built: text nodes carry `nodeValue`, and an element whose text was
// assigned rather than appended (which is what `wikiLink` does) carries it on
// `textContent` with no children to walk.
function textOf(node) {
  if (!node) return '';
  if (node.nodeType === 3) return node.nodeValue;
  const kids = (node.childNodes || []).map(textOf).join(' ');
  return kids.trim() ? kids : String(node.textContent || '');
}

let builtPanel = null;
check('the panel builds for a character mid-festival',
  (() => {
    setCharacter();
    builtPanel = api.PANELS.find((p) => p.id === 'fruits-of-the-zee').render(null);
    qualityLis = [];
    ownedEls = [];
    return !!(builtPanel && builtPanel.children.length);
  })(), true);

// A section wired in but handed nothing renders as silence rather than as an
// error, so check the words actually arrived.
check('...and it really carries the supplication options and the advice',
  (() => {
    const text = textOf(builtPanel);
    return [
      api.FOTZ_SUPPLICATION.every((o) => text.includes(o.text) && text.includes(o.gain)),
      // Devotion 8, no corals held at all -> three or more still wanted -> 5
      text.includes('Stop at Fivefold Devotion 5'),
      text.includes('you are at 8'),
    ];
  })(), [true, true, true]);

check('and for one whose Myself and Possessions have never been read',
  (() => {
    store.clear();
    const node = api.PANELS.find((p) => p.id === 'fruits-of-the-zee').render(null);
    return !!(node && node.children.length);
  })(), true);

// --- registries ------------------------------------------------------------

check('the feature list, in order',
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

check('the panel list, in order',
  api.PANELS.map((p) => p.id),
  ['zailing', 'port-carnelian', 'scientific-voyages', 'fruits-of-the-zee', 'university-laboratory', 'bone-market', 'economy', 'spending-secrets', 'philosofruits', 'whisker-ways', 'hallowmas', 'christmas', 'airs-of-london']);

check('every panel has an icon, a label and a render function',
  api.PANELS.every((p) => !!p.icon && !!p.label && typeof p.render === 'function'), true);

// --- the area gate ---------------------------------------------------------

check('the greeting confirms the festival where it names one of its areas',
  ['Mutton Island', 'The Royal Approach', 'Spite', 'Veilgarden'].map((a) => {
    area = a;
    return api.inFotzArea();
  }),
  [true, true, false, false]);

// Both greetings are captures now (2026-09-03), which is what lets the gate
// say NO rather than only YES. Note the game writes the dive area with a
// lower-case "the", where the wiki writes "The Royal Approach" — normalising
// is what makes those the same string, and this is the check that says so.
check('the two captured greetings, exactly as the game writes them',
  ['Mutton Island', 'the Royal Approach'].map((a) => {
    area = a;
    return [api.currentArea(), api.fotzWhere()];
  }),
  [['Mutton Island', 'yes'], ['the Royal Approach', 'yes']]);

check('three answers, and "no" is the one the captures bought',
  ['Mutton Island', 'the Royal Approach', 'Veilgarden'].map((a) => {
    area = a;
    return api.fotzWhere();
  }).concat((() => {
    area = null;
    const got = api.fotzWhere();
    area = 'Mutton Island';
    return [got];
  })()),
  ['yes', 'yes', 'no', 'unknown']);

check('only the dive counts as diving — the island does not',
  ['the Royal Approach', 'The Royal Approach', 'Mutton Island', 'Veilgarden'].map((a) => {
    area = a;
    return api.inDiveArea();
  }).concat((() => {
    area = null;
    const got = api.inDiveArea();
    area = 'Mutton Island';
    return [got];
  })()),
  [true, true, false, false, false]);

// A depth set by hand is kept for the whole tab session, so the moment you
// surface it is not stale but WRONG — the next dive starts at 1. Leaving the
// Royal Approach is what throws it away, and until the mid-dive greeting was
// captured there was no way to notice you had left.
check('a hand-set depth survives while you are still down there',
  (() => {
    area = 'the Royal Approach';
    api.fotzSetDepth(4);
    api.fotzCardRatings();
    return api.fotzDepth();
  })(),
  { depth: 4, source: 'set', at: null });

check('...and is thrown away the moment you surface',
  (() => {
    area = 'Mutton Island';
    api.fotzCardRatings();
    return api.fotzDepth();
  })(),
  { depth: null, source: null, at: null });

check('an unreadable greeting is not grounds for discarding it',
  (() => {
    area = null;
    api.fotzSetDepth(3);
    api.fotzCardRatings();
    const got = api.fotzDepth();
    api.fotzSetDepth(null);
    area = 'Mutton Island';
    return got;
  })(),
  { depth: 3, source: 'set', at: null });

// The greeting the gate rests on, verbatim from a capture taken at the
// festival (2026-09-03). This is the record of what FL actually emits — keep
// it verbatim, and if the wording ever moves, fix the regex against it.
check('the captured festival greeting reads as Mutton Island',
  (() => {
    area = 'Mutton Island';
    return api.currentArea();
  })(),
  'Mutton Island');

// The wide layout's VISIBLE greeting splits that one sentence across three
// paragraphs, so the regex above cannot match it — but the area has an element
// to itself there. Same capture.
check('and the visible sidebar greeting is read from its own element, comma and all',
  (() => {
    area = null; // no accessible sidebar at all
    visibleArea = 'Mutton Island,';
    const got = api.currentArea();
    visibleArea = null;
    return got;
  })(),
  'Mutton Island');

check('with neither source there is no area, rather than a made-up one',
  (() => {
    area = null;
    visibleArea = null;
    return api.currentArea();
  })(),
  null);

area = 'Mutton Island';

console.log(failures ? '\n' + failures + ' FAILED' : '\nall good');
process.exit(failures ? 1 : 0);
