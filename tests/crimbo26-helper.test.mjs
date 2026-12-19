// Standalone Node test for KingdomOfLoathing/standalone/crimbo26-helper.js (see AGENTS.md).
//
// Pins how a gem pile's page is read (live button, greyed-out button, no pile, unknown page), how a
// vein's element is told from its room name and its page, which rooms three letters find, what the map highlights, the maximum field, and the run: what it clicks, what it skips, and every way it ends.
//
//   node tests/crimbo26-helper.test.mjs

import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const src = readFileSync(
  new URL('../KingdomOfLoathing/standalone/crimbo26-helper.js', import.meta.url), 'utf8');
const wrapped = src
  .replace('(function () {', 'return (function () {')
  .replace(/\}\)\(\);\s*$/,
    'return { parsePile, parseVein, roomElements, veinsOf, placesOf, optionText, KINDS, parseGains, parseMax, ' +
    'pilesOf, runPlaces, summary, LETTERS, parseLetters, roomsOf, lettersText, DIG, targetsOf, toggleSlot, markSize, SHAPES, MARK_COLORS }; })();');
const api = new Function('document', 'window', 'localStorage', wrapped)(
  { getElementById: () => null }, {}, {});
const { parsePile, parseVein, roomElements, veinsOf, placesOf, optionText, KINDS, parseGains, parseMax,
  pilesOf, runPlaces, summary, LETTERS, parseLetters, roomsOf, lettersText, DIG, targetsOf, toggleSlot, markSize, SHAPES, MARK_COLORS } = api;

// Cut down from pages saved 2026-12-16, with the pwd replaced.
const title = (el) => `<b style="color: white" data-kol-wiki="1">A Pile of ${el} Gems</b>`;
const live = (el, cost = 1) => title(el) + '<form style="margin: 0px;" name="choiceform1" ' +
  'action="choice.php" method="post"><input type="hidden" name="pwd" value="abc">' +
  '<input type="hidden" name="whichchoice" value="1652"><input type="hidden" name="option" value="1">' +
  `<input class="button" type="submit" value="Pick them Up (${cost})"></form>`;
const blocked = (el, n) => title(el) + '<input type="button" class="button" disable="" ' +
  'value="Pick them Up (1)"></td><td> <font color="blue"><b>(requires ' + n + ' ' +
  el.toLowerCase() + ' resistance)</b></font>';
const maze = '<div id="bartitle">Endless Hell Labyrinth</div>';

// --- reading a pile page
const fields = { pwd: 'abc', whichchoice: '1652', option: '1' };
assert.deepEqual(parsePile(live('Hot'), 'Hot'), { kind: 'pickup', fields, cost: 1 });
assert.deepEqual(parsePile(
  "<b>A Pile of Hot Gems</b><form name=choiceform1 action=choice.php method=post>" +
  "<input type=hidden name=pwd value='abc'><input type=hidden name=whichchoice value=1652>" +
  "<input type=hidden name=option value=1><input class=button type=submit value='Pick them Up (1)'></form>",
  'Hot'), { kind: 'pickup', fields, cost: 1 }, 'raw KoL quoting');
assert.deepEqual(parsePile(blocked('Stench', 33), 'Stench'), { kind: 'blocked', needs: 33 });
assert.equal(parsePile(live('Cold'), 'Hot').kind, 'unknown', 'another pile');
assert.equal(parsePile(maze, 'Hot').kind, 'gone');
assert.equal(parsePile(title('Hot'), 'Hot').kind, 'unknown', 'a pile with no button');

assert.deepEqual(parseGains('You acquire an item: <b>Hell ruby</b>'), ['You acquire an item: Hell ruby']);
assert.deepEqual(parseGains('nothing'), []);

assert.equal(parseMax(' '), null);
assert.equal(parseMax('20'), 20);
for (const bad of ['0', '-1', '1.5', 'x']) assert.equal(parseMax(bad), undefined, bad);
assert.deepEqual(pilesOf(null, 'Hot'), []);

// --- veins. The markup is the pile's with the wiki's texts: no vein page has been saved yet.
const vein = (gems) => '<b>A Gem Vein</b> dotted with Hell ' + gems + '.' +
  live('Hot').replace(/^<b.*?<\/b>/, '').replace('Pick them Up', 'Mine the Vein');
for (const [gems, element] of [['rubies', 'Hot'], ['sapphires', 'Cold'], ['hematites', 'Spooky'],
  ['emeralds', 'Stench'], ['amethysts', 'Sleaze'], ['diamonds', 'None']]) {
  assert.deepEqual(parseVein(vein(gems), element), { kind: 'pickup', fields, cost: 1 }, gems);
}
assert.deepEqual(parseVein(vein('diamonds'), 'Hot'), { kind: 'other', element: 'None' });
assert.equal(parseVein(vein('opals'), 'Hot').kind, 'unknown', 'never mined on a guess');
assert.equal(parseVein(live('Hot'), 'Hot').kind, 'unknown', 'a pile is no vein');
assert.equal(parseVein(maze, 'Hot').kind, 'gone');

assert.deepEqual(roomElements('The Red-Hot Lava Quarry'), ['Hot']);
assert.deepEqual(roomElements('The J\u00f6kulhlaupian Yeti\'s Vault'), ['Cold']);
assert.deepEqual(roomElements('The Evil Blood Jail'), ['None'], '"The" does not shift the words');
assert.deepEqual(roomElements('The Bestial Yucky-Looking Restaurant'), ['None']);
assert.deepEqual(roomElements('The Ruined Corpse Jail'), ['Spooky'], 'the noun settles a shared adjective');
assert.deepEqual(roomElements('The Ruined Evil Jail'), ['Spooky', 'None'], 'both words shared');
assert.deepEqual(roomElements('The Newly-Worded Fishnet Jail'), ['Sleaze'], 'one unknown word');
assert.equal(roomElements('Gem Vein').length, 6, 'a name that says nothing rules nothing out');

const data = { poi: {
  'Gem Vein': [{ i: 1, t: 'The Red-Hot Lava Quarry' }, { i: 2, t: 'The Ruined Evil Jail' }],
  'Giant Vein of Gems': [{ i: 3, t: 'The Red-Hot Lava Jail' }],
  'Pile of Hot Gems': [{ i: 4, t: 'The Red-Hot Lava Igloo' }]
} };
const ids = (element) => veinsOf(data, element).map((v) => v.i);
assert.deepEqual([ids('Hot'), ids('Spooky'), ids('None'), ids('Cold')], [[1], [2], [2], []]);
assert.deepEqual(veinsOf(null, 'Hot'), []);
assert.equal(optionText(KINDS.veins, data, 'Hot'), 'Hot (1)');
assert.equal(optionText(KINDS.veins, data, 'None'), 'No element (up to 1)');
assert.equal(optionText(KINDS.piles, data, 'Hot'), 'Hot (1)');
assert.equal(optionText(KINDS.piles, null, 'Hot'), 'Hot');

// --- any kind of place by its room's element
const places = { poi: {
  'Giant Vein of Gems': ['The Awful Angst Jail', 'The Red-Hot Lava Jail', 'The Ruined Corpse Jail',
    'The Ruined Blood Jail', 'The Yawning Evil Jail'].map((t, i) => ({ i, t })),
  Portals: [{ i: 9, t: 'A Portal, in The Red-Hot Lava Jail' }, { i: 10, t: 'A Portal, in The Zero-Fun Prison Yurt' }]
} };
const filtered = (heading, element) => placesOf(places, heading, element).map((p) => p.i);
assert.deepEqual(filtered('Giant Vein of Gems', 'None'), [0, 3, 4]);
assert.deepEqual(filtered('Giant Vein of Gems', 'Spooky'), [2, 4], 'a shared name is under both');
assert.deepEqual(filtered('Giant Vein of Gems', 'Hot'), [1]);
assert.deepEqual([filtered('Portals', 'Hot'), filtered('Portals', 'None')], [[9], [10]], 'title before the room');
assert.deepEqual([filtered('Hot Tub', 'Hot'), placesOf(null, 'Portals', 'Hot')], [[], []]);
// The wiki's adjectives for "general", each with a noun of the same list.
for (const word of ('Awful Bestial Calamitous Detestable Evil Fiendish Grody Horrible Insufferable ' +
  'Junk-Cluttered Karmic Loathsome Malignant Nasty Obscene Pernicious Quiet Ruined Scary Terrible ' +
  'Uninviting Vexatious Wretched X-Shaped Yawning Zero-Fun').split(' ')) {
  assert.deepEqual(roomElements('The ' + word + ' Blood Jail'), ['None'], word);
}

// --- rooms by their letters
assert.equal(parseLetters(' r l q'), 'RLQ');
assert.equal(parseLetters('?l?'), '?L?');
for (const bad of ['', 'rl', 'rlqq', 'r1q', 'r.q']) assert.equal(parseLetters(bad), null, bad);
const room = (i, n) => ({ i, n, t: n + ' (1)' });
const open = { fight: {
  R: [room(1, 'The Red-Hot Lava Quarry'), room(2, 'The Ruined Evil Jail'), room(3, 'The Rancid Latrine Quarry')],
  J: [room(4, 'The J\u00f6kulhlaupian Yeti\'s Vault')],
  Q: [room(5, 'The Quiet Ligament Restaurant')]
} };
const found = (letters) => roomsOf(open, letters).map((r) => r.i);
assert.deepEqual(found('RLQ'), [1, 3], 'every element');
assert.deepEqual(found('JYV'), [4]);
assert.deepEqual(found('QLR'), [5], 'the order counts');
assert.deepEqual([found('?L?'), found('??J'), found('ZZZ')], [[5, 1, 3], [2], []]);
assert.deepEqual(roomsOf(null, 'RLQ'), []);
assert.equal(Object.keys(LETTERS).join(''), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ');
for (const [letter, entry] of Object.entries(LETTERS)) {
  assert.equal(entry.length, 4, letter);
  assert.equal(entry[0][0] + entry[1][0], letter + letter, 'monster and location start with their letter');
}
assert.equal(lettersText('R?Q'),
  'Monsters: Roaster, any, Quisling Souls · Drop: infernal chisel (more gems from your next Gem Vein)');
assert.equal(lettersText('RL?'), 'Monsters: Roaster, Liquefied Soul, any');

// --- the run
const gain = 'You acquire an item: <b>Hell ruby</b>';
function game(pages, opt = {}) {
  const g = { adv: opt.adv ?? 10, picks: 0, leaves: 0, visits: 0, lines: [] };
  g.piles = pages.map((_, i) => ({ i, t: 'Room ' + i, xy: '0, ' + i, h: '' }));
  g.io = {
    adventures: async () => g.adv,
    visit: async (p) => { g.visits++; return { url: '/choice.php', text: pages[p.i] }; },
    pick: async (f) => {
      assert.deepEqual(f, fields);
      g.picks++;
      g.adv -= opt.spend ?? 1;
      return { url: opt.replyUrl || '/choice.php', text: opt.reply ?? gain };
    },
    leave: async () => { g.leaves++; },
    listed: (p) => !(opt.unlisted || []).includes(p.i),
    stopped: () => !!opt.stopAfter && g.picks >= opt.stopAfter,
    report: (run, line) => { if (line) g.lines.push(line); }
  };
  g.run = (max = null) => runPlaces(g.piles, opt.kind || KINDS.piles, 'Hot', max, g.io);
  return g;
}
const hot = live('Hot');

{ // skips what it cannot take and tries the rest
  const g = game([hot, blocked('Hot', 33), blocked('Hot', 12), maze, hot, hot], { unlisted: [5] });
  const r = await g.run();
  assert.equal(r.reason, 'every pile tried');
  assert.deepEqual([r.tried, r.picked, r.blocked, r.gone, r.used, r.lowestNeed], [6, 2, 2, 2, 2, 12]);
  assert.equal(g.visits, 5, 'an unlisted pile is not visited');
  assert.equal(g.leaves, 4, 'every pile page is left, picked up or not');
  assert.match(summary(r, 20), /^2 \/ 20 adventures · 6 \/ 6 tried · 2 collected · 2 need more resistance \(lowest: 12\) · 2 gone$/);
}
{ // a vein of another element is left unmined
  const g = game([vein('diamonds'), vein('rubies')], { kind: KINDS.veins });
  const r = await g.run();
  assert.equal(r.reason, 'every vein tried');
  assert.deepEqual([r.other, r.picked, g.picks, g.leaves, r.used], [1, 1, 1, 2, 1]);
  assert.equal(summary(r, null), '1 adventures · 2 / 2 tried · 1 collected · 1 of another element');
}
{ // the maximum is never passed
  const g = game([hot, hot, hot]);
  assert.equal((await g.run(2)).reason, 'maximum reached');
  assert.equal(g.picks, 2);
  const dear = game([live('Hot', 3)]);
  const r = await dear.run(2);
  assert.equal(r.reason, 'maximum reached');
  assert.deepEqual([dear.picks, dear.leaves, r.tried], [0, 1, 0]);
}
{ // out of adventures
  const g = game([hot, hot], { adv: 1 });
  assert.equal((await g.run()).reason, 'no adventures left');
  assert.equal(g.picks, 1);
}
{ // Stop
  const g = game([hot, hot], { stopAfter: 1 });
  assert.equal((await g.run()).reason, 'stopped by you');
  assert.equal(g.picks, 1);
}
{ // anything unexpected ends the run instead of going on
  let g = game([hot, hot], { reply: 'Ouch.' });
  assert.match((await g.run()).reason, /^no item from Room 0 .*Ouch/);
  assert.equal(g.picks, 1);
  g = game([hot, hot], { replyUrl: 'https://x/fight.php' });
  const r = await g.run();
  assert.match(r.reason, /fight started/);
  assert.deepEqual([r.used, g.leaves], [1, 0], 'the turn counts and the fight is not left');
  g = game(['<b>Some Other Choice</b>', hot]);
  assert.match((await g.run()).reason, /^unexpected page at Room 0 .*Some Other Choice/);
  assert.deepEqual([g.picks, g.leaves], [0, 0]);
  g = game([hot], { adv: '' });
  await assert.rejects(g.run(), /could not read your adventures/);
}

// --- highlights on the map
{
  const hotRoom = { t: 'The Red-Hot Lava Jail', xy: '1, -2', i: 1 };
  const coldRoom = { t: 'The Icy Glacier Yurt', xy: '3, 4', i: 2 };
  const digA = { t: 'Dig through, next to The Icy Glacier Yurt', xy: '3, 5', i: 3 };
  const digB = { t: 'Dig through, next to The Red-Hot Lava Jail', xy: '1, -3', i: 4 };
  const data = { poi: { Whiteboard: [hotRoom, coldRoom] }, dig: { I: [digA], R: [digB] } };
  assert.deepEqual(targetsOf(data, DIG, 'Any'), [digA, digB]);
  assert.deepEqual(targetsOf(data, DIG, 'Hot'), [digA, digB], 'the element is for places only');
  assert.deepEqual(targetsOf(data, 'Whiteboard', 'Any'), [hotRoom, coldRoom]);
  assert.deepEqual(targetsOf(data, 'Whiteboard', 'Cold'), [coldRoom]);
  assert.deepEqual(targetsOf(data, 'Gone', 'Any'), []);
  assert.deepEqual(targetsOf(null, DIG, 'Any'), []);

  let slots = toggleSlot(toggleSlot([], 'a'), 'b');
  assert.deepEqual(slots, ['a', 'b']);
  slots = toggleSlot(slots, 'a');
  assert.deepEqual(slots, [null, 'b'], 'b keeps its shape');
  assert.deepEqual(toggleSlot(slots, 'c'), ['c', 'b'], 'a free slot is used again');

  // Colour is never the only difference: the first eight choices differ in shape alone.
  assert.equal(new Set(SHAPES.map((shape) => JSON.stringify(shape))).size, 8);
  const looks = Array.from({ length: 56 }, (_, n) => n % SHAPES.length + '/' + n % MARK_COLORS.length);
  assert.equal(new Set(looks).size, 56);

  assert.ok(markSize(10, 1) > markSize(1000, 1) && markSize(1000, 1) > markSize(14000, 1));
  assert.equal(markSize(14000, 450), 22);
}

console.log('crimbo26-helper: all tests passed');
