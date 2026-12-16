// Standalone Node test for KingdomOfLoathing/standalone/crimbo26-helper.js (see AGENTS.md).
//
// Pins how a gem pile's page is read (live button, greyed-out button, no pile, unknown page), the
// maximum field, and the run: what it clicks, what it skips, and every way it ends.
//
//   node tests/crimbo26-helper.test.mjs

import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const src = readFileSync(
  new URL('../KingdomOfLoathing/standalone/crimbo26-helper.js', import.meta.url), 'utf8');
const wrapped = src
  .replace('(function () {', 'return (function () {')
  .replace(/\}\)\(\);\s*$/,
    'return { parsePile, parseGains, parseMax, pilesOf, runPiles, summary }; })();');
const api = new Function('document', 'window', 'localStorage', wrapped)(
  { getElementById: () => null }, {}, {});
const { parsePile, parseGains, parseMax, pilesOf, runPiles, summary } = api;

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
  g.run = (max = null) => runPiles(g.piles, 'Hot', max, g.io);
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
  assert.match(summary(r, 20), /^2 \/ 20 adventures · 6 \/ 6 tried · 2 picked up · 2 need more resistance \(lowest: 12\) · 2 gone$/);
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

console.log('crimbo26-helper: all tests passed');
