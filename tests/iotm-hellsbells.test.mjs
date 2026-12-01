// Ad-hoc test for KingdomOfLoathing/iotm.js Hell's Bell Choir helpers.
//
// There's no test runner in this repo (see AGENTS.md). This is a standalone
// Node script: it reads the userscript, evaluates its IIFE against a stub DOM
// (a non-matching location, so the dispatch injects nothing), and pulls out the
// Hell's Bells helpers to assert the bell encoding, the effect and demon tables,
// the zone orders, the cooldown and the demon counter.
//
//   node tests/iotm-hellsbells.test.mjs

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const scriptPath = join(here, '..', 'KingdomOfLoathing', 'iotm.js');
const src = readFileSync(scriptPath, 'utf8');

const fakeDoc = {
  querySelector: () => null,
  querySelectorAll: () => [],
  getElementById: () => null
};
const fakeLocation = { pathname: '/nowhere.php' };

const EXPORTS = [
  'HB_CHOICE', 'HB_EFFECTS', 'HB_DEMONS', 'hbDecode', 'hbEncode', 'hbClicks', 'hbChordName',
  'HB_ZONE_ORDERS', 'hbZoneKey', 'hbTarget', 'hbLastZone',
  'HB_KEY', 'HB_COOLDOWN', 'HB_FREE_VIBRATING', 'hbCooldownLeft', 'hbIsLockInReply',
  'hbDemonIndex', 'hbCountFight', 'hbFightKey'
];
// Names that do not exist yet come back undefined instead of throwing, so one
// missing helper fails its own checks rather than the whole file.
const ret = '{ ' + EXPORTS.map(n => n + ': typeof ' + n + " === 'undefined' ? undefined : " + n)
  .join(', ') + ' }';
const wrapped = src
  .replace('(function () {', 'globalThis.__iotm = (function () {')
  .replace(/\}\)\(\);\s*$/, 'return ' + ret + '; })();');
const fn = new Function('document', 'location', wrapped + '\nreturn globalThis.__iotm;');
const api = fn(fakeDoc, fakeLocation);

let failures = 0;
function check(label, got, expected) {
  let g;
  try {
    g = JSON.stringify(typeof got === 'function' ? got() : got);
  } catch (e) {
    g = 'threw ' + e.message;
  }
  const e = JSON.stringify(expected);
  const ok = g === e;
  if (!ok) failures++;
  console.log((ok ? 'PASS' : 'FAIL'), '|', label);
  if (!ok) console.log('   expected:', e, '\n   got:     ', g);
}

// --- Task 1: encoding, tables, chord names ---------------------------------
check('choice id', api.HB_CHOICE, '1643');
check('decode 64', () => api.hbDecode(64), { effect: 8, demon: 0 });
check('decode 1', () => api.hbDecode(1), { effect: 0, demon: 1 });
check('decode 127', () => api.hbDecode(127), { effect: 15, demon: 7 });
check('encode round trip', () => [0, 1, 8, 64, 77, 127].map(s => {
  const d = api.hbDecode(s);
  return api.hbEncode(d.effect, d.demon);
}), [0, 1, 8, 64, 77, 127]);
check('clicks 0 -> 64', () => api.hbClicks(0, 64), [0]);
check('clicks 64 -> 1', () => api.hbClicks(64, 1), [0, 6]);
check('clicks same', () => api.hbClicks(77, 77), []);
check('16 effects', () => api.HB_EFFECTS.length, 16);
check('8 demons', () => api.HB_DEMONS.length, 8);
check('effect 8 is Meat', () => api.HB_EFFECTS[8].effect, 'Meat');
check('effect 12 is cold', () => api.HB_EFFECTS[12], { chord: 'chilling G', effect: 'cold damage' });
check('effect 10 is physical', () => api.HB_EFFECTS[10].chord, 'funereal G');
check('demon 2 is vibrating', () => api.HB_DEMONS[2].demon, 'vibrating demon');
check('demon 1 is knife-faced', () => api.HB_DEMONS[1].modifier, 'extra-sharp');
check('demon 7 unknown', () => api.HB_DEMONS[7].note, 'effect unknown');
const names = Array.from({ length: 128 }, (_, i) => 'n' + i);
names[34] = 'gaudy A&#9837; undiminished';
check('name from page', () => api.hbChordName(34, names), 'gaudy A♭ undiminished');
check('name fallback', () => api.hbChordName(66, null), 'G miser + tremolo');
check('name fallback short list', () => api.hbChordName(8, ['silence']), 'veiny C');
check('name silence', () => api.hbChordName(0, null), 'silence');

// --- Task 2: zone orders and last zone ------------------------------------
check('zone key', () => api.hbZoneKey('  The Penultimate Fantasy Airship '), 'penultimate fantasy airship');
check('zone key tm', () => api.hbZoneKey('LavaCo™ Lamp Factory'), 'lavaco lamp factory');
check('zone key an', () => api.hbZoneKey('An  Unusually Quiet Barroom Brawl'), 'unusually quiet barroom brawl');
check('airship 0', () => api.hbTarget('The Penultimate Fantasy Airship', 0), 'Burly Sidekick');
check('airship 7 wraps', () => api.hbTarget('The Penultimate Fantasy Airship', 7), 'Quiet Healer');
check('brawl 4', () => api.hbTarget('An Unusually Quiet Barroom Brawl', 4), "gangster's moll");
check('brawl 15 wraps', () => api.hbTarget('An Unusually Quiet Barroom Brawl', 15), 'goblin flapper');
check('unknown zone', () => api.hbTarget('LavaCo™ Lamp Factory', 3), null);
check('no zone', () => api.hbTarget(null, 3), null);
const fakeCharpane = {
  querySelector: s => (s.includes('snarfblat') ? { textContent: ' LavaCo™ Lamp Factory ' } : null)
};
check('last zone', () => api.hbLastZone(fakeCharpane), 'LavaCo™ Lamp Factory');
check('last zone none', () => api.hbLastZone({ querySelector: () => null }), null);
check('last zone null doc', () => api.hbLastZone(null), null);
check('last zone throws', () => api.hbLastZone({ querySelector: () => { throw new Error('x'); } }), null);

// --- Task 3: cooldown and demon counter -----------------------------------
check('key', api.HB_KEY, 'tm-iotm-hellsbells');
check('constants', [api.HB_COOLDOWN, api.HB_FREE_VIBRATING], [30, 7]);
check('cooldown fresh', () => api.hbCooldownLeft(100, 100), 30);
check('cooldown mid', () => api.hbCooldownLeft(100, 112), 18);
check('cooldown over', () => api.hbCooldownLeft(100, 150), 0);
check('cooldown unknown lock', () => api.hbCooldownLeft(null, 150), null);
check('cooldown unknown now', () => api.hbCooldownLeft(100, null), null);
check('lock-in reply', () => api.hbIsLockInReply('Results: You step away from the bells. They keep ringing'), true);
check('not lock-in', () => api.hbIsLockInReply('You win the fight'), false);
check('demon idx', () => api.hbDemonIndex(' Vibrating Demon '), 2);
check('demon idx attentive', () => api.hbDemonIndex('attentive demon'), 7);
check('not demon', () => api.hbDemonIndex('Burly Sidekick'), 0);
check('none is not a demon', () => api.hbDemonIndex('none'), 0);
const s0 = { lockTurn: null, day: 'd1', vibrating: 6, demons: 10, lastFight: 'x' };
const s1 = () => api.hbCountFight(s0, 'vibrating demon', 'k1', 'd1');
check('count vibrating', () => [s1().vibrating, s1().demons], [7, 11]);
check('refresh counted once', () => api.hbCountFight(s1(), 'vibrating demon', 'k1', 'd1').demons, 11);
check('knife counts total only', () => {
  const s = api.hbCountFight(s1(), 'knife-faced demon', 'k2', 'd1');
  return [s.vibrating, s.demons];
}, [7, 12]);
check('rollover resets', () => {
  const s = api.hbCountFight(s1(), 'knife-faced demon', 'k3', 'd2');
  return [s.vibrating, s.demons, s.day];
}, [0, 1, 'd2']);
check('non-demon ignored', () => api.hbCountFight(s1(), 'Burly Sidekick', 'k4', 'd1'), s1());
check('lock turn kept', () => api.hbCountFight({ ...s0, lockTurn: 42 }, 'vibrating demon', 'k5', 'd1').lockTurn, 42);
check('input not mutated', () => { s1(); return s0.vibrating; }, 6);
const endPage = '<!-- MONSTERID: 2412 --><span id="monname">vibrating demon</span>';
// The key is MONSTERID plus a hash of the server's text (userscript panels stripped by the
// caller), so a refresh keys the same and two fights with equal-length pages do not.
check('fight key same page', () => api.hbFightKey(endPage, 'You win. You gain 12 Meat.', 'vibrating demon') ===
  api.hbFightKey(endPage, 'You win. You gain 12 Meat.', 'vibrating demon'), true);
check('fight key equal length differs', () => api.hbFightKey(endPage, 'You win. You gain 12 Meat.', 'vibrating demon') ===
  api.hbFightKey(endPage, 'You win. You gain 21 Meat.', 'vibrating demon'), false);
check('fight key has monster id', () => api.hbFightKey(endPage, 't', 'vibrating demon').split('|').slice(0, 2), ['vibrating demon', '2412']);
check('fight key no id', () => api.hbFightKey('abc', 't', 'x').split('|').slice(0, 2), ['x', '']);

if (failures) {
  console.log('\n' + failures + ' check(s) failed');
  process.exit(1);
}
console.log('\nall checks passed');
