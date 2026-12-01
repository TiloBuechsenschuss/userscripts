# Hell's Bells Planner Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A bell planner on the Hell's Bell Choir workshed (choice 1643) in `iotm.js`, with the 30-turn cooldown and today's demon counts, built from the aftercore capture only.

**Architecture:** Pure helpers (bell encoding, effect and demon tables, zone orders, cooldown, demon counting) sit in a new `// === Hell's Bells` section of `KingdomOfLoathing/iotm.js` and are tested in Node. Two DOM entry points use them: `initHellsBells()` on `choice.php` (the planner panel, and the lock-in reply that stores the lock-in turn) and `initHellsBellsFight()` on `fight.php`/`adventure.php` (the demon counter). The planner never submits: it clicks the page's own `.hbbell` buttons.

**Tech Stack:** Plain ES2017 userscript (one IIFE, `@grant none`), Node for `tests/*.test.mjs`.

**Spec:** `docs/superpowers/specs/2026-12-01-hells-bell-choir-handover.md` (sections 0, 1, 2, 5, 6) and the captured facts in `okf/kingdom-of-loathing/hells-bells.md`.

## Global Constraints

- `@version` 1.42 → **1.43**; `@downloadURL` unchanged; `@description` unchanged (one short line).
- One IIFE, `'use strict'`, no dependencies, `@grant none`, inline styles via `style.cssText`.
- Idempotency guard: the panel has id `tm-hellsbells`; return if it exists.
- Colour is never the only carrier: every status has a word or a shape mark (✓ / ✗ / ⏳); never red against green.
- The planner only sets the bells (clicks `.hbbell`), never submits a form (handover Q2).
- The attentive demon is shown as `attentive demon: effect unknown` and is pickable (handover Q4).
- New `UI_FEATURES` entry `{ id: 'hellsbells', label: "Hell's Bells planner on the workshed" }`; `initHellsBells()` returns at once when `kolUiHidden('iotm', 'hellsbells')`. The fight counter keeps counting while hidden (it shows nothing).
- No commits: the author commits. Leave every change in the working tree.
- Anything not confirmed by the 2026-12-01 capture is labelled *not yet confirmed* in the header comment and in the okf note: the demon names on `fight.php`, `api.php`'s `turnsplayed`, the cooldown counting in turns played.

## Review Focus

1. **Page in cooldown (`data-stuck="1"`)**: the picker must be disabled with a word ("Bells are stuck"), never click bells (a click only shakes them). No Node test (DOM); Task 4 Step 1 disables the controls, and the reviewer checks that no `.hbbell` click runs while stuck.
2. **No `HB.names` on the page** (script blocked or renamed): the panel still shows effects and demons, with chord names from the hand table's fallback. Test in Task 1: `chordName(state, null)` returns the table name.
3. **Unknown zone or no charpane** (mobile layout, last zone not in the table, zone name with ™ or a leading "The"): the target column shows `unknown for this zone`, never an error. Test in Task 2.
4. **Day rollover between fights**: the counter resets when the stored day differs. Test in Task 3.
5. **The fight-end page loaded twice** (refresh): counted once. Test in Task 3 (same `fightKey` twice).

---

### Task 1: Bell encoding, effect and demon tables

**Files:**
- Modify: `KingdomOfLoathing/iotm.js` (new section `// === Hell's Bells workshed (choice.php, whichchoice=1643) ===` before `// --- Dispatch`)
- Create: `tests/iotm-hellsbells.test.mjs` (same harness as `tests/iotm-cup13-sort.test.mjs`: rename the IIFE, return the helpers listed under Produces from all tasks)

**Interfaces:**
- Produces:
  - `HB_CHOICE = '1643'`
  - `HB_EFFECTS`: array of 16 `{ chord, effect }`, index = bells 1–4 value (bell 1 = 8, bell 2 = 4, bell 3 = 2, bell 4 = 1), values from handover table 1.1 (index 0 `{ chord: 'silence', effect: 'none' }`, 1 veiny C / Muscle substats, 2 B♭ progressive / Mysticality substats, 3 graceful B♭ / Moxie substats, 4 A♭ undiminished / all substats (small), 5 A♭ blooded / restore HP, 6 A♭ unnatural / restore MP, 7 polychromatic A♭ / restore HP and MP, 8 G miser / Meat, 9 sympathetic G / +1 familiar experience, 10 funereal G / physical damage, 11 G roasted / hot damage, 12 chilling G / cold damage, 13 haunting G / spooky damage, 14 G revolting / stench damage, 15 irredeemable G / sleaze damage)
  - `HB_DEMONS`: array of 8 `{ modifier, demon, note }`, index = bells 5–7 value (bell 5 = 4, bell 6 = 2, bell 7 = 1), from table 1.3: 0 plain / none / no replacement; 1 extra-sharp / knife-faced demon / scales to 10,000; 2 tremolo / vibrating demon / first 7 per day free, drops hot powder; 3 gaudy / collector demon / drops every other monster's drops in the zone; 4 unsteady / boozehound demon / new booze, first one per day; 5 bloated / abdominous demon / new food, first one per day; 6 muffled / overdressed demon / Hellish Leathers outfit pieces; 7 anticipatory / attentive demon / effect unknown
  - `hbDecode(state: number) → { effect: number, demon: number }` (`effect = state >> 3`, `demon = state & 7`)
  - `hbEncode(effect: number, demon: number) → number`
  - `hbClicks(current: number, target: number) → number[]`: bell indexes 0–6, left to right, whose state differs (bit `64 >> i`)
  - `hbChordName(state: number, names: string[] | null) → string`: `names[state]` with `&#9837;` → `♭` when `names` has 128 entries, else `HB_EFFECTS[effect].chord` plus `' + ' + HB_DEMONS[demon].modifier` when demon ≠ 0

- [ ] **Step 1: Write the failing tests**

```js
check('decode 64', api.hbDecode(64), { effect: 8, demon: 0 });
check('decode 1', api.hbDecode(1), { effect: 0, demon: 1 });
check('decode 127', api.hbDecode(127), { effect: 15, demon: 7 });
check('encode round trip', [0, 1, 8, 64, 77, 127].map(s => { const d = api.hbDecode(s); return api.hbEncode(d.effect, d.demon); }), [0, 1, 8, 64, 77, 127]);
check('clicks 0 -> 64', api.hbClicks(0, 64), [0]);
check('clicks 64 -> 1', api.hbClicks(64, 1), [0, 6]);
check('clicks same', api.hbClicks(77, 77), []);
check('effect 8 is Meat', api.HB_EFFECTS[8].effect, 'Meat');
check('demon 2 is vibrating', api.HB_DEMONS[2].demon, 'vibrating demon');
check('demon 7 unknown', api.HB_DEMONS[7].note, 'effect unknown');
const names = Array.from({ length: 128 }, (_, i) => 'n' + i); names[34] = 'gaudy A&#9837; undiminished';
check('name from page', api.hbChordName(34, names), 'gaudy A♭ undiminished');
check('name fallback', api.hbChordName(66, null), 'G miser + tremolo');
check('name silence', api.hbChordName(0, null), 'silence');
```

- [ ] **Step 2: Run and see it fail**

Run: `node tests/iotm-hellsbells.test.mjs`
Expected: throws (`hbDecode` is not defined in the returned object).

- [ ] **Step 3: Implement the constants and the four functions in `iotm.js`**

Comment above the tables: source (ASS Discord #iotm and the wiki draft, 2026-11-30 to 2026-12-01; numbering verified in game 2026-12-01).

- [ ] **Step 4: Run and see it pass**

Run: `node tests/iotm-hellsbells.test.mjs`
Expected: every line `PASS`, exit code 0.

---

### Task 2: Zone orders and last zone

**Files:**
- Modify: `KingdomOfLoathing/iotm.js` (Hell's Bells section)
- Modify: `tests/iotm-hellsbells.test.mjs`

**Interfaces:**
- Produces:
  - `HB_ZONE_ORDERS`: `{ [normalizedZone]: string[] }` seeded with the two orders from handover 1.2 (keys `penultimate fantasy airship`, `unusually quiet barroom brawl`)
  - `hbZoneKey(name: string) → string`: lower case, trimmed, `™`/`®` removed, a leading `the ` / `an ` / `a ` removed, runs of spaces collapsed
  - `hbTarget(zoneName: string | null, effect: number) → string | null`: `order[effect % order.length]`, or `null` when the zone is unknown or `zoneName` is empty
  - `hbLastZone(doc: Document | null) → string | null`: text of the first `a[href*="adventure.php?snarfblat="]` in the charpane document; `null` if none or on error

- [ ] **Step 1: Write the failing tests**

```js
check('zone key', api.hbZoneKey('  The Penultimate Fantasy Airship '), 'penultimate fantasy airship');
check('zone key tm', api.hbZoneKey('LavaCo™ Lamp Factory'), 'lavaco lamp factory');
check('airship 0', api.hbTarget('The Penultimate Fantasy Airship', 0), 'Burly Sidekick');
check('airship 7 wraps', api.hbTarget('The Penultimate Fantasy Airship', 7), 'Quiet Healer');
check('brawl 4', api.hbTarget('An Unusually Quiet Barroom Brawl', 4), "gangster's moll");
check('brawl 15 wraps', api.hbTarget('An Unusually Quiet Barroom Brawl', 15), 'goblin flapper');
check('unknown zone', api.hbTarget('LavaCo™ Lamp Factory', 3), null);
check('no zone', api.hbTarget(null, 3), null);
const fakeCharpane = { querySelector: s => s.includes('snarfblat') ? { textContent: 'LavaCo™ Lamp Factory' } : null };
check('last zone', api.hbLastZone(fakeCharpane), 'LavaCo™ Lamp Factory');
check('last zone none', api.hbLastZone({ querySelector: () => null }), null);
check('last zone null doc', api.hbLastZone(null), null);
```

- [ ] **Step 2: Run and see the new checks fail**

Run: `node tests/iotm-hellsbells.test.mjs`
Expected: throws on `hbZoneKey`.

- [ ] **Step 3: Implement the table and three functions**

Comment on `HB_ZONE_ORDERS`: seed from ASS Discord 2026-12-01; players keep more in a shared spreadsheet; the learner from own fights waits for a demon-fight capture (handover Q3).

- [ ] **Step 4: Run and see all pass**

Run: `node tests/iotm-hellsbells.test.mjs`
Expected: every line `PASS`.

---

### Task 3: Cooldown and demon counter state

**Files:**
- Modify: `KingdomOfLoathing/iotm.js` (Hell's Bells section)
- Modify: `tests/iotm-hellsbells.test.mjs`

**Interfaces:**
- Consumes: `kolDayStamp()` (existing, `iotm.js`), `HB_DEMONS`.
- Produces:
  - `HB_KEY = 'tm-iotm-hellsbells'`; stored shape `{ lockTurn: number|null, day: string, vibrating: number, demons: number, lastFight: string }`
  - `hbLoad() → state` / `hbSave(state)`: localStorage in try/catch; a broken or missing value reads as `{ lockTurn: null, day: '', vibrating: 0, demons: 0, lastFight: '' }`
  - `HB_COOLDOWN = 30`, `HB_FREE_VIBRATING = 7`
  - `hbCooldownLeft(lockTurn: number|null, nowTurn: number|null) → number|null`: `null` if either is null, else `max(0, 30 - (nowTurn - lockTurn))`
  - `hbIsLockInReply(text: string) → boolean`: `/You step away from the bells/i`
  - `hbDemonIndex(monsterName: string) → number`: index in `HB_DEMONS` (1–7) whose `demon` equals the trimmed lower-case name, else 0
  - `hbCountFight(state, monsterName: string, fightKey: string, day: string) → state`: new object; resets `vibrating`/`demons` to 0 when `state.day !== day`; ignores a non-demon or `fightKey === state.lastFight`; else `demons + 1`, `vibrating + 1` for index 2, `lastFight = fightKey`, `day = day`
  - `hbFightKey(html: string, monsterName: string) → string`: `monsterName + '|' + MONSTERID comment value + '|' + html.length` (the refresh of one end page gives the same key)

- [ ] **Step 1: Write the failing tests**

```js
check('cooldown fresh', api.hbCooldownLeft(100, 100), 30);
check('cooldown mid', api.hbCooldownLeft(100, 112), 18);
check('cooldown over', api.hbCooldownLeft(100, 150), 0);
check('cooldown unknown', api.hbCooldownLeft(null, 150), null);
check('lock-in reply', api.hbIsLockInReply('Results: You step away from the bells. They keep ringing'), true);
check('not lock-in', api.hbIsLockInReply('You win the fight'), false);
check('demon idx', api.hbDemonIndex(' Vibrating Demon '), 2);
check('not demon', api.hbDemonIndex('Burly Sidekick'), 0);
const s0 = { lockTurn: null, day: 'd1', vibrating: 6, demons: 10, lastFight: 'x' };
const s1 = api.hbCountFight(s0, 'vibrating demon', 'k1', 'd1');
check('count vibrating', [s1.vibrating, s1.demons], [7, 11]);
check('refresh counted once', api.hbCountFight(s1, 'vibrating demon', 'k1', 'd1').demons, 11);
check('knife counts total only', [api.hbCountFight(s1, 'knife-faced demon', 'k2', 'd1').vibrating, api.hbCountFight(s1, 'knife-faced demon', 'k2', 'd1').demons], [7, 12]);
check('rollover resets', (({ vibrating, demons, day }) => [vibrating, demons, day])(api.hbCountFight(s1, 'knife-faced demon', 'k3', 'd2')), [0, 1, 'd2']);
check('non-demon ignored', api.hbCountFight(s1, 'Burly Sidekick', 'k4', 'd1'), s1);
check('input not mutated', s0.vibrating, 6);
```

- [ ] **Step 2: Run and see the new checks fail**

Run: `node tests/iotm-hellsbells.test.mjs`
Expected: throws on `hbCooldownLeft`.

- [ ] **Step 3: Implement the constants and functions**

- [ ] **Step 4: Run and see all pass**

Run: `node tests/iotm-hellsbells.test.mjs`
Expected: every line `PASS`.

---

### Task 4: Planner panel, lock-in turn, fight counter, dispatch, docs

**Files:**
- Modify: `KingdomOfLoathing/iotm.js` (Hell's Bells section; header block; `UI_FEATURES`; dispatch)
- Modify: `README.md` (`iotm.js` row), `AGENTS.md` (an `iotm.js` Hell's Bells entry next to the Black Rose Garden one, and `tests/iotm-hellsbells.test.mjs` in the tests list), `okf/kingdom-of-loathing/hells-bells.md` (a "How the script uses it" section with the *not yet confirmed* items), the handover's section 0
- Run: `node scripts/bump-loaders.mjs` (bumps `all-in-one/kingdom-of-loathing.js`)

**Interfaces:**
- Consumes: everything from Tasks 1–3; `kolUiHidden`, `getPwd`-style frame access (`top.frames.charpane`), existing `fightOverIn`-style test (write a local `hbFightOver(html)`: `/window\.fightover\s*=\s*true/i` or `/id\s*=\s*['"]?againlink/i`, same as `auto-combat.js`).
- Produces: `initHellsBells()`, `initHellsBellsFight()`, `hbTurnsPlayed() → Promise<number|null>` (`fetch('/api.php?what=status&for=tm-iotm', { credentials: 'same-origin', cache: 'no-store' })`, `turnsplayed` as a number; `null` on any failure).

- [ ] **Step 1: `initHellsBells()`**, called on `choice.php`:
  1. If `hbIsLockInReply(body text)`: store `lockTurn` from `hbTurnsPlayed()` (keep the old value when it returns null); return.
  2. Return if `kolUiHidden('iotm', 'hellsbells')`, if `#tm-hellsbells` exists, or if no `input[name="whichchoice"][value="1643"]` or no `#hb`.
  3. Read `current = parseInt(#hb data-value)`, `stuck = data-stuck === '1'`, `names = window.HB && HB.names`, last zone from `hbLastZone(top.frames.charpane.document)` in try/catch.
  4. Insert the panel after the lock-in form's parent block (fall back to after `#hb`). Contents, in this order:
     - **Now:** chord name, `Effect: <effect>`, `Demon: <demon> (<note>)`, and the target for the current effect when known (`replaces <monster> in <zone>`).
     - **Cooldown:** `stuck` → `⏳ Bells are stuck: about N turns left` (N from `hbCooldownLeft(lockTurn, hbTurnsPlayed())`) or `⏳ Bells are stuck (turns left unknown)`; else `✓ Bells can be changed`.
     - **Today:** `Vibrating demons: V of 7 free used · Demons: D` (zeroed if `day !== kolDayStamp()`), with `(counted from fights seen by this script; not yet confirmed)`.
     - **Picker:** two `<select>`s. Effect: 16 options `"<chord> — <effect>"` plus `" — replaces <monster>"` when `hbTarget` knows the zone; a heading line says `Targets for <zone>` or `Targets: unknown for this zone`. Demon: 8 options `"<modifier> — <demon> (<note>)"`. Both preselect the current state. A `Set bells` button runs `hbClicks(pending, hbEncode(e, d))` and calls `.click()` on `#hb .hbbell` at each index, then re-reads `#hbvalue`. While `stuck`, the selects and button are `disabled` and a line says `Bells are stuck: they can't be changed now`.
     - **Pending:** after any click inside `#hb` or on `Set bells`, `setTimeout(0)` re-reads `#hbvalue` and shows `Pending: <chord>, <effect>, <demon> — press "Lock in" to keep it` when it differs from `current`.
  5. Styles: bordered box like the Rose Garden panel, `font-size:12px`, no colour-only status.

- [ ] **Step 2: `initHellsBellsFight()`**, called on `fight.php` and `adventure.php`: when `hbFightOver(html)` and `#monname` text gives `hbDemonIndex > 0`, `hbSave(hbCountFight(hbLoad(), name, hbFightKey(html, name), kolDayStamp()))`. Not gated by `kolUiHidden`.

- [ ] **Step 3: Wire up**: add the `UI_FEATURES` entry; in dispatch, `initHellsBells()` in the `choice.php` branch and `initHellsBellsFight()` in the `fight|adventure` branch. Bump `@version` to 1.43. Add a header paragraph: the planner, the counters, what is confirmed (page, numbering, 2026-12-01) and what is not (demon names on `fight.php`, `turnsplayed`, cooldown counting, the attentive demon).

- [ ] **Step 4: Verify**

Run: `node tests/iotm-hellsbells.test.mjs && node tests/iotm-cup13-sort.test.mjs && node tests/iotm-ball-refusal.test.mjs && node tests/iotm-codpiece-categories.test.mjs && node tests/kol-ui-settings.test.mjs && node --check KingdomOfLoathing/iotm.js`
Expected: all `PASS`, no syntax error.

- [ ] **Step 5: Smoke-render against the capture**

No DOM library is available, so check that every selector used (`#hb`, `#hbvalue`, `#hbsave`, `.hbbell`, `input[name="whichchoice"][value="1643"]`, `a[href*="adventure.php?snarfblat="]` in the charpane) occurs in the captured workshed and charpane HTML of `temp/hellsbells-capture.json` (entries 11 and 16). Expected: each ≥ 1.

- [ ] **Step 6: Docs and loader**: update README row, AGENTS entry, okf note, handover section 0; run `node scripts/bump-loaders.mjs` and confirm it reports bumping `all-in-one/kingdom-of-loathing.js`.

- [ ] **Step 7: Hand over for in-game test** (no commit): list what to try: open the workshed, pick an effect and a demon, `Set bells`, check the game's lock-in label, lock in, reopen.
