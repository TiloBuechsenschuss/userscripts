// Pins how FallenLondon/wiki-links.js treats nodes React REUSES.
//
//   node tests/fl-wiki-links.test.mjs
//
// Following an option from one opened storylet into another ("The Bone Market" ->
// "A Familiar Bohemian Sculptress") rewrites the text of the same <h1>. That wipes the "W"
// but not the data-fl-wiki flag, so a flag that only says "done" leaves every deeper
// storylet without a link.

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
let src = readFileSync(join(root, 'FallenLondon', 'wiki-links.js'), 'utf8');
const end = src.lastIndexOf('})();');
src = src.slice(0, end) + 'return { scan };\n})();';
src = src.replace('(function () {', 'return (function () {');

let failures = 0;
function check(label, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) failures++;
  console.log((ok ? 'ok   ' : 'FAIL ') + label +
    (ok ? '' : '\n       got  ' + JSON.stringify(got) + '\n       want ' + JSON.stringify(want)));
}

// --- Stub DOM: just what the badge code touches -------------------------------
class El {
  constructor() {
    this.nodeType = 1; this.className = ''; this.dataset = {}; this.childNodes = [];
    this.style = { cssText: '' }; this.parent = null; this.attrs = {};
  }
  get textContent() { return this.childNodes.map((n) => n.textContent).join(''); }
  // As in a browser: assigning drops every child, the badge included.
  set textContent(v) { this.childNodes = v ? [{ nodeType: 3, textContent: v }] : []; }
  getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
  appendChild(n) { n.parent = this; this.childNodes.push(n); return n; }
  remove() { this.parent.childNodes = this.parent.childNodes.filter((n) => n !== this); }
  querySelector(sel) {
    return this.childNodes.find((n) => n.nodeType === 1 && n.className === sel.slice(1)) || null;
  }
}
const heading = new El();
heading.className = 'storylet-root__heading';
heading.textContent = 'The Bone Market';
const img = new El();
img.className = 'hand__image';
img.attrs.alt = 'A drunk';
const card = new El();
card.className = 'hand__card-container';
card.appendChild(img);

const document = {
  body: new El(),
  createElement: () => new El(),
  getElementById: () => null,
  querySelector: () => null,
  querySelectorAll(sel) {
    if (sel.includes('.storylet-root__heading')) return [heading];
    if (sel === '.hand__card-container') return [card];
    return [];
  },
};
const store = { getItem: () => null, setItem() {} };
const { scan } = new Function('document', 'window', 'location', 'localStorage', 'sessionStorage',
  'getComputedStyle', 'MutationObserver', 'requestAnimationFrame', 'fetch', src)(
  document, undefined, { pathname: '/' }, store, store,
  () => ({ position: 'static' }), class { observe() {} }, () => {}, () => { throw new Error('no fetch'); });

const badges = (el) => el.childNodes.filter((n) => n.className === 'fl-wiki-link');
const links = (el) => badges(el).map((n) => n.href);
const url = (t) => 'https://fallenlondon.wiki/wiki/' + t;

check('an opened storylet is linked', links(heading), [url('The_Bone_Market')]);
check('a card in the wide hand is linked', links(card), [url('A_drunk')]);

const before = [badges(heading)[0], badges(card)[0]];
scan();
check('a repeated pass leaves the same badges alone',
  [badges(heading)[0] === before[0], badges(card)[0] === before[1],
    badges(heading).length, badges(card).length], [true, true, 1, 1]);

heading.textContent = 'A Familiar Bohemian Sculptress';
scan();
check('the next storylet, written into the same heading, is linked',
  links(heading), [url('A_Familiar_Bohemian_Sculptress')]);

heading.textContent = 'A Familiar Bohemian Sculptress';
scan();
check('a re-render with the same title gets its badge back',
  links(heading), [url('A_Familiar_Bohemian_Sculptress')]);

heading.childNodes[0].textContent = 'Discover her beliefs';
scan();
check('a badge that survived a text change is replaced', links(heading), [url('Discover_her_beliefs')]);

img.attrs.alt = 'A Familiar Face';
scan();
check('a reused card container is linked to the new card', links(card), [url('A_Familiar_Face')]);

img.attrs.alt = '';
scan();
check('a card without a name has no badge', links(card), []);

console.log(failures ? '\n' + failures + ' FAILED' : '\nAll passed');
process.exit(failures ? 1 : 0);
