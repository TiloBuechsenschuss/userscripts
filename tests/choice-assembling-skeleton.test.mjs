// Ad-hoc test for FallenLondon/choice-helper.js's Assembling a Skeleton badges
// ('assembling-skeleton').
//
// There's no test runner in this repo (see AGENTS.md). This is a standalone
// Node script: it reads the userscript, evaluates its IIFE against a stub DOM
// (empty, so the initial scan() finds nothing) and pulls out the internals.
//
// What's worth pinning here: that Implausibility is only ever a failure's (every
// row carries it as [failure, success] with the success lower), the three rows
// where the option page overrules the guide's table, that exactly the buyers the
// guide files under Bone Market Exhaustion are marked "exhausts" and pay their
// secondary reward by multiplying, and that "(skeleton type)" matches the
// description the game puts at the end of a bone's title.
//
// Numbers come from Assembling a Skeleton (Guide)/Bones and /Buyers and every
// bone's option page on fallenlondon.wiki, fetched through the API on
// 2026-09-17.
//
//   node tests/choice-assembling-skeleton.test.mjs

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
      const cls = sel.replace(/^\./, '');
      return this.children.find((c) => String(c.className).split(/\s+/).includes(cls)) || null;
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
let hand = [];
const fakeDoc = {
  body: makeEl('body'),
  querySelectorAll: (sel) => {
    if (sel === '.storylet-root__heading' || sel === '.storylet__heading, .storylet-root__heading') return roots;
    if (sel === '.branch__title') return branches;
    if (sel === '.hand .small-card__body .media__heading') return hand;
    return [];
  },
  querySelector: () => null,
  getElementById: () => null,
  createElement: (tag) => makeEl(tag),
  createTextNode: (t) => ({ nodeType: 3, nodeValue: String(t), text: String(t) }),
  addEventListener() {},
};
class FakeObserver { observe() {} }

const TABLES = ['ARBOR_OPTIONS', 'LBI_OPTIONS', 'DME_OPTIONS', 'VH_OPTIONS', 'FQ_OPTIONS', 'CM_OPTIONS',
  'SOUP_OPTIONS', 'MIND_OPTIONS', 'CASE_OPTIONS', 'EMB_OPTIONS', 'LAW_OPTIONS', 'MUS_OPTIONS',
  'HEIST_OPTIONS', 'SPIDER_OPTIONS', 'STORY_OPTIONS', 'FLASH_OPTIONS', 'SOCIAL_OPTIONS', 'NADIR_OPTIONS',
  'COURT_OPTIONS', 'BREED_OPTIONS', 'MH_OPTIONS', 'MC_OPTIONS', 'SIXTH_ROOM_OPTIONS', 'RM_OPTIONS',
  'BOX_OPTIONS', 'UC_OPTIONS', 'HB_ALL', 'TP_OPTIONS', 'TIR_OPTIONS', 'RSC_OPTIONS', 'NP_OPTIONS', 'WOA_OPTIONS',
  'WOI_OPTIONS', 'FP_OPTIONS', 'TC_OPTIONS', 'PARTY_OPTIONS', 'MWS_OPTIONS', 'DBW_OPTIONS', 'BRAWL_OPTIONS', 'SKEL_OPTIONS',
  'PROF_OPTIONS', 'HG_OPTIONS'];
const wrapped = src
  .replace('(function () {', 'globalThis.__flux = (function () {')
  .replace(/\}\)\(\);\s*$/,
    'return { SKEL_BONES, SKEL_BUYERS, SKEL_OCCASIONAL, SKEL_PAY, SKEL_PRICES, PANELS, saveCache, skelSale, skelSales, skelWeekEnd, skelItems, skelPart, skelFromQualities, bankSkelQualities, skelSetWeek, skelWeek, renderSkelPanel, bankItemCounts, SKEL_CLASS, SKEL_BRANCH_CLASS, skelSpec, skelRatings, factionText, broadCertainAt, posiBadgeText, carouselHandSpec, '
    + TABLES.join(', ')
    + ', ZEE_CARDS, SPITE_CARDS, FOTZ_CARDS, LAB_CARDS, PC_OPTIONS, VSD_OPTIONS, normalizeName,'
    + ' BADGE_CLASS, FEATURES }; })();');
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
const badgeOf = (head, cls) => {
  for (let n = head.nextElementSibling; n && n.classList.contains(api.BADGE_CLASS); n = n.nextElementSibling) {
    if (n.classList.contains(cls)) return n;
  }
  return null;
};
const text = (head, cls) => { const b = badgeOf(head, cls); return b && b.textContent; };
function otherNames(own) {
  return [
    ...api.ZEE_CARDS.map((c) => c.name), ...api.SPITE_CARDS.map((c) => c.name), ...api.FOTZ_CARDS.map((c) => c.name),
    ...api.LAB_CARDS.map((c) => c.name), ...TABLES.filter((t) => t !== own).flatMap((t) => api[t].map((e) => e.name)),
    ...api.PC_OPTIONS.flatMap((p) => [p.name, p.branch || '']), ...api.VSD_OPTIONS.flatMap((v) => [v.storylet, v.branch]),
  ].map(key).filter(Boolean);
}
function otherStorylets(own) {
  return TABLES.filter((t) => t !== own).flatMap((t) => api[t].map((e) => e.storylet)).map(key).filter(Boolean);
}
const bones = api.SKEL_BONES;
const buyers = api.SKEL_BUYERS;
const row = (name) => api.SKEL_OPTIONS.find((e) => e.name === name);

check('Implausibility is a failure\'s, never more on a success than on a failure',
  bones.flatMap((e) => e.attrs.filter((a) => a[0] === 'Implausibility' && a[2] > a[1]).map(() => e.name)), []);

check('the option page overrules the guide\'s table on exactly three pennies, and says so',
  bones.filter((e) => e.guide).map((e) => [e.name, e.value, e.guide]),
  [['Apply a Knotted Humerus to your (skeleton type)', 300, '10 pennies'],
    ['Apply a Devourer’s Thighbone to your (skeleton type)', 625, '650 pennies'],
    ['Put a Withered Tentacle on your (skeleton type)', 250, '50 pennies'],
    ['Apply a Withered Tentacle as a tail on your (skeleton type)', 250, '50–250 pennies']]);

check('exactly the multiplying buyers exhaust',
  buyers.map((e) => [e.name, e.exhausts, /[×²]/.test(e.scales || '') && !/^5 ×/.test(e.scales)]).filter((r) => r[1] !== r[2]),
  []);

check('the Implausibility factor is 75 on every exhausting buyer', [...new Set(buyers.filter((e) => e.exhausts)
  .map((e) => e.implausibility))], [75]);

check('badges', ['Affix a Horned Skull to your (skeleton type)', 'Apply Plaster Tail Bones to your (skeleton type)',
  'Build on the Leviathan Frame', 'Sell to Mrs Plenty', 'Sell to a Teller of Terrors'].map((n) => api.skelSpec(row(n)).text),
['1250p · Antiquity +1 · Menace +1–2?', '250p · Implausibility +1–4?', '31250p · Antiquity +1 · Menace +1',
  'Scrip p÷50 · Pies × Menace', 'Morelways p÷10 · Feathers × 4 × Menace² · exhausts']);

check('the tooltip says which way a range runs',
  api.skelSpec(row('Affix a Horned Skull to your (skeleton type)')).title.includes('Menace: +2 on a success, +1 on a failure.'),
  true);

check('the registered pass: a bone found under the skeleton\'s own description',
  (() => {
    const bone = makeHeading('Affix a Horned Skull to your Menacing Primate');
    const buyer = makeHeading('Sell to a Naive Collector');
    branches = [bone, buyer];
    roots = [makeHeading('Assemble a Skeleton')];
    api.skelRatings();
    const out = [text(roots[0], api.SKEL_CLASS), text(bone, api.SKEL_BRANCH_CLASS), text(buyer, api.SKEL_BRANCH_CLASS)];
    roots = [makeHeading('Seeking Buyers')];
    api.skelRatings();
    out.push(text(bone, api.SKEL_BRANCH_CLASS), text(buyer, api.SKEL_BRANCH_CLASS));
    roots = []; branches = [];
    return out;
  })(),
  ['build', '1250p · Antiquity +1 · Menace +1–2?', null, null, 'Bombazine p÷250']);

check('no skeleton option name is in another feature\'s table',
  (() => { const others = otherNames('SKEL_OPTIONS');
    return [...new Set(api.SKEL_OPTIONS.map((e) => e.name))].filter((n) => others.includes(key(n))); })(), []);

check('the feature is registered', api.FEATURES.some((f) => f.name === 'assembling-skeleton'), true);

// --- the Bone Market panel -------------------------------------------------

const allBuyers = [...buyers, ...api.SKEL_OCCASIONAL];
const skeleton = (over) => ({ value: 10000, antiquity: 0, amalgamy: 0, menace: 0, theology: 0, implausibility: 0, skulls: 1,
  arms: 0, legs: 0, wings: 0, fins: 0, tentacles: 0, tails: 0, progress: 100, exhaustion: 0, respectable: 0, dreaded: 0,
  bizarre: 0, suspicion: 0, ...over });
const sale = (name, over, week) => {
  const s = api.skelSale(allBuyers.find((e) => e.name === name), skeleton(over), week);
  return s.blocked.length ? s.blocked : [...s.items.map((i) => i[1]), s.exhaustion];
};

check('every buyer has terms, every term a buyer',
  [allBuyers.filter((e) => !api.SKEL_PAY[e.name]).length, Object.keys(api.SKEL_PAY).length], [0, allBuyers.length]);
check('only Bazaarine Poetry has no price',
  [...new Set(allBuyers.flatMap((e) => [e.primary, e.secondary]).filter((i) => i && !api.SKEL_PRICES[i]))],
  ['Slim Volume of Bazaarine Poetry']);
check('a buyer exhausts exactly when the terms add Exhaustion',
  allBuyers.filter((e) => e.exhausts !== !!api.SKEL_PAY[e.name].exh).map((e) => e.name), []);

const GOTHIC = 'Sell to an Author of Gothic Tales';
const AMBASSADOR = 'Sell to an Investment-Minded Ambassador';
check('a product buyer: plain, and with either attribute in fashion the half is on the other',
  [undefined, { fluctuation: 'Antiquity' }, { fluctuation: 'Menace' }, { fluctuation: 'Amalgamy' }]
    .map((w) => sale(GOTHIC, { antiquity: 19, menace: 1 }, w)),
  [[205, 19, 0], [205, 28, 0], [205, 19, 0], [205, 19, 0]]);
check('the product adds Exhaustion per 20', sale(GOTHIC, { antiquity: 11, menace: 9 }), [205, 99, 4]);
check('a square buyer: 0.8 × Antiquity², the power 2.1 in fashion, Exhaustion per 25 untouched, primary rounded up',
  [sale(AMBASSADOR, { antiquity: 5, value: 10001 }), sale(AMBASSADOR, { antiquity: 5 }, { fluctuation: 'Antiquity' })],
  [[206, 20, 1], [205, 23, 1]]);
check('a linear buyer gets one more in fashion',
  [sale('Sell to the Tentacled Servant', { amalgamy: 3 }), sale('Sell to the Tentacled Servant', { amalgamy: 3 }, { fluctuation: 'Amalgamy' })],
  [[205, 15, 0], [205, 20, 0]]);
check('Zoological Mania raises the value only for the declared type',
  [sale('Sell to a Constable', { progress: 110 }), sale('Sell to a Constable', { progress: 110 }, { mania: 'Primates' }),
    sale('Sell to a Constable', { progress: 110 }, { mania: 'Birds' }),
    sale('Sell to a Naive Collector', { progress: 190 }, { mania: 'Fish' }),
    sale('Sell to a Naive Collector', { progress: 10 }, { mania: 'Fish' })],
  [[220, 0], [240, 0], [220, 0], [46, 0], [40, 0]]);
check('occasional buyers need their week',
  [sale('Sell to an Enterprising Boot Salesman', { legs: 4 }), sale('Sell to an Enterprising Boot Salesman', { legs: 4 }, { buyer: 'A Dreary Midnighter' }),
    sale('Sell to an Enterprising Boot Salesman', { legs: 4 }, { buyer: 'An Enterprising Boot Salesman' })],
  [['only in some weeks: set Occasional Buyer'], ['not in town this week'], [200, 21, 0]]);
check('the Phantasist', sale('Sell an antique skeleton as a work of Celestial art', { antiquity: 5, implausibility: 4 },
  { buyer: 'A Colourful Phantasist' }), [202, 21, 1]);
check('what rules a sale out', [sale(GOTHIC, { antiquity: 3, menace: 3, exhaustion: 4 }), sale(GOTHIC, { antiquity: 3 }),
  sale('Sell to a Theologian of the Old School', { amalgamy: 1 }), sale('Sell to a Constable', { progress: 10 }),
  sale('Sell to a Constable', { progress: 180 })],
[['shut at Exhaustion 4'], ['needs Menace 1'], ['needs no Amalgamy'], ['needs a declared type'], ['does not buy a Bird']]);
check('a figure nobody read is named, never taken for 0',
  [sale('Sell to a Theologian of the Old School', { amalgamy: undefined }), sale('Sell to a Bohemian Sculptress', { theology: undefined })],
  [['not read: Amalgamy'], ['not read: Theology']]);
check('your own Respectable marks the buyer and leaves the price',
  (() => { const s = api.skelSale(row(AMBASSADOR), skeleton({ antiquity: 5, respectable: 8 })); return [s.blocked, s.you, s.echoes]; })(),
  [[], ['Respectable 15 or more (yours is 8)'], 152.5]);
check('the buyers are ranked by Echoes, none is lost',
  (() => {
    const s = api.skelSales(skeleton({ antiquity: 5, menace: 5 }), {});
    const e = s.open.map((x) => x.echoes);
    return [e.every((v, i) => !i || v <= e[i - 1]), s.open.length + s.shut.length];
  })(), [true, allBuyers.length]);

check('the week lapses on Tuesday at 11:00 UTC',
  ['2026-12-20T09:00Z', '2026-12-22T10:59Z', '2026-12-22T11:00Z', '2026-12-30T00:00Z']
    .map((d) => new Date(api.skelWeekEnd(Date.parse(d))).toISOString().slice(0, 16)),
  ['2026-12-22T11:00', '2026-12-22T11:00', '2026-12-29T11:00', '2027-01-05T11:00']);

check('what a bone spends', ['Affix a Skull in Coral to your (skeleton type)', 'Duplicate the skull of John the Baptist, if you can call that a skull',
  'Affix a Bright Brass Skull to your (skeleton type)', 'Add four more joints to your skeleton', 'Put Fins on your (skeleton type)']
  .map((n) => api.skelItems(row(n))),
[[['Skull in Coral', 1], ['Knob of Scintillack', 1]], [['Bone Fragments', 500], ['Hand-picked Peppercaps', 10]],
  [['Bright Brass Skull', 1], ['Nevercold Brass Sliver', 200]], [['Nodule of Trembling Amber', 1], ['Nodule of Warm Amber', 25]],
  [['Fin Bones, Collected', 1]]]);

check('a part goes by its own name, and links its page', ['Affix a Horned Skull to your (skeleton type)', 'Build on the Human Ribcage',
  'Duplicate the Vake’s skull and use it to decorate your (skeleton type)'].map((n) => Object.values(api.skelPart(row(n)))),
[['Horned Skull', 'Horned Skull'], ['Human Ribcage', 'Human Ribcage'],
  ['The Vake’s skull', "Duplicate the Vake's skull and use it to decorate your (Skeleton Type)"]]);
check('no part name is twice in one slot', bones.filter((e, i) => bones.findIndex((b) => b.slot === e.slot
  && api.skelPart(b).name === api.skelPart(e).name) !== i).map((e) => e.name), []);

{
  const store = new Map();
  globalThis.localStorage = { getItem: (n) => (store.has(n) ? store.get(n) : null), setItem: (n, v) => store.set(n, v),
    removeItem: (n) => store.delete(n) };
  const all = (n) => (n.text || '') + (n.childNodes || []).map(all).join('|');
  const walk = (n, f) => [...(f(n) ? [n] : []), ...(n.childNodes || []).flatMap((c) => walk(c, f))];
  const scan = (values, filtered) => ({ filtered: !!filtered, values: new Map(Object.entries(values).map(([q, level]) => [q, { quality: q, level }])) });
  check('the panel builds with nothing read', all(api.renderSkelPanel(null)).includes('Nothing has been read yet'), true);
  api.bankSkelQualities(scan({ Respectable: 3 }));
  const planning = (n) => [...buyers, ...api.SKEL_OCCASIONAL].length === walk(n, (x) => x.tagName === 'TBODY')[0].childNodes.length;
  check('every buyer is listed with nothing read', planning(api.renderSkelPanel(null)) || 'missing', true);
  api.bankSkelQualities(scan({ Respectable: 3, 'Bone Market Exhaustion': 4 }));
  api.skelSetWeek('fluctuation', 'Menace');
  const plan = api.renderSkelPanel(null);
  check('with no skeleton in progress every buyer is listed by its terms', [planning(plan), ['Scrip: p ÷ 50 + 5',
    'Stygian Ivory: Antiquity × Menace', '★ pays more this week', '✗ shut at Exhaustion 4', '▲ You need Respectable 15 or more (yours is 3)',
    'only in some weeks'].filter((t) => !all(plan).includes(t))], [true, []]);
  api.skelSetWeek('fluctuation', '');
  api.bankSkelQualities(scan({ 'Skeleton in Progress': 110, 'Approximate Value of Your Skeleton in Pennies': 12750,
    'Skeleton: Antiquity': 3, 'Skeleton: Menace': 5, 'Skeleton: Arms': 2 }));
  check('a filtered Myself tab does not overwrite the reading', api.bankSkelQualities(scan({ Respectable: 3 }, true)), false);
  api.skelSetWeek('mania', 'Primates');
  api.bankItemCounts(new Map([['horned skull', { name: 'Horned Skull', count: 3 }]]));
  const panel = api.renderSkelPanel(null);
  const text1 = all(panel);
  check('the panel with a skeleton', ['12,750p +1,275', 'Humanoid', 'Has: Arms 2', 'Author of Gothic Tales', '285 × Scrip',
    'Not set, so not counted: Bone Market Fluctuations, Occasional Buyer.', '✗ Will not buy it'].filter((t) => !text1.includes(t)), []);
  const selects = walk(panel, (n) => n.tagName === 'SELECT');
  check('three dropdowns, the mania one on Primates',
    [selects.length, selects[1].childNodes.filter((o) => o.selected).map((o) => o.value)], [3, ['Primates']]);
  const rows = walk(panel, (n) => n.tagName === 'TR');
  const horned = rows.find((r) => r.childNodes[0].childNodes[0]?.textContent === 'Horned Skull' || all(r).startsWith('Horned Skull'));
  const plated = rows.find((r) => r.childNodes[0].childNodes[0]?.textContent === 'Plated Skull' || all(r).startsWith('Plated Skull'));
  check('a held part shows its count', all(horned).split('|').includes('3'), true);
  check('every part has a row', api.SKEL_BONES.length, rows.filter((r) => r.childNodes.length === 3
    && r.childNodes[0].tagName === 'TD').length - walk(panel, (n) => n.tagName === 'TBODY')[0].childNodes.length);
  check('both parts show before any filter', [horned.style.display, plated.style.display], ['', '']);
  check('the panel is registered', api.PANELS.some((p) => p.id === 'bone-market' && p.group === 'Activities'), true);
  delete globalThis.localStorage;
}

console.log(failures ? '\n' + failures + ' FAILED' : '\nall good');
process.exit(failures ? 1 : 0);
