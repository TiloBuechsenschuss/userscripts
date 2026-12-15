---
okf: 1
title: Fallen London knowledge base
kind: index
domain: fallenlondon.com
status: current
updated: 2026-12-13
---

# Fallen London knowledge base

What we know about how Fallen London behaves, written down as structured
markdown so a script author (human or agent) does not have to re-derive it.
Every claim says how it was established, and what is still unknown is kept in
one place.

## How to read these files

- **Verified** means checked against a real capture from a logged-in account.
  The capture date and the check are given next to the claim.
- **Assumed** means it is a working guess. Nothing may depend on it silently:
  a script that relies on an assumption must check it at run time and say so
  when it fails.
- **Unknown** claims live in [open-questions.md](open-questions.md), never in
  the other files.

## Files

| File | About |
|---|---|
| [agents-tab.md](agents-tab.md) | The Agents tab (`/agents`): its markup, working and free agents, the filter, and how Choice Helper reads it. |
| [api.md](api.md) | The game's own web API: base URL, authentication, every endpoint seen, request and reply shapes. |
| [challenges.md](challenges.md) | How a challenge's shown percentage relates to your level: broad and narrow, the 10% floor, the 100% cap, and how to infer what the game does not send. |
| [choice-helper-size.md](choice-helper-size.md) | Why `choice-helper.js` is over 3 MB, what minifying would save (size, hardly any speed), and what to do if size or speed ever matters. Parked 2026-12-13. |
| [christmas.md](christmas.md) | Choice Helper's Christmas features (`christmas`, `mr-sacks`, `silas-sack`, the Christmas panel): what is badged, what is not yet, the wiki revisions read and when, assumptions, and a dated status log to extend as the season goes. |
| [equipment.md](equipment.md) | Outfit slots, items, stat bonuses, effective versus base level, and how equipping works. |
| [fl-small-mercies.md](fl-small-mercies.md) | What the source of the FL Small Mercies extension implies about the API (more endpoints, `choosebranch` replies, observing the game's own XHR traffic). All **assumed**: read from its repository at commit `0ca935a` on 2026-11-24; check the live repository before relying on it. |
| [hide-ui-settings.md](hide-ui-settings.md) | The shared show/hide switches the three Fallen London userscripts carry: storage, catalogue, categories, live teardown. |
| [outcome-page.md](outcome-page.md) | The outcome page after an action: its quality-update lines, and how The Airs of London reports a re-roll (flavour text, no number). |
| [plans-tab.md](plans-tab.md) | The Plans tab (`/plans`): its layout, the requirement icons and their wordings, and how Choice Helper reads the Airs off it. |
| [open-questions.md](open-questions.md) | What has not been captured or verified yet, and what to capture to settle it. |

## How the facts were gathered

A recorder pasted into the browser console wrapped `XMLHttpRequest` and
`fetch` on `www.fallenlondon.com` and kept, for each call to
`api.fallenlondon.com`, the method, URL, request body, status and reply body.
Request headers were **not** recorded, so no login token is in the capture.
The session then opened storylets, equipped and unequipped items, switched to
a saved outfit and back, and saved the recording to a JSON file. One further
read-only `GET /api/outfit` was made with the page's own token to learn what
the worn items are. The raw captures contain personal data (character name,
possessions) and are not committed.

That first recorder was not kept. Its successor is
[`docs/tools/fallen-london/api-recorder.js`](../../docs/tools/fallen-london/api-recorder.js)
(written 2026-11-24), which does the same and also records markup. Capture
guides for specific questions sit beside it.

## Third-party sources

**Third-party sources.** These are snapshots of someone else's project: each says the date it
was read and the commit, and **a live check against that repository is recommended** before
relying on it, since it may have changed since.

- **FL Small Mercies** (<https://github.com/lensvol/fl-small-mercies>, a Fallen London browser
  extension, MIT; read 2026-11-24 at commit `0ca935a`, committed 2026-11-06, version 3.5.0;
  check the live repo before relying on it). It makes no API calls of its own: it wraps the
  page's `XMLHttpRequest` and reads, and sometimes rewrites, the game's own API replies,
  catching the boot-time `/api/character/myself` with a `document-start` script. What it does,
  feature by feature, and what that could mean for faster data loading here:
  `docs/fl-small-mercies/reference.md`. What its source implies about the game (extra
  endpoints, `choosebranch` reply messages, page facts): `okf/fallen-london/fl-small-mercies.md`,
  all *assumed* until a capture of ours confirms it. Analysis only so far (2026-11-24): no script
  uses any of it.

## Related code

- `FallenLondon/ux-enhancers.js`: the `equipment-optimizer` feature reads all of
  this (see the section in `docs/dev/fallen-london/ux-enhancers.md`).
- `tests/ux-equipment-optimizer.test.mjs`: pins the numbers in
  [challenges.md](challenges.md) and [equipment.md](equipment.md) with values
  from the capture.
