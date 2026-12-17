// ==UserScript==
// @name         KoL IotM Menu
// @author       Tilo
// @namespace    https://github.com/TiloBuechsenschuss
// @downloadURL  https://raw.githubusercontent.com/TiloBuechsenschuss/userscripts/refs/heads/main/KingdomOfLoathing/iotm.js
// @version      1.45
// @description  Adds an "IotM" button to the icon menu with Item-of-the-Month actions.
// @match        https://www.kingdomofloathing.com/awesomemenu.php*
// @match        https://kingdomofloathing.com/awesomemenu.php*
// @match        https://www.kingdomofloathing.com/topmenu.php*
// @match        https://kingdomofloathing.com/topmenu.php*
// @match        https://www.kingdomofloathing.com/choice.php*
// @match        https://kingdomofloathing.com/choice.php*
// @match        https://www.kingdomofloathing.com/fight.php*
// @match        https://kingdomofloathing.com/fight.php*
// @match        https://www.kingdomofloathing.com/adventure.php*
// @match        https://kingdomofloathing.com/adventure.php*
// @match        https://www.kingdomofloathing.com/account.php*
// @match        https://kingdomofloathing.com/account.php*
// @grant        none

// ==/UserScript==

/*
 * KoL IotM Menu
 *
 * Adds an "IotM" button to the KoL icon menu that opens a small popup of Item-of-the-Month actions:
 *   fire the Codpiece (inventory.php?action=docodpiece), play ball at the baseball diamond
 *   (highlighted when a ball is available), drink from the Cup of 13s, and open the Allied Radio
 *   Backpack. Play Ball turns subdued once the diamond is done for the day: when it refuses a
 *   pitch, or when an adventure says so ("That's all three innings you've got in you today" or
 *   "...your arm is done for today"). Confirmed in game (2026-10-19).
 * Also highlights the worthwhile pitch buttons on the Play Ball! choice (choice.php
 *   whichchoice=1598), adds sort buttons to the Cup of 13s ingredient dropdowns (choice.php
 *   whichchoice=1601), adds a one-click request table to the Request Supply Drop choice for both
 *   the Allied Radio Backpack and the handheld Allied radio (choice.php, detected by the request
 *   field), and keeps the Eternity Codpiece decoration tools (choice.php whichchoice=1588) for
 *   setting every gem slot at once, filtering the gem list by category (including a "Mr.
 * Store items" category with an "Insert all" button that puts the four IotM gems alphabetically
 *   into slots 1-4), emptying every slot at once, and saving/loading gem setups.
 * Also draws a top-down map of the Black Rose Garden (choice.php whichchoice=1637) beside its 3D
 *   view: hedge, floor, start, your own position and facing (which follows you as you walk),
 *   a table of the things to fight or take (pending vs done) and a legend table side by side
 *   under it, and the cipher plaque letters. The game's own list of buttons that take you to
 *   each thing, which it otherwise shows only when you press Tab twice, is shown as well
 *   (confirmed on the live page, 2026-10-05), ordered free items (food, booze, spleen) first,
 *   then fights, fountains and chests (not yet confirmed on the live page). The map is kept between visits and shows when it was
 *   started; "Reset map" starts a new one. The garden changes
 *   every KoL day, and the page shows the whole new maze from the first visit, so a new
 *   garden replaces the old map by itself. One map is stored per browser, not per character.
 *   Confirmed against the live page: the map draws from an explored maze, the arrow follows
 *   movement, and the layout holds side by side at 125% zoom (2026-10-01); the whole maze is
 *   there on the first visit of a new day (2026-10-02). Not yet confirmed: Reset map and the
 *   switch to a new map when the garden changes.
 *   The same map is also offered as the separate script KingdomOfLoathing/standalone/black-rose-garden.js, for
 *   players who want it without the rest of this one.
 * Also adds a planner to the Hell's Bell Choir workshed (campground.php?action=workshed, which
 *   is choice.php whichchoice=1643): the locked-in chord with its after-combat effect, its demon
 *   and, for zones whose monster order is known, the monster the demon replaces; a picker of
 *   effect and demon whose "Set bells" button clicks the matching bells (it never locks them in:
 *   you press the game's "Lock in"); the run's 30-turn cooldown; and today's demons, with how
 *   many of the 7 free vibrating demons are used. Confirmed against a capture of the page in
 *   aftercore (2026-12-01): the page, its forms and the bell numbering (leftmost bell = 64).
 *   Not yet confirmed: the demon names on fight pages (the counts), api.php's turnsplayed and
 *   the cooldown counting in turns played, what the attentive demon does. Can be hidden from
 *   the "Userscript settings" box.
 * Each popup action, and the IotM button itself, can be hidden: account.php gets a shared
 *   "Userscript settings" box of Show checkboxes (also opened by a small gear in the menu row),
 *   kept in the browser (localStorage), not per character. Meant for IotMs you do not own.
 *   Confirmed against the live page (2026-10-01).
 */

(function () {
  'use strict';

  // --- BEGIN tm-kol-ui-settings (keep byte-identical across scripts) ---
  // Shared "hide this piece of UI" switches, co-owned by every KoL script that carries this
  // block (iotm.js, quest-helper.js). Each script has its own copy, so the settings panel
  // and the menu gear are created by whichever runs first and found by id by the rest.
  // Only HIDDEN features are stored ({ "<scriptId>.<featureId>": true }), so a feature
  // added later is shown by default. Storage trouble reads as "everything shown".
  const KOL_UI_KEY = 'tm-kol-hidden-ui';

  function kolUiLoad() {
    try {
      const o = JSON.parse(localStorage.getItem(KOL_UI_KEY) || '{}');
      return o && typeof o === 'object' && !Array.isArray(o) ? o : {};
    } catch (e) {
      return {};
    }
  }

  function kolUiHidden(scriptId, featureId) {
    return kolUiLoad()[scriptId + '.' + featureId] === true;
  }

  // Read-modify-write on a fresh read, so two scripts toggling never clobber each other.
  function kolUiSetHidden(scriptId, featureId, hidden) {
    const o = kolUiLoad();
    const k = scriptId + '.' + featureId;
    if (hidden) o[k] = true; else delete o[k];
    try {
      localStorage.setItem(KOL_UI_KEY, JSON.stringify(o));
    } catch (e) { /* storage blocked: the switch just does not stick */ }
  }

  // Fires in every OTHER same-origin frame when a switch is flipped (never in the one that
  // flipped it), which is what lets the menu and charpane react to account.php live.
  function kolUiOnChange(fn) {
    window.addEventListener('storage', function (e) {
      if (e.key === KOL_UI_KEY || e.key === null) fn();
    });
  }

  // account.php: one shared panel, one fieldset per script, sorted by scriptId so the
  // order does not depend on which script loaded first. `features` is [{ id, label }].
  function kolUiSettingsSection(scriptId, title, features) {
    if (!document.body) return;
    let panel = document.getElementById('tm-kol-settings');
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'tm-kol-settings';
      panel.style.cssText = [
        'margin:8px auto', 'padding:6px 10px', 'max-width:480px', 'border:1px solid #888',
        'background:#f5f5ff', 'font-family:arial,sans-serif', 'font-size:12px', 'text-align:left'
      ].join(';');
      const head = document.createElement('div');
      head.textContent = 'Userscript settings';
      head.style.cssText = 'font-weight:bold;margin-bottom:4px';
      panel.appendChild(head);
      // Last thing on the page, below KoL's own settings. The menu gear links to
      // account.php#tm-kol-settings; the box did not exist when the browser handled that
      // hash, so scroll to it ourselves, and again once the page has finished loading.
      document.body.appendChild(panel);
      if (location.hash === '#tm-kol-settings') {
        panel.scrollIntoView();
        window.addEventListener('load', function () { panel.scrollIntoView(); });
      }
    }
    if (panel.querySelector('fieldset[data-tm-script="' + scriptId + '"]')) return;

    const set = document.createElement('fieldset');
    set.setAttribute('data-tm-script', scriptId);
    set.style.cssText = 'margin:4px 0;padding:4px 8px';
    const legend = document.createElement('legend');
    legend.textContent = title;
    set.appendChild(legend);
    features.forEach(function (f) {
      const label = document.createElement('label');
      label.style.cssText = 'display:block;cursor:pointer';
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.checked = !kolUiHidden(scriptId, f.id);
      box.addEventListener('change', function () {
        kolUiSetHidden(scriptId, f.id, !box.checked);
      });
      label.appendChild(box);
      label.appendChild(document.createTextNode(' Show ' + f.label));
      set.appendChild(label);
    });

    let before = null;
    panel.querySelectorAll('fieldset').forEach(function (o) {
      if (!before && o.getAttribute('data-tm-script') > scriptId) before = o;
    });
    panel.insertBefore(set, before);
  }

  // Menu frame: a small gear that opens the panel in the mainpane. Never itself hideable --
  // it is the way back to the switches.
  function kolUiSettingsGear() {
    if (document.getElementById('tm-kol-settings-btn')) return;
    const btn = document.createElement('button');
    btn.id = 'tm-kol-settings-btn';
    btn.type = 'button';
    btn.textContent = '⚙';
    btn.title = 'Userscript settings (account.php)';
    btn.style.cssText = [
      'padding:1px 4px', 'height:22px', 'line-height:1', 'font-size:12px', 'cursor:pointer',
      'white-space:nowrap', 'background-color:white', 'order:3'
    ].join(';');
    btn.addEventListener('click', function () {
      window.open('/account.php#tm-kol-settings', 'mainpane');
    });

    const row = getButtonRow();
    if (row) {
      row.appendChild(btn);
      return;
    }
    // Text-mode topmenu: after the last of our buttons, else after the plain "edit" link.
    const prev = document.getElementById('tm-iotm-btn') || document.getElementById('tm-checklist-btn');
    if (prev) {
      prev.insertAdjacentElement('afterend', btn);
      return;
    }
    for (const a of document.querySelectorAll('a')) {
      if (a.textContent.trim().toLowerCase().replace(/^\[|\]$/g, '') === 'edit') {
        a.insertAdjacentElement('afterend', btn);
        return;
      }
    }
    if (document.body) document.body.insertBefore(btn, document.body.firstChild);
  }
  // --- END tm-kol-ui-settings ---

  // --- Configuration ---------------------------------------------------
  // Eternity Codpiece item icon, inlined as a data URI so it needs no network
  // fetch (and isn't subject to a page CSP blocking external hosts). The source
  // GIF is kept in the repo at assets/eternitycod.gif for reference; this is its
  // base64. Used as the Codpiece action's face in the popup.
  const CODPIECE_ICON =
    'data:image/gif;base64,R0lGODlhHgAeAIMAAAAAAAgICBQUFCEhITExMU5OTnNzc5ycnL2' +
    '9vc7OztbW1t7e3ufn5+/v7/f39////yH5BAAAAP8ALAAAAAAeAB4AAAT/8MlJq7046827/2Ao' +
    'juRzGInkWAXBaMrxOgIQEINgGIekAACBYtJIHI4DYOGBCB4KwCggOQUYGgdCLRrYMgiAXlPAS' +
    'CAMVEVAeoMCEA/wolZAQAWV1gM6MCAaDw1ACAtJCCdbAAQNBQJwA0tqAgsGAVdrUnAPCQZQBQ' +
    'dABAtWEgZWUAE/UwV1FaYHCjU8bz42TwgJQCkXpgUrElALE1A9DqAAuxYMdC8MAUsTY41AAoA' +
    'YYLZQQw0vuVIA0BgHieBMNQcN2M/oG8ZUPabluQEvIKBwCQMDmmsi9xdJrH1gAE5gDDADRhwY' +
    'cENLFEckFhTApAPBrxIOuF0swbGjx48fAiIAADs=';

  // Baseball diamond and Cup of 13s item icons, inlined as data URIs for the
  // same reason as the codpiece icon above (no network fetch, CSP-proof). The
  // source PNGs are kept in the repo at assets/baseball.png and
  // assets/cupof13s.png for reference; these are their base64.
  const BALL_ICON =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB4AAAAeCAYAAAA7MK6iAAAAAXNS' +
    'R0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAI8SURBVEhLnZ' +
    'fNjQIxDEbnyJECaIRGaIR2aIMjDVACDXDkyDGrF+khb7Azs/tJ1kDi+PNfJpml/QHv97u9Xq/2' +
    'fD673O/3drvd2vV6befzuZ1Op/5kbA3LODDi8Xi0w+HQdrtdl2VZVmW/3/d1M0yJiQjSaJT/RK' +
    'YQIXK5XLrwWz2yUqEkJn1EiAEcQNaiEJLjGOXJkBLjOQuPx2N3YCsp9bfukGIDJzJ8EUtKpJDF' +
    'JpqRo4cOgj7/cbwi/0VMdJFUkC4NZnBeHdNrY2KTgCI+xHhINyIZAUYwTDpHOJdlZIxcpzpxnC' +
    'TqDKYy61RLUTUS49bcoDrxrBaiIiYDszII5mPKOzHpZTBLlaiIre9sLUiJbYDZ4qrGa40nWO/e' +
    'Bp3Y/GOgwqyOzo1ORTD3ReybpmqstTpahriVRqDzZ2LTPNY3Qp3KuTTVM+K1aCNmDk6JsxrPjI' +
    '0gzVW9p8RZVFujFdVbzBqzg3CwE3swjKneulUiKmIAB0fth9jNPRI7V22jEfZDVRo4kB49A55K' +
    '4wkCtmwVgJ5OZtHGmwnoxG7u8TgUGuQJAfpKJKzKYmCcCWbicyx61eG9nXW3kVeiUyMIxOM2Bv' +
    'UhBixGAQeyepNqjGMAXYTfjGVlYM5zYLT3ixjgvZFnad8KnJE0O26/iEG8Ao0vgi2IkWYNC1Ji' +
    '4N6eXVEjcJY1PGflEiVxvK7QjV7c42Wecb8y3KNmKuvuiJIYQO61KBM/a4gQMnSRLb0xJQY0iZ' +
    '8mPO1i9/N/8QOomu135/fVUgAAAABJRU5ErkJggg==';

  const CUP13_ICON =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB4AAAAeCAYAAAA7MK6iAAAAAXNS' +
    'R0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAIFSURBVEhLrZ' +
    'e7rcJAEEUdUgANuADKoBkqohlaICQkJSQk3KeDdNBotD/zuNLIi9eeO/81S/knXq9Xud/v5fF45' +
    'K0ulnyjBQgul0s5nU5vOR6PZV3XstvtyrIsb2HNPfbO53N5Pp9ZzQdD4uv1+iba7/cfAgTlGhA' +
    'lPnc4HLK6D5rEhA/FUQle3G63rieAsOM57xGlGqrEeKnlkPObUHOFXE8xJopR4BnWvM+6hioxS' +
    'nwJ62uhnpVNHmsthIbsG6HYWmmpEhPSrGRWIDMNRKmFKjEwtLllsthC5pbig5j7X1W1FW2eUUi' +
    '+ENZEhXUsNoyNRnK/hSYxCrNnUbLnkOKhRmh0C01i2sfqzsPC6YViBM8tItYa1yos0CQGeo0BG' +
    'DICKTAaPW9BlxgYNgqoN3/11AiNMCRmdBpyxYOAcNs27nG/ZVzEkFjEuV0TvaXaZzBNjCd4Gtv' +
    'I9qLduM7kVkwTewi04LTr9W7ENDGeEE4qtwZT8XNiCsbxaQ8T4nhus8fvGUwTA8hzhSsY1ToCa' +
    '9hEDCwivKONbKXZohKbiZ1mXJlmhHtLbsUm4hhqc+lMJwKzPQymiVEaP4nynkeikRhhSIxS5zX' +
    'S6mXbjWcwIhuXMSQ2p5L2vIljdZTzITHFE72B3PPXLxP2Y5vZ4z0MiQVkUXntK4T92V6eJgbx/' +
    '5Oz2ym2paLBH92CFUryT2pEAAAAAElFTkSuQmCC';

  // Allied Radio Backpack item icon, inlined as a data URI for the same reason
  // as the icons above (no network fetch, CSP-proof). The source PNG is kept in
  // the repo at assets/radiobackpack.png for reference; this is its base64.
  const RADIO_BACKPACK_ICON =
    'data:image/png;base64,' +
    'iVBORw0KGgoAAAANSUhEUgAAAB4AAAAeCAYAAAA7MK6iAAAAAXNSR0IArs4c' +
    '6QAAAARnQU1BAACxjwv8YQUAAAAJcEhZcwAADsMAAA7DAcdvqGQAAAJeSURB' +
    'VEhLtZa7jQJBEETXJAASIAgSIRHSIRlSwMTExcTE3NNb6aHaZmc/ElfS6LiZ' +
    '7q7+Te90/Qxer1fd+hm6upE4nU795XKp2wOez2f/eDz69/tdjz7A8ZZMk/h+' +
    'v/e73W4gv91un30Ij8dj33XdsPb7fX+9Xke6yKfM4XAY7CUmic/n80cJcv4X' +
    'OIIhMgEB/yOnYfZwBmJkcIrf6OC0mCRGGSUM8tdUYZy9jJAziHQORyDK/iDd' +
    'BJBlmyRGAEEjNtUQ4nmFWSCilE/gTGZukhgPTXcaIWIIarMoi8OWASezrjqn' +
    '7iQxQBFjpgyFbLhcGDQ79obL9OIcJRGLxKSIlUbdS3IMQ8LCWfuBM2DtRZOY' +
    'FFdinNkyVIhwMzGNAjFpRAniLaA0XkU7XydAkxjhrOFWYhrUGpMlfi92dQIH' +
    'UMg0Aa8WZzgHUT2HzPJko4EmMcJ2orVOOGBq99ZzHFodMYJEYVfWxgBrielu' +
    '+2WWGAWj9MJLTNpQNvVJTA8g7y3QBsQ60Uy1MzWNQWb07lVSll2rkw6V/Jrl' +
    'VRwRO/pYKOq104q7TQYwUKdUXpW0ZbSZZjAilohlN/ptTcNOpVy1xpkl7NbB' +
    'MyJOQykIcfU46+2QSCRxdQo0ifPLkt/btTDVLb0RsQ2hl0SRg2ILJG5hdJJ3' +
    'k+bJmv8rMcirgrLO1AfdErxSLXwRc++MlAaTOB9qS/AJVKdd4osY+NIgYroz' +
    'Xw5r4AdirjyTxCBH51biqRFZ0SQWTjCiwBDLsWgd6yJbrPqITywS5yDIbncu' +
    '58qBMkcKFom5y0RJxM7qX+APITvhw4H8XiQAAAAASUVORK5CYII=';

  // Face for the IotM menu button itself. Source GIF kept at assets/mracc.gif.
  const IOTM_ICON =
    'data:image/gif;base64,R0lGODlhHgAeAKIAAAgICDU1NW9vb7W1tdbW1ufn5/f39////yH5' +
    'BAAAAAAALAAAAAAeAB4AAAPHeLrc/jDK6Qy9pwgRBp4CIAKC9T3hQASAdzbG0B6y8DoEOYTdU' +
    'NwKzUjE6tyEAgLtZ0idmgElKvC7QKuLHcFgCNgunEJzYCmMlDKppNAx5Fqxkaf7XZgYuZ8MQH' +
    '3PDjkuEXkZI1w8ahsTMhZNJAcGBSoMHIsAVZF3DpUSXYIOkiYhmg8DAXeTGSwunBFcfwchG0V' +
    'SXhemVQQcAR1VaRdsJQpcw0G8HysCBVgLK1Enzr1lPJ8YMbu8vKlABQQD3yqkQHbj5eYRCQA7';

  // If true, an action's result page is shown in the mainpane.
  // If false, the request fires silently in the background.
  const SHOW_RESULT_IN_MAINPANE = true;

  // Baseball diamond: plays ball. (firePath appends the pwd hash.)
  const BASEBALL_URL = '/inventory.php?action=pball';
  // The Baseball Diamond item description lists the current team; a full team of
  // this many players means an inning can be played (button gets highlighted).
  const BASEBALL_DESC_URL = '/desc_item.php?whichitem=229573660';
  const BASEBALL_FULL_TEAM = 9;

  // Cup of 13s: drinks from it. (firePath appends the pwd hash.)
  const CUP13_URL = '/inventory.php?action=cupof13s';
  // ----------------------------------------------------------------------

  // === pwd hash discovery (frameset-aware) =============================
  function getPwd() {
    // 1. awesomemenu has hidden <input name="pwd"> fields in its config forms.
    const inp = document.querySelector('input[name="pwd"]');
    if (inp && inp.value) return inp.value;

    // 2. Page globals (`pwdhash` or `pwd`), if defined globally.
    if (typeof window.pwdhash === 'string' && window.pwdhash.length > 0) {
      return window.pwdhash;
    }
    if (typeof window.pwd === 'string' && window.pwd.length > 0) {
      return window.pwd;
    }

    // 3. Any link in this frame carrying pwd=
    const link = document.querySelector('a[href*="pwd="]');
    if (link) {
      const m = link.getAttribute('href').match(/[?&]pwd=([0-9a-fA-F]+)/);
      if (m) return m[1];
    }

    // 4. The charpane usually defines pwdhash.
    try {
      const cp = top.frames['charpane'];
      if (cp && typeof cp.pwdhash === 'string' && cp.pwdhash.length > 0) {
        return cp.pwdhash;
      }
    } catch (e) { /* ignore */ }

    // 5. Inline script text (matches e.g. `var pwd = "...";`).
    const m2 = document.documentElement.innerHTML.match(
      /pwd(?:hash)?\s*=\s*["']([0-9a-fA-F]+)["']/
    );
    return m2 ? m2[1] : null;
  }

  // Append the pwd hash to a path, or null if it can't be found.
  function withPwd(path) {
    const pwd = getPwd();
    if (!pwd) return null;
    const sep = path.indexOf('?') === -1 ? '?' : '&';
    return path + sep + 'pwd=' + pwd;
  }

  // Navigate the mainpane to a URL (frameset), falling back to a silent
  // background fetch when SHOW_RESULT_IN_MAINPANE is off or the frame is
  // unreachable.
  function goMainpane(url) {
    if (SHOW_RESULT_IN_MAINPANE) {
      try {
        top.frames['mainpane'].location.href = url;
        return;
      } catch (e) {
        console.warn('IotM menu: could not navigate mainpane, ' +
                     'falling back to background request.', e);
      }
    }
    fetch(url, { credentials: 'same-origin' })
      .then(function (res) {
        console.log('IotM action sent, HTTP ' + res.status);
      })
      .catch(function (err) {
        console.error('IotM action failed:', err);
      });
  }

  // Fire a pwd-gated action path (append pwd, then navigate/fetch). Shared by
  // the popup actions below.
  function firePath(path) {
    const url = withPwd(path);
    if (!url) {
      alert('IotM menu: could not determine pwd hash.');
      return;
    }
    goMainpane(url);
  }

  // === IotM actions (the popup contents) ===============================
  // Each entry renders one button in the popup. `run()` performs the action;
  // optional `icon` shows an image face (else the label text); optional
  // `highlightState()` returns a highlight kind ('ready' | 'spent') -- or a
  // Promise of one -- to draw attention to the button (else null for none).

  // Resolve true when a full baseball team is assembled (an inning can be
  // played). The item description page lists the current team as
  // <li data-monster-id> entries; a team of BASEBALL_FULL_TEAM can play. The
  // fetch is credentialed (same-origin) so the logged-in session returns the
  // real description; any failure resolves false (leaves the button un-lit).
  function ballCanBePlayed() {
    return fetch(BASEBALL_DESC_URL, { credentials: 'same-origin' })
      .then(function (res) { return res.ok ? res.text() : ''; })
      .then(function (html) {
        if (!html) return false;
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const players = doc.querySelectorAll(
          '#description li[data-monster-id]');
        return players.length >= BASEBALL_FULL_TEAM;
      })
      .catch(function (e) {
        console.warn('IotM menu: baseball team check failed', e);
        return false;
      });
  }

  // --- Baseball "spent for the day" tracking ---------------------------
  // The diamond allows a limited number of innings per day. There's no reliable
  // page flag for it, so we detect the refusal message when a pitch is rejected
  // (see playBall) and remember it for the rest of the KoL day in localStorage.
  const BALL_SPENT_KEY = 'tm-iotm-ball-spent';
  // Adventures say it too: the last inning ends with "That's all three innings
  // you've got in you today", and recruiting a foe after the arm is spent says
  // "your arm is done for today" (see initBallDoneSniff).
  const BALL_EXHAUSTED_RE = new RegExp([
    'already pitched .*innings today',
    'blow out your shoulder',
    'innings you.ve got in you today',
    'your arm is done for today'
  ].join('|'), 'i');
  // The opposite signal: the diamond refuses because the team is short ("You
  // need to recruit 3 more foes to play baseball"), which the server only says
  // when innings are still left today. Seeing it proves a stored "spent" flag is
  // stale (a mis-sniffed refusal, or a rollover the day stamp missed), so it
  // clears the flag rather than setting it.
  const BALL_PLAYABLE_RE = /need to recruit|recruit \d+ more/i;

  // A day stamp that rolls at KoL's ~3:30am Pacific reset: shift "now" back by
  // that offset and take the resulting calendar date, so the flag self-clears
  // at rollover rather than local midnight.
  function kolDayStamp() {
    const now = Date.now();
    // Pacific is UTC-8/-7; approximate rollover as UTC-11 so ~3:30am PT lands on
    // the date boundary regardless of DST. Good enough for a daily self-clear.
    const shifted = new Date(now - 11 * 3600 * 1000);
    return shifted.getUTCFullYear() + '-' + (shifted.getUTCMonth() + 1) + '-' +
      shifted.getUTCDate();
  }
  function ballExhaustedToday() {
    try { return localStorage.getItem(BALL_SPENT_KEY) === kolDayStamp(); }
    catch (e) { return false; }
  }
  function markBallExhaustedToday() {
    try { localStorage.setItem(BALL_SPENT_KEY, kolDayStamp()); }
    catch (e) { /* storage unavailable */ }
  }
  function clearBallExhausted() {
    try { localStorage.removeItem(BALL_SPENT_KEY); }
    catch (e) { /* storage unavailable */ }
  }

  // Fold one Play Ball response into the spent flag: the daily-limit refusal
  // sets it, the "recruit more foes" refusal clears it, anything else (a played
  // inning, an unrelated page) leaves it alone. Returns true once the text was
  // conclusive, so the poller can stop watching.
  function applyBallResultText(txt) {
    if (BALL_EXHAUSTED_RE.test(txt)) {
      markBallExhaustedToday();
      return true;
    }
    if (BALL_PLAYABLE_RE.test(txt)) {
      clearBallExhausted();
      return true;
    }
    return false;
  }

  // Play an inning: fire once, show the result in the mainpane, and sniff the
  // response for the "already pitched N innings" refusal to mark the diamond
  // spent for the day. Firing exactly once matters -- a successful pitch
  // consumes a daily inning -- so we never re-request to read the result.
  function playBall() {
    const url = withPwd(BASEBALL_URL);
    if (!url) {
      alert('IotM menu: could not determine pwd hash.');
      return;
    }
    let mp = null;
    try { mp = top.frames['mainpane']; } catch (e) { mp = null; }
    if (SHOW_RESULT_IN_MAINPANE && mp) {
      try {
        mp.location.href = url;
        sniffBallResult();   // watch the resulting page for the refusal message
        return;
      } catch (e) {
        console.warn('IotM menu: could not navigate mainpane for Play Ball.', e);
      }
    }
    // Background fallback (no visible result): fetch, sniff, done.
    fetch(url, { credentials: 'same-origin' })
      .then(function (res) { return res.ok ? res.text() : ''; })
      .then(function (html) {
        applyBallResultText(html);
      })
      .catch(function (err) { console.error('IotM Play Ball failed:', err); });
  }

  // Poll the mainpane document for the daily-limit refusal after a Play Ball
  // navigation. A `load` listener is unreliable here: assigning
  // mainpane.location replaces its window, discarding any listener attached to
  // it, so it'd never fire. Re-reading top.frames['mainpane'].document each tick
  // sidesteps that -- the WindowProxy always resolves to the current document.
  // Stops as soon as the message is seen, or after a few seconds.
  function sniffBallResult() {
    let tries = 0;
    const timer = setInterval(function () {
      tries++;
      let txt = '';
      try {
        const mp = top.frames['mainpane'];
        if (mp && mp.document && mp.document.body) {
          txt = mp.document.body.textContent || '';
        }
      } catch (e) { /* cross-frame not ready yet */ }
      if (applyBallResultText(txt)) {
        clearInterval(timer);
      } else if (tries >= 25) {   // ~5s at 200ms
        clearInterval(timer);
      }
    }, 200);
  }

  // Adventure pages (choice, fight, adventure) can announce the diamond is done
  // for the day without the Play Ball button being pressed: after the third
  // inning, or when a foe is recruited once the arm is spent. Read the page
  // once and fold it into the spent flag like a Play Ball response.
  function initBallDoneSniff() {
    if (!document.body) return;
    applyBallResultText(document.body.textContent || '');
  }

  // Baseball button highlight: 'spent' (subdued) once exhausted for the day,
  // else 'ready' (strong) when a full team can play, else none. Exhaustion is a
  // synchronous localStorage check and takes precedence over the async team
  // check so a spent diamond never shows the strong "go play" highlight.
  function baseballHighlight() {
    if (ballExhaustedToday()) return 'spent';
    return ballCanBePlayed().then(function (ok) { return ok ? 'ready' : null; });
  }

  const ACTIONS = [
    {
      key: 'codpiece',
      label: 'Codpiece',
      title: 'Codpiece (inventory.php?action=docodpiece)',
      icon: CODPIECE_ICON,
      run: function () { firePath('/inventory.php?action=docodpiece'); }
    },
    {
      key: 'baseball',
      label: 'Play Ball',
      title: 'Play ball at the baseball diamond',
      icon: BALL_ICON,
      run: playBall,
      highlightState: baseballHighlight
    },
    {
      key: 'cup13',
      label: 'Cup of 13s',
      title: 'Drink from the Cup of 13s',
      icon: CUP13_ICON,
      run: function () { firePath(CUP13_URL); }
    },
    {
      key: 'radiobackpack',
      label: 'Radio Backpack',
      title: 'Allied Radio Backpack',
      icon: RADIO_BACKPACK_ICON,
      run: function () { firePath('/inventory.php?action=requestdrop'); }
    }
  ];

  // === IotM button + popup UI ==========================================

  // Restore a compact text-label look (used as the icon's fallback / for the
  // main IotM button).
  function styleAsTextButton(btn) {
    btn.style.cssText = [
      'padding:0 4px',
      'font-size:9px',
      'font-family:arial',
      'height:14px',
      'line-height:12px',
      'cursor:pointer',
      'white-space:nowrap'
    ].join(';');
  }

  // Draw attention to an action button. `kind` picks the treatment:
  //   'spent' -- subdued/muted (e.g. the diamond is used up for the day)
  //   'ready' (default) -- strong, hard-to-miss (e.g. a ball is ready to play)
  function highlightButton(btn, kind) {
    if (kind === 'spent') {
      btn.style.borderColor = '#8a97a8';
      btn.style.background = '#e9edf2';
      btn.style.color = '#556';
      btn.style.boxShadow = 'none';
      btn.style.fontWeight = 'normal';
      btn.style.opacity = '0.85';
      return;
    }
    // 'ready': bright green with a bold glow -- much stronger than the old
    // subtle yellow.
    btn.style.borderColor = '#1f9d1f';
    btn.style.background = '#b8f5b0';
    btn.style.color = '#0a3d0a';
    btn.style.boxShadow = '0 0 7px 2px #2ecc40';
    btn.style.fontWeight = 'bold';
  }

  // Build one action button for inside the popup. `d` is the document the popup
  // lives in (the mainpane frame; see openPopup), so create nodes there.
  function makeActionButton(action, d) {
    const btn = d.createElement('button');
    btn.type = 'button';
    btn.title = action.title || action.label;
    btn.style.cssText = [
      'display:inline-flex',
      'align-items:center',
      'gap:4px',
      'padding:2px 6px',
      'font-size:10px',
      'font-family:arial',
      'cursor:pointer',
      'white-space:nowrap',
      'background:white',
      'border:1px solid #999',
      'border-radius:3px'
    ].join(';');

    if (action.icon) {
      const img = d.createElement('img');
      img.src = action.icon;
      img.alt = action.label;
      img.width = 16;
      img.height = 16;
      img.style.display = 'block';
      btn.appendChild(img);
    }
    const span = d.createElement('span');
    span.textContent = action.label;
    btn.appendChild(span);

    // Highlight per the action's state. `highlightState` returns a kind
    // ('ready' | 'spent'), null for none, or a Promise of one (the baseball
    // check fetches the item description). Apply synchronously or once resolved.
    // The popup is rebuilt each open, so this re-checks freshly every time.
    if (typeof action.highlightState === 'function') {
      const st = action.highlightState();
      if (st && typeof st.then === 'function') {
        st.then(function (kind) { if (kind) highlightButton(btn, kind); })
          .catch(function () { /* leave un-highlighted */ });
      } else if (st) {
        highlightButton(btn, st);
      }
    }

    btn.addEventListener('click', function () {
      closePopup();
      try {
        action.run();
      } catch (e) {
        console.error('IotM action "' + action.key + '" failed:', e);
      }
    });
    return btn;
  }

  // Module-level popup teardown handle (removes listeners + node).
  let popupCleanup = null;

  function closePopup() {
    if (popupCleanup) {
      popupCleanup();
      popupCleanup = null;
    }
  }

  // Pick a document to render the popup into. This menu frame is only a thin
  // bar, so a stacked popup overflowing it gets clipped by the frame boundary
  // (and hidden behind the mainpane frame). Render into the mainpane document
  // instead -- a roomy, normal document -- overlaid with position:fixed. Falls
  // back to this frame's own document if mainpane is unreachable.
  function popupDoc() {
    try {
      const mp = top.frames['mainpane'];
      if (mp && mp.document && mp.document.body) return mp.document;
    } catch (e) { /* cross-frame access failed; fall back */ }
    return document.body ? document : null;
  }

  function openPopup(anchorBtn) {
    closePopup();

    const d = popupDoc();
    if (!d) return;

    const pop = d.createElement('div');
    pop.id = 'tm-iotm-popup';
    pop.style.cssText = [
      'position:fixed',
      'z-index:99999',
      'display:flex',
      'flex-direction:column',
      'gap:3px',
      'padding:5px',
      'background:#f5f5ff',
      'border:1px solid blue',
      'border-radius:3px',
      'box-shadow:0 2px 6px rgba(0,0,0,0.3)'
    ].join(';');

    let shown = 0;
    ACTIONS.forEach(function (a) {
      if (kolUiHidden('iotm', a.key)) return;
      pop.appendChild(makeActionButton(a, d));
      shown++;
    });
    if (!shown) {
      const none = d.createElement('div');
      none.textContent = 'All actions hidden — see account.php';
      none.style.cssText = 'font:10px arial;white-space:nowrap';
      pop.appendChild(none);
    }

    d.body.appendChild(pop);

    // Open to the LEFT of the IotM button. The button lives in the menu bar
    // above the mainpane; both share the window's left origin, so the button's
    // x maps across. Place the popup's right edge just left of the button and
    // pin it near the top of the mainpane (the button sits just above it).
    // Clamp to the mainpane's left edge so it never spills off-screen.
    const r = anchorBtn.getBoundingClientRect();
    const popW = pop.offsetWidth;
    let left = r.left - popW - 4;
    if (left < 2) left = 2;
    pop.style.left = left + 'px';
    pop.style.top = '4px';

    // Close on outside click or Escape. The popup is in the mainpane document
    // but the anchor button is in this (menu) one, so watch both.
    function onDocClick(e) {
      if (pop.contains(e.target) || anchorBtn.contains(e.target)) return;
      closePopup();
    }
    function onKey(e) {
      if (e.key === 'Escape') closePopup();
    }
    const docs = d === document ? [document] : [d, document];
    // Defer binding the click handler so the opening click doesn't immediately
    // close the popup.
    setTimeout(function () {
      docs.forEach(function (doc) {
        doc.addEventListener('mousedown', onDocClick, true);
      });
    }, 0);
    docs.forEach(function (doc) {
      doc.addEventListener('keydown', onKey, true);
    });

    popupCleanup = function () {
      docs.forEach(function (doc) {
        doc.removeEventListener('mousedown', onDocClick, true);
        doc.removeEventListener('keydown', onKey, true);
      });
      if (pop.parentNode) pop.parentNode.removeChild(pop);
    };
  }

  // Restore a compact text-label look, used if the IotM icon can't render.
  function styleAsTextButton(btn) {
    btn.style.cssText = [
      'padding:0 4px',
      'font-size:9px',
      'font-family:arial',
      'height:14px',
      'line-height:12px',
      'cursor:pointer',
      'white-space:nowrap'
    ].join(';');
  }

  function makeIotmButton() {
    const btn = document.createElement('button');
    btn.id = 'tm-iotm-btn';
    btn.type = 'button';
    btn.title = 'IotM actions';
    btn.style.cssText = [
      'padding:1px 2px',
      'height:22px',
      'line-height:0',
      'cursor:pointer',
      'white-space:nowrap',
      'display:inline-flex',
      'align-items:center'
    ].join(';');

    const img = document.createElement('img');
    img.src = IOTM_ICON;
    img.alt = 'IotM';
    img.width = 18;
    img.height = 18;
    img.style.display = 'block';
    // If the icon can't load, drop back to a plain text label so the button is
    // never blank.
    img.addEventListener('error', function () {
      if (img.parentNode === btn) btn.removeChild(img);
      btn.textContent = 'IotM';
      styleAsTextButton(btn);
    });
    btn.appendChild(img);

    btn.addEventListener('click', function () {
      // Toggle: a second click on the button closes an open popup.
      if (popupCleanup) {
        closePopup();
      } else {
        openPopup(btn);
      }
    });
    return btn;
  }

  // Shared button row under the edit icon. The IotM and daily-checklist scripts
  // each install independently, so they cooperate through a single
  // absolutely-positioned flex container (created by whichever runs first) and
  // claim their slot with CSS `order` -- making the left-to-right arrangement
  // independent of DOM insertion order / which script loads first. Two scripts
  // use it (checklist 1, IotM 2), which is what the strip has room for: Auto and
  // Mer-kin moved to the charpane when a fourth button ran off the right edge of
  // the menu frame. Returns the row, or null in text-mode topmenu where
  // #fixedawesome is absent.
  function getButtonRow() {
    let row = document.getElementById('tm-kol-menu-btns');
    if (row) return row;
    const fixed = document.getElementById('fixedawesome');
    const editLink = document.querySelector('#fixedawesome a.config');
    if (!fixed || !editLink) return null;
    // #fixedawesome is position:absolute, so an absolutely positioned child is
    // placed relative to it without disturbing the inline row of icons. The
    // edit icon is 30px tall; hang the row just below it, left-aligned with it.
    row = document.createElement('div');
    row.id = 'tm-kol-menu-btns';
    row.style.cssText = [
      'position:absolute',
      'top:31px',
      'left:' + Math.max(0, editLink.offsetLeft) + 'px',
      'z-index:3',
      'display:flex',
      'gap:3px',
      'align-items:flex-start'
    ].join(';');
    fixed.appendChild(row);
    return row;
  }

  function addButton() {
    if (document.getElementById('tm-iotm-btn')) return;
    if (kolUiHidden('iotm', 'button')) return;

    const btn = makeIotmButton();
    const row = getButtonRow();
    if (row) {
      // Sit to the right of the checklist button (order 1) when both load.
      btn.style.order = '2';       // right of the checklist (1)
      btn.style.backgroundColor = 'white';
      row.appendChild(btn);
      return;
    }

    // Text-mode topmenu fallback: place after the checklist button if it's
    // already there (keeping IotM to its right), else after a plain "edit" link.
    const cl = document.getElementById('tm-checklist-btn');
    if (cl) {
      cl.insertAdjacentElement('afterend', btn);
      return;
    }
    const links = document.querySelectorAll('a');
    for (const a of links) {
      const t = a.textContent.trim().toLowerCase().replace(/^\[|\]$/g, '');
      if (t === 'edit') {
        a.insertAdjacentElement('afterend', btn);
        return;
      }
    }

    console.warn('IotM menu: no anchor point found, ' +
                 'placing button at top of frame.');
    document.body.insertBefore(btn, document.body.firstChild);
  }

  // === Decoration screen (choice.php, whichchoice=1588) ================
  // Adds a panel that can set every gem slot to one chosen gem in a single
  // click, and save / load named gem setups in localStorage.

  const WHICHCHOICE = '1588';
  const SETUPS_KEY = 'tm-codpiece-setups';
  // The choice option that mounts a gem in a slot. It's the only option value
  // this script assumes; the remove option is read off the page (collectSlots).
  const REPLACE_OPTION = '1';

  // The Mr. Store gems (Items of the Month) that fit the codpiece, in ascending
  // alphabetical order by item name -- the order "Insert all" pours them into
  // slots 1-4. Each `test` matches either the item name or the enchantment KoL
  // renders for it, so the bucket holds whichever of the two the <option> label
  // happens to carry. The enchantment patterns are specific enough not to catch
  // the mundane gems: "Weapon Damage +10" without a % (torquoise is +10%),
  // "Serious" (not "So-So") Spooky Resistance, and the paired HP/MP maximum.
  const MR_STORE_GEMS = [
    {
      name: 'Baseball Diamond',                 // April 2026 IotM
      test: function (l) {
        return /baseball\s+diamond/i.test(l) ||
               /Weapon Damage \+10(?![\d%])/i.test(l);
      }
    },
    {
      name: 'blood cubic zirconia',             // October 2025 IotM
      test: function (l) {
        return /blood\s+cubic\s+zirconia/i.test(l) ||
               /Serious Spooky Resistance/i.test(l);
      }
    },
    {
      name: 'Heartstone',                       // February 2026 IotM
      test: function (l) {
        return /heartstone/i.test(l) || /\+5 Familiar Weight/i.test(l);
      }
    },
    {
      name: 'Peridot of Peril',                 // May 2025 IotM
      test: function (l) {
        return /peridot\s+of\s+peril/i.test(l) ||
               /Maximum HP \+20, ?Maximum MP \+20/i.test(l);
      }
    }
  ];

  // Gem categories for the "Set every slot to" dropdown filter. Each gem is
  // sorted into exactly one bucket by matching keywords in its label text (the
  // same text KoL renders, e.g. "+10% Item Drops from Monsters"); this keeps
  // the buckets working even if item IDs change. The first matching category
  // (in this order) wins; anything unmatched falls into "Other". `test` is run
  // against the gem's label; the synthetic "all" entry has no `test`.
  const GEM_CATEGORIES = [
    { key: 'all', label: 'All gems' },
    {
      // First specific bucket, so an IotM gem lands here rather than in the
      // generic bucket its enchantment would otherwise match (the Baseball
      // Diamond in "Physical offense", the blood cubic zirconia in
      // "Elemental resistance", ...).
      key: 'mrstore', label: 'Mr. Store items',
      test: function (l) {
        return MR_STORE_GEMS.some(function (g) { return g.test(l); });
      }
    },
    {
      key: 'eledmg', label: 'Elemental damage',
      test: function (l) {
        return /(Hot|Cold|Stench|Sleaze|Spooky)\s+(Damage|Spells)/i.test(l) ||
               /Damage to\b/i.test(l);
      }
    },
    {
      key: 'eleres', label: 'Elemental resistance',
      test: function (l) { return /Resistance/i.test(l); }
    },
    {
      key: 'drops', label: 'Drops',
      test: function (l) {
        return /Drops from Monsters/i.test(l) || /Pickpocket/i.test(l);
      }
    },
    {
      key: 'stats', label: 'Stats & initiative',
      test: function (l) {
        return /\b(Muscle|Mysticality|Moxie)\b/i.test(l) ||
               /Initiative/i.test(l);
      }
    },
    {
      key: 'sustain', label: 'Sustain',
      // HP/MP regeneration and damage absorption / reduction.
      test: function (l) {
        return /Regenerate\b.*\b(HP|MP)\b/i.test(l) ||
               /Damage (Absorption|Reduction)/i.test(l);
      }
    },
    {
      key: 'physoff', label: 'Physical offense',
      // Weapon damage (and room for other physical-damage gems later).
      test: function (l) { return /Weapon Damage/i.test(l); }
    },
    {
      key: 'other', label: 'Other',
      // Matches whatever none of the specific categories above claimed.
      test: function (l) {
        return !GEM_CATEGORIES.some(function (c) {
          return c.key !== 'all' && c.key !== 'other' && c.test(l);
        });
      }
    }
  ];

  // The category key a gem belongs to (first specific match, else "other").
  function gemCategory(label) {
    for (let i = 0; i < GEM_CATEGORIES.length; i++) {
      const c = GEM_CATEGORIES[i];
      if (c.key === 'all') continue;
      if (c.test(label)) return c.key;
    }
    return 'other';
  }

  function loadSetups() {
    try {
      const o = JSON.parse(localStorage.getItem(SETUPS_KEY));
      return (o && typeof o === 'object') ? o : {};
    } catch (e) {
      return {};
    }
  }

  function storeSetups(o) {
    localStorage.setItem(SETUPS_KEY, JSON.stringify(o));
  }

  // Collect the per-slot "Replace" forms (option=1), keyed by their `which`.
  // Each carries a <select name="iid"> whose currently-selected (disabled)
  // option is the gem mounted in that slot.
  //
  // An occupied slot also has a second form -- the one that pries the gem back
  // out. Its `option` value is NOT hardcoded: any other choice.php form
  // carrying the same `which` but no gem dropdown is taken to be it, and it is
  // replayed input-for-input when fired. A slot with no such form (an empty
  // slot, or a rendering we don't recognise) simply gets `removeForm: null`,
  // and the features that need it hide themselves.
  function collectSlots() {
    const slots = [];
    const removers = new Map();                       // which -> form
    document.querySelectorAll('form[action="choice.php"]').forEach(function (f) {
      const wc = f.querySelector('input[name="whichchoice"]');
      const opt = f.querySelector('input[name="option"]');
      const which = f.querySelector('input[name="which"]');
      const select = f.querySelector('select[name="iid"]');
      if (!wc || wc.value !== WHICHCHOICE) return;
      if (!opt || !which) return;
      if (select) {
        if (opt.value !== REPLACE_OPTION) return;     // Replace forms only
        slots.push({ which: which.value, form: f, select: select,
                     removeForm: null });
      } else if (opt.value !== REPLACE_OPTION &&
                 !removers.has(which.value)) {
        removers.set(which.value, f);                 // pry-it-out form
      }
    });
    slots.forEach(function (s) {
      s.removeForm = removers.get(s.which) || null;
    });
    slots.sort(function (a, b) { return Number(a.which) - Number(b.which); });
    return slots;
  }

  // Union of all gems offered across the slots: value -> label text.
  function collectGems(slots) {
    const gems = new Map();
    slots.forEach(function (s) {
      Array.from(s.select.options).forEach(function (o) {
        if (!gems.has(o.value)) gems.set(o.value, o.textContent.trim());
      });
    });
    return gems;
  }

  function getPwdFromPage() {
    const inp = document.querySelector('input[name="pwd"]');
    return inp ? inp.value : getPwd();
  }

  // POST a single slot replacement. Resolves when the request settles; the
  // caller reloads once all slots are done so the server stays authoritative
  // about item availability (a gem you own only once can fill one slot).
  function applySlot(which, iid, pwd) {
    const body = new URLSearchParams();
    body.set('whichchoice', WHICHCHOICE);
    body.set('pwd', pwd);
    body.set('option', REPLACE_OPTION);
    body.set('which', which);
    body.set('iid', iid);
    return postChoice(body);
  }

  // Replay one of the page's own forms verbatim (with a live pwd), rather than
  // synthesising the request. Used for the remove action, whose option value
  // and extra fields we take from the page instead of assuming them.
  function postForm(form, pwd) {
    const body = new URLSearchParams();
    form.querySelectorAll('input[name], select[name]').forEach(function (el) {
      if ((el.type === 'checkbox' || el.type === 'radio') && !el.checked) return;
      body.set(el.name, el.name === 'pwd' ? pwd : el.value);
    });
    body.set('pwd', pwd);
    return postChoice(body);
  }

  function postChoice(body) {
    return fetch('/choice.php', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString()
    });
  }

  // steps: array of either { which, iid } (mount a gem) or { form } (replay a
  // form, i.e. pry a gem out). Fires sequentially -- each request changes what
  // the next one can do, which is exactly why they aren't parallel -- then
  // reloads once so the server, not the stale page, has the last word.
  async function applyAssignments(steps, pwd, status) {
    if (!steps.length) {
      if (status) status.textContent = 'Nothing to change.';
      return;
    }
    for (let i = 0; i < steps.length; i++) {
      if (status) {
        status.textContent = 'Applying ' + (i + 1) + '/' + steps.length + '…';
      }
      try {
        await (steps[i].form ? postForm(steps[i].form, pwd)
                             : applySlot(steps[i].which, steps[i].iid, pwd));
      } catch (e) {
        if (status) status.textContent = 'Request failed: ' + e;
        console.error('IotM: codpiece step failed', steps[i], e);
        return;
      }
    }
    if (status) status.textContent = 'Done, reloading…';
    location.reload();
  }

  // Is gem `iid` selectable (offered and not the disabled current gem) in this
  // slot's <select>? Skipping the current gem avoids no-op POSTs the server
  // would reject (the matching <option> is rendered disabled).
  function slotCanTake(slot, iid) {
    const opt = slot.select.querySelector('option[value="' + iid + '"]');
    return !!opt && !opt.disabled;
  }

  // The gem currently mounted in a slot -- the <select>'s own selection, the
  // same signal the "Save current…" snapshot reads.
  function slotGem(slot) { return slot.select.value; }

  // Work out what "Insert all" has to do: MR_STORE_GEMS[i] goes to slots[i], so
  // the four land in slots 1-4 alphabetically ascending.
  //
  // Two phases, because a gem mounted in the *wrong* slot is not in inventory
  // and the server refuses to mount it a second time -- that's what made this
  // insert only three of the four. Phase 1 pries such gems out; phase 2 mounts
  // everything. Availability is deliberately NOT filtered against the page: the
  // page is a snapshot from before phase 1 freed anything, so the only thing
  // skipped is a true no-op (the gem is already in the slot it belongs in).
  function planMrStore(slots, gems) {
    // Resolve the gems actually on offer, keeping alphabetical order, then
    // pack them into the slots consecutively -- a gem you don't own shifts the
    // rest up rather than leaving a hole in the middle.
    const owned = [];                       // { iid, name }
    const missing = [];                     // not owned / not offered anywhere
    MR_STORE_GEMS.forEach(function (g) {
      let iid = null;
      gems.forEach(function (label, value) {
        if (iid === null && g.test(label)) iid = value;
      });
      if (iid === null) { missing.push(g.name); return; }
      owned.push({ iid: iid, name: g.name });
    });
    const targets = [];                     // { slot, iid, name }
    const noSlot = [];                      // fewer slots than gems
    owned.forEach(function (o, i) {
      if (!slots[i]) { noSlot.push(o.name); return; }
      targets.push({ slot: slots[i], iid: o.iid, name: o.name });
    });

    const want = new Map();                 // iid -> the slot that wants it
    targets.forEach(function (t) { want.set(t.iid, t.slot.which); });

    // Phase 1: any Mr. Store gem sitting somewhere other than its target slot
    // (including a slot past the fourth) goes back to inventory first.
    const removals = [];
    slots.forEach(function (s) {
      const cur = slotGem(s);
      if (!s.removeForm) return;            // empty slot, or no remove control
      if (!want.has(cur) || want.get(cur) === s.which) return;
      removals.push({ which: s.which, form: s.removeForm });
    });

    // Phase 2: mount each gem, skipping the slots already holding it.
    const assignments = targets
      .filter(function (t) { return slotGem(t.slot) !== t.iid; })
      .map(function (t) { return { which: t.slot.which, iid: t.iid }; });

    return { removals: removals, assignments: assignments,
             missing: missing, noSlot: noSlot };
  }

  function buildPanel(slots, gems, pwd) {
    const panel = document.createElement('div');
    panel.id = 'tm-cod-panel';
    panel.style.cssText = [
      'max-width:520px', 'margin:8px auto', 'padding:8px',
      'border:1px solid blue', 'background:#f5f5ff',
      'font-family:arial', 'font-size:11px', 'text-align:left'
    ].join(';');

    const title = document.createElement('b');
    title.textContent = 'Codpiece tools';
    panel.appendChild(title);

    const status = document.createElement('div');
    status.id = 'tm-cod-status';
    status.style.cssText = 'margin-top:6px;min-height:14px;color:#006';

    // --- Row 1: set all slots to one gem (with a category filter) -----
    const row1 = document.createElement('div');
    row1.style.cssText = 'margin-top:6px';

    // Filter sub-line: narrows the gem dropdown to one category.
    const filterLine = document.createElement('div');
    const catSel = document.createElement('select');
    catSel.style.marginLeft = '6px';
    GEM_CATEGORIES.forEach(function (c) {
      const o = document.createElement('option');
      o.value = c.key;
      o.textContent = c.label;
      catSel.appendChild(o);
    });

    const gemSel = document.createElement('select');
    gemSel.style.maxWidth = '300px';

    const setAllBtn = document.createElement('button');
    setAllBtn.type = 'button';
    setAllBtn.textContent = 'Set all slots';
    setAllBtn.className = 'button';
    setAllBtn.style.marginLeft = '6px';
    setAllBtn.addEventListener('click', function () {
      const iid = gemSel.value;
      if (!iid) return;
      const assignments = slots
        .filter(function (s) { return slotCanTake(s, iid); })
        .map(function (s) { return { which: s.which, iid: iid }; });
      if (!assignments.length) {
        status.textContent = 'That gem is already in every applicable slot ' +
          '(or not available).';
        return;
      }
      setAllBtn.disabled = true;
      applyAssignments(assignments, pwd, status);
    });

    // "Insert all" -- only shown for the Mr. Store bucket. Pours those gems,
    // alphabetically ascending, into slots 1-4 (one gem per slot, in order).
    const insertAllBtn = document.createElement('button');
    insertAllBtn.type = 'button';
    insertAllBtn.textContent = 'Insert all';
    insertAllBtn.className = 'button';
    insertAllBtn.style.marginLeft = '6px';
    insertAllBtn.title = 'Put the Mr. Store gems, alphabetically ascending, ' +
      'into slots 1-4';
    insertAllBtn.addEventListener('click', function () {
      const plan = planMrStore(slots, gems);
      // The status line is overwritten by the progress counter below, so leave
      // the full plan in the console for when a gem doesn't land.
      console.log('Codpiece tools: Insert all plan', plan);
      const notes = [];
      if (plan.missing.length) {
        notes.push('not in inventory: ' + plan.missing.join(', '));
      }
      if (plan.noSlot.length) {
        notes.push('no slot for: ' + plan.noSlot.join(', '));
      }
      status.textContent = notes.length ? notes.join('; ') + '. ' : '';
      const steps = plan.removals.concat(plan.assignments);
      if (!steps.length) {
        status.textContent += 'Nothing to change.';
        return;
      }
      insertAllBtn.disabled = true;
      applyAssignments(steps, pwd, status);
    });

    // "Empty all slots" -- pries every mounted gem back out, in one go. Only
    // offered when the page actually gave us a remove form to replay.
    const emptyAllBtn = document.createElement('button');
    emptyAllBtn.type = 'button';
    emptyAllBtn.textContent = 'Empty all slots';
    emptyAllBtn.className = 'button';
    emptyAllBtn.style.marginLeft = '6px';
    emptyAllBtn.title = 'Pry every gem out of the codpiece (they go back to ' +
      'your inventory)';
    const removable = slots.filter(function (s) { return !!s.removeForm; });
    if (!removable.length) {
      emptyAllBtn.style.display = 'none';
      console.warn('Codpiece tools: no remove form found on the page, ' +
                   'hiding "Empty all slots".');
    }
    emptyAllBtn.addEventListener('click', function () {
      if (!confirm('Pry all ' + removable.length +
                   ' gem(s) out of the codpiece?')) {
        return;
      }
      emptyAllBtn.disabled = true;
      applyAssignments(removable.map(function (s) {
        return { which: s.which, form: s.removeForm };
      }), pwd, status);
    });

    // (Re)populate the gem dropdown with just the gems in the chosen
    // category, alphabetically (Map preserves the union's insertion order).
    function fillGems() {
      const cat = catSel.value;
      gemSel.innerHTML = '';
      let n = 0;
      gems.forEach(function (label, value) {
        if (cat !== 'all' && gemCategory(label) !== cat) return;
        const o = document.createElement('option');
        o.value = value;
        o.textContent = label;
        gemSel.appendChild(o);
        n++;
      });
      if (!n) {
        const o = document.createElement('option');
        o.value = '';
        o.textContent = '(no gems in this category)';
        gemSel.appendChild(o);
      }
      gemSel.disabled = (n === 0);
      setAllBtn.disabled = (n === 0);
      insertAllBtn.style.display = (cat === 'mrstore') ? '' : 'none';
      insertAllBtn.disabled = (n === 0);
    }
    catSel.addEventListener('change', fillGems);
    fillGems();

    filterLine.appendChild(document.createTextNode('Filter:'));
    filterLine.appendChild(catSel);
    filterLine.appendChild(insertAllBtn);
    row1.appendChild(filterLine);

    const setLine = document.createElement('div');
    setLine.style.cssText = 'margin-top:4px';
    setLine.appendChild(document.createTextNode('Set every slot to: '));
    setLine.appendChild(gemSel);
    setLine.appendChild(setAllBtn);
    setLine.appendChild(emptyAllBtn);
    row1.appendChild(setLine);
    panel.appendChild(row1);

    // --- Row 2: save / load named setups ------------------------------
    const row2 = document.createElement('div');
    row2.style.cssText = 'margin-top:6px';
    const setupSel = document.createElement('select');
    setupSel.style.minWidth = '160px';

    function refreshSetupList() {
      const setups = loadSetups();
      setupSel.innerHTML = '';
      const names = Object.keys(setups).sort();
      if (!names.length) {
        const o = document.createElement('option');
        o.value = '';
        o.textContent = '(no saved setups)';
        setupSel.appendChild(o);
        setupSel.disabled = true;
      } else {
        setupSel.disabled = false;
        names.forEach(function (n) {
          const o = document.createElement('option');
          o.value = n;
          o.textContent = n;
          setupSel.appendChild(o);
        });
      }
    }
    refreshSetupList();

    const loadBtn = document.createElement('button');
    loadBtn.type = 'button';
    loadBtn.textContent = 'Load';
    loadBtn.className = 'button';
    loadBtn.style.marginLeft = '6px';
    loadBtn.addEventListener('click', function () {
      const name = setupSel.value;
      if (!name) return;
      const setups = loadSetups();
      const saved = setups[name];
      if (!saved) return;
      const assignments = [];
      const skipped = [];
      slots.forEach(function (s) {
        const iid = saved[s.which];
        if (!iid) return;                       // slot not in this setup
        if (!slotCanTake(s, iid)) {             // already set, or unavailable
          const opt = s.select.querySelector('option[value="' + iid + '"]');
          if (!opt) skipped.push(s.which);      // gem not owned -> report
          return;
        }
        assignments.push({ which: s.which, iid: iid });
      });
      if (skipped.length) {
        status.textContent = 'Note: gem unavailable for slot(s) ' +
          skipped.join(', ') + '. ';
      }
      if (!assignments.length) {
        status.textContent += 'Nothing to change.';
        return;
      }
      loadBtn.disabled = true;
      applyAssignments(assignments, pwd, status);
    });

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.textContent = 'Save current…';
    saveBtn.className = 'button';
    saveBtn.style.marginLeft = '6px';
    saveBtn.addEventListener('click', function () {
      const name = (prompt('Save current gem setup as:') || '').trim();
      if (!name) return;
      const setups = loadSetups();
      const snapshot = {};
      slots.forEach(function (s) { snapshot[s.which] = s.select.value; });
      setups[name] = snapshot;
      storeSetups(setups);
      refreshSetupList();
      setupSel.value = name;
      status.textContent = 'Saved setup "' + name + '".';
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.textContent = 'Delete';
    delBtn.className = 'button';
    delBtn.style.marginLeft = '6px';
    delBtn.addEventListener('click', function () {
      const name = setupSel.value;
      if (!name) return;
      if (!confirm('Delete saved setup "' + name + '"?')) return;
      const setups = loadSetups();
      delete setups[name];
      storeSetups(setups);
      refreshSetupList();
      status.textContent = 'Deleted setup "' + name + '".';
    });

    row2.appendChild(document.createTextNode('Setups: '));
    row2.appendChild(setupSel);
    row2.appendChild(loadBtn);
    row2.appendChild(saveBtn);
    row2.appendChild(delBtn);
    panel.appendChild(row2);

    panel.appendChild(status);
    return panel;
  }

  function initDecorator() {
    if (document.getElementById('tm-cod-panel')) return;
    // Only the Eternity Codpiece choice carries whichchoice=1588.
    if (!document.querySelector(
        'input[name="whichchoice"][value="' + WHICHCHOICE + '"]')) {
      return;
    }
    const slots = collectSlots();
    if (!slots.length) return;
    const gems = collectGems(slots);
    if (!gems.size) return;
    const pwd = getPwdFromPage();
    if (!pwd) {
      console.warn('Codpiece tools: could not determine pwd hash.');
      return;
    }
    const panel = buildPanel(slots, gems, pwd);
    document.body.insertBefore(panel, document.body.firstChild);
  }

  // === Cup of 13s ingredient sort (choice.php, whichchoice=1601) =======
  // The Cup of 13s choice offers three identical ingredient dropdowns
  // (whichitem1..3). This adds a toolbar to re-order the options in all three
  // by adventures, additional effect, inventory amount, or name -- it only
  // reorders <option>s, changing nothing the form submits.

  const CUP13_CHOICE = '1601';

  // Split an additional-effect string into a grouping name and a magnitude, so
  // effects with the same name group together regardless of their number:
  //   "20 turns of Runneth Over" -> { name: 'Runneth Over', mag: 20 }
  //   "40 turns of Runneth Over" -> { name: 'Runneth Over', mag: 40 }
  //   "100 Mys"                  -> { name: 'Mys',          mag: 100 }
  //   ""                         -> { name: '',             mag: 0 }
  // "N turns of X" -> name X, mag N (turn length); a leading-number form like
  // "100 Mys" -> name "Mys", mag 100 (stat amount). Anything else is its own
  // name with mag 0.
  function parseCupEffect(effect) {
    if (!effect) return { name: '', mag: 0 };
    let m = effect.match(/^(\d+)\s+turns?\s+of\s+(.+)$/i);
    if (m) return { name: m[2].trim(), mag: parseInt(m[1], 10) || 0 };
    m = effect.match(/^(\d+)\s+(.+)$/);
    if (m) return { name: m[2].trim(), mag: parseInt(m[1], 10) || 0 };
    return { name: effect, mag: 0 };
  }

  // Parse one ingredient <option>. Label format is
  // "NAME (QTY) - N Adv.[, EXTRA]", e.g.
  //   "hot wing (16) - 1 Adv."            -> qty 16, advs 1, effect ''
  //   "alarm accordion (1) - 1 Adv., 100 Mys"     -> effect '100 Mys'
  //   "bum cheek (1) - 2 Adv., 20 turns of Runneth a Fever'
  // QTY is the amount in inventory; advs is read from the reliable data-advs
  // attribute (not the text). EXTRA (if any) is the additional effect, further
  // split into effName/effMag for grouping (see parseCupEffect).
  function parseCupOption(opt) {
    const text = (opt.textContent || '').trim();
    const advs = parseInt(opt.getAttribute('data-advs'), 10) || 0;
    const m = text.match(/^(.*) \((\d+)\) - \d+ Adv\.(?:,\s*(.*))?$/);
    const effect = (m && m[3]) ? m[3].trim() : '';
    const eff = parseCupEffect(effect);
    return {
      name: m ? m[1] : text,
      qty: m ? (parseInt(m[2], 10) || 0) : 0,
      advs: advs,
      effect: effect,
      effName: eff.name,
      effMag: eff.mag
    };
  }

  // Comparators over parsed option info. Name is the game's default order; the
  // others fall back to name to stay stable/predictable on ties.
  const CUP13_SORTS = {
    name: function (a, b) { return a.name.localeCompare(b.name); },
    advs: function (a, b) {
      return (b.advs - a.advs) || a.name.localeCompare(b.name);
    },
    inventory: function (a, b) {
      return (b.qty - a.qty) || a.name.localeCompare(b.name);
    },
    effect: function (a, b) {
      // Options with an additional effect first, then the rest by name.
      const ae = a.effect ? 0 : 1;
      const be = b.effect ? 0 : 1;
      if (ae !== be) return ae - be;
      if (a.effect && b.effect) {
        // Group by effect name; within a name, higher turn length (magnitude)
        // first, then higher adventures, then item name.
        const c = a.effName.localeCompare(b.effName);
        if (c) return c;
        if (b.effMag !== a.effMag) return b.effMag - a.effMag;
        if (b.advs !== a.advs) return b.advs - a.advs;
      }
      return a.name.localeCompare(b.name);
    }
  };

  function cup13Selects() {
    return Array.prototype.slice.call(
      document.querySelectorAll(
        'select[name="whichitem1"], select[name="whichitem2"], ' +
        'select[name="whichitem3"]'));
  }

  // Reorder every ingredient dropdown by `compare`. appendChild moves the
  // existing <option> nodes (no re-creation). After sorting, each select jumps
  // to its new topmost option -- makes the sort visibly "take", and puts the
  // best pick (for the chosen order) one click away.
  function sortCup13(selects, compare) {
    selects.forEach(function (sel) {
      const items = Array.prototype.map.call(sel.options, function (opt) {
        return { opt: opt, info: parseCupOption(opt) };
      });
      items.sort(function (a, b) { return compare(a.info, b.info); });
      items.forEach(function (it) { sel.appendChild(it.opt); });
      sel.selectedIndex = 0;
    });
  }

  function buildCup13Toolbar(selects) {
    const bar = document.createElement('div');
    bar.id = 'tm-cup13-sort';
    bar.style.cssText = [
      'margin:4px 0 8px', 'display:flex', 'flex-wrap:wrap', 'gap:4px',
      'align-items:center', 'font-family:arial', 'font-size:11px'
    ].join(';');

    const label = document.createElement('span');
    label.textContent = 'Sort ingredients:';
    label.style.marginRight = '2px';
    bar.appendChild(label);

    [
      { key: 'advs', text: '# Adv.' },
      { key: 'effect', text: 'Effect' },
      { key: 'inventory', text: 'Inventory' },
      { key: 'name', text: 'Name' }
    ].forEach(function (b) {
      const btn = document.createElement('button');
      btn.type = 'button';           // never submits the surrounding form
      btn.className = 'button';
      btn.textContent = b.text;
      btn.addEventListener('click', function () {
        sortCup13(selects, CUP13_SORTS[b.key]);
      });
      bar.appendChild(btn);
    });
    return bar;
  }

  function initCup13Sort() {
    if (document.getElementById('tm-cup13-sort')) return;
    // Only the Cup of 13s choice carries whichchoice=1601.
    if (!document.querySelector(
        'input[name="whichchoice"][value="' + CUP13_CHOICE + '"]')) {
      return;
    }
    const selects = cup13Selects();
    if (!selects.length) return;
    // Drop the toolbar just above the ingredient form.
    const form = selects[0].form || selects[0];
    form.parentNode.insertBefore(buildCup13Toolbar(selects), form);
  }

  // === Play Ball! pitch highlight (choice.php, whichchoice=1598) ========
  // The Baseball Diamond's Play Ball! choice offers a batch of same-looking
  // pitch buttons. Give the ones worth caring about a visual cue: the
  // once-per-inning MAJOR pitches get a bold gold button, and the lone minor
  // pitch that hands you an item gets a bold green one; plain minor pitches
  // stay unstyled so the highlighted ones stand out at a glance. (The pitch
  // spoiler text itself is added by the separate adventure-choices script;
  // this only does the highlighting, which fits better with the other
  // baseball tools here.)

  const BALL_CHOICE = '1598';

  // Pitch buttons worth emphasizing, keyed by the button's leading text
  // (lowercased): 'major' -> gold (the big once-per-inning payoff), 'item' ->
  // green (the minor pitch that grants an item). Matching by name keeps this
  // self-contained -- it doesn't depend on the other script's spoiler text.
  const BALL_PITCH_HIGHLIGHTS = {
    'throw a schenectady scorcher': 'major', // Hot MAJOR: force all drops
    'ice him out': 'major',                  // Cold MAJOR: banish
    'ice her out': 'major',
    'ice it out': 'major',
    'ice them out': 'major',
    'throw a non-euclidean curveball': 'major', // Spooky MAJOR: free fights
    'throw some cheddar': 'major',           // Stench MAJOR: copy monster
    'throw a screwball': 'major',            // Sleaze MAJOR: buff monster
    'throw a garbageball': 'item'            // Stench minor: acquire food/drink
  };

  function highlightBallPitch(btn, kind) {
    btn.style.fontWeight = 'bold';
    btn.style.backgroundColor = (kind === 'major') ? '#ffd700' : '#9cdf9c';
  }

  function initBallPitchHighlight() {
    // Only the Play Ball! choice carries whichchoice=1598.
    if (!document.querySelector(
        'input[name="whichchoice"][value="' + BALL_CHOICE + '"]')) {
      return;
    }
    document.querySelectorAll('input[type="submit"]').forEach(function (btn) {
      // The adventure-choices script may have appended a " -- spoiler" suffix
      // (load order between the two scripts isn't guaranteed); match on the
      // leading pitch name only so we work with or without it.
      let txt = (btn.value || '').toLowerCase();
      const i = txt.indexOf(' -- ');
      if (i !== -1) txt = txt.substring(0, i);
      const kind = BALL_PITCH_HIGHLIGHTS[txt.trim()];
      if (kind) highlightBallPitch(btn, kind);
    });
  }

  // === Request Supply Drop (choice.php) ================================
  // Both the Allied Radio Backpack (whichchoice=1561) and the handheld Allied
  // radio it can birth run a Request Supply Drop choice: a single free-text
  // field where you type a "request word" and submit. The request words (and
  // what each yields) are identical between the two, so rather than pin a
  // whichchoice number we detect the choice by its <input name="request">
  // field. Only rations/fuel/ordnance are legible on the pack; the rest are
  // secret words discovered from puzzles/hints. This adds a reference table of
  // every known request with what it yields and a button per row that fills the
  // field and fires the call (behind a confirm -- calls are limited per day).

  // Known request words and what each delivers. rations/fuel/ordnance are
  // always available; the rest are "secret" words (a couple once-per-day).
  const SUPPLY_DROP_OPTIONS = [
    { label: 'Rations', req: 'rations',
      desc: 'Skeleton Wars rations (food).' },
    { label: 'Fuel', req: 'fuel',
      desc: 'Skeleton war fuel can.' },
    { label: 'Ordnance', req: 'ordnance',
      desc: 'Skeleton war grenade.' },
    { label: 'Salary', req: 'salary',
      desc: '15 Chroner.' },
    { label: 'Radio', req: 'radio',
      desc: 'A handheld Allied radio (a second, portable radio).' },
    { label: 'Sniper Support', req: 'sniper support',
      desc: 'Forces a non-combat on your next adventure.' },
    { label: 'Ellipsoidtine', req: 'ellipsoidtine',
      desc: 'Ellipsoidtined effect (30 turns); also removes one negative ' +
            'effect.' },
    { label: 'Materiel Intel', req: 'materiel intel',
      desc: 'Materiel Intel effect (10 turns). Once per day.' },
    { label: 'Wildsun Boon', req: 'wildsun boon',
      desc: 'Wildsun Boon effect (100 turns). Once per day.' }
  ];

  // Fill the choice's request field and submit the real page form, so the
  // result renders in the mainpane exactly as a manual call would. The form
  // already carries the pwd/whichchoice/option hidden inputs.
  function fireSupplyDrop(form, input, opt) {
    if (!confirm('Request "' + opt.req +
                 '"? This uses one of your daily calls.')) {
      return;
    }
    input.value = opt.req;
    form.submit();
  }

  function buildSupplyDropTable(form, input) {
    const wrap = document.createElement('div');
    wrap.id = 'tm-supplydrop';
    wrap.style.cssText = [
      'max-width:520px', 'margin:8px auto', 'padding:8px',
      'border:1px solid blue', 'background:#f5f5ff',
      'font-family:arial', 'font-size:11px', 'text-align:left'
    ].join(';');

    const title = document.createElement('b');
    title.textContent = 'Supply drop requests';
    wrap.appendChild(title);

    const table = document.createElement('table');
    table.style.cssText =
      'margin-top:6px;border-collapse:collapse;width:100%';

    SUPPLY_DROP_OPTIONS.forEach(function (opt) {
      const tr = document.createElement('tr');

      const tdBtn = document.createElement('td');
      tdBtn.style.cssText =
        'padding:2px 6px;vertical-align:top;white-space:nowrap';
      const btn = document.createElement('button');
      btn.type = 'button';           // never submits via the button itself
      btn.className = 'button';
      btn.textContent = opt.label;
      btn.title = 'Request "' + opt.req + '"';
      btn.addEventListener('click', function () {
        fireSupplyDrop(form, input, opt);
      });
      tdBtn.appendChild(btn);

      const tdDesc = document.createElement('td');
      tdDesc.style.cssText = 'padding:2px 6px;vertical-align:top';
      tdDesc.textContent = opt.desc;

      tr.appendChild(tdBtn);
      tr.appendChild(tdDesc);
      table.appendChild(tr);
    });
    wrap.appendChild(table);

    const note = document.createElement('div');
    note.style.cssText = 'margin-top:6px;color:#556;font-size:10px';
    note.textContent =
      'Rations, fuel and ordnance are always available; the rest are ' +
      'secret request words. Each button fills the field and makes the call.';
    wrap.appendChild(note);

    return wrap;
  }

  function initSupplyDrop() {
    if (document.getElementById('tm-supplydrop')) return;
    // Detect the Request Supply Drop choice by its free-text request field
    // rather than a whichchoice number, so it works for both the Allied Radio
    // Backpack and the handheld radio (different choices, same request field).
    const input = document.querySelector(
      'form[action="choice.php"] input[name="request"]');
    if (!input || !input.form) return;
    // Guard: the form must be an actual choice submission (has whichchoice).
    if (!input.form.querySelector('input[name="whichchoice"]')) return;
    const form = input.form;
    const table = buildSupplyDropTable(form, input);
    // Drop the table just below the request form.
    form.parentNode.insertBefore(table, form.nextSibling);
  }

  // === Hell's Bells workshed (choice.php, whichchoice=1643) ===========
  // The December 2026 IotM. campground.php?action=workshed lands on choice 1643: seven bells
  // (#hb .hbbell, left to right) give a 7-bit arrangement, bell 1 (leftmost) worth 64 and
  // bell 7 worth 1 (verified in game 2026-12-01, see okf/kingdom-of-loathing/hells-bells.md).
  // Bells 1-4 pick an after-combat effect and the target monster; bells 5-7 pick the demon
  // that replaces it. The planner below only clicks the page's own bell buttons; the player
  // presses the game's "Lock in" button.
  const HB_CHOICE = '1643';

  // Effect of bells 1-4, by their value (bell 1 = 8, bell 2 = 4, bell 3 = 2, bell 4 = 1).
  // Source: The Ascension Speed Society Discord #iotm and the wiki draft built from it,
  // 2026-11-30 to 2026-12-01. Preliminary; the chord names match the page's HB.names.
  const HB_EFFECTS = [
    { chord: 'silence', effect: 'none' },
    { chord: 'veiny C', effect: 'Muscle substats' },
    { chord: 'B♭ progressive', effect: 'Mysticality substats' },
    { chord: 'graceful B♭', effect: 'Moxie substats' },
    { chord: 'A♭ undiminished', effect: 'all substats (small)' },
    { chord: 'A♭ blooded', effect: 'restore HP' },
    { chord: 'A♭ unnatural', effect: 'restore MP' },
    { chord: 'polychromatic A♭', effect: 'restore HP and MP' },
    { chord: 'G miser', effect: 'Meat' },
    { chord: 'sympathetic G', effect: '+1 familiar experience' },
    { chord: 'funereal G', effect: 'physical damage' },
    { chord: 'G roasted', effect: 'hot damage' },
    { chord: 'chilling G', effect: 'cold damage' },
    { chord: 'haunting G', effect: 'spooky damage' },
    { chord: 'G revolting', effect: 'stench damage' },
    { chord: 'irredeemable G', effect: 'sleaze damage' }
  ];

  // Demon of bells 5-7, by their value (bell 5 = 4, bell 6 = 2, bell 7 = 1). Same source.
  const HB_DEMONS = [
    { modifier: 'plain', demon: 'none', note: 'no replacement' },
    { modifier: 'extra-sharp', demon: 'knife-faced demon', note: 'scales to 10,000' },
    { modifier: 'tremolo', demon: 'vibrating demon', note: 'first 7 per day free, drops hot powder' },
    { modifier: 'gaudy', demon: 'collector demon', note: "drops every other monster's drops in the zone" },
    { modifier: 'unsteady', demon: 'boozehound demon', note: 'new booze, first one per day' },
    { modifier: 'bloated', demon: 'abdominous demon', note: 'new food, first one per day' },
    { modifier: 'muffled', demon: 'overdressed demon', note: 'Hellish Leathers outfit pieces' },
    { modifier: 'anticipatory', demon: 'attentive demon', note: 'effect unknown' }
  ];

  function hbDecode(state) {
    return { effect: (state >> 3) & 15, demon: state & 7 };
  }

  function hbEncode(effect, demon) {
    return ((effect & 15) << 3) | (demon & 7);
  }

  // Bell indexes (0-6, left to right) to click to go from one arrangement to another.
  function hbClicks(current, target) {
    const out = [];
    for (let i = 0; i < 7; i++) {
      if (((current ^ target) & (64 >> i)) !== 0) out.push(i);
    }
    return out;
  }

  // The page's own chord name when it has all 128 (HB.names), else one built from the tables.
  function hbChordName(state, names) {
    if (names && names.length === 128 && typeof names[state] === 'string') {
      return names[state].replace(/&#9837;/g, '♭');
    }
    const d = hbDecode(state);
    const base = HB_EFFECTS[d.effect].chord;
    return d.demon ? base + ' + ' + HB_DEMONS[d.demon].modifier : base;
  }

  // Each zone's natural monsters in the fixed, shuffled order bells 1-4 index into (modulo
  // the list's length). Seeded from The Ascension Speed Society Discord #iotm, 2026-12-01;
  // players keep more zones in a shared spreadsheet. Learning orders from your own fights
  // waits for a demon-fight capture (does the fight name the monster it replaced?).
  // Keys are hbZoneKey() of the zone name.
  const HB_ZONE_ORDERS = {
    'penultimate fantasy airship': [
      'Burly Sidekick', 'Quiet Healer', 'Irritating Series of Random Encounters',
      'MagiMechTech MechaMech', 'Spunky Princess', 'Protagonist'
    ],
    'unusually quiet barroom brawl': [
      'goblin flapper', 'traveling hobo', 'undercover agent', 'gator-human hybrid',
      "gangster's moll"
    ]
  };

  function hbZoneKey(name) {
    return String(name || '').replace(/[™®]/g, '').toLowerCase()
      .replace(/\s+/g, ' ').trim().replace(/^(the|an|a) /, '');
  }

  // The monster bells 1-4 (`effect`) target in a zone, or null when its order is not known.
  function hbTarget(zoneName, effect) {
    if (!zoneName) return null;
    const order = HB_ZONE_ORDERS[hbZoneKey(zoneName)];
    return order && order.length ? order[effect % order.length] : null;
  }

  // The charpane's "Last Adventure" zone: the first adventure.php?snarfblat= link in it.
  function hbLastZone(doc) {
    try {
      const a = doc && doc.querySelector('a[href*="adventure.php?snarfblat="]');
      const t = a && (a.textContent || '').trim();
      return t || null;
    } catch (e) {
      return null;
    }
  }

  // Stored per browser: the turn of the last lock-in (for the run's 30-turn cooldown) and
  // today's demon counts. Turns come from api.php's `turnsplayed`; that the cooldown counts
  // turns played is not yet confirmed. The counts come from fight.php's #monname at the end
  // of a fight; the demons' names there are not yet confirmed either.
  const HB_KEY = 'tm-iotm-hellsbells';
  const HB_COOLDOWN = 30;
  const HB_FREE_VIBRATING = 7;

  function hbEmptyState() {
    return { lockTurn: null, day: '', vibrating: 0, demons: 0, lastFight: '' };
  }

  function hbLoad() {
    const s = hbEmptyState();
    try {
      const o = JSON.parse(localStorage.getItem(HB_KEY));
      if (!o || typeof o !== 'object') return s;
      if (typeof o.lockTurn === 'number') s.lockTurn = o.lockTurn;
      if (typeof o.day === 'string') s.day = o.day;
      if (typeof o.vibrating === 'number') s.vibrating = o.vibrating;
      if (typeof o.demons === 'number') s.demons = o.demons;
      if (typeof o.lastFight === 'string') s.lastFight = o.lastFight;
    } catch (e) { /* broken or blocked storage reads as empty */ }
    return s;
  }

  function hbSave(state) {
    try { localStorage.setItem(HB_KEY, JSON.stringify(state)); }
    catch (e) { /* storage unavailable */ }
  }

  function hbCooldownLeft(lockTurn, nowTurn) {
    if (typeof lockTurn !== 'number' || typeof nowTurn !== 'number') return null;
    return Math.max(0, HB_COOLDOWN - (nowTurn - lockTurn));
  }

  // The choice.php reply after "Lock in" (verified 2026-12-01).
  function hbIsLockInReply(text) {
    return /You step away from the bells/i.test(text || '');
  }

  // 1-7 for a demon's monster name, 0 for anything else.
  function hbDemonIndex(monsterName) {
    const n = String(monsterName || '').trim().toLowerCase();
    for (let i = 1; i < HB_DEMONS.length; i++) {
      if (HB_DEMONS[i].demon === n) return i;
    }
    return 0;
  }

  // Fold one finished fight into the counts. A new KoL day starts them over; the same end
  // page seen twice (a refresh) counts once.
  function hbCountFight(state, monsterName, fightKey, day) {
    const next = Object.assign({}, state);
    const idx = hbDemonIndex(monsterName);
    if (!idx) return next;
    if (next.day !== day) {
      next.day = day;
      next.vibrating = 0;
      next.demons = 0;
      next.lastFight = '';
    }
    if (fightKey === next.lastFight) return next;
    next.demons += 1;
    if (idx === 2) next.vibrating += 1;
    next.lastFight = fightKey;
    return next;
  }

  // One finished fight: the monster, its MONSTERID comment and a hash of the page's text as
  // the server sent it (the caller strips userscript panels first, so a refresh keys the same
  // while the meat and drops of another fight do not).
  function hbFightKey(html, text, monsterName) {
    const m = String(html).match(/<!--\s*MONSTERID:\s*(\d+)\s*-->/i);
    const t = String(text || '');
    let h = 5381;
    for (let i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0;
    return monsterName + '|' + (m ? m[1] : '') + '|' + h.toString(36);
  }

  // The body's text without elements userscripts added (ids or classes starting "tm-").
  function hbServerText() {
    const body = document.body.cloneNode(true);
    body.querySelectorAll('[id^="tm-"], [class^="tm-"], [class*=" tm-"], script, style')
      .forEach(function (n) { n.parentNode.removeChild(n); });
    return (body.textContent || '').replace(/\s+/g, ' ').trim();
  }

  // Same end-of-fight test as auto-combat.js (KoLmafia keys on the same two markers).
  function hbFightOver(html) {
    return /window\.fightover\s*=\s*true/i.test(html) ||
      /id\s*=\s*['"]?againlink/i.test(html);
  }

  // api.php's turns played, or null on any failure.
  function hbTurnsPlayed() {
    return fetch('/api.php?what=status&for=tm-iotm', { credentials: 'same-origin', cache: 'no-store' })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (j) {
        const n = j ? parseInt(j.turnsplayed, 10) : NaN;
        return Number.isFinite(n) ? n : null;
      })
      .catch(function () { return null; });
  }

  // fight.php / adventure.php: count a demon once its fight is over. Counts even while the
  // planner is hidden, so the numbers are right if it is shown again.
  function initHellsBellsFight() {
    if (!document.body) return;
    const el = document.getElementById('monname');
    const name = el ? (el.textContent || '').trim() : '';
    if (!hbDemonIndex(name)) return;
    const html = document.documentElement.innerHTML;
    if (!hbFightOver(html)) return;
    hbSave(hbCountFight(hbLoad(), name, hbFightKey(html, hbServerText(), name), kolDayStamp()));
  }

  function hbEl(tag, text, css) {
    const e = document.createElement(tag);
    if (text != null) e.textContent = text;
    if (css) e.style.cssText = css;
    return e;
  }

  // choice.php: the lock-in reply stores the turn for the cooldown; the workshed itself
  // gets the planner panel.
  function initHellsBells() {
    if (!document.body) return;
    if (hbIsLockInReply(document.body.textContent)) {
      hbTurnsPlayed().then(function (turn) {
        if (turn == null) return;
        const s = hbLoad();
        s.lockTurn = turn;
        hbSave(s);
      });
      return;
    }
    if (kolUiHidden('iotm', 'hellsbells')) return;
    if (document.getElementById('tm-hellsbells')) return;
    if (!document.querySelector('input[name="whichchoice"][value="' + HB_CHOICE + '"]')) return;
    const root = document.getElementById('hb');
    if (!root) return;
    const bells = root.querySelectorAll('.hbbell');
    if (bells.length !== 7) return;

    const current = (parseInt(root.getAttribute('data-value'), 10) || 0) & 127;
    const stuck = root.getAttribute('data-stuck') === '1';
    const names = window.HB && Array.isArray(window.HB.names) ? window.HB.names : null;
    let zone = null;
    try { zone = hbLastZone(top.frames.charpane.document); } catch (e) { zone = null; }
    const valueInput = document.getElementById('hbvalue');
    function pending() {
      const v = valueInput ? parseInt(valueInput.value, 10) : NaN;
      return Number.isFinite(v) ? v & 127 : current;
    }

    const panel = hbEl('div', null, [
      'margin:8px auto', 'padding:6px 10px', 'max-width:480px', 'border:1px solid #888',
      'background:#f5f5ff', 'color:#000', 'font-family:arial,sans-serif', 'font-size:12px',
      'text-align:left'
    ].join(';'));
    panel.id = 'tm-hellsbells';
    panel.appendChild(hbEl('div', "Hell's Bells planner", 'font-weight:bold;margin-bottom:4px'));

    function describe(state) {
      const d = hbDecode(state);
      const demon = HB_DEMONS[d.demon];
      const target = d.demon ? hbTarget(zone, d.effect) : null;
      return {
        chord: hbChordName(state, names),
        effect: HB_EFFECTS[d.effect].effect,
        demon: d.demon ? demon.demon + ' (' + demon.note + ')' : 'none',
        target: target
      };
    }

    // Now: what is locked in.
    const now = describe(current);
    const nowBox = hbEl('div', null, 'margin-bottom:4px');
    nowBox.appendChild(hbEl('div', 'Now: ' + now.chord));
    nowBox.appendChild(hbEl('div', 'Effect after combat: ' + now.effect));
    nowBox.appendChild(hbEl('div', 'Demon: ' + now.demon));
    if (now.target) nowBox.appendChild(hbEl('div', 'Replaces: ' + now.target + ' in ' + zone));
    panel.appendChild(nowBox);

    // Cooldown.
    const cool = hbEl('div', stuck ? '⏳ Bells are stuck (turns left unknown)' :
      '✓ Bells can be changed', 'margin-bottom:4px;font-weight:bold');
    panel.appendChild(cool);
    if (stuck) {
      const lockTurn = hbLoad().lockTurn;
      if (lockTurn != null) {
        hbTurnsPlayed().then(function (turn) {
          const left = hbCooldownLeft(lockTurn, turn);
          if (left != null && left > 0) {
            cool.textContent = '⏳ Bells are stuck: about ' + left + ' turn' +
              (left === 1 ? '' : 's') + ' left';
          }
        });
      }
    }

    // Today's demons.
    const st = hbLoad();
    const today = st.day === kolDayStamp();
    const vib = today ? st.vibrating : 0;
    panel.appendChild(hbEl('div', 'Today: vibrating demons ' + Math.min(vib, HB_FREE_VIBRATING) +
      ' of ' + HB_FREE_VIBRATING + ' free used' + (vib > HB_FREE_VIBRATING ? ' (+' +
      (vib - HB_FREE_VIBRATING) + ' more)' : '') + ' · demons ' + (today ? st.demons : 0)));
    panel.appendChild(hbEl('div', '(counted from fights this script saw; not yet confirmed)',
      'font-size:11px;color:#555;margin-bottom:6px'));

    // Picker.
    const pick = hbEl('div', null, 'border-top:1px solid #ccc;padding-top:4px');
    pick.appendChild(hbEl('div', zone && hbTarget(zone, 0) ? 'Targets for ' + zone + ':' :
      'Targets: unknown for ' + (zone || 'this zone'), 'margin-bottom:2px'));
    const effectSel = hbEl('select', null, 'display:block;max-width:100%;margin-bottom:2px');
    HB_EFFECTS.forEach(function (e, i) {
      const t = hbTarget(zone, i);
      const o = hbEl('option', e.chord + ' — ' + e.effect + (t ? ' — replaces ' + t : ''));
      o.value = String(i);
      effectSel.appendChild(o);
    });
    const demonSel = hbEl('select', null, 'display:block;max-width:100%;margin-bottom:4px');
    HB_DEMONS.forEach(function (d, i) {
      const o = hbEl('option', i ? d.modifier + ' — ' + d.demon + ' (' + d.note + ')' :
        'plain — no demon');
      o.value = String(i);
      demonSel.appendChild(o);
    });
    const setBtn = hbEl('button', 'Set bells');
    setBtn.type = 'button';
    setBtn.className = 'button';
    const pendLine = hbEl('div', '', 'margin-top:4px');
    pick.appendChild(effectSel);
    pick.appendChild(demonSel);
    pick.appendChild(setBtn);
    pick.appendChild(pendLine);
    panel.appendChild(pick);

    function syncFromPage() {
      const p = pending();
      const d = hbDecode(p);
      effectSel.value = String(d.effect);
      demonSel.value = String(d.demon);
      if (p === current) {
        pendLine.textContent = '';
      } else {
        const x = describe(p);
        pendLine.textContent = '▶ Pending: ' + x.chord + ', ' + x.effect + ', demon ' +
          x.demon + (x.target ? ', replaces ' + x.target : '') +
          ' — press "Lock in" to keep it';
      }
    }

    if (stuck) {
      effectSel.disabled = true;
      demonSel.disabled = true;
      setBtn.disabled = true;
      pendLine.textContent = "Bells are stuck: they can't be changed now.";
    } else {
      setBtn.addEventListener('click', function () {
        const target = hbEncode(parseInt(effectSel.value, 10), parseInt(demonSel.value, 10));
        hbClicks(pending(), target).forEach(function (i) { bells[i].click(); });
        syncFromPage();
      });
      root.addEventListener('click', function () { setTimeout(syncFromPage, 0); });
      syncFromPage();
    }

    // After the silence form (the last of the two), else after the bells.
    const silence = document.getElementById('hbsilence');
    const save = document.getElementById('hbsave');
    const after = (silence && silence.form) || (save && save.form) || root;
    after.parentNode.insertBefore(panel, after.nextSibling);
  }

  // === Black Rose Garden map (choice.php, whichchoice=1637) ============
  // The garden is a first-person maze whose layout changes every KoL day. The page
  // hands the whole state to its renderer as `var RG = {w, grid, pos, pois, plaques}`
  // (okf/kingdom-of-loathing/black-rose-garden.md): grid chars 0 floor, 1 wall, 2 rocks,
  // 3 decor, 4 poi, 8 start, 5/6/7 wall art; pos.f 0=N 1=E 2=S 3=W. The grid is the whole
  // maze from the first visit of a day, so it is taken from the page as it is; a hedge
  // layout unlike the stored one is a new garden and starts a new map, so no clock is
  // needed to tell the days apart. We keep a copy in localStorage for the start time and
  // the union of plaques, and draw it top-down beside the 3D view. The renderer saves the
  // player's cell with an XHR (choice.php option=4, rgx/rgy/rgf) whenever a run of moves
  // ends; hooking that gives the live position without touching the game's script.
  const ROSE_CHOICE = '1637';
  const ROSE_KEY = 'tm-iotm-rosegarden';
  const ROSE_ARROWS = ['▲', '▶', '▼', '◀'];   // N E S W
  const ROSE_FACING = ['north', 'east', 'south', 'west'];
  const ROSE_POI_GLYPH = {
    monster: 'M', fountain: 'F', food: 'f', booze: 'b', spleen: 's', chest: 'C'
  };

  // The `var RG = {...};` object out of page HTML, or null.
  function parseRoseGarden(html) {
    const m = /var RG = (\{.*?\});\s*<\/script>/.exec(html || '');
    if (!m) return null;
    try {
      const rg = JSON.parse(m[1]);
      return rg && typeof rg.grid === 'string' && rg.w > 0 ? rg : null;
    } catch (e) { return null; }
  }

  function roseCopyPois(rg) {
    const out = {};
    (rg.pois || []).forEach(function (p) {
      out[p.i] = { x: p.x, y: p.y, k: p.k, label: p.label, d: p.d ? 1 : 0 };
    });
    return out;
  }
  function roseCopyPlaques(rg) {
    return (rg.plaques || []).map(function (q) {
      return { x: q.x, y: q.y, f: q.f, icon: q.icon || '' };
    });
  }

  function roseWall(ch) { return ch === '1' || ch === '5' || ch === '6' || ch === '7'; }

  // Whether two grids are the same garden: same size, hedge in the same cells.
  function sameGarden(a, b) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (roseWall(a.charAt(i)) !== roseWall(b.charAt(i))) return false;
    }
    return true;
  }

  // A new stored map from one page load's RG.
  function freshMap(rg, now) {
    return {
      v: 1,
      startedAt: now,
      w: rg.w,
      grid: rg.grid,
      pos: { x: rg.pos.x, y: rg.pos.y, f: rg.pos.f },
      pois: roseCopyPois(rg),
      plaques: roseCopyPlaques(rg)
    };
  }

  // Fold one page load into the stored map: a different garden starts a new map at
  // `now`; otherwise the grid is the page's, pois are replaced by id, plaques are a
  // union by x,y,f, and position follows the page.
  function mergeMap(map, rg, now) {
    if (!sameGarden(map.grid, rg.grid)) return freshMap(rg, now);
    const plaques = map.plaques.slice();
    roseCopyPlaques(rg).forEach(function (q) {
      const seen = plaques.some(function (o) {
        return o.x === q.x && o.y === q.y && o.f === q.f;
      });
      if (!seen) plaques.push(q);
    });
    const pois = Object.assign({}, map.pois, roseCopyPois(rg));
    return {
      v: 1, startedAt: map.startedAt, w: rg.w, grid: rg.grid,
      pos: { x: rg.pos.x, y: rg.pos.y, f: rg.pos.f }, pois: pois, plaques: plaques
    };
  }

  // {x, y, f} out of the renderer's position-save body, else null.
  function parsePosBody(body) {
    if (typeof body !== 'string') return null;
    const q = new URLSearchParams(body);
    if (q.get('option') !== '4') return null;
    const x = parseInt(q.get('rgx'), 10);
    const y = parseInt(q.get('rgy'), 10);
    const f = parseInt(q.get('rgf'), 10);
    if (!(x >= 0 && y >= 0 && f >= 0 && f <= 3)) return null;
    return { x: x, y: y, f: f };
  }

  // The box around every non-hedge cell plus a one-cell margin (plaques hang on the
  // hedge next to open floor), clamped to the grid. All hedge: the whole grid.
  function mapBounds(grid, w) {
    const h = Math.floor(grid.length / w);
    let x0 = w, x1 = -1, y0 = h, y1 = -1;
    for (let i = 0; i < grid.length; i++) {
      if (grid.charAt(i) === '1') continue;
      const x = i % w, y = Math.floor(i / w);
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    if (x1 < 0) return { x0: 0, x1: w - 1, y0: 0, y1: h - 1 };
    return {
      x0: Math.max(0, x0 - 1), x1: Math.min(w - 1, x1 + 1),
      y0: Math.max(0, y0 - 1), y1: Math.min(h - 1, y1 + 1)
    };
  }

  // Cipher letter of a plaque icon: icon_u.png -> U; a blank plaque -> a dot.
  function plaqueLetter(icon) {
    if (!icon) return '·';
    const m = /(?:^|\/)icon_([a-z])\.png$/i.exec(icon);
    return m ? m[1].toUpperCase() : '?';
  }

  function loadRoseMap() {
    try {
      const o = JSON.parse(localStorage.getItem(ROSE_KEY));
      if (o && o.v === 1 && typeof o.grid === 'string') return o;
    } catch (e) { /* fall through */ }
    return null;
  }
  function saveRoseMap(map) {
    try { localStorage.setItem(ROSE_KEY, JSON.stringify(map)); }
    catch (e) { /* storage unavailable */ }
  }

  function roseStamp(ms) {
    const d = new Date(ms);
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) +
      ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  // One map cell. Shape carries the meaning (letters, arrows, marks); colour only
  // backs it up. The player is blue on yellow, a pending thing is on pale blue.
  function roseCell(map, x, y) {
    const ch = map.grid.charAt(y * map.w + x);
    const el = document.createElement('div');
    el.style.cssText = 'width:15px;height:15px;line-height:15px;text-align:center;' +
      'font:bold 11px/15px monospace;overflow:hidden';
    if (roseWall(ch)) {
      el.style.background = '#3a3a3a';
      el.style.color = '#fff';
      const here = map.plaques.filter(function (q) { return q.x === x && q.y === y; });
      if (here.length) {
        el.textContent = plaqueLetter(here[0].icon);
        el.style.fontSize = '9px';
        el.title = 'Plaque ' + here.map(function (q) {
          return plaqueLetter(q.icon) + ' (seen facing ' + ROSE_FACING[q.f] + ')';
        }).join(', ');
      }
      return el;
    }
    el.style.background = '#f1ead2';
    el.style.color = '#555';
    if (ch === '3') el.textContent = '•';
    if (ch === '8') { el.textContent = '○'; el.title = 'Start'; }
    Object.keys(map.pois).forEach(function (id) {
      const p = map.pois[id];
      if (p.x !== x || p.y !== y) return;
      el.title = p.label + (p.d ? ' (done)' : '');
      if (p.d) {
        el.textContent = '×';
        el.style.color = '#999';
      } else {
        el.textContent = ROSE_POI_GLYPH[p.k] || '?';
        el.style.background = '#cfe0ff';
        el.style.color = '#000';
      }
    });
    if (map.pos.x === x && map.pos.y === y) {
      el.textContent = ROSE_ARROWS[map.pos.f];
      el.style.background = '#ffd400';
      el.style.color = '#0033cc';
      el.title = 'You, facing ' + ROSE_FACING[map.pos.f];
    }
    return el;
  }

  const ROSE_LEGEND = [
    ['▲▶▼◀', 'you, facing'],
    ['M', 'monster'], ['F', 'fountain'], ['f', 'food'], ['b', 'booze'], ['s', 'spleen'],
    ['C', 'chest'], ['×', 'done'], ['○', 'start'], ['•', 'decor'],
    ['dark', 'hedge; a letter on it is a cipher plaque']
  ];

  // A small captioned table; `empty` is shown instead of the rows when there are none.
  function roseTable(caption, heads, rows, empty) {
    const t = document.createElement('table');
    t.style.cssText = 'border-collapse:collapse;font-size:11px;background:#fff';
    const cap = document.createElement('caption');
    cap.style.cssText = 'font-weight:bold;text-align:left';
    cap.textContent = caption;
    t.appendChild(cap);
    const hr = document.createElement('tr');
    heads.forEach(function (h) {
      const th = document.createElement('th');
      th.style.cssText = 'border:1px solid #999;padding:1px 4px;background:#eee;text-align:left';
      th.textContent = h;
      hr.appendChild(th);
    });
    t.appendChild(hr);
    if (!rows.length) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = heads.length;
      td.style.cssText = 'border:1px solid #999;padding:1px 4px;color:#555';
      td.textContent = empty || '';
      tr.appendChild(td);
      t.appendChild(tr);
    }
    rows.forEach(function (r) {
      const tr = document.createElement('tr');
      r.forEach(function (c, i) {
        const td = document.createElement('td');
        td.style.cssText = 'border:1px solid #999;padding:1px 4px' +
          (i === 0 ? ';font:bold 11px monospace;text-align:center' : '');
        td.textContent = c;
        tr.appendChild(td);
      });
      t.appendChild(tr);
    });
    return t;
  }

  function buildRosePanel(map, onReset) {
    const wrap = document.createElement('div');
    wrap.id = 'tm-rosegarden';
    wrap.style.cssText = 'flex:0 1 auto;min-width:0;padding:6px;border:1px solid #888;' +
      'background:#fff;text-align:center;font-size:12px';

    const head = document.createElement('div');
    head.style.cssText = 'margin-bottom:4px';
    const title = document.createElement('b');
    title.textContent = 'Garden map — started ' + roseStamp(map.startedAt) + ' ';
    head.appendChild(title);
    const reset = document.createElement('button');
    reset.type = 'button';
    reset.className = 'button';
    reset.textContent = 'Reset map';
    reset.addEventListener('click', function () {
      if (window.confirm('Throw away this map and start mapping again?')) onReset();
    });
    head.appendChild(reset);
    wrap.appendChild(head);

    const b = mapBounds(map.grid, map.w);
    const grid = document.createElement('div');
    grid.style.cssText = 'display:inline-grid;gap:1px;background:#999;border:1px solid #999;' +
      'grid-template-columns:repeat(' + (b.x1 - b.x0 + 1) + ',15px)';
    for (let y = b.y0; y <= b.y1; y++) {
      for (let x = b.x0; x <= b.x1; x++) grid.appendChild(roseCell(map, x, y));
    }
    wrap.appendChild(grid);

    // The checklist and the legend as tables, side by side under the map. They are
    // also the touch path: cell tooltips never show on a phone.
    const pois = Object.keys(map.pois).map(function (id) { return map.pois[id]; });
    const things = roseTable('Things', ['', 'What', 'State'], pois.map(function (p) {
      return [ROSE_POI_GLYPH[p.k] || '?', p.label, p.d ? '× done' : 'pending'];
    }), 'None seen yet.');
    const key = roseTable('Legend', ['', 'Means'], ROSE_LEGEND);
    const tables = document.createElement('div');
    tables.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;justify-content:center;' +
      'align-items:flex-start;margin-top:6px;text-align:left';
    tables.appendChild(things);
    tables.appendChild(key);
    wrap.appendChild(tables);

    const letters = map.plaques.slice().sort(function (a, c) { return a.y - c.y || a.x - c.x; })
      .map(function (q) { return plaqueLetter(q.icon); });
    const plq = document.createElement('div');
    plq.style.cssText = 'margin-top:4px';
    plq.textContent = letters.length ? 'Plaques, top to bottom: ' + letters.join(' ') : 'No plaques seen yet.';
    wrap.appendChild(plq);
    return wrap;
  }

  // The game's own list of things (#rgpois): one form (class rgpoi) per point of
  // interest, each with a button that takes you to it. Once the 3D view is up the page
  // hides the list as screen-reader-only (class rgsr), so a sighted player only reaches
  // it by pressing Tab into it. Show it: swap rgsr for a class of our own. Any non-empty
  // class also keeps the renderer, which sets rgsr only on a list with no class at all,
  // from hiding it again should it run after us. A list with no class (the page's
  // fallback when the 3D view cannot start) is already shown and is left alone.
  function showRosePois() {
    const list = document.getElementById('rgpois');
    if (list && list.className === 'rgsr') list.className = 'tm-rgpois';
  }

  // Each rgpoi form carries the player's cell (rgx, rgy, rgf) as the page was loaded;
  // the renderer fills in the current one only on the form it submits for F. Keep them
  // all current, so a button pressed after walking sends where you stand.
  function syncRosePoiForms(pos) {
    const forms = document.getElementsByClassName('rgpoi');
    for (let i = 0; i < forms.length; i++) {
      const f = forms[i];
      if (!f.rgx || !f.rgy || !f.rgf) continue;
      f.rgx.value = pos.x;
      f.rgy.value = pos.y;
      f.rgf.value = pos.f;
    }
  }

  // The buttons in #rgpois come in the page's own order. Put them in the order a
  // player works through a garden: free items (food, booze, spleen) first, then
  // fights, then fountains, then chests; anything else last. Fights come in a fixed
  // order of monsters (ROSE_MONSTER_ORDER, matched in the label, e.g. "Fight rose
  // golem"), so the same monsters sit together and the order does not shift when one is
  // beaten; a monster not in the list comes after them, by label. Within a kind,
  // things with the same label sit together, by label; otherwise the page's order
  // holds. A form's data-i is its poi id, the key of map.pois.
  const ROSE_POI_ORDER = { food: 0, booze: 0, spleen: 0, monster: 1, fountain: 2, chest: 3 };
  const ROSE_MONSTER_ORDER = ['rose golem', 'giant flamingo statue', 'rose garden gnome',
    'hollow-eyed angel statue', 'rose garden ghost'];
  function roseMonsterRank(label) {
    const l = String(label || '').toLowerCase();
    for (let n = 0; n < ROSE_MONSTER_ORDER.length; n++) {
      if (l.indexOf(ROSE_MONSTER_ORDER[n]) !== -1) return n;
    }
    return ROSE_MONSTER_ORDER.length;
  }
  function roseSortedForms(forms, pois) {
    const items = forms.map(function (f, i) {
      const p = pois[f.getAttribute('data-i')];
      const r = p && ROSE_POI_ORDER[p.k];
      return {
        f: f, r: r === undefined ? 4 : r,
        m: p && p.k === 'monster' ? roseMonsterRank(p.label) : 0,
        l: (p && p.label) || '', i: i
      };
    });
    return items.sort(function (a, b) {
      return a.r - b.r || a.m - b.m || (a.l < b.l ? -1 : a.l > b.l ? 1 : 0) || a.i - b.i;
    }).map(function (o) { return o.f; });
  }
  // Each sorted form takes the place of one of the old ones, so whatever else sits
  // between them in the list stays where it was.
  function sortRosePois(pois) {
    const forms = Array.prototype.slice.call(document.getElementsByClassName('rgpoi'));
    const sorted = roseSortedForms(forms, pois);
    const slots = forms.map(function (f) {
      const c = document.createComment('');
      f.parentNode.insertBefore(c, f);
      return c;
    });
    slots.forEach(function (c, i) { c.parentNode.replaceChild(sorted[i], c); });
  }

  function initRoseGarden() {
    if (document.getElementById('tm-rosegarden')) return;
    if (!document.querySelector(
        'input[name="whichchoice"][value="' + ROSE_CHOICE + '"]')) {
      return;
    }
    const rg = (window.RG && typeof window.RG.grid === 'string' && window.RG) ||
      parseRoseGarden(document.documentElement.innerHTML);
    if (!rg) return;
    const anchor = document.getElementById('rgwrap') || document.getElementById('rgtext');
    if (!anchor || !anchor.parentNode) return;
    showRosePois();

    const stored = loadRoseMap();
    let map = stored ? mergeMap(stored, rg, Date.now()) : freshMap(rg, Date.now());
    saveRoseMap(map);
    sortRosePois(map.pois);

    // Map beside the 3D view, not under it, so both are on screen at once. The view
    // and its key legend (#rgwrap) go into a flex row with the panel that never wraps:
    // the view takes what the panel leaves (down to the renderer's minimum width) and
    // the panel's two tables wrap inside it when space is short. The renderer sizes the view from
    // #rgwrap's width on resize, so give it one after the move.
    let layout = null;
    if (anchor.id === 'rgwrap') {
      layout = document.createElement('div');
      layout.id = 'tm-rosegarden-layout';
      layout.style.cssText = 'display:flex;flex-wrap:nowrap;gap:8px;justify-content:center;' +
        'align-items:flex-start';
      anchor.parentNode.insertBefore(layout, anchor);
      layout.appendChild(anchor);
      anchor.style.width = 'auto';
      anchor.style.margin = '0';
      anchor.style.flex = '1 1 0';
      anchor.style.minWidth = '240px';   // the renderer's own minimum view width
      try { window.dispatchEvent(new Event('resize')); } catch (e) { /* no resize event */ }
    }

    let panel = null;
    function draw() {
      const next = buildRosePanel(map, function () {
        const keep = map.pos;
        map = freshMap(rg, Date.now());
        map.pos = keep;
        saveRoseMap(map);
        draw();
      });
      if (panel && panel.parentNode) panel.parentNode.replaceChild(next, panel);
      else if (layout) layout.appendChild(next);
      else anchor.parentNode.insertBefore(next, anchor);
      panel = next;
    }
    draw();

    // The renderer's position save: follow it, then pass the request on untouched.
    const proto = window.XMLHttpRequest && window.XMLHttpRequest.prototype;
    if (proto && !proto.tmRoseGardenHooked) {
      proto.tmRoseGardenHooked = true;
      const send = proto.send;
      proto.send = function (body) {
        const pos = parsePosBody(body);
        if (pos) {
          map.pos = pos;
          saveRoseMap(map);
          draw();
          syncRosePoiForms(pos);
        }
        return send.apply(this, arguments);
      };
    }
  }

  // --- Dispatch --------------------------------------------------------
  // Run last, so the `const` config above is past its temporal dead zone by the
  // time addButton()/firePath() read it. The all-in-one loader @requires every KoL
  // script and runs them on the union of all matched pages; gating by page here
  // keeps each feature off sibling frames. A no-op gate for the standalone
  // install, whose @match already scopes it.
  const PATH = location.pathname;
  const UI_FEATURES = [
    { id: 'button', label: 'the IotM menu button' },
    { id: 'codpiece', label: 'Codpiece in the IotM popup' },
    { id: 'baseball', label: 'Play Ball in the IotM popup' },
    { id: 'cup13', label: 'Cup of 13s in the IotM popup' },
    { id: 'radiobackpack', label: 'Radio Backpack in the IotM popup' },
    { id: 'hellsbells', label: "Hell's Bells planner on the workshed" }
  ];
  if (/\/(awesomemenu|topmenu)\.php/i.test(PATH)) {
    addButton();
    kolUiSettingsGear();
    kolUiOnChange(function () {
      const btn = document.getElementById('tm-iotm-btn');
      if (kolUiHidden('iotm', 'button')) {
        closePopup();
        if (btn && btn.parentNode) btn.parentNode.removeChild(btn);
      } else {
        addButton();
      }
    });
  } else if (/\/account\.php/i.test(PATH)) {
    kolUiSettingsSection('iotm', 'KoL IotM Menu', UI_FEATURES);
  } else if (/\/choice\.php/i.test(PATH)) {
    initBallDoneSniff();
    initDecorator();
    initCup13Sort();
    initBallPitchHighlight();
    initSupplyDrop();
    initRoseGarden();
    initHellsBells();
  } else if (/\/(fight|adventure)\.php/i.test(PATH)) {
    initBallDoneSniff();
    initHellsBellsFight();
  }
})();
