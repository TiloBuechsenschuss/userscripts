// ==UserScript==
// @name         Fallen London UX Enhancers
// @author       Tilo
// @namespace    https://github.com/TiloBuechsenschuss
// @downloadURL  https://raw.githubusercontent.com/TiloBuechsenschuss/userscripts/refs/heads/main/FallenLondon/ux-enhancers.js
// @version      3.16
// @description  Small quality-of-life tweaks for Fallen London, behind a docked "UX" button.
// @match        https://www.fallenlondon.com/*
// @match        https://fallenlondon.com/*
// @run-at       document-idle
// @noframes
// @grant        none
// ==/UserScript==

/*
 * Fallen London UX Enhancers
 *
 * A grab-bag of small quality-of-life tweaks for Fallen London.
 * A "UX" button docked INTO Fallen London's own chrome beside its travel control -- under the big
 *   Travel button on the wide layout, as one more icon in the banner on the narrow one -- so it
 *   takes up space in the page like any other control and covers nothing.
 * It opens a menu of reference panels; the last line of that menu switches it back to floating over
 *   the page if you preferred it that way, and it falls back to floating on its own if Fallen
 *   London's chrome cannot be found.
 * Every panel's header carries a fullscreen button beside its close button, which takes the panel
 *   off the popover and over the whole screen and back; the choice is remembered, so a long panel
 *   opens at full size every time rather than needing the button pressed again.
 * The first panel is Factions, a table of every faction with your current Renown and Favours (read
 *   off the Myself tab and remembered, so it is there from anywhere in London), the three Renown
 *   items each unlocks at Renown 10/25/40, and the Faction Item that turns Favours into Renown,
 *   with where to buy it and what it costs.
 * Renown and Favours come off the Myself tab and which items you hold off Possessions; both are
 *   remembered, and opening the panel refreshes them in the background. Walking onto either tab
 *   with the panel open redraws it, and a refresh Choice Helper runs is banked here too. Walking
 *   onto a tab a background refresh is loading stops that load.
 * A Renown item you could go and collect right now -- Renown reached and the Favours in hand --
 *   gets a filled "!" badge and is listed at the top; one whose Renown is high enough but whose
 *   Favours are still short gets an outlined "!"; and any faction whose Favours have hit the cap of
 *   7 and are being thrown away is called out too.
 * A faction you are done with -- Renown 40 and all three Renown items held -- is listed last under
 *   a "Done" divider and faded, and its Favours at the cap are only outlined, not called out.
 * Each row has a "use" button that opens that faction's item on the Possessions tab so its options
 *   appear.
 * Fallen London Choice Helper, a separate script, adds its own panels -- Zailing, Port Carnelian,
 *   Scientific Voyages and Fruits of the Zee -- to the same menu when it is installed; the rating
 *   badges on cards and storylets that were part of this script until 3.0 live there now.
 * On the Possessions tab, picking a stat in the "Show:" filter puts a gold star on the item in
 *   every equipment slot that gives the most of it -- every one, where two tie, and none in a slot
 *   where nothing gives any -- with a line above the list saying what the stars mean and what the
 *   starred items add up to worn together.
 * The filter also gains a BDR choice after Bizarre, which scores each item on its Bizarre, Dreaded
 *   and Respectable added together, so Bizarre +3 beats Respectable +2.
 * A menace works too: pick Nightmares, Scandal, Suspicion or Wounds and the star goes to the item
 *   that does most against its build-up, scored the way the Menaces guide does -- reduces 1,
 *   greatly 2, massively 4, and an item that increases it counts against itself.
 * The stars only highlight; nothing on the Possessions tab equips anything.
 * Beside every action that has challenges there is an "Optimize equipment" button. It reads your levels,
 *   your outfit and the open storylet from the game's own API, works out which outfit gives the best
 *   chance of passing all the challenges (fewest changes on a tie, and never breaking a requirement
 *   you meet now), and equips it by clicking through the game's own Possessions tab and back, so
 *   the Story tab refreshes without a page reload (if that cannot be done it uses the API and
 *   reloads). The line under the button gives the
 *   chance before and after -- as the game itself shows it -- what changed, and an Undo. It fills an empty slot when an
 *   item helps, but never empties a slot that holds something, leaves locked slots alone, and
 *   refuses a challenge that combines stats.
 * Saved outfits make it faster. An action that tests one stat is served by an outfit named for it
 *   ("Persuasive" or "PER"): the script switches to it and calculates from there, one switch and no
 *   reload. Other actions are served by a "temp" outfit that already holds the stat set (named
 *   temp + the stats' three-letter codes), or the improvements are saved into a free temp outfit
 *   (named temp1, temp2 ...) and it is renamed to that key. Outfits not named like that ("temp" and
 *   then the end, a digit or a capital letter; "Tempest" is not one) are never written to. Every
 *   switch is confirmed against a fresh read of the worn outfit; if the outfit locks the action or
 *   cannot reach the chance you had, the script switches back and says so, and it never saves an
 *   outfit the game shows locking the action. With unsaved changes on the worn outfit
 *   the button asks for a second tap before it switches anything.
 * The button sits left of the game's own button with the same shape; the result panel is under the row.
 * The Possessions tab gets an "Empty outfit" button (a round trash-can icon beside the game's own
 *   star / edit / save buttons) that takes everything off the worn outfit and
 *   saves it, for temp outfits only; the result stays shown across the reload.
 * Under the outfit box, a red round warning-sign icon does that for every temp outfit in one go:
 *   it lists them and asks first, then goes back to the outfit you were wearing.
 * Built as a feature registry so further tweaks can be added as entries.
 */

(function () {
  'use strict';

  // --- BEGIN tm-fl-ui-settings (keep byte-identical across scripts) ---
  // Shared "show / hide this piece of UI" switches, co-owned by every Fallen London script that
  // carries this block (wiki-links.js, ux-enhancers.js, choice-helper.js). Each script has its
  // own copy and registers what it can switch in one catalogue on the page window, so the
  // settings view lists whichever scripts are installed, in any load order.
  // Only HIDDEN features are stored ({ "<scriptId>.<featureId>": true }), so a feature added
  // later is shown by default. Storage trouble reads as "everything shown".
  const FL_UI_KEY = 'tm-fl-hidden-ui';
  const FL_UI_EVENT = 'fl-ui-settings-change';
  const FL_UI_CATALOGUE = '__flUiFeatures';
  const FL_UI_GROUPS = [
    'Wiki links', 'UX tweaks', 'London', 'Airs of London', 'Zailing', 'Parabola', 'Firmament',
    'Railway & beyond', 'Seasonal', 'Menu entries',
  ];

  function flUiLoad() {
    try {
      const o = JSON.parse(localStorage.getItem(FL_UI_KEY) || '{}');
      return o && typeof o === 'object' && !Array.isArray(o) ? o : {};
    } catch (e) {
      return {};
    }
  }

  function flUiHidden(scriptId, featureId) {
    return flUiLoad()[scriptId + '.' + featureId] === true;
  }

  // Read-modify-write on a fresh read, so two scripts toggling never clobber each other.
  // `storage` events never fire in the document that wrote, and Fallen London is one document,
  // so the change is also announced on the window for this page's own scripts.
  function flUiSetHidden(scriptId, featureId, hidden) {
    const o = flUiLoad();
    const k = scriptId + '.' + featureId;
    if (hidden) o[k] = true; else delete o[k];
    try {
      localStorage.setItem(FL_UI_KEY, JSON.stringify(o));
    } catch (e) { /* storage blocked: the switch just does not stick */ }
    try {
      flUiWin().dispatchEvent(new CustomEvent(FL_UI_EVENT));
    } catch (e) { /* no CustomEvent: the next scan still applies the switch */ }
  }

  // Without a window (a test harness) there is nothing to listen to and nothing to switch.
  function flUiWin() {
    return typeof window === 'object' && window ? window : null;
  }

  function flUiOnChange(fn) {
    const w = flUiWin();
    if (!w) return;
    w.addEventListener(FL_UI_EVENT, function () { fn(); });
    w.addEventListener('storage', function (e) {
      if (e.key === FL_UI_KEY || e.key === null) fn();
    });
  }

  // Add this script's switchable things to the shared catalogue. `features` is
  // [{ id, label, group }]; the same scriptId registered twice merges by feature id.
  function flUiRegister(scriptId, title, features) {
    const w = flUiWin();
    if (!w) return;
    if (!Array.isArray(w[FL_UI_CATALOGUE])) w[FL_UI_CATALOGUE] = [];
    const cat = w[FL_UI_CATALOGUE];
    let entry = cat.find(function (e) { return e.scriptId === scriptId; });
    if (!entry) {
      entry = { scriptId: scriptId, title: title, features: [] };
      cat.push(entry);
    }
    features.forEach(function (f) {
      if (!entry.features.some(function (o) { return o.id === f.id; })) entry.features.push(f);
    });
  }

  // The settings view: a search box, then one collapsible section per category with a group
  // checkbox (a dash = some shown) and one "Show <label>" checkbox per feature. Checked means
  // shown. A menu entry that follows a feature (`follows: { scriptId, id, label }`) is switched off
  // with it: its box is unticked and disabled, and says whose it follows. Plain DOM, so any of the
  // three scripts can draw it (the launcher panel, or a box in the page).
  function flUiRenderSettings() {
    const w = flUiWin();
    const cat = w && Array.isArray(w[FL_UI_CATALOGUE]) ? w[FL_UI_CATALOGUE] : [];
    const byGroup = {};
    cat.forEach(function (entry) {
      entry.features.forEach(function (f) {
        const g = f.group || 'Other';
        (byGroup[g] = byGroup[g] || []).push({
          scriptId: entry.scriptId, id: f.id, label: f.label, follows: f.follows || null,
        });
      });
    });
    const names = Object.keys(byGroup).sort(function (a, b) {
      const ia = FL_UI_GROUPS.indexOf(a), ib = FL_UI_GROUPS.indexOf(b);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || (a < b ? -1 : 1);
    });

    const root = document.createElement('div');
    root.id = 'fl-ui-settings';
    root.style.cssText = 'font:13px/1.4 sans-serif;text-align:left;';
    const intro = document.createElement('p');
    intro.style.cssText = 'margin:0 0 8px;';
    intro.textContent = 'Tick what you want to see. Changes apply at once.';
    root.appendChild(intro);
    const search = document.createElement('input');
    search.type = 'search';
    search.placeholder = 'Search settings';
    search.setAttribute('aria-label', 'Search settings');
    search.style.cssText = 'display:block;box-sizing:border-box;width:100%;margin:0 0 8px;'
      + 'padding:8px;font:inherit;';
    root.appendChild(search);

    const sections = [];
    const followed = function (r) {
      return !!r.follows && flUiHidden(r.follows.scriptId, r.follows.id);
    };
    // Re-reads every box from storage: a switch can change another row (a followed menu entry).
    const syncAll = function () {
      sections.forEach(function (sec) {
        sec.items.forEach(function (it) {
          const off = followed(it.r);
          it.box.disabled = off;
          it.box.checked = !off && !flUiHidden(it.r.scriptId, it.r.id);
          it.note.textContent = off ? ' (off with ' + it.r.follows.label + ')' : '';
        });
        const usable = sec.items.filter(function (it) { return !it.box.disabled; });
        const on = usable.filter(function (it) { return it.box.checked; }).length;
        sec.all.disabled = !usable.length;
        sec.all.checked = !!usable.length && on === usable.length;
        sec.all.indeterminate = on > 0 && on < usable.length;
      });
    };
    const applyFilter = function () {
      const q = search.value.trim().toLowerCase();
      sections.forEach(function (sec) {
        let any = false;
        sec.items.forEach(function (it) {
          it.visible = !q || it.r.label.toLowerCase().indexOf(q) >= 0;
          it.el.style.display = it.visible ? 'block' : 'none';
          any = any || it.visible;
        });
        sec.det.style.display = any ? '' : 'none';
        if (q && any) sec.det.open = true;
      });
    };
    search.addEventListener('input', applyFilter);

    names.forEach(function (g) {
      const rows = byGroup[g].slice().sort(function (a, b) {
        return a.label < b.label ? -1 : a.label > b.label ? 1 : 0;
      });
      const det = document.createElement('details');
      det.style.cssText = 'margin:0 0 6px;border:1px solid rgba(128,128,128,.6);border-radius:3px;';
      const sum = document.createElement('summary');
      sum.style.cssText = 'cursor:pointer;padding:6px 8px;min-height:20px;';
      const all = document.createElement('input');
      all.type = 'checkbox';
      all.style.cssText = 'margin:0 8px 0 0;vertical-align:middle;';
      all.addEventListener('click', function (e) { e.stopPropagation(); });
      const title = document.createElement('span');
      title.textContent = g + ' (' + rows.length + ')';
      sum.appendChild(all);
      sum.appendChild(title);
      det.appendChild(sum);

      const sec = { det: det, all: all, items: [] };
      rows.forEach(function (r) {
        const label = document.createElement('label');
        label.style.cssText = 'display:block;cursor:pointer;padding:6px 8px 6px 28px;min-height:20px;';
        const box = document.createElement('input');
        box.type = 'checkbox';
        box.style.cssText = 'margin:0 8px 0 0;vertical-align:middle;';
        const note = document.createElement('span');
        note.style.cssText = 'opacity:.75;';
        box.addEventListener('change', function () {
          flUiSetHidden(r.scriptId, r.id, !box.checked);
          syncAll();
        });
        label.appendChild(box);
        label.appendChild(document.createTextNode('Show ' + r.label));
        label.appendChild(note);
        det.appendChild(label);
        sec.items.push({ r: r, box: box, note: note, el: label, visible: true });
      });
      // The group box acts on what the search leaves showing, and skips followed entries.
      all.addEventListener('change', function () {
        sec.items.forEach(function (it) {
          if (!it.visible || it.box.disabled || it.box.checked === all.checked) return;
          flUiSetHidden(it.r.scriptId, it.r.id, !all.checked);
        });
        syncAll();
      });
      sections.push(sec);
      root.appendChild(det);
    });
    syncAll();
    return root;
  }

  // FL's own Account page (/account): the settings view as a box after the page's tabs. Appending
  // our own node at the end of the React-managed container is the one safe shape here, and the
  // next scan puts it back if a re-render drops it. The first script to get here creates it;
  // the others find it by id and redraw it only when the catalogue has grown.
  function flUiMountAccountBox() {
    if (typeof location !== 'object' || !location || location.pathname !== '/account') return;
    const host = document.querySelector('.account');
    if (!host) return;
    const w = flUiWin();
    const cat = w && Array.isArray(w[FL_UI_CATALOGUE]) ? w[FL_UI_CATALOGUE] : [];
    const count = cat.reduce(function (n, e) { return n + e.features.length; }, 0);
    let box = document.getElementById('fl-ui-settings-box');
    if (box && box.parentNode === host && box.dataset.count === String(count)) return;
    if (!box) {
      box = document.createElement('section');
      box.id = 'fl-ui-settings-box';
      box.style.cssText = 'margin-top:24px;';
    }
    box.textContent = '';
    const head = document.createElement('h2');
    head.className = 'heading heading--2';
    head.textContent = 'Userscript settings';
    box.appendChild(head);
    box.appendChild(flUiRenderSettings());
    box.dataset.count = String(count);
    if (box.parentNode !== host) host.appendChild(box);
  }
  // --- END tm-fl-ui-settings ---

  // This script is a container for small Fallen London quality-of-life tweaks,
  // in the same spirit as KingdomOfLoathing/ux-enhancers.js. The difference is
  // what a feature is scoped BY. KoL is server-rendered, so each of its
  // features declares the `.php` path it belongs to and runs once. Fallen
  // London is a single-page React app: there is one URL, and storylets, cards
  // and results are swapped into the DOM client-side with no page navigation.
  // So there is no path to gate on and no single document-idle pass that sees
  // everything -- every feature here is instead scoped by the markup it finds,
  // and is re-run on a debounced MutationObserver.
  //
  // Advice on what a storylet or a card does -- the rating badges and the
  // reference panels built on the same tables -- is not in here. That is
  // FallenLondon/choice-helper.js, split out of this file at 3.0; its panels
  // still open from the launcher below, through the registry described in
  // "the other Fallen London script".
  //
  // Adding a feature:
  //   1. Write a `run()` that finds its own markup and bails harmlessly when
  //      that markup isn't on screen. It will be called on the initial pass and
  //      again on every debounced DOM change, so it must be IDEMPOTENT and
  //      cheap -- use a dataset flag or an id guard rather than blindly
  //      injecting.
  //   2. Add a `{ name, run }` entry to FEATURES at the bottom. A feature that
  //      throws is logged and cannot stop the others.
  //
  // A feature that wants a screen of its own rather than a decoration should
  // instead register a PANEL -- see the launcher section further down.

  const SCRIPT_ID = 'FL UX Enhancers';

  // === shared: small DOM helpers =========================================

  // Minimal hyperscript. The panels below are a few hundred nodes of table, and
  // this keeps them readable without an innerHTML string (which would be one
  // more place to get escaping wrong the first time a piece of data is not
  // hardcoded). `props` sets properties, except `style` which is merged and
  // `title`/`href`/... which are plain properties anyway.
  function h(tag, props, children) {
    const el = document.createElement(tag);
    if (props) {
      for (const key of Object.keys(props)) {
        const value = props[key];
        if (value == null) continue;
        if (key === 'style') Object.assign(el.style, value);
        else if (key === 'css') el.style.cssText = value;
        else if (key === 'on') for (const ev of Object.keys(value)) el.addEventListener(ev, value[ev]);
        else el[key] = value;
      }
    }
    for (const child of [].concat(children || []).flat(Infinity)) {
      if (child == null || child === false) continue;
      el.appendChild(typeof child === 'string' || typeof child === 'number'
        ? document.createTextNode(String(child))
        : child);
    }
    return el;
  }

  // A link to the Fallen London wiki. The wiki's Anubis challenge makes
  // Special:Search take many seconds, so link straight to the article and let
  // resolveWikiLinks() re-point only the names the API says are not pages at
  // the "Go" search. Same block as wiki-links.js (see "Wiki URL" there), sharing
  // its lookups through sessionStorage; keep them identical.
  const WIKI_BASE = 'https://fallenlondon.wiki/';
  const WIKI_BAD_TITLE = /[#<>\[\]{}|]/;
  function wikiCleanName(name) {
    return String(name == null ? '' : name).trim().replace(/\s+/g, ' ');
  }
  function wikiSearchHref(name) {
    return WIKI_BASE + 'wiki/Special:Search?'
      + new URLSearchParams({ search: wikiCleanName(name), go: 'Go' }).toString();
  }
  function wikiHref(name) {
    const t = wikiCleanName(name);
    if (!t) return null;
    // Characters no page title can hold: the search is the only useful target.
    if (WIKI_BAD_TITLE.test(t)) return wikiSearchHref(t);
    return WIKI_BASE + 'wiki/' + encodeURIComponent(t.replace(/ /g, '_'))
      .replace(/%3A/gi, ':').replace(/%2F/gi, '/');
  }
  // Marks a link for resolveWikiLinks(). Names that cannot be titles are
  // already search links, so there is nothing to look up.
  function wikiTag(a, name) {
    const t = wikiCleanName(name);
    if (t && !WIKI_BAD_TITLE.test(t)) a.dataset.flWikiTitle = t;
  }

  const WIKI_EXISTS_KEY = 'fl-wiki-exists';
  const wikiInFlight = new Set();
  const wikiFailed = new Set();
  function wikiKnownRead() {
    try { return JSON.parse(sessionStorage.getItem(WIKI_EXISTS_KEY)) || {}; } catch (e) { return {}; }
  }
  function wikiKnownWrite(known) {
    try { sessionStorage.setItem(WIKI_EXISTS_KEY, JSON.stringify(known)); } catch (e) { /* uncached */ }
  }
  function wikiLookup(names) {
    names.forEach(function (n) { wikiInFlight.add(n); });
    const url = WIKI_BASE + 'w/api.php?action=query&redirects=1&format=json&formatversion=2&origin=*'
      + '&titles=' + names.map(encodeURIComponent).join('%7C');
    fetch(url)
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (data) {
        const q = data && data.query;
        if (!q) throw new Error('no query in reply');
        // A name maps to its page through `normalized` (case of the first
        // letter, underscores) and then `redirects`; `pages` are the targets.
        const norm = {}, redir = {}, found = {};
        (q.normalized || []).forEach(function (x) { norm[x.from] = x.to; });
        (q.redirects || []).forEach(function (x) { redir[x.from] = x.to; });
        (q.pages || []).forEach(function (p) { found[p.title] = !p.missing && !p.invalid; });
        const known = wikiKnownRead();
        names.forEach(function (n) {
          const t0 = norm[n] || n;
          known[n] = found[redir[t0] || t0] === true;
        });
        wikiKnownWrite(known);
      })
      .catch(function () { names.forEach(function (n) { wikiFailed.add(n); }); })
      .then(function () {
        names.forEach(function (n) { wikiInFlight.delete(n); });
        resolveWikiLinks();
      });
  }
  function resolveWikiLinks() {
    const anchors = document.querySelectorAll('a[data-fl-wiki-title]:not([data-fl-wiki-checked])');
    if (!anchors.length) return;
    const known = wikiKnownRead();
    const need = new Set();
    anchors.forEach(function (a) {
      const name = a.dataset.flWikiTitle;
      if (name in known) {
        a.dataset.flWikiChecked = '1';
        if (!known[name]) a.href = wikiSearchHref(name);
      } else if (!wikiInFlight.has(name) && !wikiFailed.has(name)) {
        need.add(name);
      }
    });
    const names = Array.from(need);
    for (let i = 0; i < names.length; i += 50) wikiLookup(names.slice(i, i + 50));
  }

  function wikiLink(name, text, style) {
    const href = wikiHref(name);
    if (!href) return document.createTextNode(text || String(name || ''));
    const a = h('a', {
      href: href, target: '_blank', rel: 'noopener',
      textContent: text || name,
      title: 'FL wiki: ' + name,
      style: Object.assign({ color: 'inherit', textDecoration: 'none', borderBottom: '1px dotted currentColor' }, style || {}),
    });
    wikiTag(a, name);
    return a;
  }

  // === shared: names =====================================================

  // Names are matched loosely: lowercased, with every run of non-alphanumerics
  // squashed to one space. That absorbs the punctuation the game and the wiki
  // can disagree about -- "A Constable!" / "A Constable", "A... pickpocket?" /
  // "A pickpocket" -- and the hyphen in "The Rat-Catcher". None of the squashed
  // keys collide with each other.
  //
  // HTML TAGS COME OFF FIRST, and they have to: Fallen London writes markup
  // into the names it hands us. A festival ship's Possessions label italicises
  // its class -- the attribute holds `&lt;i&gt;Obstinate&lt;/i&gt;-class
  // Cruiser`, which the HTML parser decodes, so `getAttribute` returns real
  // tags. Squashing that straight away does not remove the tags, it DISSOLVES
  // them: `<` `>` and `/` go, and their letters stay behind as words, giving
  // "i obstinate i class cruiser" where the table says "obstinate class
  // cruiser". A ship the player was wearing therefore read as un-owned
  // (reported 2026-09-10, with the capture).
  //
  // Only a real tag is taken -- `</?tag …>` -- and never any pair of angle
  // brackets, so prose that happens to contain `a < b > c` still loses the
  // brackets to the squash and keeps every word around them.
  const TAG_RE = /<\/?[a-z][a-z0-9]*(?:\s[^<>]*)?>/gi;

  function normalizeName(name) {
    return String(name == null ? '' : name)
      .replace(TAG_RE, ' ')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  }

  // The key an ITEM is filed under: `normalizeName` with a leading article
  // thrown away as well.
  //
  // Every table in this file takes an item's name from its WIKI PAGE TITLE,
  // which keeps the article -- "A Faceted Decanter of Drownie Effluvia", "An
  // Inquisitive Lamp-cat". Fallen London's own Possessions markup drops it:
  // the captured `aria-label` reads "Scrimshander Carving Knife", not "A
  // Scrimshander Carving Knife". So the two vocabularies disagree on a word
  // that carries no meaning, and a straight `normalizeName` comparison filed
  // them as two different items -- which is exactly what happened (reported
  // 2026-09-10: the checklist called a Decanter missing that was sitting in
  // the player's hold).
  //
  // Patching the table entry would have fixed ONE row. It is a whole class:
  // the same table already spells the Knife the game's way and the Jillyfleur
  // Cloak the wiki's, and every faction and Renown item is transcribed from
  // the wiki too. So the gap is closed once, here, at the one boundary where a
  // wiki name is compared against a game name -- and the tables go on citing
  // their source, which is what makes them checkable.
  //
  // Used on BOTH sides: the possessions map is keyed by it and every lookup
  // goes through it, so it does not matter which side has the article. It is
  // deliberately NOT what card and storylet names use -- there a leading "A"
  // is part of a title Fallen London and the wiki agree on ("A Reef of
  // Wrecks"), and throwing it away would only invite a collision.
  function itemKey(name) {
    const key = normalizeName(name);
    // Never down to nothing: an item actually called "The" keeps its name.
    const bare = key.replace(/^(?:a|an|the) +/, '');
    return bare || key;
  }

  // === shared: the other Fallen London script ============================
  //
  // UX Enhancers and Choice Helper were one file until UX Enhancers 3.0. A
  // userscript has no imports, so the two share no code: every helper both
  // need is carried by both, byte for byte (tests/fl-shared-
  // helpers.test.mjs holds them to it). What they share at RUN time goes
  // through the page instead, as one array and one event on `window` --
  // both scripts are `@grant none`, so both see the page's own `window`.
  //
  //  - PANEL_REGISTRY is the launcher menu as far as the other script is
  //    concerned. Choice Helper pushes its panels onto it; UX Enhancers reads
  //    it every time the menu is drawn, so which of the two loaded first does
  //    not matter.
  //  - FRAME_EVENT hands a hidden frame's document across while the frame is
  //    still up. A background refresh boots the whole SPA a second time, and
  //    before the split ONE boot of /myself banked the Factions, festival and
  //    Port Carnelian numbers together. Two scripts each booting their own
  //    would double that, so whoever loads a page shares it, the other banks
  //    its own numbers off it, and its cache is then fresh enough that its
  //    own refresh has nothing to do.
  //
  // Only SCRIPT_ID differs between the two files, and it is declared outside
  // this block.
  const PANEL_REGISTRY = '__flUxPanels';
  const FRAME_EVENT = 'fl-ux-shared-frame';

  function pageWindow() {
    return typeof window !== 'undefined' && window && window.addEventListener ? window : null;
  }

  // The shared panel list, created by whichever script asks first.
  function sharedPanels() {
    const w = pageWindow();
    if (!w) return null;
    if (!Array.isArray(w[PANEL_REGISTRY])) w[PANEL_REGISTRY] = [];
    return w[PANEL_REGISTRY];
  }

  // Called from inside a frame's `extract`, which is the only moment the
  // document is guaranteed to still be there: `loadInFrame` removes the frame
  // as soon as `extract` answers. The listeners run synchronously, so they
  // are done reading before that happens.
  function shareFrame(path, doc) {
    const w = pageWindow();
    if (!w || !w.dispatchEvent || typeof CustomEvent !== 'function') return;
    try {
      w.dispatchEvent(new CustomEvent(FRAME_EVENT, {
        detail: { from: SCRIPT_ID, path: path, doc: doc },
      }));
    } catch (e) { /* the other script just refreshes on its own */ }
  }

  function onSharedFrame(handler) {
    const w = pageWindow();
    if (!w) return;
    w.addEventListener(FRAME_EVENT, function (e) {
      const d = e && e.detail;
      if (!d || d.from === SCRIPT_ID || !d.doc) return;
      try {
        handler(d.path, d.doc);
      } catch (err) {
        console.error(SCRIPT_ID + ': reading a shared frame failed.', err);
      }
    });
  }

  // When a frame's page counts as loaded. Shared, so the page one script
  // shares is always one the other would have accepted from its own frame.
  function myselfLoaded(doc) {
    const got = readQualities(doc);
    // Wait for a list that actually has faction qualities in it -- a
    // half-rendered page can show a handful and would bank a page of false
    // zeroes otherwise.
    if (!got) return null;
    for (const key of got.values.keys()) {
      if (/^(Renown|Favours|Connected):/i.test(key)) return got;
    }
    return null;
  }

  function possessionsLoaded(doc) {
    const got = readPossessionCounts(doc);
    return got && got.size > 20 ? got : null;
  }

  // === shared: the launcher ==============================================
  //
  // A floating button, parked beside FL's own travel control, that opens a
  // menu of reference PANELS.
  //
  // It is deliberately `position:fixed` on document.body rather than injected
  // into Fallen London's own chrome: nothing injected there survives a React
  // re-render, and nothing of the game's gets shoved around this way. Only the
  // POINT it is fixed to is read off the game -- see "where the launcher sits"
  // below, which is the one place that decides it.

  const UI = {
    bg: '#1c1a17',
    bgAlt: '#242119',
    line: '#3d372c',
    text: '#e4dcc5',
    dim: '#a2977c',
    accent: '#b8912f',
    font: '"Roboto Slab", Georgia, serif',
  };

  const LAUNCHER_ID = 'fl-ux-launcher';
  // The button has an id of its own because it no longer lives inside the
  // root: docked, it is somewhere in Fallen London's chrome, and both the
  // travel-anchor search and the outside-click handler have to recognise it
  // there.
  // Both ids are also a CROSS-FILE CONTRACT: Choice Helper finds this button
  // by id to dock its dive-depth control immediately behind it, and tells a
  // floating button from a docked one by whether its parent is LAUNCHER_ID.
  // Change them in both scripts or not at all.
  const LAUNCHER_BUTTON_ID = 'fl-ux-launcher-button';

  // A panel is a screen of its own behind the launcher menu. Add one by
  // pushing a { id, icon, label, hint, render, group } entry: `render(ctx)` returns
  // the element to show, and is called fresh on every open so a panel showing live
  // values never has to invalidate a cache. `group` files it under a menu heading
  // (MENU_GROUPS); a Seasonal one can be marked running in Settings, see `runningFestivals`.
  //
  // These are this script's own. The menu also offers whatever the other
  // Fallen London script has put on the shared registry -- Choice Helper's
  // Zailing, Port Carnelian, Scientific Voyages and the rest -- each under its
  // group, in the order they were registered.
  const PANELS = [
    {
      id: 'factions',
      icon: '⚔',
      label: 'Factions',
      group: 'General',
      hint: 'Renown, Favours, Renown items and each faction’s Faction Item',
      render: renderFactionsPanel,
    },
  ];

  // The menu's headings, in order. A panel with no group, or one not listed here, goes under
  // Other. A Seasonal panel the player has marked running is lifted out of its group to the top,
  // under "In season", so a festival's panel is the first thing in the menu while it runs.
  const MENU_GROUPS = ['General', 'Activities', 'Seasonal', 'Other'];
  const MENU_IN_SEASON = 'In season';
  const MENU_SEASONAL = 'Seasonal';

  // Which festivals are on is the player's to say, ticked in Settings ("Festivals running").
  // It used to be a date window per panel, but a festival's dates shift from year to year (2026's
  // Hallowmas opened days after the window did) and the game's own switch is a world quality no
  // page shows. Stored as the ids of the Seasonal panels marked running; nothing is running by
  // default, and storage trouble reads as nothing running.
  const RUNNING_KEY = 'fl-ux-running-festivals';

  function runningFestivals() {
    try {
      const a = JSON.parse(localStorage.getItem(RUNNING_KEY) || '[]');
      return Array.isArray(a) ? a.filter(function (id) { return typeof id === 'string'; }) : [];
    } catch (e) {
      return [];
    }
  }

  function setFestivalRunning(id, on) {
    const ids = runningFestivals().filter(function (x) { return x !== id; });
    if (on) ids.push(id);
    try {
      localStorage.setItem(RUNNING_KEY, JSON.stringify(ids));
    } catch (e) { /* private mode; it just won't be remembered */ }
  }

  // [{ label, panels }] in menu order, empty groups left out. Order within a group is the
  // order the panels came in. `running` is the ids of the festivals marked running.
  function menuGroups(panels, running) {
    const groups = [MENU_IN_SEASON].concat(MENU_GROUPS).map(function (label) {
      return { label: label, panels: [] };
    });
    for (const p of panels) {
      if (p.group === MENU_SEASONAL && running.indexOf(p.id) !== -1) { groups[0].panels.push(p); continue; }
      const at = MENU_GROUPS.indexOf(p.group);
      groups[1 + (at === -1 ? MENU_GROUPS.indexOf('Other') : at)].panels.push(p);
    }
    return groups.filter(function (g) { return g.panels.length; });
  }

  // The settings screen itself. It is never in the shared registry and never switchable: it is
  // the way back to every other switch. Last in the menu.
  const SETTINGS_PANEL = {
    id: 'settings',
    icon: '⚙',
    label: 'Settings',
    hint: 'Choose which badges, tweaks and menu entries to show, and which festivals are running',
    render: renderSettingsPanel,
  };

  // The shared settings view, with this script's "Festivals running" box above it: one checkbox
  // per Seasonal panel, off by default. The box is this script's alone, so it lives outside the
  // byte-identical block and the Account page's copy of the view goes without it.
  function renderSettingsPanel() {
    const settings = flUiRenderSettings();
    const festivals = allPanels().filter(function (p) { return p.group === MENU_SEASONAL; });
    if (!festivals.length) return settings;
    const running = runningFestivals();
    const box = h('fieldset', {
      id: 'fl-ux-festivals',
      css: 'margin:0 0 10px;padding:6px 8px;border:1px solid rgba(128,128,128,.6);border-radius:3px;'
        + 'font:13px/1.4 sans-serif;text-align:left;',
    }, [
      h('legend', { css: 'padding:0 4px;font-weight:bold;' }, ['Festivals running']),
      h('p', { css: 'margin:0 0 4px;opacity:.75;' },
        ['Tick a festival while it is on: its panel moves to the top of the menu, under In season.']),
      festivals.map(function (p) {
        const tick = h('input', {
          type: 'checkbox',
          checked: running.indexOf(p.id) !== -1,
          css: 'margin:0 8px 0 0;vertical-align:middle;',
          on: { change: function (e) { setFestivalRunning(p.id, e.currentTarget.checked); } },
        });
        return h('label', { css: 'display:block;cursor:pointer;padding:6px 0;min-height:20px;' },
          [tick, p.label + ' is running']);
      }),
    ]);
    return h('div', null, [box, settings]);
  }

  // Ours first, then the registry's, each id once, switched-off ones included. An entry without a
  // `render` is dropped rather than drawn as a button that throws when it is pressed.
  function allPanels() {
    const out = PANELS.slice();
    const shared = sharedPanels();
    if (shared) {
      for (const panel of shared) {
        if (!panel || !panel.id || typeof panel.render !== 'function') continue;
        if (out.some(function (p) { return p.id === panel.id; })) continue;
        out.push(panel);
      }
    }
    return out;
  }

  // Menu entries the player switched off (category "Menu entries") are left out. Grouped, and
  // without Settings, which the menu draws on its own at the bottom. `running` defaults to what
  // the player ticked; a test passes its own.
  function menuPanelGroups(running) {
    return menuGroups(allPanels().filter(function (p) {
      return !panelHidden(p);
    }), running || runningFestivals());
  }

  // Every entry in menu order, Settings last.
  function menuPanels(running) {
    const flat = [];
    menuPanelGroups(running).forEach(function (g) { flat.push.apply(flat, g.panels); });
    return flat.concat([SETTINGS_PANEL]);
  }

  // Off by its own switch, or because the feature it follows is off (a festival's panel goes
  // with the festival).
  function panelHidden(p) {
    return flUiHidden('menu', p.id)
      || !!(p.follows && flUiHidden(p.follows.scriptId, p.follows.id));
  }

  function btnStyle(extra) {
    return Object.assign({
      display: 'block', width: '100%', textAlign: 'left', boxSizing: 'border-box',
      padding: '7px 12px', margin: '0', border: '0', background: 'transparent',
      color: UI.text, font: '13px ' + UI.font, cursor: 'pointer',
    }, extra || {});
  }

  // --- where the launcher sits -------------------------------------------
  //
  // It used to be pinned to the bottom-right corner of the viewport, full
  // stop. On the narrow (mobile) layout that is exactly where Fallen London
  // puts its own fixed bottom bar, so the "UX" button sat on top of it.
  //
  // It is still `position:fixed` on `document.body` -- nothing is injected
  // into FL's chrome, so a React re-render still cannot knock it out and it
  // still cannot shove anything around -- but the point it is fixed to is now
  // computed from FL's own TRAVEL control. All three of its shapes are
  // VERIFIED against real markup (2026-09-02), and there are three because FL
  // renders a different one per layout:
  //
  //   wide desktop, in the right-hand sidebar's `div.travel`:
  //     <button class="button button--primary travel-button--infobar"
  //             type="button">Travel</button>
  //
  //   narrower desktop, above the storylet list -- note this one has NO class
  //   of its own, only its container names it:
  //     <div class="storylets__welcome-and-travel"> ...
  //       <button class="button button--primary" type="button">Travel</button>
  //
  //   mobile, the compass in the banner:
  //     <li class="banner-item"><button class="button--link banner__button"
  //           title="Map" type="button">
  //       <i class="fa fa-compass fa-3x icon--has-transition"></i>
  //       <span class="u-visually-hidden">Map</span></button></li>
  //
  // The mobile one is the reason `crowdedLeft` exists: it is one `li` in a row
  // of them, so the space beside it belongs to the next icon along, and the
  // launcher has to go over the row rather than into it.
  //
  // If every selector misses, `findTravelAnchor` returns null and the launcher
  // goes back to the corner -- lifted clear of a bottom bar if one can be
  // found, which is the complaint that started this. Null is a supported
  // outcome, not a failure.

  const LAUNCHER_GAP = 8;   // breathing room between the launcher and the anchor
  const LAUNCHER_EDGE = 8;  // and never closer than this to a viewport edge

  const TRAVEL_SELECTORS = [
    // Wide desktop: the sidebar's Travel button, by its own class and then by
    // its container, since only one of the two has to survive a reskin.
    '.travel-button--infobar',
    '.travel button.button--primary',
    // Narrower desktop: the button with no class of its own.
    '.storylets__welcome-and-travel button',
    // Mobile: the compass. Both the `title` and the visually-hidden label say
    // "Map"; the icon is the `.fa-compass` inside it.
    'button[title="Map" i]',
    '.banner__button .fa-compass',
    '.fa-compass',
  ];

  let launcherRoot = null;
  let launcherPanelHost = null;
  let launcherMenu = null;
  let launcherButton = null;
  let launcherDock = null;    // the wrapper the button sits in inside FL's chrome
  let launcherDocked = false; // ...or false, when it is floating after all
  let launcherBound = false;
  let travelAnchor = null;

  // Docked by default. The floating button was the original design and it is
  // still the fallback -- but a fixed button is over the page by definition,
  // and beside the wide layout's Travel button that means over the storylet
  // column. Docking puts it IN the page, where it takes up space like any
  // other control and covers nothing.
  const DOCK_KEY = 'fl-ux-launcher-dock';

  function dockPreferred() {
    try {
      return localStorage.getItem(DOCK_KEY) !== 'float';
    } catch (e) {
      return true;
    }
  }

  function setDockPreferred(on) {
    try {
      localStorage.setItem(DOCK_KEY, on ? 'dock' : 'float');
    } catch (e) { /* private mode; it just won't be remembered */ }
  }

  // Fullscreen, and it is REMEMBERED between panels on purpose (added
  // 2026-09-06). The popover is sized to hang off the launcher button, which
  // is the right shape for a lookup table and the wrong one for the festival
  // checklist -- that one runs to several screens and is close to unreadable
  // in a 660px box on a phone. Someone who wanted the whole screen for one
  // panel wants it for the next, and having to press the same button on every
  // open is the annoyance this setting exists to remove. It lives beside the
  // dock preference for the same reason that one does: it is the answer to
  // "this box is in the way", which is a thought you have while looking at
  // the box, not while looking for a settings screen.
  // **Confirmed in-game by the author on 2026-09-06**, the carry-over to the
  // next panel included -- so the fixed-child-of-a-fixed-root trick really does
  // step out of the launcher's flex column without disturbing the dock.
  const FULLSCREEN_KEY = 'fl-ux-panel-fullscreen';

  function fullscreenPreferred() {
    try {
      return localStorage.getItem(FULLSCREEN_KEY) === 'on';
    } catch (e) {
      return false;
    }
  }

  function setFullscreenPreferred(on) {
    try {
      localStorage.setItem(FULLSCREEN_KEY, on ? 'on' : 'off');
    } catch (e) { /* private mode; it just won't be remembered */ }
  }

  // The two shapes the panel takes, one style patch each, so the toggle is a
  // single assignment and nothing has to reconstruct the windowed values by
  // hand. Fullscreen is `position:fixed` rather than a move in the DOM: the
  // launcher root is itself fixed and carries no transform or filter, so a
  // fixed CHILD is measured against the viewport and simply steps out of the
  // root's flex column, which leaves the docked button, the menu and the
  // placement code untouched. The windowed patch restores only what the
  // fullscreen one overwrote -- `maxWidth`, `maxHeight` and `margin` belong to
  // `applyLauncherStack`, which puts them back on the next placement.
  const PANEL_FULLSCREEN_CSS = {
    position: 'fixed', left: '0', top: '0', right: '0', bottom: '0',
    width: 'auto', height: 'auto', maxWidth: 'none', maxHeight: 'none',
    margin: '0', borderRadius: '0', borderWidth: '0', zIndex: '100000',
  };

  const PANEL_WINDOWED_CSS = {
    position: 'static', left: 'auto', top: 'auto', right: 'auto', bottom: 'auto',
    width: 'min(660px,calc(100vw - 32px))', height: 'auto',
    borderRadius: '4px', borderWidth: '1px', zIndex: 'auto',
  };

  // No viewport means nothing to position against -- which is also how this
  // file is evaluated outside a browser, by the tests.
  function viewportSize() {
    if (typeof window === 'undefined') return null;
    if (!window.innerWidth || !window.innerHeight) return null;
    return { width: window.innerWidth, height: window.innerHeight };
  }

  // Drawn at all. FL renders the layout it isn't using as `display:none`, so a
  // zero-sized box is how the wide layout's Travel button reads on a phone.
  function rendered(el) {
    if (!el || !el.isConnected || !el.getBoundingClientRect) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  // Stricter, and only used when CHOOSING an anchor: it also has to be on
  // screen. An anchor already chosen is kept even after it scrolls away (the
  // wide layout's Travel button scrolls with the sidebar), because letting go
  // of it there would make the launcher jump to the corner and back on every
  // scroll; the placement clamps instead.
  function inViewport(el) {
    if (!rendered(el)) return false;
    const view = viewportSize();
    if (!view) return true;
    const r = el.getBoundingClientRect();
    return r.right > 0 && r.left < view.width && r.bottom > 0 && r.top < view.height;
  }

  // The clickable thing rather than the icon inside it: `.fa-compass` is an
  // `<i>` in the middle of the button we actually want to sit beside.
  function clickableOf(el) {
    return (el.closest && el.closest('a, button, [role="button"]')) || el;
  }

  function findTravelAnchor() {
    if (rendered(travelAnchor)) return travelAnchor;
    travelAnchor = null;
    const ours = document.getElementById(LAUNCHER_ID);
    // Our own button has to be skipped explicitly now that it can be DOCKED
    // into the very containers these selectors look in: parked in
    // `.storylets__welcome-and-travel`, it is a `button` inside
    // `.storylets__welcome-and-travel` and matches. Taking ourselves for the
    // travel control would be a quiet little infinite regress.
    const mine = document.getElementById(LAUNCHER_BUTTON_ID);
    const isOurs = function (el) {
      return !!((ours && ours.contains(el)) || (mine && (mine === el || mine.contains(el))));
    };
    for (const sel of TRAVEL_SELECTORS) {
      let hits;
      try {
        hits = document.querySelectorAll(sel);
      } catch (e) {
        continue; // a selector this browser will not parse is just skipped
      }
      for (const hit of hits) {
        const el = clickableOf(hit);
        if (isOurs(el) || !inViewport(el)) continue;
        travelAnchor = el;
        return travelAnchor;
      }
    }
    // Backstop for the one shape that has no class of its own: anything
    // clickable whose accessible name is the travel control's. Name first,
    // rect second -- this sweep sees every clickable element on the page, and
    // the rect is the half that costs a layout.
    //
    // "View map" is in there because that is what the wide layout's
    // `.travel-button--infobar` actually says (captured 2026-09-03); the
    // classless one this backstop is really for has never been read, so it
    // takes both wordings rather than betting on the older one.
    for (const el of document.querySelectorAll('a, button, [role="button"]')) {
      const name = (el.getAttribute('aria-label') || el.title || el.textContent || '')
        .replace(/\s+/g, ' ').trim().toLowerCase();
      if (!/^(travel\b|view map\b)/.test(name)) continue;
      if (isOurs(el) || !inViewport(el)) continue;
      travelAnchor = el;
      return travelAnchor;
    }
    return null;
  }

  // The bar the travel control lives in, if it lives in one: the nearest
  // `fixed`/`sticky` ancestor that spans the width, touches the top or the
  // bottom edge, and isn't the whole screen. It matters because clearing the
  // compass is not the same as clearing the bar the compass sits in.
  function enclosingBar(el, view) {
    if (typeof window === 'undefined' || !window.getComputedStyle) return null;
    for (let node = el; node && node !== document.body; node = node.parentElement) {
      const pos = window.getComputedStyle(node).position;
      if (pos !== 'fixed' && pos !== 'sticky') continue;
      const r = node.getBoundingClientRect();
      if (r.width >= view.width * 0.9
        && r.height < view.height / 2
        && (r.bottom >= view.height - 4 || r.top <= 4)) return r;
    }
    return null;
  }

  // With no travel control to walk up from, look for the bar directly: what is
  // under the bottom edge of the screen? That needs no selector at all, which
  // is the point -- it is the safety net for FL having renamed everything.
  function bottomBarAt(view) {
    if (!document.elementsFromPoint) return null;
    const stack = document.elementsFromPoint(Math.round(view.width / 2), view.height - 2) || [];
    for (const el of stack) {
      if (launcherRoot && launcherRoot.contains && launcherRoot.contains(el)) continue;
      const bar = enclosingBar(el, view);
      if (bar) return bar;
    }
    return null;
  }

  // Is the space immediately left of the travel control already spoken for by
  // something in its OWN container? That is the mobile compass exactly: one
  // `li.banner-item` among several, where sitting beside it means sitting on
  // the next icon. Siblings only, deliberately -- on the wide layout what is
  // left of the sidebar's Travel button is the main content column, and
  // floating over that is fine and always has been.
  function crowdedLeft(el, box, size) {
    const cell = (el.closest && el.closest('li, td')) || el;
    const parent = cell.parentElement;
    if (!parent) return false;
    const wanted = box.left - LAUNCHER_GAP - size.width;
    for (const sib of parent.children) {
      if (sib === cell || sib.contains(el)) continue;
      const r = sib.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      if (r.top < box.bottom && r.bottom > box.top && r.left < box.left && r.right > wanted) {
        return true;
      }
    }
    return false;
  }

  // Pure: boxes in, offsets out, so the placement rule can be reasoned about
  // (and tested) without a layout engine. All CSS pixels; the result is the
  // `right`/`bottom` the fixed launcher gets, measured from those edges.
  //
  //   anchor   the travel control's box, or null if it could not be found
  //   bar      the full-width fixed bar it sits in, or null
  //   view     { width, height } of the viewport
  //   size     { width, height } of the launcher button
  //   crowded  whether the space beside it belongs to its own neighbours
  //
  // Out: `{ side, right, bottom, down }` -- the two fixed offsets, the name of
  // the rule that produced them (for reading, and for the tests), and which
  // way the menu and panels stack away from the button.
  function launcherPlacement(anchor, bar, view, size, crowded) {
    const gap = LAUNCHER_GAP;
    const edge = LAUNCHER_EDGE;
    // Clamped, so a travel control at a screen edge -- or one that has
    // scrolled out of view -- can never carry the launcher off with it.
    //
    // `down` is the other half of the answer: the menu and the panels stack
    // AWAY from the button, and which way that is depends on where the button
    // ended up. Pinned near the top of the screen -- a compass in a top
    // banner, or a Travel button high in the sidebar -- a stack that opened
    // upward would be off the top of the screen, which is no menu at all. So
    // it opens towards whichever side has more room.
    function fit(right, bottom, side) {
      const atRight = Math.min(Math.max(edge, right), Math.max(edge, view.width - size.width - edge));
      const atBottom = Math.min(Math.max(edge, bottom), Math.max(edge, view.height - size.height - edge));
      return {
        side: side,
        right: atRight,
        bottom: atBottom,
        // Room below the button (its own `bottom` offset) against room above
        // it (everything left over once the button and that offset are taken).
        down: atBottom > view.height - atBottom - size.height,
      };
    }
    if (!anchor) {
      // The old corner, but clear of a BOTTOM bar if there is one: that
      // overlap is the bug this whole section exists for, and it is worth
      // fixing even when the travel control itself cannot be found. A bar at
      // the top of the screen is not in the corner's way.
      const clears = bar && bar.bottom >= view.height - 4;
      return fit(16, clears ? view.height - bar.top + gap : 16, 'corner');
    }
    // Beside it, bottoms level, is what reads as "next to" -- when the space
    // is actually free and the launcher fits in it.
    if (!bar && !crowded && anchor.left - gap - size.width >= edge) {
      return fit(view.width - anchor.left + gap, view.height - anchor.bottom, 'beside');
    }
    // Otherwise stack it against the control, right edges level, clearing the
    // whole bar rather than just the icon in it. Above by preference; below
    // when the control is too near the top of the screen for above to fit,
    // which is what a travel control in a top banner gets.
    const right = view.width - anchor.right;
    const top = bar ? Math.min(bar.top, anchor.top) : anchor.top;
    const foot = bar ? Math.max(bar.bottom, anchor.bottom) : anchor.bottom;
    if (top - gap - size.height >= edge) return fit(right, view.height - top + gap, 'above');
    return fit(right, view.height - foot - gap - size.height, 'below');
  }

  // --- docking it into the page ------------------------------------------
  //
  // The floating button was over the page by definition, and beside the wide
  // layout's Travel button that means over the storylet column -- `crowdedLeft`
  // counts siblings only, so overlapping the main content was allowed on
  // purpose. Docking is the fix: put the button INTO Fallen London's chrome,
  // where it takes up space like any other control and covers nothing.
  //
  // Where: beside the travel control, because that is the one piece of FL's
  // chrome whose markup is verified in all three layouts, and because a second
  // navigation control belongs next to the first. Two shapes, and the mobile
  // banner is the difference: there the control is one `li.banner-item` in a
  // row of them, so ours has to be another `li` in the same row rather than a
  // stray button inside theirs. Everywhere else it goes in beside the travel
  // button, as the last child of its container.
  //
  // Why this is safe against React, which owns those containers: we only ever
  // APPEND, and only our own node. React tracks its children by reference, not
  // by index, so an extra node at the end of a container it manages does not
  // disturb its inserts or its removes -- and if a re-render drops ours, the
  // next debounced scan puts it back, which is the same re-mount loop the
  // floating version has always relied on.
  // Split out from `findDockHost` so the CHOICE -- which of the two shapes,
  // whose container, and whereabouts in it -- can be tested with a few fake
  // nodes instead of a layout engine. The `UL`/`OL` test is what keeps `li`
  // mode honest: a bare `closest('li')` would also fire for a Travel button
  // that merely happens to sit inside some list somewhere up the tree.
  //
  // `after` is the node to sit immediately behind, or null for "append". It
  // exists because appending is WRONG for the wide layout, which was reported
  // and then confirmed from real markup (2026-09-03): `div.travel` is not a
  // little box around the Travel button, it is the whole right-hand column --
  // the welcome heading, the "View map" button, a Steam ad, and two `.snippet`
  // blocks. Appending to it put the launcher at the bottom of all that, a
  // screenful below the control it is supposed to be beside. So in `span` mode
  // the anchor itself is what we sit behind. The banner keeps appending: there
  // the container really is just the row of icons, and adding one to the end
  // of it is exactly right.
  function dockHostFor(anchor) {
    if (!anchor || !anchor.parentElement) return null;
    const item = anchor.closest && anchor.closest('li');
    if (item && item.parentElement && /^[OU]L$/.test(item.parentElement.tagName)) {
      return {
        container: item.parentElement, tag: 'li', className: item.className || '', after: null,
      };
    }
    return { container: anchor.parentElement, tag: 'span', className: '', after: anchor };
  }

  function findDockHost() {
    return dockHostFor(findTravelAnchor());
  }

  // Three looks for one button, because it ends up in three different sorts of
  // company: floating over the page, standing beside the Travel button, or
  // lined up with the icons in the mobile banner -- where a pill reading
  // "⚙ UX" would be twice the width of everything next to it, so it loses the
  // word and keeps the cog. `launcherLook` is what stops this being rewritten
  // on every scan.
  let launcherLook = null;
  function styleLauncherButton(look) {
    if (launcherLook === look) return;
    launcherLook = look;
    const style = launcherButton.style;
    const banner = look === 'banner';
    const docked = look !== 'float';
    launcherButton.textContent = banner ? '⚙' : '⚙ UX';
    style.alignSelf = docked ? 'auto' : 'flex-end';
    style.margin = docked ? (banner ? '0 0 0 4px' : '4px 0 4px 8px') : '0';
    style.padding = docked ? (banner ? '5px 9px' : '6px 12px') : '10px 18px';
    style.fontSize = docked ? (banner ? '15px' : '13px') : '15px';
    // The shadow is what lifts a floating button off the page. Docked, it is
    // ON the page, and the shadow just reads as grubby.
    style.boxShadow = docked ? 'none' : '0 2px 12px rgba(0,0,0,.55)';
  }

  // Put the button where it belongs, and move it when FL swaps layout. Called
  // on every scan, so it must be idempotent and must not thrash the DOM: every
  // branch here checks where the node already is before moving it.
  function dockLauncher() {
    if (!launcherRoot || !launcherButton) return;
    const host = dockPreferred() ? findDockHost() : null;

    if (!host) {
      // Floating: the button goes back inside the popover root, which is the
      // pre-dock behaviour and the fallback whenever FL's chrome can't be
      // found. `launcherPlacement` then does the whole job, as it always did.
      if (launcherDock) {
        launcherDock.remove();
        launcherDock = null;
      }
      if (launcherButton.parentNode !== launcherRoot) launcherRoot.appendChild(launcherButton);
      styleLauncherButton('float');
      launcherDocked = false;
      return;
    }

    if (!launcherDock || launcherDock.tagName !== host.tag.toUpperCase()) {
      if (launcherDock) launcherDock.remove();
      launcherDock = h(host.tag, {
        // Wearing the container's own item class (`banner-item`) is what makes
        // the button line up with the icons already in the row.
        className: host.className,
        css: 'display:inline-flex;align-items:center;justify-content:center;'
          + 'margin:0;padding:0;list-style:none;',
      });
    } else if (launcherDock.className !== host.className) {
      launcherDock.className = host.className;
    }
    if (launcherButton.parentNode !== launcherDock) launcherDock.appendChild(launcherButton);
    // Where in the container, not just which container: `host.after` means sit
    // immediately behind that node, and drifting away from it (React inserting
    // something between the two on a re-render) has to count as being in the
    // wrong place, or the launcher walks off down the sidebar again.
    // `previousElementSibling`, not `previousSibling`: a stray whitespace text
    // node between the two would otherwise read as "misplaced" forever and
    // re-insert on every single scan.
    const misplaced = host.after
      ? launcherDock.previousElementSibling !== host.after
      : launcherDock.parentNode !== host.container;
    if (misplaced) {
      if (host.after) host.container.insertBefore(launcherDock, host.after.nextSibling);
      else host.container.appendChild(launcherDock);
    }
    styleLauncherButton(host.tag === 'li' ? 'banner' : 'inline');
    launcherDocked = true;
  }

  // Pure, like `launcherPlacement`, and the docked mode's half of the same
  // job. The button is part of the page now, so the only thing left to place
  // is the popover -- the menu and the panel -- which still has to be
  // `position:fixed`, because a 660px reference table cannot live inside a
  // sidebar column.
  //
  //   anchor  the docked button's box
  //   view    { width, height } of the viewport
  //   want    { width } the popover would like to be
  //
  // Out: `{ down, right, top, bottom, maxWidth, maxHeight }`. Exactly one of
  // `top`/`bottom` is a number and the other is null -- that is the pin, the
  // same one-flag trick the floating rule uses. The anchor is clamped into the
  // viewport first, because a DOCKED button scrolls with the page and the
  // popover must not be dragged off the screen with it.
  function popoverPlacement(anchor, view, want) {
    const gap = LAUNCHER_GAP;
    const edge = LAUNCHER_EDGE;
    const top = Math.min(Math.max(anchor.top, 0), view.height);
    const foot = Math.min(Math.max(anchor.bottom, 0), view.height);
    const above = top - gap - edge;
    const below = view.height - foot - gap - edge;
    const down = below >= above;

    // Right-aligned with the button, then pulled back in far enough that the
    // popover's LEFT edge stays on screen too.
    const width = Math.min((want && want.width) || 660, Math.max(240, view.width - 2 * edge));
    const right = Math.min(
      Math.max(edge, view.width - anchor.right),
      Math.max(edge, view.width - width - edge));

    return {
      down: down,
      right: right,
      top: down ? Math.min(Math.max(edge, foot + gap), Math.max(edge, view.height - 120)) : null,
      bottom: down ? null : Math.max(edge, view.height - top + gap),
      maxWidth: width,
      maxHeight: Math.max(160, down ? below : above),
    };
  }

  // The stack's gap has to move to the other side with it, or it sits between
  // the menu and nothing; and the panel only ever has the room on its own side
  // to live in, or a panel taller than that scrolls the page instead of
  // scrolling inside itself.
  function applyLauncherStack(down, maxWidth, maxHeight) {
    const stackGap = down ? LAUNCHER_GAP + 'px 0 0 0' : '0 0 ' + LAUNCHER_GAP + 'px 0';
    if (launcherMenu) {
      launcherMenu.style.margin = stackGap;
      // The menu scrolls inside the room on its side of the button, or its
      // first entries end up above the top of the window (reported 2026-12-20).
      launcherMenu.style.maxHeight = Math.max(160, maxHeight) + 'px';
    }
    // A fullscreen panel is not in the stack any more -- it is a fixed box on
    // the viewport -- so sizing it to the room beside the button would put the
    // 660px cap straight back on.
    if (launcherPanelHost && !fullscreenPreferred()) {
      launcherPanelHost.style.margin = stackGap;
      launcherPanelHost.style.maxWidth = Math.max(240, maxWidth) + 'px';
      launcherPanelHost.style.maxHeight = Math.max(160, maxHeight) + 'px';
    }
  }

  // Put the panel into whichever shape is preferred. Called on every open, so
  // a preference set on one panel is already in force when the next one is
  // drawn, and on the toggle itself.
  function applyPanelFullscreen() {
    const host = launcherPanelHost;
    if (!host || !host.style) return;
    Object.assign(host.style, fullscreenPreferred()
      ? PANEL_FULLSCREEN_CSS : PANEL_WINDOWED_CSS);
    // Leaving fullscreen drops the panel back into the stack with no size on
    // it at all, which is `applyLauncherStack`'s job to restore.
    if (!fullscreenPreferred()) positionLauncher();
  }

  function positionLauncher() {
    const root = launcherRoot;
    if (!root || !root.isConnected || !root.style) return;
    const view = viewportSize();
    if (!view) return;

    // Docked: the button is in the page and needs no placing at all. Only the
    // popover does, and it hangs off wherever the button ended up.
    if (launcherDocked) {
      // Mid-re-render, FL may have taken the button away for a moment. Leave
      // the popover exactly where it is rather than falling through to the
      // floating rule, which would fling it across the screen and back once
      // the next scan re-docks.
      if (!rendered(launcherButton)) return;
      const at = popoverPlacement(launcherButton.getBoundingClientRect(), view, { width: 660 });
      root.style.right = at.right + 'px';
      root.style.flexDirection = at.down ? 'column-reverse' : 'column';
      root.style.top = at.down ? at.top + 'px' : 'auto';
      root.style.bottom = at.down ? 'auto' : at.bottom + 'px';
      applyLauncherStack(at.down, at.maxWidth, at.maxHeight - 2 * LAUNCHER_GAP);
      return;
    }

    const anchor = findTravelAnchor();
    const box = anchor ? anchor.getBoundingClientRect() : null;
    const size = {
      width: (launcherButton && launcherButton.offsetWidth) || 90,
      height: (launcherButton && launcherButton.offsetHeight) || 40,
    };
    const at = launcherPlacement(
      box,
      anchor ? enclosingBar(anchor, view) : bottomBarAt(view),
      view,
      size,
      anchor ? crowdedLeft(anchor, box, size) : false);
    root.style.right = at.right + 'px';
    // Opening downward means the root grows from the BUTTON's top edge, so it
    // is pinned by `top` instead, and `column-reverse` puts the button back
    // at the head of the stack. (The children are in DOM order panel, menu,
    // button precisely so one flag flips the whole thing.)
    const top = view.height - at.bottom - size.height;
    root.style.flexDirection = at.down ? 'column-reverse' : 'column';
    root.style.top = at.down ? top + 'px' : 'auto';
    root.style.bottom = at.down ? 'auto' : at.bottom + 'px';
    // The panel hangs off the same corner, so it only has the room left on
    // that side to live in -- otherwise moving the launcher inwards pushes it
    // off the other edge.
    applyLauncherStack(
      at.down,
      view.width - at.right - 16,
      (at.down ? at.bottom : top) - 3 * LAUNCHER_GAP);
  }

  let positionQueued = false;
  function schedulePosition() {
    if (positionQueued) return;
    positionQueued = true;
    requestAnimationFrame(function () {
      positionQueued = false;
      positionLauncher();
    });
  }

  let remountQueued = false;
  function scheduleRemount() {
    if (remountQueued) return;
    remountQueued = true;
    requestAnimationFrame(function () {
      remountQueued = false;
      mountLauncher();
    });
  }

  // Three steps, and they are separate because they answer to different
  // things: the pieces are built once, the button is re-docked whenever FL
  // re-renders or swaps layout (which is every scan), and the popover is
  // re-placed whenever anything moves at all.
  function mountLauncher() {
    buildLauncher();
    dockLauncher();
    positionLauncher();
  }

  function buildLauncher() {
    // Already up. Note the guard is the popover root, which lives on the body
    // and is ours alone; the BUTTON is a separate question, because FL can
    // take that one away from us at any re-render -- `dockLauncher` is what
    // notices and puts it back.
    if (document.getElementById(LAUNCHER_ID)) return;

    // Building means every reference below is about to be replaced, and the
    // dock wrapper has to go with them: it belongs to the button we are
    // discarding, and reusing it would re-attach that dead button alongside
    // the new one. (Only reachable if something removes our root from the
    // body, which FL itself does not do -- but "we rebuilt half of it" is a
    // bad state to leave reachable at all.)
    if (launcherDock) launcherDock.remove();
    launcherDock = null;
    launcherDocked = false;

    const panelHost = h('div', {
      css: 'display:none;margin-bottom:8px;width:min(660px,calc(100vw - 32px));'
        + 'max-height:70vh;overflow:auto;background:' + UI.bg + ';color:' + UI.text
        + ';border:1px solid ' + UI.line + ';border-radius:4px;'
        + 'box-shadow:0 6px 24px rgba(0,0,0,.55);font:13px ' + UI.font + ';',
    });

    // Last line of the menu, under a rule: which of the two placements you
    // want. It is here rather than in a settings screen because it is the
    // answer to "this thing is in my way", and that is a thought you have
    // while looking at the button, not while looking for preferences.
    const dockToggle = h('button', {
      type: 'button',
      style: btnStyle({ color: UI.dim, font: '12px ' + UI.font }),
      on: {
        click: function () {
          setDockPreferred(!dockPreferred());
          syncDockToggle();
          dockLauncher();
          positionLauncher();
        },
        mouseenter: function (e) { e.currentTarget.style.background = UI.bgAlt; },
        mouseleave: function (e) { e.currentTarget.style.background = 'transparent'; },
      },
    });

    function syncDockToggle() {
      const docked = dockPreferred();
      dockToggle.textContent = docked ? '⤓  Docked in the page' : '⤢  Floating over the page';
      dockToggle.title = docked
        ? 'The button sits in Fallen London’s own chrome, beside Travel, and takes up '
          + 'space there. Click to float it over the page instead.'
        : 'The button floats over the page beside the travel control. Click to dock it '
          + 'into Fallen London’s chrome instead, where it covers nothing.';
    }
    syncDockToggle();

    // The panel buttons, redrawn whenever the list has changed by the time the
    // menu opens. Choice Helper's panels arrive through the shared registry,
    // and nothing promises that script ran before this one built the menu.
    const menuItems = h('div');
    let openPanelId = null;
    let menuSig = null;
    function syncMenu() {
      const groups = menuPanelGroups();
      const sig = groups.map(function (g) {
        return g.label + ':' + g.panels.map(function (p) { return p.id; }).join(',');
      }).join('|');
      if (sig === menuSig) return;
      menuSig = sig;
      menuItems.textContent = '';
      const item = function (panel) {
        return h('button', {
          type: 'button',
          title: panel.hint || '',
          style: btnStyle(),
          on: {
            click: function () { closeMenu(); openPanel(panel); },
            mouseenter: function (e) { e.currentTarget.style.background = UI.bgAlt; },
            mouseleave: function (e) { e.currentTarget.style.background = 'transparent'; },
          },
        }, [panel.icon + '  ' + panel.label]);
      };
      groups.forEach(function (g, i) {
        menuItems.appendChild(h('div', {
          css: 'padding:' + (i ? '8px' : '6px') + ' 12px 2px;color:' + UI.dim + ';font:bold 10px ' + UI.font
            + ';letter-spacing:.08em;text-transform:uppercase;'
            + (i ? 'border-top:1px solid ' + UI.line + ';' : ''),
        }, [g.label]));
        // Two to a row: one to a row outgrew the window at thirteen panels.
        menuItems.appendChild(h('div', { css: 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));' },
          g.panels.map(item)));
      });
      menuItems.appendChild(h('div', { css: 'border-top:1px solid ' + UI.line + ';' }, [item(SETTINGS_PANEL)]));
    }
    syncMenu();

    const menu = h('div', {
      css: 'display:none;margin-bottom:8px;width:min(430px,calc(100vw - 32px));box-sizing:border-box;'
        + 'max-height:70vh;overflow-x:hidden;overflow-y:auto;background:' + UI.bg
        + ';border:1px solid ' + UI.line + ';border-radius:4px;'
        + 'box-shadow:0 6px 24px rgba(0,0,0,.55);',
    }, [
      menuItems,
      h('div', { css: 'border-top:1px solid ' + UI.line + ';' }, [dockToggle]),
    ]);

    const button = h('button', {
      id: LAUNCHER_BUTTON_ID,
      type: 'button',
      title: 'Fallen London UX Enhancers',
      css: 'padding:10px 18px;border:1px solid ' + UI.line
        + ';border-radius:20px;background:' + UI.bg + ';color:' + UI.accent
        + ';font:bold 15px ' + UI.font + ';letter-spacing:.04em;cursor:pointer;'
        + 'white-space:nowrap;line-height:normal;'
        // See the root below: this is not optional, and leaving it off is what
        // made the floating button unclickable (reported 2026-09-03).
        + 'pointer-events:auto;',
      on: { click: toggleMenu },
    }, ['⚙ UX']);

    // The button is NOT a child of this root any more unless it is floating --
    // `dockLauncher` decides, and moves it. What is always here is the
    // popover: the panel and the menu, in that DOM order, so one
    // `flex-direction` flip re-stacks the pair when it has to open downward.
    const root = h('div', {
      id: LAUNCHER_ID,
      css: 'position:fixed;right:16px;bottom:16px;z-index:99999;'
        + 'display:flex;flex-direction:column;align-items:flex-end;'
        + 'pointer-events:none;',
    }, [panelHost, menu]);

    // The root is a fixed box sized to whatever the popover needs, so it would
    // otherwise swallow clicks on the game behind it. `none` on the root and
    // `auto` on each real child is the fix -- and EVERY child has to opt back
    // in, which is the trap: the floating button is a child of this root too
    // (docked, it isn't, which is why this went unnoticed), and without its
    // own `auto` it inherited `none` and stopped responding to clicks. Since
    // the docked/floating choice is remembered in localStorage, that left no
    // way to open the menu and switch back -- not even by reloading. If you
    // ever add a fourth thing in here, opt it in as well.
    panelHost.style.pointerEvents = 'auto';
    menu.style.pointerEvents = 'auto';
    button.style.pointerEvents = 'auto';

    // Both openers re-place the popover on the way out: it hangs off the
    // button, and the button has been free to move (it is in the page now, and
    // the page scrolls) since the last time anything was placed.
    function toggleMenu() {
      if (menu.style.display === 'none') syncMenu();
      menu.style.display = menu.style.display === 'none' ? 'block' : 'none';
      positionLauncher();
    }
    function closeMenu() { menu.style.display = 'none'; }
    function closePanel() {
      openPanelId = null;
      panelHost.style.display = 'none';
      panelHost.textContent = '';
    }
    // A menu entry switched off in Settings goes from the menu at once, and its panel closes
    // if it is the one open.
    flUiOnChange(function () {
      syncMenu();
      const gone = menuPanels().every(function (p) { return p.id !== openPanelId; });
      if (openPanelId && openPanelId !== SETTINGS_PANEL.id && gone) closePanel();
    });
    // The header stays put and only the body is rebuilt, so a panel that
    // refreshes itself doesn't make the whole thing flicker or lose its
    // scroll position. `ctx.rerender()` is how a panel asks for that.
    // The header's icon buttons, styled alike so the pair reads as one control
    // group. `position:sticky` on the header is what keeps them reachable in a
    // panel several screens long -- which is the whole argument for the
    // fullscreen one being here rather than in the menu.
    const HEADER_BTN = 'border:0;background:transparent;color:' + UI.dim
      + ';font:16px sans-serif;line-height:1;cursor:pointer;padding:0 2px;';

    // Toggles the panel between the popover it hangs off the button as and
    // the whole viewport. The glyph is the state you would be MOVING to, and
    // it is re-synced rather than rebuilt so the panel's scroll position
    // survives the press.
    const fullscreenButton = h('button', { type: 'button', css: HEADER_BTN });
    function syncFullscreenButton() {
      const on = fullscreenPreferred();
      fullscreenButton.textContent = on ? '⤡' : '⤢';
      fullscreenButton.title = on ? 'Leave fullscreen' : 'Fullscreen';
    }
    fullscreenButton.addEventListener('click', function () {
      setFullscreenPreferred(!fullscreenPreferred());
      syncFullscreenButton();
      applyPanelFullscreen();
    });

    function openPanel(panel) {
      openPanelId = panel.id;
      panelHost.textContent = '';
      syncFullscreenButton();
      panelHost.appendChild(h('div', {
        css: 'position:sticky;top:0;display:flex;align-items:center;gap:8px;'
          + 'padding:8px 12px;background:' + UI.bg + ';border-bottom:1px solid ' + UI.line + ';',
      }, [
        h('span', { css: 'font:bold 14px ' + UI.font + ';color:' + UI.accent + ';flex:1;' },
          [panel.icon + '  ' + panel.label]),
        fullscreenButton,
        h('button', {
          type: 'button', title: 'Close',
          css: HEADER_BTN,
          on: { click: closePanel },
        }, ['✕']),
      ]));
      const bodyHost = h('div');
      panelHost.appendChild(bodyHost);
      const ctx = {
        close: closePanel,
        rerender: function () {
          // Do nothing if the panel was closed while a refresh was in flight.
          if (!bodyHost.parentNode) return;
          const top = panelHost.scrollTop;
          bodyHost.textContent = '';
          bodyHost.appendChild(panel.render(ctx));
          panelHost.scrollTop = top;
        },
      };
      ctx.rerender();
      panelHost.style.display = 'block';
      panelHost.scrollTop = 0;
      positionLauncher();
      // After the placement, not before: `applyPanelFullscreen` is what has
      // the last word on the panel's box, and this is where the remembered
      // preference reaches a panel that was opened fresh.
      applyPanelFullscreen();
    }

    // Escape closes the menu first, then the panel. Clicking anywhere outside
    // the launcher closes the menu but LEAVES the panel open -- these panels
    // are reference tables you read while playing, so a stray click on the game
    // should not throw one away.
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (menu.style.display !== 'none') closeMenu();
      else closePanel();
    });
    // The button is no longer inside `root`, so it has to be excused here by
    // name: without this, its own click would open the menu and this handler
    // would immediately shut it again.
    // CAPTURE, so a click that something else swallows still closes the menu.
    // The badges stop propagation on their own taps (they sit on top of cards
    // that would otherwise be played), and on the bubble this handler never
    // saw those at all -- the menu stayed open behind a tapped badge. Capture
    // runs before any of that, and the two exemptions below are target checks,
    // which read the same in either phase.
    document.addEventListener('click', function (e) {
      if (root.contains(e.target)) return;
      if (button === e.target || button.contains(e.target)) return;
      closeMenu();
    }, true);

    document.body.appendChild(root);
    launcherRoot = root;
    launcherPanelHost = panelHost;
    launcherMenu = menu;
    launcherButton = button;
    launcherLook = null; // a fresh button has none of the old one's styling
    styleLauncherButton('float');
    // A resize or a scroll moves things without changing the DOM, so the
    // debounced scan alone would not notice either. Resize goes through the
    // full mount, because FL can swap layout on a media query alone -- no
    // mutation, but the container the button is docked in has just become
    // `display:none` and it needs re-docking into the one that replaced it.
    if (!launcherBound && typeof window !== 'undefined' && window.addEventListener) {
      launcherBound = true;
      window.addEventListener('resize', scheduleRemount);
      window.addEventListener('scroll', schedulePosition, true);
    }
  }

  // === panel: factions ===================================================
  //
  // Transcribed from Factions (Guide) on fallenlondon.wiki -- the "Faction
  // Items" table (what turns Favours into Renown, where to buy it, what it
  // costs) and the "Renown Items" table (the three pieces of equipment each
  // faction's Renown unlocks, at Renown 10 / 25 / 40).
  //
  // `stat` is the wiki's "Renown Stat" column for the Faction Item.
  // `bis` marks the wiki's best-in-slot annotations: 'strict' (bold there) or
  // 'shared' (italic). `upperRiver` marks the three items the guide underlines
  // as a warning -- they permanently add a card to your Upper River deck;
  // `replacesCard` marks the two that add one but lock another, so the deck
  // ends up the same size.
  //
  // To add or correct a faction: edit this array. Nothing else knows the names.
  const RENOWN_TIERS = [
    { at: 10, favours: 3 },
    { at: 25, favours: 5 },
    { at: 40, favours: 7 },
  ];

  const FACTIONS = [
    {
      key: 'bohemians', name: 'Bohemians', stat: 'Persuasive',
      item: { name: 'Ornate Typewriter', shop: 'Nikolas Pawnbrokers', cost: 60 },
      items: [
        { name: 'Barrel with Leather Shoulder-Straps', slot: 'Clothing', stats: 'Dangerous +4, Scandal +1', from: 'faction card' },
        { name: 'The DF', slot: 'Weapon', stats: 'Persuasive +7, Dreaded +1', from: 'Mahogany Hall', upperRiver: true },
        { name: 'Oneiric Key', slot: 'Home Comfort', stats: 'Shadowy +8', from: 'The Mirror-Marches', bis: 'strict' },
      ],
    },
    {
      key: 'church', name: 'The Church', stat: 'Watchful',
      item: { name: 'Tiny Jewelled Reliquary', shop: 'Nikolas Pawnbrokers', cost: 40 },
      items: [
        { name: 'Angelic Publications', slot: 'Weapon', stats: 'Persuasive +4', from: 'faction card' },
        { name: 'The Very Teeth of St George!', slot: 'Home Comfort', stats: 'Dangerous +4', from: 'The Flit' },
        { name: 'Beatific Stone', slot: 'Home Comfort', stats: 'Persuasive +8', from: 'Corpsecage Island', bis: 'strict' },
      ],
    },
    {
      key: 'constables', name: 'Constables', stat: 'Dangerous',
      item: { name: "Antique Constable's Badge", shop: 'Nikolas Pawnbrokers', cost: 30 },
      items: [
        { name: 'Bully Belvedere', slot: 'Adornment', stats: 'Dangerous +4', from: 'faction card' },
        { name: 'The Chap on the Corner', slot: 'Companion', stats: 'Watchful +7, Bizarre +1', from: 'Flit' },
        { name: 'The Place Where they Bury the Bodies', slot: 'Boots', stats: 'Shadowy +10, Dreaded +1', from: 'a slow boat passing a dark beach on a silent river', bis: 'strict' },
      ],
    },
    {
      key: 'criminals', name: 'Criminals', stat: 'Shadowy',
      item: { name: 'Old Bone Skeleton Key', shop: 'Nikolas Pawnbrokers', cost: 62.5 },
      items: [
        { name: 'Ace of Hats', slot: 'Weapon', stats: 'Shadowy +4', from: 'faction card' },
        { name: 'Pair of Defenestrating Boots', slot: 'Boots', stats: 'Dangerous +7, Respectable +1', from: 'Flit', bis: 'shared', replacesCard: true },
        { name: 'One Who Pulls the Strings', slot: 'Companion', stats: 'Shadowy +10, Dreaded +1', from: 'New Newgate Prison' },
      ],
    },
    {
      key: 'docks', name: 'The Docks', stat: 'Dangerous',
      item: { name: 'Engraved Pewter Tankard', shop: 'Nikolas Pawnbrokers', cost: 50 },
      items: [
        { name: 'Ex-Privateer Charter Clerk', slot: 'Companion', stats: 'Watchful +4', from: 'faction card' },
        { name: 'Chelatic Mitten', slot: 'Gloves', stats: 'Watchful +7, Bizarre +1', from: 'Wolfstack Docks', upperRiver: true },
        { name: 'Unexploded Mine', slot: 'Weapon', stats: 'Persuasive +10, Dreaded +1', from: 'The Pillared Sea', bis: 'shared' },
      ],
    },
    {
      key: 'great-game', name: 'The Great Game', stat: 'Persuasive',
      item: { name: 'Copper Cipher Ring', shop: 'Nikolas Pawnbrokers', cost: 40 },
      items: [
        { name: 'A Subscription to the Gazette and a Whetted Pair of Scissors', slot: 'Hat', stats: 'Shadowy +4', from: 'faction card' },
        { name: 'The Seal of St Joshua', slot: 'Weapon', stats: 'Watchful +7, Dreaded +1', from: "Wilmot's End" },
        { name: 'The Great Game', slot: 'Affiliation', stats: 'Watchful +5, Shadowy +2', from: 'The Mirror-Marches', bis: 'shared' },
      ],
    },
    {
      key: 'hell', name: 'Hell', stat: 'Persuasive',
      item: { name: 'Bright Brass Skull', shop: 'Merrigans Exchange', cost: 62.5 },
      items: [
        { name: 'Diabolical Fascinator', slot: 'Hat', stats: 'Dangerous +4', from: 'faction card' },
        { name: 'Hellish Hymn', slot: 'Hat', stats: 'Watchful +7, Dreaded +1, Neathproofed +1', from: 'The Shuttered Palace' },
        { name: 'Infernal Vinification Apparatus', slot: 'Weapon', stats: 'Watchful +10, Dreaded +1', from: 'The Iron Republic', bis: 'strict' },
      ],
    },
    {
      key: 'revolutionaries', name: 'Revolutionaries', stat: 'Shadowy',
      item: { name: 'Red-Feathered Pin', shop: 'Nikolas Pawnbrokers', cost: 40 },
      items: [
        { name: 'Implausible Beartrap', slot: 'Weapon', stats: 'Dangerous +4', from: 'faction card' },
        { name: 'Language of Laces', slot: 'Boots', stats: 'Watchful +7, Dreaded +1', from: 'Spite', bis: 'shared', replacesCard: true },
        { name: 'Gleaming Buttons', slot: 'Home Comfort', stats: 'Dangerous +8', from: 'A state of some confusion', bis: 'strict' },
      ],
    },
    {
      key: 'rubbery-men', name: 'Rubbery Men', stat: 'Persuasive',
      item: { name: 'Nodule of Pulsating Amber', shop: 'Merrigans Exchange', cost: 100 },
      items: [
        { name: 'Amber Cello', slot: 'Weapon', stats: 'Persuasive +4', from: 'faction card' },
        { name: 'Rubbery Bellringer', slot: 'Companion', stats: 'Persuasive +7, Dreaded +1', from: 'The University' },
        { name: 'Location of an Underground Organ', slot: 'Weapon', stats: 'Persuasive +10, Bizarre +1', from: 'Flute Street (Fate) or Helicon House', bis: 'shared' },
      ],
    },
    {
      key: 'society', name: 'Society', stat: 'Dangerous',
      item: { name: "Entry in Slowcake's Exceptionals", shop: 'Nikolas Pawnbrokers', cost: 30 },
      items: [
        { name: 'Antique Ring Worth Killing For', slot: 'Adornment', stats: 'Persuasive +4', from: 'faction card' },
        { name: 'Unassuming Judge', slot: 'Companion', stats: 'Shadowy +7, Respectable +1', from: 'The Shuttered Palace' },
        { name: "Most Humbling Expression of Her Majesty's Esteem", slot: 'Transport', stats: 'Persuasive +8', from: 'Port Carnelian or Your Activities', bis: 'strict' },
      ],
    },
    {
      key: 'tomb-colonies', name: 'Tomb-Colonies', stat: 'Dangerous',
      item: { name: 'Diary of the Dead', shop: 'Crawcase Cryptics', cost: 62.5 },
      items: [
        { name: 'Cup of Dustwine', slot: 'Weapon', stats: 'Dangerous +4', from: 'faction card' },
        { name: 'Your Very Own Bandages!', slot: 'Hat', stats: 'Persuasive +7, Dreaded +1', from: 'Mahogany Hall', upperRiver: true },
        { name: 'Newly-Born Frost-Moth', slot: 'Companion', stats: 'Persuasive +10, Bizarre +1', from: 'Tomb-Colonies', bis: 'shared' },
      ],
    },
    {
      key: 'urchins', name: 'Urchins', stat: 'Shadowy',
      item: { name: 'Rookery Password', shop: 'Crawcase Cryptics', cost: 62.5 },
      items: [
        { name: 'A Feathered Bonnet', slot: 'Hat', stats: 'Persuasive +4', from: 'faction card' },
        { name: 'Constant Cufflinks', slot: 'Adornment', stats: 'Shadowy +7, Bizarre +1', from: 'Wolfstack Docks' },
        { name: 'What Might Be A Thunderbolt', slot: 'Weapon', stats: 'Shadowy +10, Bizarre +1', from: 'Mind of a Long-Dead God', bis: 'strict' },
      ],
    },
    // These two have a Faction Item but run on the older Connected quality
    // instead of Renown/Favours, so they have no Renown item ladder. They are
    // in the table because the item is the thing you came looking for.
    {
      key: 'university', name: 'University (Benthic & Summerset)', connected: true,
      connectedNames: ['Benthic', 'Summerset'],
      item: { name: 'Endowment of a University Fellowship', shop: 'Nikolas Pawnbrokers', cost: 100 },
      items: [],
    },
    {
      key: 'widow', name: 'The Widow', connected: true,
      connectedNames: ['The Widow'],
      item: {
        name: "O'Boyle's Practical Primer in the Various Languages of Nippon, "
          + 'Tartary, Cathay and the Princedoms of the Raj',
        short: "O'Boyle's Practical Primer",
        shop: 'Crawcase Cryptics', cost: 30,
      },
      items: [],
    },
  ];

  // --- live values -------------------------------------------------------
  //
  // Read off the Myself tab (/myself). Selectors verified against real game
  // HTML in BOTH the wide and the narrow layout -- for qualities the two are
  // identical, so one set covers both -- and CONFIRMED LIVE in-game
  // (2026-09-02): the Renown and Favours the panel showed were the right ones.
  //
  //   <li class="quality-item">
  //     <div class="icon icon--circular quality-item__icon" data-branch-id="133830">
  //       <img alt="Renown: Bohemians" ...>
  //     <div class="quality-item__body">
  //       <span class="... quality-item__name"><span>Renown: Bohemians 27/55 - Known to ...
  //
  // The img's `alt` is the quality's name WITHOUT the level, and that is what
  // makes it the key. The visible text glues the level and a descriptive
  // suffix onto the same string, with no separator you could rely on:
  // "Renown: Society 34/55 -  Known in the homes of..." (note the double
  // space) and "Renown: Rubbery Men 12/55 - !kathakathoti!". Anything parsing
  // the name out of that text would be guessing where the name ends; strip the
  // alt off the front instead and the level is all that is left.
  //
  // The faction names FL uses here match FACTIONS[].name exactly, for all
  // twelve -- "The Church", "The Docks", "The Great Game", "Tomb-Colonies",
  // "Rubbery Men" and the rest -- so the quality is just "Renown: " + name.

  // Fallback for an item with no usable alt. Anchored on the three prefixes we
  // care about so a quality whose NAME contains a number can't be mis-split.
  const FACTION_QUALITY_RE =
    /^((?:Renown|Favours|Connected):\s*.+?)\s+(\d{1,3}(?:,\d{3})+|\d+)(?:\s*\/\s*(\d{1,3}(?:,\d{3})+|\d+))?(?:\s*[-–].*)?$/i;

  // A level of 1000 or more is shown with a thousands separator ("Spirit of
  // Hallowmas 1,036 - Your deeds..."); a bare \d+ stopped at the comma and read 1.
  const QUALITY_LEVEL_RE = /^\s*(\d{1,3}(?:,\d{3})+|\d+)(?:\s*\/\s*(\d{1,3}(?:,\d{3})+|\d+))?/;
  function qualityNumber(s) {
    return Number(s.replace(/,/g, ''));
  }

  function parseQualityItem(li) {
    const nameEl = li.querySelector('.quality-item__name');
    const text = nameEl ? nameEl.textContent.replace(/\s+/g, ' ').trim() : '';
    if (!text) return null;

    const img = li.querySelector('img[alt]');
    const alt = img ? (img.getAttribute('alt') || '').trim() : '';
    if (alt && text.slice(0, alt.length).toLowerCase() === alt.toLowerCase()) {
      const m = QUALITY_LEVEL_RE.exec(text.slice(alt.length));
      // An ACCOMPLISHMENT has no number anywhere -- FL renders it as the name
      // and nothing else ("Discovered: the Pentamerous Bride", captured from
      // /myself on 2026-09-06). Returning null for those dropped every one of
      // them on the floor, which is why the festival panel kept sending
      // someone who had already met the Bride back down to the bottom of the
      // trench. You either have an Accomplishment or you do not, so the level
      // it is missing is 1.
      if (!m) return { quality: alt, level: 1, cap: null };
      return { quality: alt, level: qualityNumber(m[1]), cap: m[2] ? qualityNumber(m[2]) : null };
    }

    const m = FACTION_QUALITY_RE.exec(text);
    if (!m) return null;
    return { quality: m[1].trim(), level: qualityNumber(m[2]), cap: m[3] ? qualityNumber(m[3]) : null };
  }

  // Every quality currently on screen, by name. `filtered` matters: the Myself
  // tab has a search box, and while it has text in it the list shows only the
  // matches -- so a quality being ABSENT stops meaning "you have none of it".
  // Returns null when there is no quality list at all (any other tab).
  function readQualities(doc) {
    const d = doc || document;
    const items = d.querySelectorAll('li.quality-item');
    if (!items.length) return null;
    const search = d.querySelector('input.input--item-search');
    const values = new Map();
    items.forEach(function (li) {
      const q = parseQualityItem(li);
      if (q) values.set(q.quality, q);
    });
    return { values: values, filtered: !!(search && search.value && search.value.trim()) };
  }

  // Two names that mean the same thing: capitals, punctuation and tags aside.
  function sameName(a, b) {
    return normalizeName(a) === normalizeName(b);
  }

  // A quality off a readQualities() scan by its WIKI name. Always through here,
  // never `scan.values.get(name)`: the game's capitals are not the wiki's
  // ("... Together: The Taste of Lacre" against "the Taste of Lacre", reported
  // 2026-12-15), and a name that misses reads as a level of 0.
  const qualityIndexes = new WeakMap();
  function qualityIn(scan, name) {
    const exact = scan.values.get(name);
    if (exact) return exact;
    let index = qualityIndexes.get(scan.values);
    if (!index) {
      index = new Map();
      scan.values.forEach(function (q, key) { index.set(normalizeName(key), q); });
      qualityIndexes.set(scan.values, index);
    }
    return index.get(normalizeName(name));
  }

  // --- what you own ------------------------------------------------------
  //
  // The Possessions tab (/possessions). Verified against real game HTML, again
  // byte-identical between the two layouts, and CONFIRMED LIVE in-game
  // (2026-09-02): held / not-held came out right for a real character. Every
  // item is a
  // `[data-quality-id]` wrapping something with an `aria-label` whose first
  // semicolon-separated field is the name:
  //
  //   <li class="item"><div ... data-quality-id="755">
  //     <div aria-label="Ornate Typewriter × 2; A Fine, Elegant and Robust …">
  //   <li class="available-item-list__item"><div ... data-quality-id="126352">
  //     <div aria-label="Amber Cello; Persuasive +4; Steel ribs and amber …">
  //   <div data-quality-id="340" class="equipped-item">
  //     <div aria-label="Patent Scrutinizer Deluxe!; Watchful +7; …">
  //
  // Reading every `[data-quality-id]` rather than a per-section selector is
  // what makes the three shapes -- inventory, the available-to-equip drawer,
  // and the slot you are actually WEARING -- all count as owned. Miss the
  // third and anyone wearing their Renown item is told they don't have it.
  //
  // `data-quality-id` is a stable numeric id and would be a better key than a
  // name, but only the ids of items this character owns are visible, so there
  // is no way to build the full table from here. Names it is; they matched the
  // wiki's exactly for all nineteen faction and Renown items in the capture.
  const OWNED_MARKER = '[data-quality-id]';

  const ITEM_COUNT_RE = /\s*[×x]\s*(\d+)\s*$/;

  function itemNameFromLabel(label) {
    return String(label || '').split(';')[0].replace(ITEM_COUNT_RE, '').trim();
  }

  // How many of it you hold. The label only carries "× N" when N > 1, and an
  // equipped item never carries one, so a bare name means one.
  function itemCountFromLabel(label) {
    const m = ITEM_COUNT_RE.exec(String(label || '').split(';')[0]);
    return m ? Number(m[1]) : 1;
  }

  // ...and the label is not where EQUIPMENT states it. FL writes the count in
  // two places and never in the same one: an inventory item carries it in the
  // aria-label ("Witch-Stone × 20; A pebble…") and again in a
  // `.js-item-value` span beside the label, but a piece of equipment in the
  // equip drawer -- which is the only place a spare weapon, hat or pair of
  // boots ever appears -- carries no "× N" at all and only the span:
  //
  //   <div class="icon icon--available-item" data-quality-id="127763">
  //     <div aria-label="Scrimshander Carving Knife; Watchful +3; …">…</div>
  //     <span class="js-item-value icon__value">4</span>
  //
  // Reading the label alone therefore counted every duplicate piece of
  // equipment as one, and a character sitting on four Scrimshander Carving
  // Knives was told they had no spares to trade in (reported 2026-09-06, and
  // the markup above is that character's; the fix is confirmed in-game the
  // same day). The span wins wherever it is
  // there; the label stays as the fallback, and an equipped item (`.equipped-
  // item`, which has neither) still reads as the one you are wearing.
  function itemCountFromNode(el, label) {
    const value = el && el.querySelector ? el.querySelector('.js-item-value') : null;
    const n = value ? Number(String(value.textContent).replace(/[^0-9]/g, '')) : NaN;
    if (n > 0) return n;
    return itemCountFromLabel(label);
  }

  // Every item on the Possessions tab as a Map of normalised name ->
  // { name, count }, or null when this isn't that tab. The null matters: the
  // Myself tab has no `[data-quality-id]` at all, so an empty result there
  // would otherwise read as "you own nothing".
  //
  // Counts are taken as a MAX and never summed, because the same item shows up
  // more than once: an item you are wearing is both `div.equipped-item` and a
  // row in the equip drawer. Summing would report two of everything equipped.
  function readPossessionCounts(doc) {
    const d = doc || document;
    const nodes = d.querySelectorAll(OWNED_MARKER);
    if (!nodes.length) return null;
    const held = new Map();
    nodes.forEach(function (el) {
      const labelled = el.getAttribute('aria-label') != null ? el : el.querySelector('[aria-label]');
      const label = labelled && labelled.getAttribute('aria-label');
      const name = label && itemNameFromLabel(label);
      if (!name) return;
      const key = itemKey(name);
      const count = itemCountFromNode(el, label);
      const seen = held.get(key);
      if (!seen) held.set(key, { name: name, count: count });
      else if (count > seen.count) seen.count = count;
    });
    return held;
  }

  // Returns a Set of normalised item names, or null when this isn't the
  // Possessions tab. The set is exactly the counts' keys -- one reader, so the
  // two can't drift apart.
  function readPossessions(doc) {
    const held = readPossessionCounts(doc);
    return held ? new Set(held.keys()) : null;
  }

  // The player's own name, from the screen-reader sidebar's "It's <name>!"
  // greeting. That block is on every page, not just the Myself tab, which is
  // what makes it usable as the cache's identity check. Other /profile/ links
  // on a page can belong to other people, so this is scoped to that greeting.
  function characterName(doc) {
    const a = (doc || document).querySelector('#accessible-sidebar .welcome a[href^="/profile/"]');
    const href = a ? (a.getAttribute('href') || '') : '';
    const m = href.match(/^\/profile\/(.+)$/);
    try {
      return m ? decodeURIComponent(m[1]) : null;
    } catch (e) {
      return m ? m[1] : null;
    }
  }

  // Renown and Favours are read where they are shown -- the Myself tab -- but
  // wanted while you are anywhere else, so the last good read is cached. The
  // cache is always LABELLED with its age in the panel; it is a stale answer
  // offered as a stale answer, never passed off as current.
  // Two records, refreshed independently, because the two tabs are.
  const CACHE_KEY = 'fl-ux-factions';
  const ITEMS_KEY = 'fl-ux-possessions';

  function loadCache(key, version) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      const rec = JSON.parse(raw);
      if (!rec || rec.v !== version) return null;
      // A different character's numbers are worse than none. When the current
      // name is unreadable we can't check, so the record's own name is shown.
      const who = characterName();
      if (who && rec.character && who !== rec.character) return null;
      return rec;
    } catch (e) {
      return null; // private mode, quota, corrupt JSON -- all mean "no cache"
    }
  }

  function saveCache(key, rec) {
    try {
      localStorage.setItem(key, JSON.stringify(rec));
    } catch (e) { /* storage unavailable; the live read still works */ }
  }

  // Turn a scrape of the Myself tab into the per-faction record the panel
  // wants. A faction quality you have none of is simply not rendered by FL, so
  // absent means 0 -- but ONLY when the list isn't filtered, otherwise absent
  // means "not on screen" and has to stay unknown.
  function factionsFromQualities(scan) {
    const values = {};
    const zeroIsSafe = !scan.filtered;
    for (const faction of FACTIONS) {
      const rec = {};
      if (faction.connectedNames) {
        const got = faction.connectedNames.map(function (n) {
          const q = qualityIn(scan, 'Connected: ' + n);
          return q ? q.level : (zeroIsSafe ? 0 : null);
        });
        if (got.some(function (v) { return v != null; })) rec.connected = got;
      } else {
        const renown = qualityIn(scan, 'Renown: ' + faction.name);
        const favours = qualityIn(scan, 'Favours: ' + faction.name);
        if (renown) rec.renown = renown.level;
        else if (zeroIsSafe) rec.renown = 0;
        if (favours) { rec.favours = favours.level; rec.favoursCap = favours.cap || 7; }
        else if (zeroIsSafe) { rec.favours = 0; rec.favoursCap = 7; }
      }
      // `claimed` -- which of the three Renown items you actually hold -- is
      // NOT on the Myself tab; those are possessions. Left undefined on
      // purpose, which the renderer shows as unknown rather than "not held".
      if (Object.keys(rec).length) values[faction.key] = rec;
    }
    return values;
  }

  function bankQualities(scan) {
    if (!scan) return false;
    const values = factionsFromQualities(scan);
    if (!Object.keys(values).length) return false; // filtered to nothing useful
    saveCache(CACHE_KEY, {
      v: 1, at: Date.now(), character: characterName() || null,
      partial: scan.filtered, values: values,
    });
    return true;
  }

  function bankPossessions(owned) {
    if (!owned || !owned.size) return false;
    saveCache(ITEMS_KEY, {
      v: 2, at: Date.now(), character: characterName() || null,
      owned: [...owned],
    });
    return true;
  }

  // The panel's one source of truth. Returns null for "nothing to show", or
  // { live, at, character, partial, values } where `values` is a Map keyed by
  // FACTIONS[].key holding { renown, favours, favoursCap, connected, claimed }.
  // Any field may be missing and the renderer shows a dash for it, so a
  // partial answer is still worth returning -- but a MISSING field must never
  // be filled in with a zero here. "0 Favours" and "we couldn't tell" look the
  // same on screen otherwise, and Favours genuinely can be 0.
  function readFactionState() {
    // Qualities: live if the Myself tab is on screen, else the banked answer.
    let qualities = null;
    const scan = readQualities();
    if (scan) {
      const values = factionsFromQualities(scan);
      if (Object.keys(values).length) {
        qualities = {
          live: true, at: Date.now(), character: characterName(),
          partial: scan.filtered, values: values,
        };
      }
    }
    if (!qualities) {
      const rec = loadCache(CACHE_KEY, 1);
      if (rec) {
        qualities = {
          live: false, at: rec.at, character: rec.character,
          partial: !!rec.partial, values: rec.values,
        };
      }
    }

    // Items: same, off the Possessions tab.
    let items = null;
    const live = readPossessions();
    if (live && live.size) {
      items = { live: true, at: Date.now(), owned: live };
    } else {
      // Version 2: version 1 was keyed by `normalizeName`, so every article-
      // carrying name in it is filed under a key nothing looks up any more.
      const rec = loadCache(ITEMS_KEY, 2);
      if (rec && rec.owned) items = { live: false, at: rec.at, owned: new Set(rec.owned) };
    }

    if (!qualities && !items) return null;

    // Compose. Each faction's record is whatever we know, and nothing more --
    // a faction with neither a quality nor an item simply isn't in the map.
    const values = new Map();
    for (const faction of FACTIONS) {
      const rec = Object.assign({}, (qualities && qualities.values[faction.key]) || {});
      if (items) {
        if (faction.items.length) {
          rec.claimed = faction.items.map(function (i) {
            return items.owned.has(itemKey(i.name));
          });
        }
        rec.hasItem = items.owned.has(itemKey(faction.item.name));
      }
      if (Object.keys(rec).length) values.set(faction.key, rec);
    }

    return {
      live: !!(qualities && qualities.live),
      at: qualities ? qualities.at : null,
      character: (qualities && qualities.character) || null,
      partial: !!(qualities && qualities.partial),
      itemsAt: items ? items.at : null,
      itemsLive: !!(items && items.live),
      values: values,
    };
  }

  // --- refreshing without leaving the page -------------------------------
  //
  // `fetch('/myself')` does NOT work here, and it is worth writing down why so
  // nobody tries it again: Fallen London is a client-rendered React app, and
  // the HTML routes serve a ~4.7KB shell whose <div id="root"> holds a loading
  // splash and nothing else. There is no quality list in the response to
  // parse. (Checked against the live site, not assumed.)
  //
  // What does work is a hidden same-origin iframe: point it at the route, let
  // the app boot inside it, and read its document once the markup we want has
  // appeared. It costs a second boot of the SPA -- a few seconds and some
  // bandwidth -- which is why it is throttled below and can be switched off.
  // /myself and /possessions are plain views; loading them spends no actions.
  //
  // VERIFIED WORKING in-game (reported 2026-09-02). The guards below stay
  // anyway: if the iframe ever comes back empty, every caller treats that as
  // "no refresh" and falls through to the cache, so the failure mode is the
  // panel you had before, never a wrong number.

  const REFRESH_TIMEOUT_MS = 20000;

  // `control`, if given, gets a `stop()` that gives up at once: the frame is
  // removed and the promise answers null, as for a timeout.
  function loadInFrame(path, extract, control) {
    return new Promise(function (resolve) {
      let frame;
      let poll = null;
      let timer = null;
      let settled = false;
      const finish = function (value) {
        if (settled) return;
        settled = true;
        if (poll) clearInterval(poll);
        if (timer) clearTimeout(timer);
        if (frame && frame.parentNode) frame.remove();
        resolve(value || null);
      };
      if (control) control.stop = function () { finish(null); };
      try {
        frame = h('iframe', {
          src: path,
          title: 'UX Enhancers background refresh',
          // Off-screen rather than display:none -- a display:none iframe is
          // allowed to skip layout, and the app inside needs to actually run.
          css: 'position:fixed;left:-10000px;top:0;width:1280px;height:900px;'
            + 'border:0;opacity:0;pointer-events:none;',
        });
        frame.setAttribute('aria-hidden', 'true');
        frame.setAttribute('tabindex', '-1');
        document.body.appendChild(frame);
        poll = setInterval(function () {
          let doc = null;
          try {
            doc = frame.contentDocument;
          } catch (e) {
            return finish(null); // cross-origin redirect (logged out, say)
          }
          if (!doc || !doc.body) return;
          let got = null;
          try {
            got = extract(doc);
          } catch (e) {
            return finish(null);
          }
          if (got) finish(got);
        }, 300);
        timer = setTimeout(function () { finish(null); }, REFRESH_TIMEOUT_MS);
      } catch (e) {
        finish(null);
      }
    });
  }

  // Auto-refresh is on by default but remembered, so a slow connection can
  // turn it off and keep the (labelled) cached numbers.
  const AUTO_KEY = 'fl-ux-auto-refresh';

  function autoRefreshEnabled() {
    try {
      return localStorage.getItem(AUTO_KEY) !== '0';
    } catch (e) {
      return true;
    }
  }

  function setAutoRefresh(on) {
    try {
      localStorage.setItem(AUTO_KEY, on ? '1' : '0');
    } catch (e) { /* nothing to do */ }
  }

  // Don't boot the SPA again for numbers that are already a minute old.
  const FRESH_MS = 60 * 1000;

  function stateIsFresh(state) {
    if (!state) return false;
    const q = state.live || (state.at && Date.now() - state.at < FRESH_MS);
    const i = state.itemsLive || (state.itemsAt && Date.now() - state.itemsAt < FRESH_MS);
    return !!(q && i);
  }

  function ageText(ms) {
    const mins = Math.max(0, Math.round((Date.now() - ms) / 60000));
    if (mins < 1) return 'moments ago';
    if (mins < 60) return mins + (mins === 1 ? ' minute ago' : ' minutes ago');
    const hours = Math.round(mins / 60);
    if (hours < 24) return hours + (hours === 1 ? ' hour ago' : ' hours ago');
    const days = Math.round(hours / 24);
    return days + (days === 1 ? ' day ago' : ' days ago');
  }

  // === shared: reading the tabs ==========================================
  //
  // Most of what either script knows about you is read off a tab -- Myself,
  // Possessions, and for Choice Helper the Agents tab -- and wanted while you
  // are anywhere else. This is the one place that reads them, for every
  // feature at once:
  //
  //  - A SOURCE is a tab: `tabSource(id, spec)`. `read(doc)` is its scrape
  //    (null off the tab); `loaded(doc)` says a hidden frame's copy is drawn
  //    far enough to bank; `sig(doc)` is a cheap string that changes when what
  //    the tab shows does (null off the tab); `fresh` is how long a reading
  //    counts as current before an automatic refresh loads the tab again, and
  //    `retry` how long after a load that came back empty.
  //  - A feature WANTS a source: `wantTab(id, bank, failed)`. `bank(got)` is
  //    handed every reading of that tab, wherever it came from -- the tab on
  //    screen, a hidden frame, or a frame the other script loaded -- and says
  //    whether it kept anything. `failed()`, if given, hears about a frame
  //    that came back empty.
  //  - ONE refresh (`refreshTabs`) loads every wanted tab that is not on
  //    screen and hands each reading to every feature that wants it, so
  //    whichever panel's Refresh was pressed, every other panel and badge is
  //    as fresh as that one.
  //  - Whenever a reading is banked -- by a refresh, by the other script's
  //    frame, or by walking onto Myself or Possessions with a panel open --
  //    the open panel is redrawn and the badges rescanned (`tabsChanged`).
  //
  // A panel takes part through `autoRefreshTabs(ctx, stale, tabs)` in its
  // render, which is also what registers it to be redrawn and says whether the
  // tabs IT shows are still on their way, and `refreshTabsNow()` on its
  // Refresh button.
  //
  // A refresh is a QUEUE of tabs, loaded one at a time. Each tab is banked and
  // the panel redrawn the moment it lands, so a slow tab (Agents, last) never
  // holds back one that is already in. And walking onto a tab that is queued
  // or loading takes it out: its frame is stopped, and the tab on screen is
  // read instead (`captureTabs`).

  const TABS_KEY = 'fl-ux-tabs';
  const tabSources = [];
  let tabsRefreshing = null;
  let tabsQueued = false;
  // The refresh in progress: the tabs still to load, and the one loading now
  // with the `stop` loadInFrame gave it.
  let tabQueue = [];
  let tabLoading = null;
  let tabPanelCtx = null;

  function tabSource(id, spec) {
    if (tabSources.some(function (s) { return s.id === id; })) return;
    tabSources.push(Object.assign({ id: id, fresh: FRESH_MS, retry: FRESH_MS }, spec,
      { wants: [], lastSig: null }));
  }

  function tabById(id) {
    return tabSources.find(function (s) { return s.id === id; }) || null;
  }

  function wantTab(id, bank, failed) {
    const src = tabById(id);
    if (!src) throw new Error('No tab source "' + id + '".');
    src.wants.push({ bank: bank, failed: failed || null });
  }

  // When each tab was last read and last tried, in localStorage and under one
  // key both scripts use: a tab one of them is loading, or has just read, is
  // not due for the other either.
  function tabTimes() {
    const rec = loadCache(TABS_KEY, 1);
    return rec && rec.read && rec.tried ? rec : { v: 1, read: {}, tried: {} };
  }

  function noteTab(id, read) {
    const rec = tabTimes();
    rec.character = characterName() || rec.character || null;
    rec.tried[id] = Date.now();
    if (read) rec.read[id] = Date.now();
    saveCache(TABS_KEY, rec);
  }

  // Whether an automatic refresh should load this tab: not read within
  // `fresh`, and not tried within `retry` -- the second is what stops a tab
  // that will not load from being booted again on every redraw.
  function tabDue(src) {
    const t = tabTimes();
    const now = Date.now();
    return now - (t.read[src.id] || 0) > src.fresh && now - (t.tried[src.id] || 0) > src.retry;
  }

  // Hands one reading to every feature that wants it. True when any kept it.
  function bankTab(src, got) {
    if (!got) return false;
    let kept = false;
    for (const want of src.wants) {
      try {
        if (want.bank(got)) kept = true;
      } catch (e) {
        console.error(SCRIPT_ID + ': banking the ' + src.id + ' tab failed.', e);
      }
    }
    if (kept) noteTab(src.id, true);
    return kept;
  }

  function tabFailed(src) {
    for (const want of src.wants) {
      if (!want.failed) continue;
      try {
        want.failed();
      } catch (e) {
        console.error(SCRIPT_ID + ': noting a failed ' + src.id + ' read failed.', e);
      }
    }
  }

  // The panel to redraw when a reading lands: the last one whose render asked
  // `autoRefreshTabs`. A closed panel's `rerender` does nothing, so holding on
  // to one after it closes is harmless.
  function watchTabs(ctx) {
    if (ctx && ctx.rerender) tabPanelCtx = ctx;
  }

  // Redraw the open panel and rescan the badges, once, after whatever banked
  // the reading has finished: a capture runs in the middle of a scan, and
  // rebuilding the panel under it helps nobody.
  function tabsChanged() {
    if (tabsQueued) return;
    tabsQueued = true;
    Promise.resolve().then(function () {
      tabsQueued = false;
      schedule();
      const ctx = tabPanelCtx;
      if (!ctx) return;
      try {
        ctx.rerender();
      } catch (e) {
        console.error(SCRIPT_ID + ': redrawing a panel failed.', e);
      }
    });
  }

  // Whether any of these tabs (ids; all of them when none are given) is still
  // waiting in the refresh queue or loading.
  function tabPending(ids) {
    const mine = function (src) { return !ids || ids.indexOf(src.id) !== -1; };
    return (!!tabLoading && mine(tabLoading.src)) || tabQueue.some(mine);
  }

  // Run on every scan. Banks a tab when it comes on screen and again whenever
  // what it shows changes, and redraws the open panel then -- and when the tab
  // goes, since what the panel called live is now a banked reading. A tab on
  // screen is also taken out of the refresh: no frame for it is started, and
  // one already loading is stopped. Cheap off the tabs: one failed query per
  // source.
  function captureTabs() {
    let changed = false;
    for (const src of tabSources) {
      if (!src.wants.length) continue;
      const sig = src.sig(document);
      if (sig != null) {
        const queued = tabQueue.indexOf(src);
        if (queued !== -1) {
          tabQueue.splice(queued, 1);
          changed = true;
        }
        if (tabLoading && tabLoading.src === src && !tabLoading.stopped) {
          tabLoading.stopped = true;
          if (tabLoading.stop) tabLoading.stop();
          changed = true;
        }
      }
      if (sig === src.lastSig) continue;
      const was = src.lastSig;
      src.lastSig = sig;
      if (sig == null) {
        if (was != null) changed = true;
      } else if (bankTab(src, src.read(document))) {
        changed = true;
      }
    }
    if (changed) tabsChanged();
  }

  // One refresh for every feature. Each wanted tab is read off the page if it
  // is on screen, else queued to load in a hidden frame -- every one of them
  // when `force` (a Refresh button), only the due ones otherwise. Called while
  // a refresh is running, it adds what is not already queued or loading to the
  // same queue, and answers the same promise. Sequential, not parallel: two
  // copies of the SPA booting at once is a lot of work for the browser, and
  // nothing here is urgent. The panel is redrawn as each tab lands and once
  // more when the last has.
  function refreshTabs(force) {
    let added = false;
    for (const src of tabSources) {
      if (!src.wants.length) continue;
      const here = src.sig(document) != null ? src.read(document) : null;
      if (here) {
        if (bankTab(src, here)) tabsChanged();
        continue;
      }
      if (tabQueue.indexOf(src) !== -1 || (tabLoading && tabLoading.src === src)) continue;
      if (!force && !tabDue(src)) continue;
      tabQueue.push(src);
      added = true;
    }
    if (tabsRefreshing) return tabsRefreshing;
    if (!added) return Promise.resolve(false);
    return runTabQueue();
  }

  // Works through tabQueue until it is empty. A tab queued after the last one
  // was taken but before this run had finished is picked up by a run of its
  // own, which the first run's promise waits for.
  function runTabQueue() {
    tabsRefreshing = (async function () {
      let changed = false;
      while (tabQueue.length) {
        const src = tabQueue.shift();
        // Walked onto since it was queued: captureTabs has banked it already.
        if (src.sig(document) != null) continue;
        noteTab(src.id, false); // taken: the other script need not load it too
        const job = { src: src, stop: null, stopped: false };
        tabLoading = job;
        const got = await loadInFrame(src.path, function (doc) {
          const ready = src.loaded(doc);
          if (ready) shareFrame(src.path, doc);
          return ready;
        }, job);
        tabLoading = null;
        if (job.stopped) continue; // the tab on screen was read instead
        if (got && bankTab(src, got)) changed = true;
        if (!got) tabFailed(src);
        tabsChanged();
      }
      return changed;
    })().catch(function (e) {
      console.error(SCRIPT_ID + ': background refresh failed.', e);
      tabQueue = [];
      return false;
    }).then(function (v) {
      tabsRefreshing = null;
      tabLoading = null;
      tabsChanged();
      if (!tabQueue.length) return v;
      return runTabQueue().then(function (w) { return v || w; });
    });
    return tabsRefreshing;
  }

  // What a Refresh button does: everything, now, and the panel redrawn at once
  // so it can say it is refreshing.
  function refreshTabsNow() {
    const done = refreshTabs(true);
    tabsChanged();
    return done;
  }

  // Called from a panel's render. `stale` is the panel's own judgement of
  // what it shows; with auto-refresh on that starts a refresh of whatever is
  // due. `tabs` are the ids of the tabs this panel shows (all, when left out):
  // the answer is true only while one of THOSE is still on its way, so a panel
  // that reads Myself stops saying "refreshing" as soon as Myself is in, while
  // the Agents tab is still loading for somebody else.
  function autoRefreshTabs(ctx, stale, tabs) {
    watchTabs(ctx);
    if (ctx && stale && autoRefreshEnabled()
      && tabSources.some(function (s) { return s.wants.length && !tabPending([s.id]) && tabDue(s); })) {
      refreshTabs(false);
    }
    return tabPending(tabs);
  }

  // A page the other script loaded in a hidden frame, banked as if this one
  // had loaded it.
  function bankSharedFrame(path, doc) {
    const src = tabSources.find(function (s) { return s.path === path; });
    if (src && bankTab(src, src.read(doc))) tabsChanged();
  }

  // What changes on the two tabs both scripts read. The search box is in the
  // Myself one because a filtered list means something else (see readQualities).
  function myselfSig(doc) {
    const items = doc.querySelectorAll('li.quality-item');
    if (!items.length) return null;
    const search = doc.querySelector('input.input--item-search');
    return items.length + '|' + (search ? search.value : '');
  }

  function possessionsSig(doc) {
    const owned = doc.querySelectorAll(OWNED_MARKER);
    return owned.length ? String(owned.length) : null;
  }

  tabSource('myself', { path: '/myself', read: readQualities, loaded: myselfLoaded, sig: myselfSig });
  tabSource('possessions', {
    path: '/possessions', read: readPossessionCounts, loaded: possessionsLoaded, sig: possessionsSig,
  });

  // What the Factions panel takes off the two tabs. Called on every scan by
  // captureTabs, and only when what the tab shows has changed, since the
  // Myself list is a few hundred items.
  wantTab('myself', bankQualities);
  wantTab('possessions', function (held) { return bankPossessions(new Set(held.keys())); });

  // --- using a Faction Item ----------------------------------------------
  //
  // CONFIRMED WORKING in-game (2026-09-02): this opens the item's options.
  //
  // The item lives on the Possessions tab, where every item is a
  // `[data-quality-id]` wrapping a `[role="button"][tabindex]` that FL's own
  // React handler opens the item's options panel from. So "use" here means:
  // get to Possessions, find that element, and click it. This script still
  // never picks an option -- the Favours are spent by you, on FL's own screen.
  //
  // Two ways to get there, and the difference matters. FL's visible nav is a
  // real `<a class="cursor-pointer" href="/possessions">` driven by the
  // router, so clicking it changes route WITHOUT a reload and the panel and
  // this script survive. `location.assign` is the fallback and does reload,
  // which is why the request is parked in sessionStorage rather than kept in a
  // variable: either path then finishes the same way, in `runPendingItem`
  // below, when the scan next sees the Possessions markup.

  const PENDING_KEY = 'fl-ux-pending-item';
  const PENDING_MAX_MS = 30000; // a parked request older than this is stale

  function readPending() {
    try {
      const rec = JSON.parse(sessionStorage.getItem(PENDING_KEY) || 'null');
      if (!rec || !rec.name) return null;
      if (Date.now() - (rec.at || 0) > PENDING_MAX_MS) { clearPending(); return null; }
      return rec;
    } catch (e) {
      return null;
    }
  }

  function writePending(name) {
    try {
      sessionStorage.setItem(PENDING_KEY, JSON.stringify({ name: name, at: Date.now() }));
    } catch (e) { /* the click just won't be replayed after a reload */ }
  }

  function clearPending() {
    try {
      sessionStorage.removeItem(PENDING_KEY);
    } catch (e) { /* nothing to do */ }
  }

  // The clickable element for an item by name, on a Possessions page.
  function findItemNode(name, doc) {
    const want = normalizeName(name);
    const nodes = (doc || document).querySelectorAll(OWNED_MARKER);
    for (const el of nodes) {
      const labelled = el.getAttribute('aria-label') != null ? el : el.querySelector('[aria-label]');
      if (!labelled) continue;
      if (normalizeName(itemNameFromLabel(labelled.getAttribute('aria-label'))) !== want) continue;
      // Prefer the element FL actually made focusable -- that is the one its
      // click handler is bound to.
      return el.querySelector('[role="button"]') || labelled || el;
    }
    return null;
  }

  // React-controlled inputs ignore a plain `value =`; the native setter plus an
  // input event is what makes the component notice. Only used as the fallback
  // when the item itself can't be found, so you at least land on a filtered
  // list instead of a wall of possessions.
  function setSearchBox(text) {
    const input = document.querySelector('input.input--item-search');
    if (!input) return false;
    try {
      const proto = Object.getPrototypeOf(input);
      const desc = Object.getOwnPropertyDescriptor(proto, 'value');
      if (desc && desc.set) desc.set.call(input, text);
      else input.value = text;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      return true;
    } catch (e) {
      return false;
    }
  }

  function clickItem(name) {
    const node = findItemNode(name);
    if (!node) return false;
    try {
      if (node.scrollIntoView) node.scrollIntoView({ block: 'center' });
    } catch (e) { /* older browsers; the click still works */ }
    node.click();
    return true;
  }

  // Runs on every scan. Does nothing unless a request is parked AND we are
  // looking at a Possessions page, so it costs one sessionStorage read
  // elsewhere.
  function runPendingItem() {
    const pending = readPending();
    if (!pending) return;
    if (!document.querySelector(OWNED_MARKER)) return; // not there yet
    if (clickItem(pending.name)) { clearPending(); return; }
    // The page is up and the item is not on it: stop retrying, and leave the
    // list filtered to the name so it's obvious what was looked for.
    if (setSearchBox(pending.name)) clearPending();
  }

  // What the panel's "use" control does.
  function openItem(name) {
    if (clickItem(name)) return 'clicked';
    writePending(name);
    const link = document.querySelector('a.cursor-pointer[href="/possessions"]')
      || document.querySelector('nav a[href="/possessions"]')
      || document.querySelector('a[href="/possessions"]');
    if (link) { link.click(); return 'navigating'; }
    try {
      location.assign('/possessions');
      return 'navigating';
    } catch (e) {
      clearPending();
      return 'failed';
    }
  }

  // --- rendering ---------------------------------------------------------

  const TH = 'padding:5px 8px;text-align:left;font:bold 11px ' + UI.font
    + ';letter-spacing:.05em;text-transform:uppercase;color:' + UI.dim
    + ';border-bottom:1px solid ' + UI.line + ';white-space:nowrap;';
  const TD = 'padding:5px 8px;vertical-align:top;border-bottom:1px solid ' + UI.line + ';';

  // Two more colours for the pips: an item you could go and get right now, and
  // one whose Renown gate you have passed but whose Favours you have not saved
  // up. Seeing the first at a glance is the whole point of the column -- a
  // Renown item sits there unclaimed for months otherwise.
  const COLOR_READY = '#9ab73c';    // Renown reached AND Favours in hand
  const COLOR_UNLOCKED = '#8a6d3b'; // Renown reached, Favours short
  // Favours cap at 7 and every one earned past that is simply thrown away, so
  // this is the only state on the page that is actively costing you something
  // while you look at it. Orange, not the green of "you could do this" -- a
  // different kind of urgency.
  const COLOR_FULL = '#d4761c';
  // How far a done faction's row fades (see factionDone).
  const DONE_OPACITY = '.5';

  // What a single Renown item is to this character. Pure, so all six states
  // can be checked without a DOM.
  //
  //   'claimed'   you have it
  //   'ready'     Renown gate passed and you have the Favours -- go and get it
  //   'unlocked'  Renown gate passed, not enough Favours yet
  //   'locked'    Renown too low
  //   'unheld'    you don't have it, and we can't say why (no Renown reading)
  //   'unknown'   your possessions haven't been read at all
  function itemStatus(tier, state) {
    const claimed = Array.isArray(state.claimed) ? state.claimed[tier.index] : undefined;
    if (typeof claimed !== 'boolean') return 'unknown';
    if (claimed) return 'claimed';
    if (typeof state.renown !== 'number') return 'unheld';
    if (state.renown < tier.at) return 'locked';
    if (typeof state.favours !== 'number') return 'unlocked';
    return state.favours >= tier.favours ? 'ready' : 'unlocked';
  }

  function tierAt(index) {
    return { at: RENOWN_TIERS[index].at, favours: RENOWN_TIERS[index].favours, index: index };
  }

  // One Renown item, as a pip. Filled when you have it, hollow when you don't,
  // and a dash while there is no source for that answer -- three glyphs, so an
  // unknown is never mistaken for a "no". Colour carries the fourth thing:
  // whether the hollow one is actually within reach.
  function itemPip(faction, index, state) {
    const item = faction.items[index];
    if (!item) return null;
    const tier = tierAt(index);
    const status = itemStatus(tier, state);

    // Three tiers of loudness, and the shape carries the first split. Anything
    // whose Renown gate you have already passed gets an exclamation mark --
    // there is something to do about it -- while the states you can't act on
    // stay diamonds. Then the fill separates the two exclamations: `ready` is
    // solid dark-on-green (go now), `unlocked` is an outline in brown (nearly:
    // save the Favours). A hollow diamond among hollow diamonds was too quiet
    // for either.
    const actionable = status === 'ready' || status === 'unlocked';
    const glyph = actionable ? '!'
      : (status === 'unknown' ? '\u2013' : (status === 'claimed' ? '\u25c6' : '\u25c7'));
    const color = status === 'ready' ? '#17190c'
      : (status === 'claimed' ? UI.accent
        : (status === 'unlocked' ? COLOR_UNLOCKED : UI.dim));

    const say = {
      claimed: 'You have this.',
      ready: 'READY: Renown ' + tier.at + ' reached and you have the '
        + tier.favours + ' Favours. Go and get it.',
      unlocked: 'Renown ' + tier.at + ' reached'
        + (typeof state.favours === 'number'
          ? ' \u2014 needs ' + tier.favours + ' Favours, you have ' + state.favours + '.'
          : ' \u2014 needs ' + tier.favours + ' Favours.'),
      locked: 'Needs Renown ' + tier.at
        + (typeof state.renown === 'number' ? ' \u2014 you have ' + state.renown + '.' : '.'),
      unheld: 'Not held.',
      unknown: '(Whether you have it has not been read yet.)',
    }[status];

    const title = [
      'Renown ' + tier.at + ' \u2014 ' + tier.favours + ' Favours',
      item.name + ' (' + item.slot + ', ' + item.stats + ')',
      'From: ' + item.from,
      item.bis === 'strict' ? 'Strict best in slot.'
        : (item.bis === 'shared' ? 'Shared best in slot.' : null),
      item.upperRiver ? 'WARNING: permanently adds a card to your Upper River deck.'
        : (item.replacesCard ? 'Adds an Upper River card but locks another; deck size unchanged.' : null),
      say,
    ].filter(Boolean).join('\n');

    // Solid for the one meant to be findable from across the table; an outline
    // for the one that is only worth noticing once you are already reading the
    // row. Both keep the same box so the column stays aligned.
    const chip = status === 'ready'
      ? 'background:' + COLOR_READY + ';border:1px solid ' + COLOR_READY
        + ';border-radius:3px;font-weight:bold;box-shadow:0 0 6px rgba(154,183,60,.55);'
      : (status === 'unlocked'
        ? 'background:#2a2113;border:1px solid ' + COLOR_UNLOCKED
          + ';border-radius:3px;font-weight:bold;'
        : 'border:1px solid transparent;');

    return h('a', {
      href: wikiHref(item.name), target: '_blank', rel: 'noopener', title: title,
      css: 'display:inline-block;min-width:1.35em;text-align:center;text-decoration:none;'
        + 'font-size:13px;line-height:15px;margin-right:1px;color:' + color + ';' + chip
        + (item.upperRiver ? 'border-bottom:1px solid #8a3b3b;' : ''),
    }, [glyph]);
  }

  // A faction you have finished with: Renown at the last tier (40) and all
  // three Renown items held. Nothing on its row asks anything of you any more,
  // so the panel sorts it to the bottom and mutes it. Only a positive read
  // counts -- an unread Renown or an unread possession list is never "done",
  // or a faction we simply couldn't see would drop out of sight. Connected
  // factions have no ladder and are never done.
  function factionDone(faction, state) {
    const s = state || {};
    const top = RENOWN_TIERS[RENOWN_TIERS.length - 1].at;
    return !faction.connectedNames && faction.items.length > 0
      && typeof s.renown === 'number' && s.renown >= top
      && Array.isArray(s.claimed) && s.claimed.length === faction.items.length
      && s.claimed.every(function (c) { return c === true; });
  }

  // Favours are capped (at 7), and anything gained past the cap is lost. A
  // faction sitting at the cap is therefore wasting every Favour it earns
  // until you spend some -- which is worth shouting about, not colouring in.
  // Except on a done faction: there is no Renown item left to spend them on,
  // so its cap stays on its own muted row and out of the banner.
  function fullFavours(state) {
    const out = [];
    if (!state) return out;
    for (const faction of FACTIONS) {
      const rec = state.values.get(faction.key);
      if (!rec || faction.connectedNames || factionDone(faction, rec)) continue;
      const cap = rec.favoursCap || 7;
      if (typeof rec.favours === 'number' && rec.favours >= cap) {
        out.push({ faction: faction, favours: rec.favours, cap: cap });
      }
    }
    return out;
  }

  // Everything this character could go and claim right now. Drives the line at
  // the top of the panel, which is what makes the state findable without
  // reading every row.
  function readyItems(state) {
    const out = [];
    if (!state) return out;
    for (const faction of FACTIONS) {
      const rec = state.values.get(faction.key);
      if (!rec) continue;
      faction.items.forEach(function (item, i) {
        if (itemStatus(tierAt(i), rec) === 'ready') {
          out.push({ faction: faction, item: item, tier: tierAt(i) });
        }
      });
    }
    return out;
  }

  function factionRow(faction, state, ctx) {
    const s = state || {};
    const dash = '–';
    const num = function (v) { return typeof v === 'number' ? String(v) : dash; };

    const claimed = Array.isArray(s.claimed) ? s.claimed : [];
    const pips = faction.items.length
      ? faction.items.map(function (_, i) { return itemPip(faction, i, s); })
      : [h('span', { css: 'color:' + UI.dim + ';font-size:11px;' }, ['Connected'])];

    const allClaimed = faction.items.length > 0
      && claimed.length === faction.items.length
      && claimed.every(Boolean);
    const anyReady = faction.items.some(function (_, i) {
      return itemStatus(tierAt(i), s) === 'ready';
    });

    const it = faction.item;

    // Connected factions show their Connected level in the Renown column --
    // it is the quality that plays the same role -- and nothing under Favours,
    // which they don't have. The University has two, so both are listed.
    const renownCell = faction.connectedNames
      ? (Array.isArray(s.connected)
        ? s.connected.map(function (v) { return typeof v === 'number' ? String(v) : dash; }).join(' · ')
        : faction.connectedNames.map(function () { return dash; }).join(' · '))
      : num(s.renown);
    const renownTitle = faction.connectedNames
      ? 'Connected: ' + faction.connectedNames.join(', ')
      : null;

    const favoursCap = s.favoursCap || 7;
    const favoursFull = !faction.connectedNames
      && typeof s.favours === 'number' && s.favours >= favoursCap;
    const favoursCell = faction.connectedNames
      ? dash
      : (typeof s.favours === 'number' ? s.favours + '/' + favoursCap : dash);

    // A done faction recedes: every cell faded, and its capped Favours lose the
    // orange alarm (see fullFavours). The fade is luminance, not hue, and the
    // divider row above the done block says in words what it means.
    const done = factionDone(faction, s);
    const td = TD + (done ? 'opacity:' + DONE_OPACITY + ';' : '');

    let favoursContent = favoursCell;
    if (favoursFull && done) {
      // Still marked, so a capped one is findable, but as an outline in the
      // row's own dim colour rather than a glowing badge.
      favoursContent = h('span', {
        title: 'At the ' + favoursCap + '-Favour cap: any further Favour for ' + faction.name
          + ' is thrown away. Not flagged, because this faction is done (Renown '
          + RENOWN_TIERS[RENOWN_TIERS.length - 1].at + ' and all three Renown items held).',
        css: 'display:inline-block;padding:0 4px;border-radius:3px;border:1px solid '
          + UI.line + ';color:' + UI.dim + ';cursor:help;',
      }, [favoursCell]);
    } else if (favoursFull) {
      // Filled, like the ready badge, because a plain colour change reads
      // as decoration. This one means you are losing Favours right now.
      favoursContent = h('span', {
        title: 'FULL: at the ' + favoursCap + '-Favour cap. Every Favour you earn for '
          + faction.name + ' from now on is thrown away. Spend some.',
        css: 'display:inline-block;padding:0 5px;border-radius:3px;font-weight:bold;'
          + 'color:#17190c;background:' + COLOR_FULL + ';cursor:help;'
          + 'box-shadow:0 0 6px rgba(212,118,28,.6);',
      }, [favoursCell]);
    }

    return h('tr', null, [
      h('td', {
        // A row that wants something done gets an accent edge, so the eye finds
        // it without reading fourteen rows of pips. Ready wins over capped when
        // both are true, because then they are the same action: spend the
        // Favours on the item. A done row never gets one.
        css: td + (anyReady
          ? 'box-shadow:inset 3px 0 0 ' + COLOR_READY + ';'
          : (favoursFull && !done ? 'box-shadow:inset 3px 0 0 ' + COLOR_FULL + ';' : '')),
      }, [
        wikiLink(faction.connected ? faction.name : 'Faction: ' + faction.name, faction.name,
          { fontWeight: 'bold' }),
        faction.stat
          ? h('div', { css: 'color:' + UI.dim + ';font-size:11px;' }, [faction.stat])
          : null,
      ]),
      h('td', {
        css: td + 'text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap;',
        title: renownTitle,
      }, [renownCell]),
      h('td', {
        css: td + 'text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap;',
      }, [favoursContent]),
      h('td', {
        css: td + 'white-space:nowrap;' + (allClaimed ? 'color:' + UI.accent + ';' : ''),
        title: allClaimed ? 'All three Renown items claimed.' : '',
      }, pips),
      h('td', { css: td }, [
        // A ✦ when you actually have the item. Without it the Favours can't be
        // converted at all, so it's the first thing worth knowing about a row.
        s.hasItem === true
          ? h('span', {
            title: 'You have this.',
            css: 'color:' + UI.accent + ';margin-right:3px;',
          }, ['✦'])
          : null,
        wikiLink(it.name, it.short || it.name),
        h('div', { css: 'color:' + UI.dim + ';font-size:11px;' },
          [it.shop + ' · £' + it.cost.toFixed(2)]),
      ]),
      h('td', { css: td }, [
        h('button', {
          type: 'button',
          title: s.hasItem === false
            ? 'You do not appear to own ' + it.name + '. This opens Possessions anyway.'
            : 'Open ' + it.name + ' on the Possessions tab so its options appear. '
              + 'Nothing is spent \u2014 you still pick the option yourself.',
          css: 'border:1px solid ' + UI.line + ';border-radius:3px;background:transparent;'
            + 'color:' + (s.hasItem === false ? UI.dim : UI.accent) + ';'
            + 'font:11px ' + UI.font + ';padding:1px 7px;cursor:pointer;',
          on: {
            click: function () {
              if (openItem(it.name) !== 'failed' && ctx && ctx.close) ctx.close();
            },
          },
        }, ['use']),
      ]),
    ]);
  }

  // The table body: open factions first in FACTIONS order, then the done ones
  // under a divider row that says what "done" means -- so the split is in
  // words, not only in the fade.
  function factionRows(get, ctx) {
    const open = [];
    const done = [];
    for (const f of FACTIONS) (factionDone(f, get(f.key)) ? done : open).push(f);
    const row = function (f) { return factionRow(f, get(f.key), ctx); };
    if (!done.length) return open.map(row);
    return open.map(row).concat([
      h('tr', null, [h('td', {
        colSpan: 6,
        css: 'padding:10px 8px 4px;color:' + UI.dim + ';font-size:11px;letter-spacing:.05em;'
          + 'text-transform:uppercase;border-bottom:1px solid ' + UI.line + ';',
      }, ['✓ Done (' + done.length + ') — Renown '
        + RENOWN_TIERS[RENOWN_TIERS.length - 1].at + ', all three Renown items held'])]),
    ], done.map(row));
  }

  function renderFactionsPanel(ctx) {
    const state = readFactionState();
    const get = function (key) { return state ? state.values.get(key) : null; };

    // Kick a background refresh the first time the panel is opened on stale
    // data, then redraw when it lands. Nothing blocks on it: the panel is
    // already on screen with whatever was known.
    const busy = autoRefreshTabs(ctx, !stateIsFresh(state), ['myself', 'possessions']);

    // Say plainly where the numbers came from and how old they are. A stale
    // read is useful; a stale read presented as current is not.
    const notice = function (color, text) {
      return h('div', {
        css: 'margin:10px 0;padding:8px 10px;border-left:3px solid ' + color
          + ';background:' + UI.bgAlt + ';color:' + UI.dim + ';font-size:12px;line-height:1.5;',
      }, text);
    };

    const banners = [];
    if (busy) banners.push(notice(UI.accent, ['Refreshing in the background…']));

    // Capped Favours first: it is the only thing on the page that is costing
    // you something while you read it.
    const full = fullFavours(state);
    if (full.length) {
      banners.push(h('div', {
        css: 'margin:10px 0 0;padding:8px 10px;border-left:3px solid ' + COLOR_FULL
          + ';background:#2e1d0c;color:' + UI.text + ';font-size:12px;line-height:1.6;',
      }, [
        h('div', { css: 'color:' + COLOR_FULL + ';font-weight:bold;' }, [
          h('span', {
            css: 'display:inline-block;color:#17190c;background:' + COLOR_FULL
              + ';border-radius:3px;padding:0 5px;margin-right:6px;',
          }, ['!']),
          full.length === 1
            ? 'Favours full for ' + full[0].faction.name + ' \u2014 spend them'
            : 'Favours full for ' + full.length + ' factions \u2014 spend them',
        ]),
        h('div', { css: 'color:' + UI.dim + ';' }, [
          full.map(function (f) { return f.faction.name; }).join(', '),
          ' \u2014 every further Favour is thrown away.',
        ]),
      ]));
    }

    // The headline. Everything else on this page is reference material; this
    // is the bit that says "go and do something".
    const ready = readyItems(state);
    if (ready.length) {
      banners.push(h('div', {
        css: 'margin:10px 0 0;padding:8px 10px;border-left:3px solid ' + COLOR_READY
          + ';background:#23280f;color:' + UI.text + ';font-size:12px;line-height:1.6;',
      }, [
        h('div', { css: 'color:' + COLOR_READY + ';font-weight:bold;' }, [
          h('span', {
            css: 'display:inline-block;color:#17190c;background:' + COLOR_READY
              + ';border-radius:3px;padding:0 5px;margin-right:6px;',
          }, ['!']),
          ready.length === 1
            ? '1 Renown item you can claim right now'
            : ready.length + ' Renown items you can claim right now',
        ]),
        ready.map(function (r) {
          return h('div', null, [
            wikiLink(r.item.name, r.item.name),
            h('span', { css: 'color:' + UI.dim + ';' },
              [' — ' + r.faction.name + ', Renown ' + r.tier.at + ', '
                + r.tier.favours + ' Favours · ' + r.item.from]),
          ]);
        }),
      ]));
    }
    if (!state) {
      banners.push(notice(UI.accent, [
        'No Renown or Favours to show yet. Open the ',
        h('a', { href: '/myself', css: 'color:' + UI.text + ';' }, ['Myself']),
        ' tab once and they will be read from it and remembered here.',
      ]));
    } else {
      if (state.partial) {
        banners.push(notice('#8a6b3b', ['The Myself tab’s search box is filtering the list '
          + '— anything not on screen is shown as – rather than guessed at 0.']));
      }
      // Say where each half came from and how old it is, and offer the two
      // controls next to it rather than in a settings screen nobody opens.
      const where = 'Renown & Favours: ' + (state.live ? 'live' : ageText(state.at))
        + '  ·  items: '
        + (state.itemsAt ? (state.itemsLive ? 'live' : ageText(state.itemsAt)) : 'never read')
        + (state.character ? '  ·  ' + state.character : '');
      banners.push(h('div', {
        css: 'margin:10px 0 0;display:flex;align-items:center;gap:10px;flex-wrap:wrap;'
          + 'color:' + UI.dim + ';font-size:11px;',
      }, [
        h('span', null, [where]),
        h('button', {
          type: 'button',
          disabled: busy,
          title: 'Load /myself and /possessions in a hidden frame and re-read them.',
          css: 'border:1px solid ' + UI.line + ';border-radius:3px;background:transparent;color:'
            + (busy ? UI.dim : UI.accent) + ';font:11px ' + UI.font + ';padding:1px 7px;'
            + 'cursor:' + (busy ? 'default' : 'pointer') + ';',
          on: {
            click: function () {
              if (busy || !ctx) return;
              refreshTabsNow();
            },
          },
        }, [busy ? 'Refreshing…' : 'Refresh']),
        h('label', {
          title: 'Refresh automatically when this panel opens on stale numbers.',
          css: 'display:inline-flex;align-items:center;gap:4px;cursor:pointer;',
        }, [
          h('input', {
            type: 'checkbox',
            checked: autoRefreshEnabled(),
            on: { change: function (e) { setAutoRefresh(!!e.currentTarget.checked); } },
          }),
          'auto',
        ]),
      ]));
    }

    const body = h('div', { css: 'padding:0 12px 12px;' }, [
      banners,

      h('table', { css: 'width:100%;border-collapse:collapse;margin-top:10px;' }, [
        h('thead', null, [h('tr', null, [
          h('th', { css: TH }, ['Faction']),
          h('th', { css: TH + 'text-align:right;', title: 'Renown: raised with the Faction Item, and it never falls.' }, ['Ren.']),
          h('th', { css: TH + 'text-align:right;', title: 'Favours, capped at 7.' }, ['Fav.']),
          h('th', { css: TH, title: 'The three Renown items, at Renown 10 / 25 / 40.\n◆ held  ◇ not held  – unknown' }, ['Items']),
          h('th', { css: TH, title: 'Spend Favours on this to raise Renown. It is NOT consumed.' }, ['Faction Item']),
          h('th', { css: TH }, ['']),
        ])]),
        h('tbody', null, factionRows(get, ctx)),
      ]),

      h('div', { css: 'margin-top:12px;color:' + UI.dim + ';font-size:11px;line-height:1.6;' }, [
        h('div', null, ['Renown items cost 3 / 5 / 7 Favours at Renown 10 / 25 / 40.']),
        h('div', null, ['Faction Items are not consumed when used. The action costs 1 Favour per CP '
          + 'below Renown 8, 2 CP and £2.50 from 8–15, and 4 CP and about £12.50 from 16–55 '
          + '(Constables £18.90, Docks £17.50, Criminals £14.50, Tomb-Colonies £12).']),
        h('div', null, ['Below Renown 5, Mrs Plenty’s Carnival raises Renown and gives a Favour '
          + 'for 2 actions and a Carnival Ticket — far cheaper than the item.']),
        h('div', { css: 'color:#8a6b6b;' }, ['A red underline marks an item that permanently adds a '
          + 'card to your Upper River deck.']),
        h('div', null, ['◆ held · ◇ not held · – not read yet. A ',
          h('span', {
            css: 'color:#17190c;background:' + COLOR_READY + ';border-radius:3px;'
              + 'padding:0 5px;font-weight:bold;',
          }, ['!']),
          ' is claimable right now; an outlined ',
          h('span', {
            css: 'color:' + COLOR_UNLOCKED + ';background:#2a2113;border:1px solid '
              + COLOR_UNLOCKED + ';border-radius:3px;padding:0 5px;font-weight:bold;',
          }, ['!']),
          ' means the Renown is there but the Favours are not yet. '
          + 'A ✦ on the Faction Item means you own it.']),
        h('div', null, ['A ',
          h('span', {
            css: 'color:#17190c;background:' + COLOR_FULL + ';border-radius:3px;'
              + 'padding:0 4px;font-weight:bold;',
          }, ['7/7']),
          ' in the Favours column means you are at the cap and losing every '
          + 'Favour you earn for that faction.']),
        h('div', null, ['Factions at Renown ' + RENOWN_TIERS[RENOWN_TIERS.length - 1].at
          + ' with all three Renown items held are done: listed last, faded, and a full '
          + 'Favours count there is only outlined.']),
        h('div', { css: 'margin-top:6px;' }, ['Data from ',
          wikiLink('Factions (Guide)', 'Factions (Guide)'), ' on the Fallen London wiki.']),
      ]),
    ]);

    return body;
  }

  // === feature: equipment helper =========================================
  //
  // On the Possessions tab. When the "Show:" filter names a stat, every
  // equipment slot's item giving the most of it gets a star -- all of them,
  // where two tie -- and the filter gains a "BDR" choice after Bizarre, which
  // scores an item on Bizarre, Dreaded and Respectable added together.
  // Highlight ONLY, by request:
  // nothing here ever clicks an item, because clicking one equips it.
  //
  // The markup, from a real /possessions capture (2026-09-13):
  //
  //   <ul class="equipment-group-list"><li class="equipment-group-list__item">
  //     <div class="equipment-group"><h2 class="... equipment-group__name">Hat</h2>
  //       <div class="equipment-group__slot-and-available-items">
  //         <div class="equipment-group__equipment-slot-container ...--full">
  //           <div data-quality-id="310" class="equipped-item">
  //             <div aria-label="Beguiling Mask; Dangerous -1; Persuasive +6; Mysteriously…">
  //         <ul class="available-item-list"><li class="available-item-list__item">
  //           <div class="icon icon--emphasize icon--available-item" data-quality-id="304">
  //             <div aria-label="Iron Hat; Dangerous +5; Persuasive -1; You can't go…">
  //
  // The first group is "Burden", whose `.effect-item`s are afflictions rather
  // than equipment, so only `.equipped-item` and `.icon--available-item` count.
  //
  //   <span class="heading heading--3">Show:</span>
  //   <div class="outfit-controls__dropdown-and-buttons"> ...
  //     <div class="css-gj4dr3-singleValue">All</div>
  //     <input id="react-select-6-input" aria-expanded="false" role="combobox" ...>
  //
  // That filter is a react-select, not a <select>, and its class names are
  // generated hashes -- so it is found from its "Show:" label, its value by
  // the `singleValue` fragment and its input by the `react-select-N-input` id,
  // never by a whole class name.
  //
  // The OPEN menu was never captured (react-select draws it only while it is
  // open), so its options are found by react-select's own id scheme,
  // `react-select-N-option-M`. That, the BDR option and the menace options are
  // CONFIRMED WORKING in-game by the author (2026-09-13); if "BDR" ever stops
  // appearing in the menu, a changed id scheme is the first suspect.
  //
  // BDR is a fake option, on purpose (the author's call). React owns the menu,
  // so a node of ours in it cannot change React's filter state. Picking it
  // clicks Fallen London's own "All" option instead -- which closes the menu
  // and puts every item back on the page -- and remembers the choice in
  // sessionStorage; the control then reads "BDR" until a real option is
  // picked, by click or otherwise.

  const EQUIP_FLAG = 'flUxEquip';
  const EQUIP_MARK_CLASS = 'fl-ux-equip-mark';
  const EQUIP_SUMMARY_ID = 'fl-ux-equip-summary';
  const EQUIP_BDR_VALUE_ID = 'fl-ux-equip-bdr-value';
  const EQUIP_BDR_OPTION = '-option-fl-ux-bdr';
  const EQUIP_BDR_KEY = 'fl-ux-equip-bdr';
  const BDR_STATS = ['Bizarre', 'Dreaded', 'Respectable'];
  // A shape, so the mark says "best" with the colour stripped off.
  const EQUIP_MARK = '★';
  const EQUIP_COLOR = '#e0b84a'; // light gold: reads on dark item art
  const EQUIP_INK = '#17190c';   // so the star on it is dark

  // `Iron Hat; Dangerous +5; Persuasive -1; flavour` -> dangerous 5,
  // persuasive -1. A field that is a name and a signed number is a stat; a
  // menace line is scored below; the flavour text matches neither and falls
  // out. Keyed by `normalizeName`, the same way the filter's own wording is
  // read.
  const STAT_FIELD_RE = /^(.+?)\s+([+-]\d+)$/;

  // A menace line, as the capture writes them: "Reduces Nightmares build up",
  // "Greatly reduces Troubled Waters build up", "Greatly increases Wounds
  // build up". Scored by the Menaces (Guide)'s "Menace Equipment" section:
  // plain 1, "greatly" 2, "massively" 4 (the author suggested 3 for massively;
  // the guide's figure is used, which moves only the summary's total -- an item
  // carries one line per menace, so which item is best in a slot is the same
  // either way). A REDUCTION is positive, because less of a menace is what a
  // star should recommend; an increase is negative, so an item that makes a
  // menace worse is never starred for it.
  const MENACE_FIELD_RE = /^(?:(greatly|massively)\s+)?(reduces|increases)\s+(.+?)\s+build\s*-?\s*up$/i;
  const MENACE_WEIGHT = { '': 1, greatly: 2, massively: 4 };

  function parseItemStats(label) {
    const stats = new Map();
    // Which of the keys are menaces, so the summary can word them as build-up
    // rather than as "+3 Nightmares worn together".
    stats.menaces = new Set();
    for (const raw of String(label || '').split(';').slice(1)) {
      const field = raw.replace(TAG_RE, ' ').replace(/\s+/g, ' ').trim();
      const menace = MENACE_FIELD_RE.exec(field);
      if (menace) {
        const key = normalizeName(menace[3]);
        const weight = MENACE_WEIGHT[(menace[1] || '').toLowerCase()];
        stats.set(key, (stats.get(key) || 0) + (/^r/i.test(menace[2]) ? weight : -weight));
        stats.menaces.add(key);
        continue;
      }
      const m = STAT_FIELD_RE.exec(field);
      if (!m) continue;
      const key = normalizeName(m[1]);
      stats.set(key, (stats.get(key) || 0) + Number(m[2]));
    }
    return stats;
  }

  // Every slot on screen as { slot, items }, each item { node, id, name,
  // equipped, stats }. The item you are wearing is a candidate like any other:
  // if it is already the best, it is the one that gets the star.
  function readEquipmentGroups(doc) {
    const groups = [];
    (doc || document).querySelectorAll('.equipment-group').forEach(function (group) {
      const nameEl = group.querySelector('.equipment-group__name');
      const items = [];
      group.querySelectorAll('.equipped-item, .icon--available-item').forEach(function (node) {
        const labelled = node.getAttribute('aria-label') != null ? node : node.querySelector('[aria-label]');
        const label = labelled && labelled.getAttribute('aria-label');
        if (!label) return;
        items.push({
          node: node,
          id: node.getAttribute('data-quality-id') || '',
          name: itemNameFromLabel(label),
          equipped: String(node.className).split(/\s+/).indexOf('equipped-item') !== -1,
          stats: parseItemStats(label),
        });
      });
      if (items.length) groups.push({ slot: nameEl ? nameEl.textContent.trim() : '', items: items });
    });
    return groups;
  }

  // How much of `stat` an item gives. BDR is Bizarre, Dreaded and Respectable
  // ADDED TOGETHER, which is the author's definition (2026-09-13): Bizarre +3
  // beats Respectable +2, whatever the three come to as separate totals. The
  // first cut compared the three as separate whole outfits and starred the
  // largest, which put the star on a Respectable Landau (+2) over the Mary
  // Lloyd (Bizarre +3) being worn. Do not bring that comparison back.
  function itemScore(item, stat) {
    if (normalizeName(stat) === 'bdr') {
      let sum = 0;
      for (const s of BDR_STATS) sum += item.stats.get(normalizeName(s)) || 0;
      return sum;
    }
    return item.stats.get(normalizeName(stat)) || 0;
  }

  // The items tied for the most of `stat` in one slot. Nothing, when nothing in
  // the slot gives any: a star on the least-bad "Respectable -1" would read as
  // advice to wear it.
  function bestInSlot(items, stat) {
    let best = 0;
    for (const item of items) best = Math.max(best, itemScore(item, stat));
    if (best <= 0) return { value: 0, items: [] };
    return {
      value: best,
      items: items.filter(function (item) { return itemScore(item, stat) === best; }),
    };
  }

  // The "Show:" filter: { box, input, value, prefix, text }, or null.
  function findShowControl(doc) {
    const d = doc || document;
    for (const label of d.querySelectorAll('.outfit-controls span.heading')) {
      if (normalizeName(label.textContent) !== 'show') continue;
      const box = label.nextElementSibling;
      if (!box) return null;
      let input = null;
      for (const el of box.querySelectorAll('input')) {
        if (/^react-select-\d+-input$/.test(el.id || '')) { input = el; break; }
      }
      if (!input) return null;
      let value = null;
      for (const el of box.querySelectorAll('div')) {
        if (typeof el.className === 'string' && el.className.indexOf('singleValue') !== -1) {
          value = el;
          break;
        }
      }
      return {
        box: box, input: input, value: value,
        prefix: input.id.replace(/-input$/, ''),
        text: value ? value.textContent.trim() : '',
      };
    }
    return null;
  }

  // The open menu's real options, in order. Only ever called with the menu
  // open (`aria-expanded`), since it walks every div on a large page.
  function showOptions(prefix, doc) {
    const re = new RegExp('^' + prefix + '-option-\\d+$');
    return [...(doc || document).querySelectorAll('div')].filter(function (el) {
      return re.test(el.id || '');
    });
  }

  function bdrChosen() {
    try {
      return sessionStorage.getItem(EQUIP_BDR_KEY) === '1';
    } catch (e) {
      return false;
    }
  }

  function setBdrChosen(on) {
    try {
      if (on) sessionStorage.setItem(EQUIP_BDR_KEY, '1');
      else sessionStorage.removeItem(EQUIP_BDR_KEY);
    } catch (e) { /* private mode: BDR just won't survive a reload */ }
  }

  // Picking BDR. The click on "All" comes FIRST: it is a real option, and the
  // listener below cancels BDR on any real option, so the choice is only
  // recorded once that click is over.
  function chooseBdr(prefix) {
    const all = showOptions(prefix).filter(function (o) {
      return normalizeName(o.textContent) === 'all';
    })[0];
    if (all) {
      all.click();
    } else {
      const input = document.getElementById(prefix + '-input');
      if (input && input.blur) input.blur();
    }
    setBdrChosen(true);
    schedule();
  }

  // One node of ours in React's menu, immediately after Bizarre (or last, if
  // there is no Bizarre). A SHALLOW clone of that option, so it wears the
  // option's look and none of React's children or handlers. Only the click is
  // taken: the menu's own mousedown handler has to see the press, since that
  // is what stops the input blurring and the menu closing under the finger.
  function injectBdrOption(show) {
    if (!show.input || show.input.getAttribute('aria-expanded') !== 'true') return;
    const options = showOptions(show.prefix);
    if (!options.length) return;
    const after = options.filter(function (o) {
      return normalizeName(o.textContent) === 'bizarre';
    })[0] || options[options.length - 1];
    const id = show.prefix + EQUIP_BDR_OPTION;
    let ours = document.getElementById(id);
    if (ours && ours.previousElementSibling === after) return;
    if (!ours) {
      ours = after.cloneNode(false);
      ours.id = id;
      ours.removeAttribute('aria-selected');
      ours.removeAttribute('aria-disabled');
      ours.textContent = 'BDR';
      ours.title = 'Bizarre, Dreaded and Respectable added together: stars the item in '
        + 'each slot that gives the most of the three combined.';
      ours.addEventListener('click', function (e) {
        if (e && e.preventDefault) e.preventDefault();
        if (e && e.stopPropagation) e.stopPropagation();
        chooseBdr(show.prefix);
      });
    }
    after.parentNode.insertBefore(ours, after.nextSibling);
  }

  // A real option picked by click cancels BDR -- "All" included, which is the
  // one choice the value check in `equipmentHelper` cannot see. Capture phase,
  // so it runs before React handles the click.
  let equipBound = false;
  function bindEquipCancel() {
    if (equipBound) return;
    equipBound = true;
    document.addEventListener('click', function (e) {
      const t = e && e.target;
      const option = t && t.closest ? t.closest('[id*="-option-"]') : null;
      if (!option || !/^react-select-\d+-option-\d+$/.test(option.id)) return;
      const show = findShowControl();
      if (!show || option.id.indexOf(show.prefix + '-option-') !== 0) return;
      setBdrChosen(false);
      schedule();
    }, true);
  }

  // While BDR is chosen the control reads "BDR". React's own value is hidden
  // rather than rewritten -- replacing text React owns would leave React
  // updating a text node that is no longer in the page -- and ours sits on the
  // same grid cell after it. `pointer-events:none`, so a tap still opens the
  // menu.
  function showBdrValue(show, on) {
    let ours = document.getElementById(EQUIP_BDR_VALUE_ID);
    if (!on || !show || !show.value) {
      if (ours) ours.remove();
      if (show && show.value && show.value.style.visibility === 'hidden') show.value.style.visibility = '';
      return;
    }
    if (show.value.style.visibility !== 'hidden') show.value.style.visibility = 'hidden';
    if (!ours) {
      ours = h('span', {
        id: EQUIP_BDR_VALUE_ID,
        textContent: 'BDR',
        css: 'grid-area:1/1/2/3;align-self:center;pointer-events:none;white-space:nowrap;'
          + 'color:' + ((getComputedStyle(show.value) || {}).color || 'inherit') + ';',
      });
    }
    if (ours.parentNode !== show.value.parentNode || ours.previousElementSibling !== show.value) {
      show.value.parentNode.insertBefore(ours, show.value.nextSibling);
    }
  }

  // One item's star, idempotently. The flag carries the stat, the item and the
  // figure, because React re-renders this list into the same nodes: a boolean
  // would leave a star on whatever item moved into a starred node.
  function markItem(item, key) {
    const node = item.node;
    if ((node.dataset[EQUIP_FLAG] || '') === (key || '')) return;
    for (const old of node.querySelectorAll('.' + EQUIP_MARK_CLASS)) {
      if (old.parentNode === node) old.remove();
    }
    node.style.boxShadow = key ? '0 0 0 2px ' + EQUIP_COLOR : '';
    if (!key) {
      delete node.dataset[EQUIP_FLAG];
      return;
    }
    node.dataset[EQUIP_FLAG] = key;
    if (getComputedStyle(node).position === 'static') node.style.position = 'relative';
    // `pointer-events:none`: a tap on the star is a tap on the item, exactly as
    // before. The reasoning lives in the summary line, which a phone can read.
    node.appendChild(h('span', {
      className: EQUIP_MARK_CLASS,
      textContent: EQUIP_MARK,
      css: 'position:absolute;top:-4px;left:-4px;z-index:5;padding:0 3px;border-radius:3px;'
        + 'background:' + EQUIP_COLOR + ';color:' + EQUIP_INK + ';'
        + 'font:bold 11px/14px arial,sans-serif;pointer-events:none;',
    }));
  }

  function signed(n) {
    return (n > 0 ? '+' : '') + n;
  }

  // The line above the list that says what the stars mean -- the only place
  // that does, since a star cannot carry a tooltip a phone could open.
  function equipSummary(stat, total, menace) {
    const bdr = normalizeName(stat) === 'bdr';
    if (menace) {
      if (!total) return 'None of your equipment reduces ' + stat + ' build-up.';
      return EQUIP_MARK + ' marks the item in each slot that does most against ' + stat
        + ' build-up (every one, where two tie). Worn together they score ' + total
        + ' on the Menaces guide\'s scale: reduces 1, greatly 2, massively 4.';
    }
    if (!total) {
      return 'None of your equipment gives any '
        + (bdr ? 'Bizarre, Dreaded or Respectable' : stat) + '.';
    }
    return EQUIP_MARK + ' marks the best ' + (bdr ? 'BDR' : stat)
      + ' item in each slot (every one, where two tie): ' + signed(total) + ' '
      + (bdr ? 'Bizarre, Dreaded and Respectable combined' : stat) + ' worn together.';
  }

  function drawEquipSummary(list, text) {
    let el = document.getElementById(EQUIP_SUMMARY_ID);
    if (!text || !list || !list.parentNode) {
      if (el) el.remove();
      return;
    }
    if (!el) {
      el = h('div', {
        id: EQUIP_SUMMARY_ID,
        css: 'margin:8px 0;padding:6px 10px;border-left:3px solid ' + EQUIP_COLOR + ';background:'
          + UI.bgAlt + ';color:' + UI.text + ';font:13px ' + UI.font + ';line-height:1.5;',
      });
    }
    if (el.textContent !== text) el.textContent = text;
    if (el.parentNode !== list.parentNode || el.nextElementSibling !== list) {
      list.parentNode.insertBefore(el, list);
    }
  }

  function equipmentHelper() {
    const list = document.querySelector('.equipment-group-list');
    const show = list ? findShowControl() : null;
    if (!list || !show) {
      drawEquipSummary(null, '');
      return;
    }
    bindEquipCancel();
    // A real option picked some way the click listener cannot see -- the
    // keyboard, say -- shows up as a value that is no longer "All".
    if (bdrChosen() && show.text && normalizeName(show.text) !== 'all') setBdrChosen(false);
    const bdr = bdrChosen();
    injectBdrOption(show);
    showBdrValue(show, bdr);

    const groups = readEquipmentGroups();
    const stat = bdr ? 'BDR'
      : (show.text && normalizeName(show.text) !== 'all' ? show.text : null);
    let total = 0;
    for (const group of groups) {
      const best = stat ? bestInSlot(group.items, stat) : { value: 0, items: [] };
      total += best.value;
      for (const item of group.items) {
        markItem(item, best.items.indexOf(item) !== -1
          ? normalizeName(stat) + '|' + item.id + '|' + best.value : null);
      }
    }
    const key = stat ? normalizeName(stat) : '';
    const menace = !!stat && groups.some(function (group) {
      return group.items.some(function (item) { return item.stats.menaces.has(key); });
    });
    drawEquipSummary(list, stat ? equipSummary(stat, total, menace) : '');
  }

  // === feature: equipment optimizer ======================================
  //
  // An "Optimize equipment" button beside every action that has challenges.
  // It works out which outfit gives the best chance of passing them, equips
  // it through the game's own API, and reloads so the game redraws.
  //
  // Everything below about the API and the chances comes from a real capture
  // (2026-09-26), not from a guess:
  //
  //  - `challenges[].targetNumber` is the percentage the game SHOWS, not a
  //    difficulty, and the game FLOORS it (66.7 is shown as 66). No difficulty
  //    and no broad/narrow flag is sent, so both are inferred from the shown
  //    percentage and your level.
  //  - A BasicAbility challenge (Persuasive, Shadowy...) behaves as BROAD:
  //    `0.6 x level / difficulty`. Persuasive 270 -> 200 took 90% to 66%. A
  //    Skills challenge behaves as NARROW: `0.6 + 0.1 x (level - difficulty)`.
  //    Mithridacy 1 -> 3 took 60% to 80% and 20% to 40%.
  //  - Both are clamped to 10%..100%. A challenge shown at 100% says nothing
  //    about how far it is from changing, so it is treated as fixed and holds
  //    its stat where it is. One shown at 10% is read at its lowest possible
  //    difficulty, a best case (see inferChallenge).
  //
  // CONFIRMED WORKING in-game by the author (2026-09-26): the button on real
  // actions, the change made through the Possessions tab and back with no
  // reload, an item whose click opens the Use/Equip popup, the result panel on a
  // white action, and an action whose challenge level cannot be read. Not yet
  // reported on: Undo, Dismiss, filling an empty slot, the API-and-reload
  // fallback, and the phone layout.
  //
  // The search below is exact: it keeps every outfit that is not beaten on
  // every stat AND on the number of slots changed, then picks the highest
  // chance, and among equal chances the fewest changes, so a tie never
  // shuffles your gear. `tests/ux-equipment-optimizer.test.mjs` checks it
  // against an exhaustive search.

  function challengeChance(kind, diff, level) {
    let p;
    if (kind === 'narrow') p = 0.6 + 0.1 * (level - diff);
    else p = diff > 0 ? 0.6 * level / diff : 1;
    return Math.min(1, Math.max(0.1, p));
  }

  // One `challenges[]` entry from the game, as the model. `level` is your
  // effective level in the challenge's stat right now. Returns
  //   { kind, diff, terms }  a stat challenge we can predict,
  //   { ..., floor: true }   one shown at the 10% floor, read at its LOWEST
  //                          possible difficulty (a best case, see below),
  //   { fixed, hold? }       one whose chance we cannot move (`hold` is a
  //                          requirement keeping the stat where it is),
  //   null                   a challenge that combines stats, not modelled.
  function inferChallenge(ch, level) {
    if (ch.bonuses && ch.bonuses.length) return null;
    const stat = normalizeName(ch.name);
    const shown = Number(ch.targetNumber);
    if (shown >= 100) return { fixed: 1, hold: { stat: stat, min: level } };
    if (shown <= 10) {
      // The floor hides how far below the difficulty you are. It is read as
      // "at least this hard": the difficulty at which 10% is exact (narrow:
      // level + 5; broad: six times the level). Then every point of the stat
      // counts, so the outfit with the most of it is chosen -- treating it as
      // fixed reported "Already the best" with Mithridacy gear owned
      // (2026-11-24). The predicted chance is a best case.
      const terms = [{ stat: stat, weight: 1 }];
      if (ch.category === 'BasicAbility' && level > 0) return { kind: 'broad', diff: 6 * level, terms: terms, floor: true };
      return { kind: 'narrow', diff: level + 5, terms: terms, floor: true };
    }
    // Narrow moves in steps of ten, so a percentage that is not a multiple of
    // ten is broad whatever its category says. The game floors what it shows,
    // so a broad figure is read as half a point higher.
    const broad = (ch.category === 'BasicAbility' || shown % 10 !== 0) && level > 0;
    const p = (broad ? shown + 0.5 : shown) / 100;
    return {
      kind: broad ? 'broad' : 'narrow',
      diff: broad ? 0.6 * level / p : level - (p - 0.6) / 0.1,
      terms: [{ stat: stat, weight: 1 }],
    };
  }

  function successChance(challenges, S) {
    let p = 1;
    for (const c of challenges) {
      if (c.fixed != null) {
        p *= c.fixed;
        continue;
      }
      let level = 0;
      for (const t of c.terms) level += t.weight * (S[t.stat] || 0);
      p *= challengeChance(c.kind, c.diff, level);
    }
    return p;
  }

  // A state is dropped only when another has every level at least as high and
  // no more changes. A stat with an upper limit is compared for equality
  // instead: a higher level there is not "better", it may be out of range.
  function optDominates(a, b, exact) {
    if (a.changes > b.changes) return false;
    for (let i = 0; i < a.vec.length; i++) {
      if (exact[i] ? a.vec[i] !== b.vec[i] : a.vec[i] < b.vec[i]) return false;
    }
    return true;
  }

  function optPareto(list, exact) {
    list.sort(function (a, b) { return a.changes - b.changes; });
    const kept = [];
    for (const s of list) {
      if (!kept.some(function (k) { return optDominates(k, s, exact); })) kept.push(s);
    }
    return kept;
  }

  // How many partial outfits the search keeps between slots. Real gear never
  // gets near it (a slot's non-beaten items are few), so the answer is exact;
  // it is a guard so a pathological wardrobe answers in well under a second
  // rather than hanging the page. When it bites, the result says `approx`.
  const OPT_STATE_CAP = 4000;

  // slots: [{ name, items: [{ id, equipped, bonus: { stat: n } }] }], one item
  // worn per slot and always among `items`. base: your level in each stat
  // WITHOUT the gear in `slots`. requirements: [{ stat, min?, max? }] on the
  // final level. Returns { chance, changes, picks (one item id per slot, in
  // order), levels, approx? }, or null when no outfit meets the requirements.
  function optimizeOutfit(slots, base, challenges, requirements) {
    requirements = requirements || [];
    const stats = [];
    const note = function (s) { if (stats.indexOf(s) === -1) stats.push(s); };
    challenges.forEach(function (c) { (c.terms || []).forEach(function (t) { note(t.stat); }); });
    requirements.forEach(function (r) { note(r.stat); });
    const exact = stats.map(function (st) {
      return requirements.some(function (r) { return r.stat === st && r.max != null; });
    });
    const levels = function (vec) {
      const S = {};
      stats.forEach(function (st, i) { S[st] = (base[st] || 0) + vec[i]; });
      return S;
    };
    const allowed = function (S) {
      return requirements.every(function (r) {
        return S[r.stat] >= (r.min == null ? -Infinity : r.min)
          && S[r.stat] <= (r.max == null ? Infinity : r.max);
      });
    };
    // The most any slots from `i` on could still add to each stat. An outfit
    // cannot do better than its levels plus this, which is what lets the
    // search drop a partial outfit that cannot beat what you already wear.
    const rest = slots.map(function () { return stats.map(function () { return 0; }); });
    rest.push(stats.map(function () { return 0; }));
    for (let i = slots.length - 1; i >= 0; i--) {
      rest[i] = stats.map(function (st, k) {
        let most = 0;
        for (const it of slots[i].items) most = Math.max(most, it.bonus[st] || 0);
        return rest[i + 1][k] + most;
      });
    }
    const ceiling = function (vec, from) {
      return successChance(challenges, levels(vec.map(function (v, k) { return v + rest[from][k]; })));
    };

    // What you wear now is the outfit to beat: a tie keeps it.
    const wornVec = stats.map(function (st) {
      let n = 0;
      for (const slot of slots) for (const it of slot.items) if (it.equipped) n += it.bonus[st] || 0;
      return n;
    });
    let best = null;
    if (allowed(levels(wornVec))) {
      best = {
        chance: successChance(challenges, levels(wornVec)), changes: 0,
        picks: slots.map(function (slot) {
          return slot.items.filter(function (it) { return it.equipped; })[0].id;
        }),
        levels: levels(wornVec),
      };
    }

    let approx = false;
    let states = [{ vec: stats.map(function () { return 0; }), changes: 0, picks: [] }];
    slots.forEach(function (slot, index) {
      const options = optPareto(slot.items.map(function (it) {
        return {
          vec: stats.map(function (st) { return it.bonus[st] || 0; }),
          changes: it.equipped ? 0 : 1,
          picks: it.id,
        };
      }), exact);
      // The same levels reached in fewer changes beat the longer way there.
      const byLevels = new Map();
      for (const s of states) {
        for (const o of options) {
          const vec = s.vec.map(function (v, i) { return v + o.vec[i]; });
          const changes = s.changes + o.changes;
          const key = vec.join(',');
          const seen = byLevels.get(key);
          if (!seen || changes < seen.changes) {
            byLevels.set(key, { vec: vec, changes: changes, picks: s.picks.concat([o.picks]) });
          }
        }
      }
      let next = Array.from(byLevels.values());
      if (best) {
        next = next.filter(function (s) { return ceiling(s.vec, index + 1) > best.chance + 1e-12; });
      }
      if (next.length > OPT_STATE_CAP) {
        approx = true;
        const scored = next.map(function (s) { return { s: s, c: ceiling(s.vec, index + 1) }; });
        scored.sort(function (a, b) { return b.c - a.c || a.s.changes - b.s.changes; });
        next = scored.slice(0, OPT_STATE_CAP).map(function (x) { return x.s; });
      }
      states = optPareto(next, exact);
    });
    for (const s of states) {
      const S = levels(s.vec);
      if (!allowed(S)) continue;
      const p = successChance(challenges, S);
      if (!best || p > best.chance + 1e-12
          || (Math.abs(p - best.chance) <= 1e-12 && s.changes < best.changes)) {
        best = { chance: p, changes: s.changes, picks: s.picks, levels: S };
      }
    }
    if (best && approx) best.approx = true;
    return best;
  }

  // --- the game's own API ------------------------------------------------
  //
  // The page's React app draws everything from JSON on api.fallenlondon.com,
  // sending `Authorization: Bearer <token>`. The token is in
  // `localStorage.access_token` (possibly stored with quotes). VERIFIED with a
  // read-only `GET /api/outfit` (2026-09-26); the endpoints and shapes are in
  // okf/fallen-london/api.md. The token goes to that host and nowhere else, is
  // never logged, and never appears in an error message.

  const FL_API = 'https://api.fallenlondon.com';

  function flToken() {
    try {
      return String(localStorage.getItem('access_token') || '').replace(/^"|"$/g, '');
    } catch (e) {
      return '';
    }
  }

  // kind: 'auth' (not signed in, or refused), 'http' (any other bad status),
  // 'network' (nothing came back).
  function flFail(kind, status, text) {
    const e = new Error(text);
    e.kind = kind;
    e.status = status || 0;
    return e;
  }

  function flApi(method, path, body) {
    const token = flToken();
    if (!token) return Promise.reject(flFail('auth', 0, 'Not signed in.'));
    const init = { method: method, headers: { Authorization: 'Bearer ' + token } };
    if (body !== undefined) {
      init.headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(body);
    }
    return fetch(FL_API + path, init).then(function (res) {
      if (res.status === 401 || res.status === 403) {
        throw flFail('auth', res.status, 'The game refused the request (' + res.status + ').');
      }
      if (!res.ok) throw flFail('http', res.status, 'The game answered ' + res.status + '.');
      return res.json().catch(function () {
        throw flFail('http', res.status, 'The game sent something unreadable.');
      });
    }, function () {
      throw flFail('network', 0, 'Could not reach the game.');
    });
  }

  // --- your levels, your gear, the open storylet -----------------------------
  //
  // From the game's replies (okf/fallen-london/equipment.md):
  //  - `GET /api/character/myself` lists every possession. A stat has `level`
  //    (base) and `effectiveLevel` (with the gear worn). VERIFIED in four outfit
  //    states: effective minus base is exactly the sum of the worn items'
  //    `enhancements` for that stat.
  //  - `GET /api/outfit` is the only place the worn items are listed: a slot's
  //    `qualityId` is its item, and none means empty.
  //  - An item's `category` is its slot's name without spaces, except that
  //    the Spouse slot takes ConstantCompanion.

  const SLOT_CATEGORY = { Spouse: 'ConstantCompanion' };

  function slotCategory(name) {
    return SLOT_CATEGORY[name] || String(name).replace(/\s+/g, '');
  }

  function flItems(myself) {
    const out = [];
    ((myself && myself.possessions) || []).forEach(function (group) {
      (group.possessions || []).forEach(function (p) { out.push(p); });
    });
    return out;
  }

  function bonusOf(item) {
    const bonus = {};
    (item.enhancements || []).forEach(function (e) {
      const key = normalizeName(e.qualityName);
      bonus[key] = (bonus[key] || 0) + e.level;
    });
    return bonus;
  }

  // The slots the optimizer may work on: changeable, not a temporary effect,
  // and either holding something or having something you own to put in. An
  // EMPTY slot is offered with "nothing" as its worn choice (id null), so it
  // may be filled and may also stay empty. A slot that holds an item is never
  // emptied by the optimizer, only swapped: emptying loses everything the item
  // does besides the challenge stats.
  const NOTHING = 'nothing';

  function gearFrom(outfit, myself) {
    const equippable = flItems(myself).filter(function (p) { return p.equippable; });
    const slots = [];
    ((outfit && outfit.slots) || []).forEach(function (s) {
      if (!s.canChange || s.isEffect) return;
      const items = equippable.filter(function (p) { return p.category === slotCategory(s.name); });
      const empty = s.qualityId == null;
      if (empty && !items.length) return;
      // A worn item the possessions do not list cannot be swapped safely.
      if (!empty && !items.some(function (p) { return p.id === s.qualityId; })) return;
      const choices = items.map(function (p) {
        return { id: p.id, name: p.name, equipped: p.id === s.qualityId, bonus: bonusOf(p) };
      });
      if (empty) choices.unshift({ id: null, name: NOTHING, equipped: true, bonus: {} });
      slots.push({ name: s.name, items: choices });
    });
    return { slots: slots };
  }

  // Effective level of a stat, or null when you have none of it.
  function levelOf(myself, stat) {
    const p = flItems(myself).filter(function (q) {
      return !q.equippable && normalizeName(q.name) === stat;
    })[0];
    return p ? p.effectiveLevel : null;
  }

  // What the worn gear in `slots` gives in a stat.
  function wornBonus(slots, stat) {
    let n = 0;
    slots.forEach(function (slot) {
      slot.items.forEach(function (it) {
        if (it.equipped) n += it.bonus[stat] || 0;
      });
    });
    return n;
  }

  // The level WITHOUT the worn gear in `slots`: what any outfit is added to.
  // A quality you have no possession of is level 0, so the base is 0.
  function baseFor(myself, slots, stat) {
    const level = levelOf(myself, stat);
    return level == null ? 0 : level - wornBonus(slots, stat);
  }

  function branchFrom(storylet, branchId) {
    const list = (storylet && storylet.storylet && storylet.storylet.childBranches) || [];
    return list.filter(function (b) { return String(b.id) === String(branchId); })[0] || null;
  }

  // Requirements that are met now and sit on a stat gear can change need
  // guarding, or an outfit chosen for its challenges could lock the action.
  // Wordings are verbatim from the capture: "(you needed 30-70)", "(you needed
  // 70)", "(you needed 50 at most)", "(you needed exactly 0)". One with no
  // number ("by not having any") pins the stat where it is. One you do not
  // meet ("You need X 50") is not guarded: unlocking by gear is not attempted.
  function requirementsFor(branch, slots, myself) {
    const touched = {};
    slots.forEach(function (slot) {
      slot.items.forEach(function (it) {
        Object.keys(it.bonus).forEach(function (k) { touched[k] = true; });
      });
    });
    const out = [];
    ((branch && branch.qualityRequirements) || []).forEach(function (r) {
      const stat = normalizeName(r.qualityName);
      if (r.status !== 'Unlocked' || !touched[stat]) return;
      const text = String(r.tooltip || '').replace(/<[^>]+>/g, '');
      const needed = /needed\s+([^)]*)\)/i.exec(text);
      const spec = needed ? needed[1] : '';
      let m;
      if ((m = /^exactly\s+(\d+)/i.exec(spec))) {
        out.push({ stat: stat, min: Number(m[1]), max: Number(m[1]) });
      } else if ((m = /^(\d+)\s+at most/i.exec(spec))) {
        out.push({ stat: stat, max: Number(m[1]) });
      } else if ((m = /^(\d+)\s*[-–]\s*(\d+)/.exec(spec))) {
        out.push({ stat: stat, min: Number(m[1]), max: Number(m[2]) });
      } else if ((m = /^(\d+)/.exec(spec))) {
        out.push({ stat: stat, min: Number(m[1]) });
      } else {
        const now = levelOf(myself, stat);
        if (now != null) out.push({ stat: stat, min: now, max: now });
      }
    });
    return out;
  }

  // The number the API and the page both call the branch: `data-branch-id`.
  function branchIdOf(branchEl) {
    return (branchEl && branchEl.getAttribute && branchEl.getAttribute('data-branch-id')) || '';
  }

  // --- saved outfits: stat codes and temp names -----------------------------
  //
  // CONFIRMED WORKING in-game by the author (2026-11-24, ux-enhancers 3.13,
  // "overall"): storing a result in a temp outfit, renamed and saved through
  // the game's own controls so the dropdown shows the new name, and the 10%
  // floor reading. See TODO.md's Done entry for what was reported.

  // The game caps an outfit name at 20 characters, so a saved outfit is named
  // `temp` + the three-letter codes of the stats it serves. NEVER change a
  // released code: names already saved in players' outfits would stop reading.
  const STAT_CODES = {
    'watchful': 'Wat', 'shadowy': 'Sha', 'dangerous': 'Dan', 'persuasive': 'Per',
    'artisan of the red science': 'Art', 'glasswork': 'Gla', 'kataleptic toxicology': 'Kat',
    'mithridacy': 'Mit', 'monstrous anatomy': 'Mon', 'player of chess': 'Che',
    'shapeling arts': 'Shp', 'zeefaring': 'Zee', 'chthonosophy': 'Cht',
    'steward of the discordance': 'Ste', 'inerrant': 'Ine', 'insubstantial': 'Ins',
    'neathproofed': 'Nea', 'bizarre': 'Biz', 'dreaded': 'Dre', 'respectable': 'Res',
  };
  const TEMP_MAX = 20;

  function statCode(statName) {
    const c = STAT_CODES[normalizeName(statName)];
    return c || null;
  }

  // Codes unique and sorted, so the same stats always give the same key;
  // `missing` are the stats we have no code for (the caller falls back).
  function keyFor(statNames) {
    const codes = [];
    const missing = [];
    (statNames || []).forEach((n) => {
      const c = statCode(n);
      if (!c) missing.push(n);
      else if (codes.indexOf(c) < 0) codes.push(c);
    });
    return { codes: codes.sort(), missing: missing };
  }

  function tempName(codes) {
    if (!codes || !codes.length) return null;
    const name = 'temp' + codes.join('');
    return name.length > TEMP_MAX ? null : name;
  }

  // A temp is `temp` (any case) followed by the end of the name, a digit or a
  // capital letter, so "Tempest" or "Temple Club" is not one. A name we did
  // not make (`temp`, `temp3`, `tempFoo`) is a free slot, not a saved outfit.
  // Codes are compared as a set, so a hand-typed order matches.
  function parseTemp(name) {
    const m = /^temp(.*)$/i.exec(String(name == null ? '' : name));
    if (!m) return null;
    const suffix = m[1];
    if (suffix && !/^[0-9A-Z]/.test(suffix)) return null;
    if (!suffix || /^\d+$/.test(suffix)) return { free: true };
    const parts = suffix.match(/[A-Z][a-z]*/g) || [];
    const known = Object.keys(STAT_CODES).map((k) => STAT_CODES[k]);
    if (parts.join('') !== suffix || !parts.every((p) => known.indexOf(p) >= 0)) return { free: true };
    const codes = [];
    parts.forEach((p) => { if (codes.indexOf(p) < 0) codes.push(p); });
    return { free: false, codes: codes.sort() };
  }

  function sameKey(a, b) {
    const x = Array.from(new Set(a || []));
    const y = new Set(b || []);
    return x.length === y.size && x.every((c) => y.has(c));
  }

  // `temp` + the smallest number nobody else is using (names compare without
  // case, as the game does).
  function freeTempName(outfits, exceptId) {
    const taken = new Set((outfits || []).filter((o) => o.id !== exceptId)
      .map((o) => String(o.name).toLowerCase()));
    let n = 1;
    while (taken.has('temp' + n)) n++;
    return 'temp' + n;
  }

  // Which saved outfit serves this plan. Order: an outfit named for the one
  // stat the action tests, then a temp already holding this stat set, then a
  // temp to store it in. Stat and hit apply whatever the plan's status; a
  // store only when the plan changes something.
  function chooseOutfit(plan, outfits, lastUsed) {
    const list = outfits || [];
    const stats = plan.stats || [];
    const squash = (s) => String(s == null ? '' : s).toLowerCase().replace(/\s+/g, '');
    if (stats.length === 1) {
      const want = [squash(stats[0])];
      const code = statCode(stats[0]);
      if (code) want.push(squash(code));
      const hit = list.filter((o) => want.indexOf(squash(o.name)) >= 0)[0];
      if (hit) return { kind: 'stat', outfit: hit };
    }
    const key = keyFor(stats);
    if (!key.missing.length && key.codes.length) {
      const hit = list.filter((o) => {
        const p = parseTemp(o.name);
        return p && !p.free && sameKey(p.codes, key.codes);
      })[0];
      if (hit) return { kind: 'hit', outfit: hit, codes: key.codes };
    }
    if (plan.status === 'already') return { kind: 'none', reason: 'already' };
    if (key.missing.length) return { kind: 'none', reason: 'no-code', missing: key.missing };
    if (!key.codes.length || !tempName(key.codes)) return { kind: 'none', reason: 'too-many' };
    const temps = list.filter((o) => parseTemp(o.name));
    if (!temps.length) return { kind: 'none', reason: 'no-temp' };
    const free = temps.filter((o) => parseTemp(o.name).free)[0];
    let pick = free;
    if (!pick) {
      pick = temps[0];
      temps.forEach((o) => {
        if ((lastUsed && lastUsed[o.id] || 0) < (lastUsed && lastUsed[pick.id] || 0)) pick = o;
      });
    }
    return { kind: 'store', outfit: pick, codes: key.codes };
  }

  // --- planning one action -------------------------------------------------

  // What to do for one branch, from the four replies. Never touches the page
  // or the game. Returns
  //   { status: 'blocked', reason }   reason: no-branch, no-challenge, combined,
  //                                   cannot-change, not-in-storylet, no-outfit
  //   { status: 'already', chance, ignored }
  //   { status: 'change', before, after, swaps, challenges, predicted, ignored,
  //     approx }
  // `ignored` names the challenges left as the game shows them because your
  // level in them could not be read and nothing you wear changes them (Luck, say).
  // A swap is { slot, from: { id, name }, to: { id, name } }; an id of null is
  // an empty slot ("nothing"), so filling one has `from.id === null`.
  // `guardFrom` ({ branch, myself }, optional): also guard what was met there.
  // After a switch to a saved outfit, a requirement met in the outfit worn
  // before but not in the new one must stay met (it is not `Unlocked` in
  // `branch`, so it would not be guarded otherwise).
  function planFor(branch, storylet, outfit, myself, guardFrom) {
    const blocked = function (reason) { return { status: 'blocked', reason: reason }; };
    if (!branch) return blocked('no-branch');
    if (!(branch.challenges || []).length) return blocked('no-challenge');
    if (storylet && storylet.canChangeOutfit === false) return blocked('cannot-change');
    if (!storylet || storylet.phase !== 'In') return blocked('not-in-storylet');

    const gear = gearFrom(outfit, myself);
    const touched = {};
    gear.slots.forEach(function (slot) {
      slot.items.forEach(function (it) { Object.keys(it.bonus).forEach(function (k) { touched[k] = true; }); });
    });
    const challenges = [];
    const holds = [];
    const names = [];
    const ignored = [];
    const floored = [];
    const stats = [];
    for (const ch of branch.challenges) {
      if (ch.bonuses && ch.bonuses.length) return blocked('combined');
      const stat = normalizeName(ch.name);
      let level = levelOf(myself, stat);
      if (level == null) {
        // No possession of it. If nothing you own touches it either (Luck), it
        // stays as the game shows it and is named; if something does, you are at
        // level 0 plus what you wear (a skill not started, but boosted).
        if (!touched[stat]) {
          challenges.push({ fixed: Number(ch.targetNumber) / 100 });
          names.push(ch.name);
          ignored.push(ch.name);
          continue;
        }
        level = wornBonus(gear.slots, stat);
      }
      const c = inferChallenge(ch, level);
      if (!c) return blocked('combined');
      if (c.hold) {
        holds.push(c.hold);
        delete c.hold;
      }
      challenges.push(c);
      names.push(ch.name);
      if (c.floor && floored.indexOf(ch.name) < 0) floored.push(ch.name);
      if (stats.indexOf(ch.name) < 0) stats.push(ch.name);
    }

    const requirements = holds.concat(requirementsFor(branch, gear.slots, myself),
      guardFrom ? requirementsFor(guardFrom.branch, gear.slots, guardFrom.myself) : []);
    const base = {};
    challenges.forEach(function (c) { (c.terms || []).forEach(function (t) { base[t.stat] = baseFor(myself, gear.slots, t.stat); }); });
    requirements.forEach(function (r) {
      if (!(r.stat in base)) base[r.stat] = baseFor(myself, gear.slots, r.stat) || 0;
    });

    const best = optimizeOutfit(gear.slots, base, challenges, requirements);
    if (!best) return blocked('no-outfit');
    const wornLevels = {};
    Object.keys(base).forEach(function (st) {
      wornLevels[st] = base[st] + gear.slots.reduce(function (n, slot) {
        return n + slot.items.filter(function (it) { return it.equipped; })
          .reduce(function (m, it) { return m + (it.bonus[st] || 0); }, 0);
      }, 0);
    });
    const before = successChance(challenges, wornLevels);
    if (best.changes === 0 || best.chance <= before + 1e-9) {
      return { status: 'already', chance: before, ignored: ignored, stats: stats, floored: floored };
    }

    const swaps = [];
    gear.slots.forEach(function (slot, i) {
      const to = slot.items.filter(function (it) { return it.id === best.picks[i]; })[0];
      const from = slot.items.filter(function (it) { return it.equipped; })[0];
      if (to.id !== from.id) {
        swaps.push({ slot: slot.name, from: { id: from.id, name: from.name }, to: { id: to.id, name: to.name } });
      }
    });
    const predicted = challenges.map(function (c, i) {
      const p = c.fixed != null ? c.fixed : challengeChance(c.kind, c.diff, c.terms.reduce(function (n, t) {
        return n + t.weight * (best.levels[t.stat] || 0);
      }, 0));
      const row = { name: names[i], shown: Math.floor(p * 100 + 1e-9) };
      if (c.floor) row.floor = true;
      return row;
    });
    return {
      status: 'change', before: before, after: best.chance, swaps: swaps,
      challenges: challenges, predicted: predicted, ignored: ignored, stats: stats, floored: floored, approx: !!best.approx,
    };
  }

  // --- applying an outfit, undoing it --------------------------------------

  // One call per swap, in order, one at a time, and no retry. Putting an item
  // in is `POST /api/outfit/equip {qualityId: item}`; taking one out (a swap
  // to id null) is `POST /api/outfit/unequip {qualityId: the item worn}` --
  // both verified in captures. A swap counts only if the game says
  // `isSuccess` AND its reply shows the slot as wanted: the reply is the new
  // outfit, so this is checked, not assumed. The first failure stops the run,
  // so nothing is changed after a slot that did not change.
  // `call(method, path, body)` is `flApi` (injected for tests).
  async function applySwaps(swaps, call) {
    const done = [];
    for (const swap of swaps) {
      const emptying = swap.to.id == null;
      let out;
      try {
        out = emptying
          ? await call('POST', '/api/outfit/unequip', { qualityId: swap.from.id })
          : await call('POST', '/api/outfit/equip', { qualityId: swap.to.id });
      } catch (e) {
        return { done: done, failed: swap, error: e };
      }
      const slot = ((out && out.slots) || []).filter(function (s) { return s.name === swap.slot; })[0];
      const now = slot ? slot.qualityId : undefined;
      const right = emptying ? now == null : now === swap.to.id;
      if (!out || out.isSuccess !== true || !right) return { done: done, failed: swap };
      done.push(swap);
    }
    return { done: done, failed: null };
  }

  // What each changed slot held (id null: nothing), and what is in it now, so
  // it can be put back -- and, for a slot that was filled, taken out again,
  // which needs the id of the item now worn.
  function undoFor(swaps, branchId) {
    return {
      branchId: branchId,
      restore: swaps.map(function (s) {
        return { slot: s.slot, id: s.from.id, name: s.from.name, was: s.to.id, wasName: s.to.name };
      }),
    };
  }

  function undoSwaps(rec) {
    return rec.restore.map(function (r) {
      return { slot: r.slot, from: { id: r.was, name: r.wasName }, to: { id: r.id, name: r.name } };
    });
  }

  // The undo record and the result line survive the reload the run ends with,
  // in sessionStorage, and go stale after half an hour.
  const EQUIP_UNDO_KEY = 'fl-ux-equip-undo';
  const EQUIP_RESULT_KEY = 'fl-ux-equip-result';
  const EQUIP_KEEP_MS = 30 * 60 * 1000;

  function keepRecord(key, rec) {
    try {
      sessionStorage.setItem(key, JSON.stringify(Object.assign({ at: Date.now() }, rec)));
    } catch (e) { /* private mode: the note just won't survive the reload */ }
  }

  function readRecord(key) {
    try {
      const rec = JSON.parse(sessionStorage.getItem(key) || 'null');
      if (!rec || typeof rec !== 'object') return null;
      if (Date.now() - (rec.at || 0) > EQUIP_KEEP_MS) {
        sessionStorage.removeItem(key);
        return null;
      }
      return rec;
    } catch (e) {
      return null;
    }
  }

  function dropRecord(key) {
    try { sessionStorage.removeItem(key); } catch (e) { /* nothing to do */ }
  }

  function saveUndo(rec) { keepRecord(EQUIP_UNDO_KEY, rec); }
  function readUndo() { return readRecord(EQUIP_UNDO_KEY); }
  function clearUndo() { dropRecord(EQUIP_UNDO_KEY); }
  function saveResult(rec) { keepRecord(EQUIP_RESULT_KEY, rec); }
  function readResult() { return readRecord(EQUIP_RESULT_KEY); }
  function clearResult() { dropRecord(EQUIP_RESULT_KEY); }

  // --- changing outfit through the page ---------------------------------------
  //
  // A full reload after every run took several seconds (reported 2026-09-26).
  // Instead the run goes to the Possessions tab with the game's OWN router link
  // (the one `openItem` uses), clicks the items as you would -- a spare in the
  // drawer equips it, the worn item empties its slot -- and goes back with
  // `history.back()`. The Story tab refetches the storylet on arrival (seen in
  // the capture: `GET /api/opportunity`, `POST /api/storylet`), and the game's
  // own state stays consistent because the GAME made the change. An equip made
  // through the API leaves that state stale, which is why the reload existed.
  // If any step will not go that way -- no link to click, the item not on the
  // list (a "Show:" filter can hide it), a click the game ignores -- the
  // remaining swaps are made through the API and the page reloads, as before.

  const EO_TIMING = { pageMs: 8000, itemMs: 5000, backMs: 10000 };

  function eoWait(cond, ms) {
    return new Promise(function (resolve) {
      const t0 = Date.now();
      (function poll() {
        let ok = false;
        try { ok = !!cond(); } catch (e) { ok = false; }
        if (ok) return resolve(true);
        if (Date.now() - t0 >= ms) return resolve(false);
        setTimeout(poll, 40);
      })();
    });
  }

  // Some items do not equip on a click: the game opens a popup instead
  // (reported 2026-09-26, with the popup left open on Possessions). CAPTURED
  // (the Ridiculous Hat's): a react-modal, `.ReactModal__Overlay` >
  // `.ReactModal__Content[role="dialog"]` > `.tooltip--item-modal` >
  // `.tooltip__desc` "This item may be used or equipped." > `.tooltip__buttons`
  // holding two buttons, "Use" and "Equip". The run clicks the button reading
  // exactly "Equip" and NEVER "Use", which spends the item. There is no Close
  // button: react-modal closes on Escape (on the dialog it has focused) or a
  // click on its overlay. The button is found by its words inside anything
  // that looks like a dialog, so a look-alike popup is handled the same way.
  function eoInDialog(el) {
    for (let n = el; n && n.nodeType === 1; n = n.parentNode) {
      if (n.getAttribute && n.getAttribute('role') === 'dialog') return true;
      if (/popup|modal|dialog|popover|overlay/i.test(String(n.className || ''))) return true;
    }
    return false;
  }

  function eoDialogButtons() {
    return Array.from(document.querySelectorAll('button, [role="button"], a')).filter(eoInDialog);
  }

  // The saved-outfit dropdown (a react-select, captured 2026-11-24), found
  // afresh each time: the page may redraw the controls. Everything is scoped
  // to the parent of the hidden select, as the page has a second react-select
  // (the "Show:" filter) in the same controls. Null when it is not there (in
  // rename mode the form replaces it).
  function eoOutfitDropdown() {
    const select = document.querySelector('#a11y-outfit-dropdown');
    const parent = select && select.parentNode;
    if (!parent) return null;
    // The dropdown's own subtree: the element right after the hidden
    // select. The parent is the fallback only when that holds no combobox.
    const sib = select.nextElementSibling;
    const scope = sib && sib.querySelector && sib.querySelector('[role="combobox"]') ? sib : parent;
    const input = scope.querySelector('[role="combobox"]');
    const isControl = function (n) { return /(^|\s)css-[^\s]*-control(\s|$)/.test(String(n.className || '')); };
    let control = input;
    while (control && control !== scope && !isControl(control)) control = control.parentNode;
    if (!control || control === scope || !control.querySelector) return null;
    return { scope: scope, input: input, control: control };
  }

  // The name the outfit dropdown shows, or null.
  function eoOutfitShown() {
    const f = eoOutfitDropdown();
    const v = f && f.control.querySelector('[class*="singleValue"]');
    return v ? v.textContent.trim() : null;
  }

  // The game's round button (`button.buttonlet-container`) holding the face
  // `.buttonlet-<kind>`, inside `root`, or null.
  function eoButtonlet(root, kind) {
    const face = root && root.querySelector('.buttonlet-' + kind);
    if (!face) return null;
    return (face.closest && face.closest('button')) || face;
  }

  function eoDisabled(button) {
    const face = button.querySelector && button.querySelector('.buttonlet');
    return button.disabled === true
      || (!!button.getAttribute && (button.getAttribute('disabled') != null || button.getAttribute('aria-disabled') === 'true'))
      || /(^|\s)buttonlet-disabled(\s|$)/.test(String((face && face.className) || button.className || ''));
  }

  // The page, as far as the run needs it; a stand-in is injected in tests.
  function eoSoftIo() {
    return {
      goToPossessions: async function () {
        // Already there: a second click on the same route would push a history
        // entry and break `back`.
        if (document.querySelector('.equipment-group-list')) return true;
        const link = document.querySelector('a.cursor-pointer[href="/possessions"]')
          || document.querySelector('nav a[href="/possessions"]')
          || document.querySelector('a[href="/possessions"]');
        if (!link) return false;
        link.click();
        return eoWait(function () { return document.querySelector('.equipment-group-list'); }, EO_TIMING.pageMs);
      },
      // The saved-outfit dropdown (eoOutfitDropdown; the switch itself is not
      // yet seen in the real game). Any miss is `false`, with Escape pressed so
      // no menu stays open.
      switchOutfit: async function (name) {
        const find = eoOutfitDropdown;
        const shows = function () { return eoOutfitShown() === name; };
        const escape = function () {
          const f = find();
          try {
            if (f && f.input.dispatchEvent && typeof KeyboardEvent === 'function') {
              f.input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, which: 27, bubbles: true }));
            }
          } catch (e) { /* nothing more to do */ }
        };
        const option = function () {
          const f = find();
          return (f && Array.from(f.scope.querySelectorAll('[role="listbox"] [role="option"]'))
            // Exact on purpose: both names are the game's own, and a player may have "Zee" and "zee".
            .filter(function (o) { return o.textContent.trim() === name; })[0]) || null;
        };
        const f0 = find();
        if (!f0) return false;
        if (shows()) return true;
        try {
          f0.control.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, button: 0 }));
        } catch (e) { escape(); return false; }
        if (!(await eoWait(option, EO_TIMING.itemMs))) { escape(); return false; }
        option().click();
        if (await eoWait(shows, EO_TIMING.itemMs)) return true;
        escape();
        return false;
      },
      // Renames the selected outfit with the game's own form (markup captured
      // 2026-11-24, the rename itself not yet seen run by a script): the pencil
      // swaps the dropdown for `form.outfit-controls__outfit-rename-form` with
      // a name field, a check (save) and an × (cancel). The value goes in
      // through the native setter, so React's onChange sees it. Done when the
      // form is gone AND the dropdown shows the new name; any miss is `false`,
      // with the form cancelled if it is still open -- unless the dropdown then
      // shows the new name after all (the rename went through).
      // It acts on the outfit the PAGE shows as selected; there is no id. A
      // caller must only use it on a fresh page (no API switch or swaps in the
      // run: runWithOutfit's `pageFresh`) after the target id was confirmed
      // selected in the latest read (`now.selected`).
      renameOnPage: async function (newName) {
        const form = function () { return document.querySelector('form.outfit-controls__outfit-rename-form'); };
        const field = function () {
          const f = form();
          return f && f.querySelector('input.outfit-controls__outfit-rename-field');
        };
        const cancel = function () {
          const x = eoButtonlet(form(), 'delete');
          if (x) x.click();
          return false;
        };
        if (!form()) {
          const edit = eoButtonlet(document.querySelector('.outfit-controls'), 'edit');
          if (!edit) return false;
          edit.click();
        }
        if (!(await eoWait(field, EO_TIMING.itemMs))) return cancel();
        const input = field();
        try {
          const desc = typeof HTMLInputElement === 'function'
            && Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
          if (desc && desc.set) desc.set.call(input, newName);
          else input.value = newName;
          input.dispatchEvent(new Event('input', { bubbles: true }));
        } catch (e) {
          return cancel();
        }
        const check = eoButtonlet(form(), 'check');
        if (!check) return cancel();
        check.click();
        if (await eoWait(function () { return !form() && eoOutfitShown() === newName; }, EO_TIMING.itemMs)) return true;
        cancel();
        return eoOutfitShown() === newName;
      },
      // Saves the worn items into the selected outfit with the game's save
      // button (`.buttonlet-save-outfit`). Done when the button is disabled
      // again; not yet seen run by a script. A button disabled BEFORE the
      // click is a miss, not "nothing to save": it cannot be told apart from a
      // request still pending or a dirty flag lagging behind, so the caller
      // saves through the API (harmless when nothing changed).
      // The save button is there and greyed out.
      saveDisabled: function () {
        const b = eoButtonlet(document.querySelector('.outfit-controls'), 'save-outfit');
        return !!b && eoDisabled(b);
      },
      saveOnPage: async function () {
        const button = function () { return eoButtonlet(document.querySelector('.outfit-controls'), 'save-outfit'); };
        const b = button();
        if (!b || eoDisabled(b)) return false;
        b.click();
        return eoWait(function () {
          const now = button();
          return !!now && eoDisabled(now);
        }, EO_TIMING.itemMs);
      },
      spare: function (id) { return document.querySelector('.icon--available-item[data-quality-id="' + id + '"]'); },
      worn: function (id) { return document.querySelector('.equipped-item[data-quality-id="' + id + '"]'); },
      // The element the game made focusable is the one its handler is bound to.
      click: function (node) { (node.querySelector('[role="button"]') || node).click(); },
      wait: function (cond) { return eoWait(cond, EO_TIMING.itemMs); },
      // The button of a popup the click opened, if one is showing.
      confirmButton: function (emptying) {
        const want = emptying ? /^\s*unequip\s*$/i : /^\s*equip\s*$/i;
        return eoDialogButtons().filter(function (b) { return want.test(b.textContent); })[0] || null;
      },
      // Whatever a give-up leaves open is closed, so nobody is stuck behind it:
      // Escape on the dialog (react-modal listens there), then a click on the
      // overlay (its other way out), then any Close-like button of a dialog
      // that is not a react-modal.
      closePopups: function () {
        Array.from(document.querySelectorAll('.ReactModal__Overlay')).forEach(function (overlay) {
          const dialog = overlay.querySelector('[role="dialog"]') || overlay;
          try {
            if (dialog.dispatchEvent && typeof KeyboardEvent === 'function') {
              dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, which: 27, bubbles: true }));
            }
          } catch (e) { /* the overlay click is the other way out */ }
          overlay.click();
        });
        const close = /^\s*(close|cancel|no|never mind|\u00D7|\u2715|x)\s*$/i;
        eoDialogButtons().filter(function (b) {
          return close.test(b.textContent) || close.test((b.getAttribute && b.getAttribute('aria-label')) || '');
        }).forEach(function (b) { b.click(); });
      },
      back: async function (branchId) {
        history.back();
        return eoWait(function () {
          return document.querySelector('.branch[data-branch-id="' + branchId + '"]');
        }, EO_TIMING.backMs);
      },
    };
  }

  // Every swap by clicking. Stops at the first one that will not go through.
  async function applyInPage(swaps, io) {
    const done = [];
    if (!(await io.goToPossessions())) return { done: done, failed: swaps[0], onPage: false };
    for (const swap of swaps) {
      const emptying = swap.to.id == null;
      const node = emptying ? io.worn(swap.from.id) : io.spare(swap.to.id);
      if (!node) {
        io.closePopups();
        return { done: done, failed: swap, onPage: true };
      }
      io.click(node);
      const settled = function () {
        return emptying ? !io.worn(swap.from.id) : !!io.worn(swap.to.id);
      };
      // Either the click did it, or it opened a popup that asks first.
      let ok = await io.wait(function () { return settled() || io.confirmButton(emptying); });
      if (ok && !settled()) {
        io.click(io.confirmButton(emptying));
        ok = await io.wait(settled);
      }
      if (!ok) {
        io.closePopups();
        return { done: done, failed: swap, onPage: true };
      }
      done.push(swap);
    }
    return { done: done, failed: null, onPage: true };
  }

  // The whole change: through the page if it will go, the API for whatever it
  // would not. Returns { done, failed, error?, onPage, reload, backFailed }.
  //   reload      the page is stale (the API was used) and must be reloaded;
  //   onPage      the run left the Story tab, so the old button is gone and
  //               the result has to be drawn after the return;
  //   stayed      `stay` was asked and every swap went through the page: the
  //               run is still on Possessions and the CALLER goes back.
  // `stay`: on a page success, do not go back (a temp store renames and saves
  // with the page's own controls first). The API fallback goes back as ever.
  async function applyOutfit(swaps, call, io, branchId, stay) {
    if (!swaps.length) return { done: [], failed: null, onPage: false, reload: false };
    const page = await applyInPage(swaps, io);
    if (!page.failed) {
      if (stay) return { done: page.done, failed: null, onPage: true, reload: false, stayed: true };
      const back = await io.back(branchId);
      return { done: page.done, failed: null, onPage: true, reload: false, backFailed: !back };
    }
    // Back to the story before the API takes over, so the reload lands there.
    if (page.onPage) await io.back(branchId);
    const viaApi = await applySwaps(swaps.slice(page.done.length), call);
    return {
      done: page.done.concat(viaApi.done), failed: viaApi.failed, error: viaApi.error,
      onPage: page.onPage, reload: true,
    };
  }

  // --- saved-outfit calls ----------------------------------------------------
  //
  // Verified in captures (2026-11-24): `POST /api/outfit/change {outfitId}`,
  // `POST /api/outfit/rename {outfitId, newName}` and `POST /api/outfit/save`
  // (no body; saves into the selected outfit). Every reply carries
  // `isSuccess`; each helper is true only for `isSuccess === true`, and a
  // thrown call is false, never a rejection.
  async function outfitCall(path, body, call) {
    try {
      const out = await call('POST', path, body);
      return !!out && out.isSuccess === true;
    } catch (e) {
      return false;
    }
  }
  function changeOutfitApi(id, call) { return outfitCall('/api/outfit/change', { outfitId: id }, call); }
  function renameOutfit(id, name, call) { return outfitCall('/api/outfit/rename', { outfitId: id, newName: name }, call); }
  function saveOutfit(call) { return outfitCall('/api/outfit/save', undefined, call); }

  // Writes the worn items into `outfit` under the key name for `codes`:
  // free the key name's slot first if the outfit holds another key, save, then
  // rename. Stops at the first failure. `name` is what the outfit is called
  // afterwards, so a half-done store never leaves a name that lies.
  // `ops` = { rename(id, name), save() }, each a Promise<boolean>: how the
  // steps are made. Left out, they are the API calls. A run still on
  // Possessions with a fresh page passes steps that use the game's own rename
  // form and save button first (so the page shows the new name without a
  // reload) and the API only for a step the page does not take.
  async function storeInTemp(outfit, codes, outfits, call, ops) {
    const rename = ops ? ops.rename : function (id, n) { return renameOutfit(id, n, call); };
    const save = ops ? ops.save : function () { return saveOutfit(call); };
    let name = outfit.name;
    const parsed = parseTemp(name);
    if (!(parsed && parsed.free)) {
      const free = freeTempName(outfits, outfit.id);
      if (!(await rename(outfit.id, free))) return { ok: false, name: name };
      name = free;
    }
    if (!(await save())) return { ok: false, name: name };
    const key = tempName(codes);
    if (!(await rename(outfit.id, key))) return { ok: false, name: name };
    return { ok: true, name: key };
  }

  // The store steps for a run on a fresh Possessions page: each tries the
  // page, then the API for that step. A thrown page step counts as a miss, and
  // after the first miss every later step of this store goes straight to the
  // API (no wait on a dead page per step, no mixing back).
  function eoPageOps(io, call) {
    let missed = false;
    const tryPage = async function (fn) {
      if (missed) return false;
      let ok = false;
      try { ok = (await fn()) === true; } catch (e) { ok = false; }
      if (!ok) missed = true;
      return ok;
    };
    return {
      rename: async function (id, name) {
        return (await tryPage(function () { return io.renameOnPage(name); })) || renameOutfit(id, name, call);
      },
      save: async function () {
        // A greyed-out save button is no proof of a save (see saveOnPage), so
        // the API saves -- but the page itself is fine: the key rename after
        // it still goes through the page, or a store with nothing to swap
        // would leave the old name in the dropdown (the bug this path fixes).
        if (!missed && io.saveDisabled && io.saveDisabled()) return saveOutfit(call);
        return (await tryPage(function () { return io.saveOnPage(); })) || saveOutfit(call);
      },
    };
  }

  const TEMP_USED_KEY = 'fl-ux-temp-used';
  function readTempUsed() {
    try {
      const map = JSON.parse(localStorage.getItem(TEMP_USED_KEY) || '{}');
      return map && typeof map === 'object' && !Array.isArray(map) ? map : {};
    } catch (e) {
      return {};
    }
  }
  function markTempUsed(id) {
    try {
      const map = readTempUsed();
      map[id] = Date.now();
      localStorage.setItem(TEMP_USED_KEY, JSON.stringify(map));
    } catch (e) { /* storage unavailable: the order just stays unknown */ }
  }

  // --- the button ------------------------------------------------------------
  //
  // One "Optimize equipment" button in each branch that has a `.challenges`
  // block, beside the action's own buttons. The markup, from a real branch
  // (2026-09-26): `.branch[data-branch-id]` > `.branch__body` > `.challenges` >
  // `.challenge`, and `.storylet__buttons` holding the Go / Unlock buttons.
  // The branch id is the same number the API calls the branch.
  //
  // A click reads your levels, your outfit and this storylet from the API, plans
  // (planFor), equips the swaps (applySwaps), re-reads the storylet to compare
  // what the game now shows with what was predicted, saves the result line and
  // reloads, because an equip made through the API does not redraw the page.
  // The line then appears under the same branch, with an Undo.

  const EO_CLASS = 'fl-ux-eo';
  const EO_LINE = 'fl-ux-eo-line';
  let eoBusy = false;

  const EO_BLOCKED = {
    'no-challenge': 'This action has no challenge to optimize.',
    'no-branch': 'This action is not on screen any more. Reload the page and try again.',
    'combined': 'This challenge combines several stats, which is not supported yet.',
    'cannot-change': 'The game does not let you change your outfit here.',
    'not-in-storylet': 'Open the action list first.',
    'no-outfit': 'No outfit meets this action’s requirements.',
  };

  function eoFailText(e) {
    if (e && e.kind === 'auth') {
      return e.status ? 'The game refused the request. Sign in again, then try again.'
        : 'Sign in first, then try again.';
    }
    if (e && e.kind === 'network') return 'Could not reach the game.';
    if (e && e.kind === 'http') return e.message + ' Try again in a moment.';
    return 'Something went wrong.';
  }

  function eoPct(p) {
    return (p * 100).toFixed(1) + '%';
  }

  // What the game shows for a whole action: the shown percentages multiplied.
  function eoShown(branch) {
    return (branch.challenges || []).reduce(function (p, c) { return p * (Number(c.targetNumber) / 100); }, 1);
  }

  // The change in words AND shapes, so no colour has to carry it.
  function eoChanceLine(before, after) {
    const d = Math.round((after - before) * 1000) / 10;
    const mark = d > 0 ? '▲ +' + d.toFixed(1) + ', better'
      : d < 0 ? '▼ −' + Math.abs(d).toFixed(1) + ', worse' : '= same';
    return 'Chance ' + eoPct(before) + ' → ' + eoPct(after) + '  ' + mark + '.';
  }

  function eoSwapLine(swap) {
    return swap.slot + ': ' + swap.from.name + ' → ' + swap.to.name + '.';
  }

  function eoNotes(branch, plan) {
    const notes = [];
    if (plan && plan.ignored && plan.ignored.length) {
      notes.push('Not counted: ' + plan.ignored.join(', ')
        + ' (your level in it could not be read, and nothing you wear changes it).');
    }
    if ((branch.challenges || []).some(function (c) { return c.secondChanceId > 0; })) {
      notes.push('A second chance is not counted.');
    }
    if (plan && plan.floored && plan.floored.length) {
      notes.push('The game shows its lowest chance (10%) for ' + plan.floored.join(', ')
        + ', which hides how hard it is: the most of it you can wear was chosen, and any predicted chance is a best case.');
    }
    return notes;
  }

  // The three replies a run plans from, one at a time, as the game itself does.
  async function readState(call) {
    const myself = await call('GET', '/api/character/myself');
    const outfit = await call('GET', '/api/outfit');
    const storylet = await call('POST', '/api/storylet');
    return { myself: myself, outfit: outfit, storylet: storylet };
  }

  // One saved-outfit change: the page's dropdown if it will go, else the API
  // (the page is then stale and the run ends in a reload). `apiOnly`: the run
  // already used the API, so the page's dropdown cannot be trusted.
  // The page's word is never taken: its labels can be stale (an API switch or
  // rename does not redraw them), so a label can match while the outfit
  // selected is another. Success is the wanted id selected in a fresh read
  // (`read()` -> { myself, ... }); a page switch that fails that check is
  // redone through the API and read again.
  // Returns { ok, viaApi, onPage, state? }; `onPage`: the run is on
  // Possessions now; `state`: the last read, when there was one.
  async function switchTo(outfit, call, io, apiOnly, read) {
    let onPage = false;
    let viaApi = !!apiOnly;
    if (!viaApi) {
      onPage = await io.goToPossessions();
      viaApi = !(onPage && await io.switchOutfit(outfit.name));
    }
    let state = null;
    let readFailed = false;
    const check = async function () {
      try {
        state = await read();
        readFailed = false;
      } catch (e) {
        state = null;
        readFailed = true;
        return false;
      }
      return selectedIdOf(state.myself) === outfit.id;
    };
    if (viaApi && !(await changeOutfitApi(outfit.id, call))) return { ok: false, viaApi: true, onPage: onPage };
    let ok = await check();
    if (!ok && !viaApi) {
      viaApi = true;
      if (!(await changeOutfitApi(outfit.id, call))) return { ok: false, viaApi: true, onPage: onPage, state: state };
      ok = await check();
    }
    return { ok: ok, viaApi: viaApi, onPage: onPage, state: state, readFailed: readFailed };
  }

  function selectedIdOf(myself) {
    const o = outfitsOf(myself).filter(function (x) { return x.selected; })[0];
    return o ? o.id : null;
  }

  async function readMyself(call) {
    return { myself: await call('GET', '/api/character/myself') };
  }

  // Set when the safety net switched back, so the next press on that branch
  // calculates instead of trying the same outfit again. Survives a reload.
  const EQUIP_CALC_KEY = 'fl-ux-equip-calc';

  function outfitsOf(myself) {
    return (myself && myself.character && myself.character.outfits) || [];
  }

  // The whole run for one branch. Returns { lines, reload?, persist?,
  // undoable?, confirm? } and touches nothing on the page. `call` is `flApi`;
  // `confirmed`: the player already answered the unsaved-changes question.
  async function runOptimize(branchId, call, io, confirmed) {
    let s0;
    try {
      s0 = await readState(call);
    } catch (e) {
      return { lines: [eoFailText(e)] };
    }
    // Used up only by a run that gets as far as planning.
    const calc = readRecord(EQUIP_CALC_KEY);
    dropRecord(EQUIP_CALC_KEY);
    const branch = branchFrom(s0.storylet, branchId);
    const plan = planFor(branch, s0.storylet, s0.outfit, s0.myself);
    if (plan.status === 'blocked') {
      return { lines: [EO_BLOCKED[plan.reason] || 'Cannot optimize this action.'] };
    }
    const choice = calc && String(calc.branchId) === String(branchId)
      ? { kind: 'none', reason: 'calc' }
      : chooseOutfit(plan, outfitsOf(s0.myself), readTempUsed());
    if (choice.kind !== 'none') return runWithOutfit(branchId, call, io, confirmed, s0, branch, plan, choice);

    const out = await runPlain(branchId, call, io, branch, plan);
    if (choice.reason === 'no-code') {
      out.lines = out.lines.concat(['No saved outfit for ' + choice.missing.join(', ') + ': no stat code.']);
    } else if (choice.reason === 'no-temp') {
      out.lines = out.lines.concat(['Rename an outfit to temp1 to keep results for next time.']);
    }
    return out;
  }

  // Swaps within the outfit worn now, nothing saved: the run as it was before
  // saved outfits.
  async function runPlain(branchId, call, io, branch, plan) {
    if (plan.status === 'already') {
      return { lines: ['Already the best outfit: ' + eoPct(eoShown(branch)) + '.'].concat(eoNotes(branch, plan)) };
    }
    // Kept BEFORE the first equip, in case the page dies mid-run; rewritten
    // below for what actually changed.
    saveUndo(undoFor(plan.swaps, branchId));
    const run = await applyOutfit(plan.swaps, call, io, branchId);
    if (run.done.length) saveUndo(undoFor(run.done, branchId));
    else clearUndo();
    if (run.failed) {
      return {
        lines: eoFailLines(run, plan), undoable: run.done.length > 0,
        reload: run.done.length > 0 && run.reload, persist: run.onPage || run.done.length > 0,
      };
    }
    const after = await eoAfterLines(eoShown(branch), plan, call, branchId, '');
    return { lines: after.lines.concat(eoNotes(branch, plan)), reload: run.reload, persist: true, undoable: true };
  }

  function eoFailLines(run, plan) {
    const why = run.error ? ' ' + eoFailText(run.error) : '';
    return ['Could not equip ' + run.failed.to.name + ' in ' + run.failed.slot + '.' + why
      + (run.done.length
        ? ' ' + run.done.length + ' of ' + plan.swaps.length + ' changes were made.'
        : ' Nothing was changed.')].concat(run.done.map(eoSwapLine));
  }

  // After the swaps: the game's own figures decide whether it worked. `tag`
  // goes before the chance line's full stop (" (unsaved)").
  // Returns { lines, read, after }: `read` false when the storylet could not
  // be re-read; `after` the branch in the re-read (null: not there).
  async function eoAfterLines(shownBefore, plan, call, branchId, tag) {
    let after = null;
    let read = false;
    try {
      after = branchFrom(await call('POST', '/api/storylet'), branchId);
      read = true;
    } catch (e) { /* the line falls back to the prediction, and says so */ }
    const lines = [];
    if (after && (after.challenges || []).length === plan.predicted.length) {
      lines.push(eoChanceLine(shownBefore, eoShown(after)).replace(/\.$/, tag + '.'));
      lines.push.apply(lines, plan.swaps.map(eoSwapLine));
      const off = plan.predicted.map(function (p, i) {
        return { name: p.name, predicted: p.shown, shown: Number(after.challenges[i].targetNumber), floor: p.floor };
      }).filter(function (x) { return !x.floor && Math.abs(x.predicted - x.shown) > 1; });
      if (off.length) {
        lines.push('Predicted ' + off.map(function (x) { return x.predicted + '% for ' + x.name; }).join(', ')
          + ', but the game shows ' + off.map(function (x) { return x.shown + '%'; }).join(', ')
          + '. Undo it if it looks wrong.');
      }
    } else {
      lines.push(eoChanceLine(plan.before, plan.after).replace(/\.$/, tag + ' (predicted; the game could not be re-read).'));
      lines.push.apply(lines, plan.swaps.map(eoSwapLine));
    }
    return { lines: lines, read: read, after: after };
  }

  // A saved outfit serves the branch: switch to it (asking first if that
  // drops unsaved changes), check it is no worse, improve on it, and for a
  // temp outfit save the result under the branch's key. A stat outfit is
  // never saved into. Nothing is kept or saved in an outfit where the game,
  // re-read, shows the action locked.
  async function runWithOutfit(branchId, call, io, confirmed, s0, branch0, plan0, choice) {
    const target = choice.outfit;
    const current = outfitsOf(s0.myself).filter(function (o) { return o.selected; })[0] || null;
    let sw = null;
    let s1 = s0;
    let branch1 = branch0;
    // The switch dropped unsaved changes the player agreed to lose (R2.10).
    let lostUnsaved = false;
    const first = [];
    // The swaps went through the page and the run stayed on Possessions for
    // the store (applyOutfit's `stay`), so it still has to go back.
    let stayed = false;
    // Leaves Possessions for the story, unless something already did.
    const finish = async function (out, backDone) {
      if (!backDone && ((sw && sw.onPage) || stayed)) await io.back(branchId);
      return out;
    };
    // Back to the outfit worn before, confirmed by id like every switch.
    // `apiOnly`: the page is stale (an API switch, or swaps made through the
    // API). `backDone`: the run is on the story again, so a switch through
    // the page has to come back there itself.
    const switchBack = async function (reason, apiOnly, backDone) {
      const back = current
        ? await switchTo(current, call, io, apiOnly, function () { return readMyself(call); })
        : { ok: false, viaApi: false, onPage: false };
      if (backDone && back.onPage) await io.back(branchId);
      const reload = !!apiOnly || !!sw.viaApi || !!back.viaApi;
      if (!back.ok) {
        // The undo record stays, and the next press is not forced to calculate.
        return finish({
          lines: ['Could not switch back to ' + (current ? current.name : 'your previous outfit') + '.',
            target.name + ': ' + reason + '. Use Undo to try again.'],
          reload: reload, persist: true, undoable: !!current,
        }, backDone);
      }
      clearUndo();
      keepRecord(EQUIP_CALC_KEY, { branchId: branchId });
      return finish({
        lines: ['Switched back from ' + target.name + ': ' + reason + '.' + (lostUnsaved ? ' Your unsaved changes are gone.' : ''),
          'Press again for a calculated outfit instead.'],
        reload: reload, persist: true,
      }, backDone);
    };

    if (!target.selected) {
      if (s0.outfit && s0.outfit.dirty && !confirmed) {
        return {
          lines: ['Unsaved changes on ' + (current ? current.name : 'your outfit') + ' will be lost. Tap again to switch to '
            + target.name + '.'],
          confirm: true,
        };
      }
      lostUnsaved = !!(s0.outfit && s0.outfit.dirty);
      // Kept before the switch, in case the page dies mid-run.
      if (current) saveUndo({ branchId: branchId, outfitId: current.id, outfitName: current.name, restore: [] });
      else clearUndo();
      // The re-read the run needs anyway is the one that confirms the switch.
      sw = await switchTo(target, call, io, false, function () { return readState(call); });
      if (!sw.ok) {
        // One fresh read says what is worn now: a page click can go through
        // and still report false, and the API change after it fail.
        let fresh = null;
        try { fresh = await readMyself(call); } catch (e) { fresh = null; }
        let moved;
        let wearing = null;
        if (fresh) {
          const id = selectedIdOf(fresh.myself);
          moved = !!current && id !== current.id;
          wearing = outfitsOf(fresh.myself).filter(function (o) { return o.id === id; })[0] || null;
        } else {
          // Unless the outfit is known to be the one worn before, keep the undo.
          moved = !!current && (sw.state ? selectedIdOf(sw.state.myself) !== current.id : !!sw.readFailed);
        }
        if (!moved) clearUndo();
        return finish({
          lines: ['Could not switch to ' + target.name + '.' + (moved && wearing ? ' You are wearing ' + wearing.name + '.' : '')],
          reload: sw.viaApi && moved, persist: sw.onPage || moved, undoable: moved,
        });
      }
      s1 = sw.state;
      branch1 = branchFrom(s1.storylet, branchId);
      first.push('Switched to ' + target.name + '.');
    } else {
      first.push('Already wearing ' + target.name + '.');
    }

    // After a switch, a requirement met in the outfit worn before stays met,
    // even one the new outfit does not meet (and so does not guard).
    const plan1 = sw ? planFor(branch1, s1.storylet, s1.outfit, s1.myself, { branch: branch0, myself: s0.myself }) : plan0;
    const locked1 = !branch1 || !!branch1.isLocked;

    // Safety net: an outfit picked by its name must not make things worse.
    // It is judged by the best chance reachable from it, so an outfit that
    // only misses an item bought since is kept and improved. Not for a store:
    // its contents are about to be replaced. After an API switch the page's
    // dropdown is stale: the API again.
    if (sw && choice.kind !== 'store') {
      const best = locked1 ? 0 : plan1.status === 'change' ? plan1.after : eoShown(branch1);
      if (locked1 || best < eoShown(branch0) - 1e-9) {
        return switchBack(locked1 ? 'the action is locked in it'
          : 'the chance dropped from ' + eoPct(eoShown(branch0)) + ' to ' + eoPct(best), sw.viaApi, false);
      }
    }

    if (plan1.status === 'blocked') {
      // A store target where the action is locked and no plan can help.
      if (sw && locked1) return switchBack('the action is locked in it', sw.viaApi, false);
      return finish({
        lines: first.concat([EO_BLOCKED[plan1.reason] || 'Cannot optimize this action.']),
        reload: !!(sw && sw.viaApi), persist: !!sw, undoable: !!(sw && current),
      });
    }

    let run = null;
    if (plan1.status === 'change') {
      if (!sw) saveUndo(undoFor(plan1.swaps, branchId));
      if (sw && sw.viaApi) {
        const r = await applySwaps(plan1.swaps, call);
        run = { done: r.done, failed: r.failed, error: r.error, onPage: false, reload: true };
      } else {
        // A temp target stays on Possessions after the swaps, so the store
        // can use the page's own rename and save; `finish` goes back.
        run = await applyOutfit(plan1.swaps, call, io, branchId, choice.kind === 'store' || choice.kind === 'hit');
        stayed = !!run.stayed;
      }
      if (!sw) {
        if (run.done.length) saveUndo(undoFor(run.done, branchId));
        else clearUndo();
      }
    }
    const reload = !!(sw && sw.viaApi) || !!(run && run.done.length && run.reload);
    const undoable = !!(sw && current) || !!(run && run.done.length);
    const persist = !!sw || !!(run && (run.onPage || run.done.length));
    const backDone = !!(run && run.onPage && !run.stayed);
    // Still on Possessions with a page the game itself changed (no API switch,
    // no API swaps): the store may use the page's controls.
    const pageFresh = !backDone && !reload && ((!!sw && sw.onPage) || stayed);

    if (run && run.failed) {
      return finish({ lines: first.concat(eoFailLines(run, plan1)), reload: reload, persist: persist, undoable: undoable }, backDone);
    }

    // `latest`: the branch as the game shows it now; `reread` false when the
    // re-read after the swaps failed (the line then shows the prediction).
    let lines;
    let latest = branch1;
    let reread = true;
    if (run) {
      const a = await eoAfterLines(eoShown(branch0), plan1, call, branchId, choice.kind === 'stat' ? ' (unsaved)' : '');
      lines = first.concat(a.lines);
      latest = a.after;
      reread = a.read;
    } else if (sw) {
      lines = first.concat([eoChanceLine(eoShown(branch0), eoShown(branch1))]);
    } else {
      lines = first.concat(['Already the best outfit: ' + eoPct(eoShown(branch1)) + '.']);
    }

    // The game's word, not the plan's: a switched-to outfit that locks the
    // action is not kept, whatever the plan predicted.
    if (sw && reread && (!latest || latest.isLocked)) {
      return switchBack('the action is locked in it', reload, backDone);
    }

    if (choice.kind === 'store' || (choice.kind === 'hit' && run)) {
      // Never a key on an outfit the game has not shown to work.
      if (!reread || !latest || latest.isLocked) {
        return finish({
          lines: lines.concat([reread ? 'Not saved: the action is locked in this outfit.'
            : 'Not saved: the game could not be re-read.']).concat(eoNotes(branch1, plan1)),
          reload: reload, persist: persist, undoable: undoable,
        }, backDone);
      }
      // The save writes into whatever outfit is selected, so it must be the
      // target, by id, in the latest read.
      const outfits1 = outfitsOf(s1.myself);
      const now = outfits1.filter(function (o) { return o.id === target.id; })[0];
      if (!now || !now.selected) {
        return finish({
          lines: lines.concat(['Could not switch to ' + target.name + '.']),
          reload: reload, persist: persist, undoable: undoable,
        }, backDone);
      }
      const ops = pageFresh && io.renameOnPage && io.saveOnPage ? eoPageOps(io, call) : undefined;
      const st = await storeInTemp(now, choice.codes, outfits1, call, ops);
      lines.push(st.ok ? 'Saved as ' + st.name + '.' : 'Could not save the outfit; it is named ' + st.name + '.');
    }
    if (choice.kind !== 'stat') markTempUsed(target.id);
    return finish({
      lines: lines.concat(eoNotes(branch1, plan1)), reload: reload, persist: persist, undoable: undoable,
    }, backDone);
  }

  // Puts the saved outfit back: a switch back to the outfit worn before the
  // run, or else the swaps that actually changed, undone.
  async function runUndo(call, io) {
    const rec = readUndo();
    if (!rec) return { lines: ['Nothing to undo.'] };
    if (rec.outfitId != null) {
      // The switch drops any swaps made on top, so they are not replayed.
      const name = rec.outfitName || 'your previous outfit';
      const sw = await switchTo({ id: rec.outfitId, name: rec.outfitName }, call, io, false,
        function () { return readMyself(call); });
      if (sw.onPage) await io.back(rec.branchId);
      if (!sw.ok) {
        return { lines: ['Could not switch back to ' + name + '.'], reload: sw.viaApi, persist: true, undoable: true };
      }
      clearUndo();
      return { lines: ['Switched back to ' + name + '.'], reload: sw.viaApi, persist: true, undoable: false };
    }
    const run = await applyOutfit(undoSwaps(rec), call, io, rec.branchId);
    if (run.failed) {
      const left = rec.restore.filter(function (r) {
        return !run.done.some(function (d) { return d.slot === r.slot; });
      });
      saveUndo({ branchId: rec.branchId, restore: left });
      const why = run.error ? ' ' + eoFailText(run.error) : '';
      return {
        lines: ['Could not put ' + run.failed.to.name + ' back in ' + run.failed.slot + '.' + why],
        reload: run.done.length > 0 && run.reload, persist: run.onPage || run.done.length > 0, undoable: true,
      };
    }
    clearUndo();
    return { lines: ['Restored your previous outfit.'], reload: run.reload, persist: true, undoable: false };
  }

  // The result panel brings its own background AND its own ink, and each line
  // repeats the ink, so it reads the same on a white action as on a dark one
  // (reported 2026-09-26: light text with no background was barely legible on
  // white). It is hidden while it has nothing to say.
  const EO_PANEL_CSS = 'margin-top:6px;padding:8px 12px;border-left:3px solid ' + UI.accent + ';'
    + 'border-radius:3px;background:' + UI.bgAlt + ';color:' + UI.text + ';'
    + 'font:14px/1.5 ' + UI.font + ';';

  function eoDraw(wrap, branchId, lines, undoable) {
    const line = wrap.querySelector('.' + EO_LINE);
    for (const child of Array.from(line.children)) child.remove();
    (lines || []).forEach(function (text) {
      line.appendChild(h('div', { textContent: text, css: 'color:' + UI.text + ';' }));
    });
    line.style.display = (lines && lines.length) ? 'block' : 'none';
    if (undoable) {
      line.appendChild(h('button', {
        type: 'button', className: 'fl-ux-eo-undo', textContent: 'Undo',
        css: eoButtonCss(eoGameButton(wrap.closest && wrap.closest('.branch'))),
        on: { click: function (e) { e.preventDefault(); e.stopPropagation(); eoRun(wrap, branchId, true); } },
      }));
    }
    // Any message can be put away; a result put away is forgotten, so a scan
    // (or a reload) does not bring it back.
    if (lines && lines.length) {
      line.appendChild(h('button', {
        type: 'button', className: 'fl-ux-eo-dismiss', textContent: 'Dismiss',
        css: eoButtonCss(eoGameButton(wrap.closest && wrap.closest('.branch'))),
        on: {
          click: function (e) {
            e.preventDefault();
            e.stopPropagation();
            clearResult();
            wrap.dataset.flUxEoShown = '';
            eoDraw(wrap, branchId, [], false);
          },
        },
      }));
    }
  }

  // The game's own button in the branch's row (the first one that is not ours):
  // our button copies its shape.
  function eoGameButton(branchEl) {
    const row = branchEl && branchEl.querySelector && branchEl.querySelector('.storylet__buttons');
    if (!row) return null;
    return Array.from(row.querySelectorAll('button')).filter(function (b) {
      return !/(^|\s)fl-ux-eo/.test(String(b.className));
    })[0] || null;
  }

  // The shape comes from the game's button, the colours stay ours. Without a
  // game button to copy: a plain 44 px touch target.
  function eoButtonCss(game) {
    const colours = 'cursor:pointer;background:' + UI.bgAlt + ';color:' + UI.text + ';border:1px solid '
      + UI.accent + ';touch-action:manipulation;';
    let cs = null;
    try { cs = game ? getComputedStyle(game) : null; } catch (e) { cs = null; }
    if (!cs) {
      return 'min-height:44px;margin:6px 8px 0 0;padding:0 14px;' + colours
        + 'border-radius:3px;font:600 14px ' + UI.font + ';';
    }
    // Longhands: some browsers report the `padding` and `border-radius`
    // shorthands of a computed style as empty.
    const copy = [['height', 'height'], ['padding-top', 'paddingTop'], ['padding-right', 'paddingRight'],
      ['padding-bottom', 'paddingBottom'], ['padding-left', 'paddingLeft'], ['font-family', 'fontFamily'],
      ['font-size', 'fontSize'], ['font-weight', 'fontWeight'], ['letter-spacing', 'letterSpacing'],
      ['text-transform', 'textTransform'], ['line-height', 'lineHeight'],
      ['border-top-left-radius', 'borderTopLeftRadius'], ['border-top-right-radius', 'borderTopRightRadius'],
      ['border-bottom-right-radius', 'borderBottomRightRadius'], ['border-bottom-left-radius', 'borderBottomLeftRadius'],
      ['box-sizing', 'boxSizing']];
    return copy.map(function (p) { return cs[p[1]] ? p[0] + ':' + cs[p[1]] + ';' : ''; }).join('')
      + 'margin-right:8px;flex:0 0 auto;' + colours;
  }

  // A click on either button. One run at a time, page-wide.
  async function eoRun(wrap, branchId, undo) {
    if (eoBusy) return;
    eoBusy = true;
    const button = wrap.flUxButton;
    const label = button.textContent;
    button.textContent = 'Optimizing…';
    clearResult();
    eoDraw(wrap, branchId, [], false);
    // The unsaved-changes question is answered by a second tap on this same
    // button; a redraw of the branch (a new wrap) forgets it.
    const confirmed = wrap.dataset.flUxEoConfirm === '1';
    wrap.dataset.flUxEoConfirm = '';
    let out;
    try {
      out = undo ? await runUndo(flApi, eoSoftIo()) : await runOptimize(branchId, flApi, eoSoftIo(), confirmed);
    } catch (e) {
      out = { lines: [eoFailText(e)] };
    }
    if (out.confirm) wrap.dataset.flUxEoConfirm = '1';
    eoBusy = false;
    button.textContent = label;
    if (out.persist || out.reload) {
      // The result is kept and drawn under the branch when it is on screen: a
      // run that went through the Possessions tab has replaced the old button.
      saveResult({ branchId: branchId, lines: out.lines, undoable: !!out.undoable });
    }
    if (out.reload) {
      location.reload();
      return;
    }
    if (out.persist) {
      equipmentOptimizer();
      return;
    }
    eoDraw(wrap, branchId, out.lines, false);
  }

  // Our button must SHOW left of the game's button, with a gap (asked
  // 2026-11-24). Where it goes in the markup depends on how the game lays the
  // row out: a reversed flex row, or a button floated right, draws the markup
  // right to left, so ours then goes after the game's button (and floats right
  // with it). Its `margin-right` is the gap in every case.
  function eoPlaceLeftOf(row, game, button) {
    let reversed = false;
    let floated = false;
    try {
      reversed = /reverse/.test(String(getComputedStyle(row).flexDirection || ''));
      const g = getComputedStyle(game);
      floated = String(g.cssFloat || g.float || '') === 'right';
    } catch (e) { /* no layout to read: the plain order */ }
    if (floated) button.style.cssText += 'float:right;';
    if (reversed || floated) row.insertBefore(button, game.nextSibling);
    else row.insertBefore(button, game);
  }

  function eoBuild(branchEl) {
    const branchId = branchIdOf(branchEl);
    const line = h('div', { className: EO_LINE, css: EO_PANEL_CSS });
    line.style.display = 'none';
    const wrap = h('div', { className: EO_CLASS, css: 'width:100%;margin-top:8px;' }, [line]);
    const row = branchEl.querySelector('.storylet__buttons');
    const game = eoGameButton(branchEl);
    const button = h('button', {
      type: 'button', className: 'fl-ux-eo-run', textContent: 'Optimize equipment',
      title: 'Equips the outfit that gives the best chance of passing this action’s challenges.',
      css: eoButtonCss(game),
      on: { click: function (e) { e.preventDefault(); e.stopPropagation(); eoRun(wrap, branchId, false); } },
    });
    wrap.flUxButton = button;
    if (row) {
      // In the game's own row, right before Go; the result panel under the row.
      // Go never shrinks: a row too narrow for both wraps our button onto its own line.
      if (!row.style.flexWrap) row.style.flexWrap = 'wrap';
      if (game) eoPlaceLeftOf(row, game, button); else row.appendChild(button);
      row.parentNode.insertBefore(wrap, row.nextSibling);
    } else {
      const target = branchEl.querySelector('.branch__body') || branchEl;
      target.appendChild(button);
      target.appendChild(wrap);
    }
    return wrap;
  }

  function equipmentOptimizer() {
    const stored = readResult();
    document.querySelectorAll('.branch').forEach(function (branchEl) {
      if (!branchEl.querySelector('.challenges')) return;
      // The button and the panel live apart; if React threw one away, rebuild both.
      let wrap = branchEl.querySelector('.' + EO_CLASS);
      if (!wrap || !wrap.flUxButton || !branchEl.contains(wrap.flUxButton)) {
        branchEl.querySelectorAll('.fl-ux-eo-run').forEach(function (b) { b.remove(); });
        if (wrap) wrap.remove();
        wrap = eoBuild(branchEl);
      }
      // A result belongs to the branch it was made for, and is drawn once.
      const mine = stored && String(stored.branchId) === branchIdOf(branchEl);
      const key = mine ? String(stored.at) : '';
      if ((wrap.dataset.flUxEoShown || '') === key) return;
      wrap.dataset.flUxEoShown = key;
      if (mine) eoDraw(wrap, branchIdOf(branchEl), stored.lines, !!stored.undoable);
    });
  }

  // === the Empty outfit button (Possessions) ===============================
  //
  // CONFIRMED WORKING in-game by the author (2026-11-24, ux-enhancers 3.13):
  // the trash-can button beside the game's own, emptying through the API with
  // one reload.
  //
  // Takes off every worn item that can come off (a slot that can change, is not
  // a Boon/Burden effect and holds something), through the API, one call at a
  // time, then one page reload (see runEmpty). Unequipping does not change the
  // saved outfit, so a temp outfit
  // is then saved empty -- a keyed one (`tempGlaWat`) renamed to a free name
  // first, so an empty outfit never carries a key. Only when every unequip
  // worked; a rename that fails means no save. Any other outfit is left as the
  // game has it (its save button lights up; switching away restores it).

  const EMPTY_RESULT_KEY = 'fl-ux-empty-result';
  const EMPTY_CLASS = 'fl-ux-empty-wrap';
  const EMPTY_LINE = 'fl-ux-empty-line';

  function emptySwaps(outfit) {
    const swaps = [];
    let locked = 0;
    ((outfit && outfit.slots) || []).forEach(function (s) {
      if (s.isEffect || s.qualityId == null) return;
      if (!s.canChange) { locked++; return; }
      swaps.push({ slot: s.name, from: { id: s.qualityId, name: s.name }, to: { id: null, name: NOTHING } });
    });
    return { swaps: swaps, locked: locked };
  }

  function slotsText(n) { return n + (n === 1 ? ' slot' : ' slots'); }

  // Returns { lines, reload? }; `reload`: the API was used, so the page is stale.
  async function runEmpty(call, io) {
    const outfit = await call('GET', '/api/outfit');
    const myself = await call('GET', '/api/character/myself');
    const ch = (myself && myself.character) || {};
    if (ch.canChangeOutfit === false || (ch.setting && ch.setting.canChangeOutfit === false)) {
      return { lines: ['The game does not let you change your outfit here.'] };
    }
    const plan = emptySwaps(outfit);
    const cur = outfitsOf(myself).filter(function (o) { return o.selected; })[0] || null;
    const lockedLine = plan.locked ? [slotsText(plan.locked) + ' cannot be changed.'] : [];
    if (!plan.swaps.length) return { lines: ['Nothing to take off.'].concat(lockedLine) };

    // Through the API, one unequip at a time, then ONE reload (reported
    // 2026-11-24: about a second per item). A click on the page makes the game
    // refetch /api/plan and the 350 KB /api/character/myself after EVERY item
    // (about 1.2 s each in the captures); an API unequip takes about 0.2 s and
    // triggers nothing. Never in parallel: each reply is the whole outfit, so
    // overlapping calls could leave a later reply describing an earlier state.
    // The outfit's name still comes from /myself above, not from the page:
    // after the optimizer renames a temp through the API, the dropdown shows
    // the old name until a reload, and a stale "temp1" would skip the rename.
    const via = await applySwaps(plan.swaps, call);
    const done = via.done;
    const failed = via.failed;
    const error = via.error;
    const reload = done.length > 0;
    const lines = done.length ? ['Emptied ' + slotsText(done.length) + '.'] : [];
    if (failed) {
      lines.push('Could not take off ' + failed.slot + '; nothing was saved.');
      if (error) lines.push(eoFailText(error));
      return { lines: lines.concat(lockedLine), reload: reload };
    }
    const result = lines.concat(lockedLine);
    const parsed = cur ? parseTemp(cur.name) : null;
    if (!parsed) {
      result.push('Not saved.');
      return { lines: result, reload: reload };
    }
    let renamed = null;
    if (!parsed.free) {
      const free = freeTempName(outfitsOf(myself), cur.id);
      if (!(await renameOutfit(cur.id, free, call))) {
        result.push('Could not rename ' + cur.name + '; nothing was saved.');
        return { lines: result, reload: reload };
      }
      renamed = free;
    }
    if (!(await saveOutfit(call))) {
      result.push(renamed ? 'Renamed ' + cur.name + ' to ' + renamed + ', but could not save the outfit.'
        : 'Could not save the outfit.');
    } else {
      result.push(renamed ? 'Renamed ' + cur.name + ' to ' + renamed + ' and saved.' : 'Saved.');
    }
    return { lines: result, reload: reload };
  }

  // --- every temp outfit at once ---------------------------------------------
  //
  // The game can only save into the SELECTED outfit, so each temp is switched
  // to, taken off, renamed if it carries a key, and saved, one after the other,
  // and at the end the outfit worn before is selected again. `save` names no
  // outfit, so every switch is confirmed by the selected id in a fresh read
  // before anything is touched. The first failure stops the run: the outfit it
  // happened in was not saved, and switching away brings its items back.

  // What a run would do, for the question asked first. Returns { lines } when
  // there is nothing to ask, else { temps, lost }; `lost`: the name of the
  // non-temp outfit whose unsaved changes the first switch would drop.
  async function planEmptyAll(call) {
    const myself = await call('GET', '/api/character/myself');
    const ch = (myself && myself.character) || {};
    if (ch.canChangeOutfit === false || (ch.setting && ch.setting.canChangeOutfit === false)) {
      return { lines: ['The game does not let you change your outfit here.'] };
    }
    const temps = outfitsOf(myself).filter(function (o) { return parseTemp(o.name); });
    if (!temps.length) return { lines: ['No temp outfits found.'] };
    const cur = outfitsOf(myself).filter(function (o) { return o.selected; })[0] || null;
    // Without a known outfit to come back to, nothing is started.
    if (!cur) return { lines: ['Could not tell which outfit you are wearing; nothing was changed.'] };
    const outfit = await call('GET', '/api/outfit');
    const lost = !parseTemp(cur.name) && outfit && outfit.dirty ? cur.name : null;
    return { temps: temps.map(function (o) { return { id: o.id, name: o.name }; }), lost: lost };
  }

  // Empties the temp selected now. Returns { name, changed, locked, error? }.
  async function emptySelectedTemp(cur, outfits, call) {
    const outfit = await call('GET', '/api/outfit');
    if (!outfit || !Array.isArray(outfit.slots)) return { error: 'Could not read ' + cur.name + '.' };
    const plan = emptySwaps(outfit);
    const via = await applySwaps(plan.swaps, call);
    if (via.failed) {
      return { error: 'Could not take off ' + via.failed.slot + ' in ' + cur.name + '; it was not saved.'
        + (via.error ? ' ' + eoFailText(via.error) : '') };
    }
    let name = cur.name;
    if (!parseTemp(name).free) {
      const free = freeTempName(outfits, cur.id);
      if (!(await renameOutfit(cur.id, free, call))) {
        return { error: 'Could not rename ' + name + '; it was not saved.' };
      }
      name = free;
    }
    const unsaved = plan.swaps.length > 0 || !!outfit.dirty;
    if (unsaved && !(await saveOutfit(call))) {
      return { error: 'Could not save ' + cur.name + (name === cur.name ? '' : ' (now called ' + name + ')') + '.' };
    }
    return { name: name, changed: unsaved || name !== cur.name, locked: plan.locked };
  }

  // `ids`: the outfits the player said yes to; one that is no longer a temp by
  // the time its turn comes is left alone. Returns { lines, reload }.
  async function runEmptyAll(ids, call, progress) {
    const emptied = [];
    let already = 0;
    let locked = 0;
    let error = null;
    let touched = false;
    let origin = null;
    try {
      let myself = await call('GET', '/api/character/myself');
      origin = outfitsOf(myself).filter(function (o) { return o.selected; })[0] || null;
      if (!origin) return { lines: ['Could not tell which outfit you are wearing; nothing was changed.'], reload: false };
      for (let i = 0; i < ids.length; i++) {
        const target = outfitsOf(myself).filter(function (o) { return o.id === ids[i]; })[0];
        if (!target || !parseTemp(target.name)) continue;
        if (progress) progress('Emptying ' + (i + 1) + ' of ' + ids.length + ': ' + target.name + '… Please stay on this page.');
        touched = true;
        if (selectedIdOf(myself) !== target.id) {
          const switched = await changeOutfitApi(target.id, call);
          myself = await call('GET', '/api/character/myself');
          if (!switched || selectedIdOf(myself) !== target.id) {
            error = 'Could not switch to ' + target.name + '.';
            break;
          }
        }
        const out = await emptySelectedTemp(target, outfitsOf(myself), call);
        if (out.error) {
          error = out.error;
          break;
        }
        locked = Math.max(locked, out.locked);
        if (out.changed) emptied.push(target.name + (out.name === target.name ? '' : ' (now ' + out.name + ')'));
        else already++;
        // The next free name must not be the one just given out.
        target.name = out.name;
      }
    } catch (e) {
      error = eoFailText(e);
    }
    const lines = [];
    if (emptied.length) lines.push('Emptied and saved: ' + emptied.join(', ') + '.');
    if (already) lines.push(already + (already === 1 ? ' temp outfit was' : ' temp outfits were') + ' already empty.');
    if (error) lines.push(error + ' Stopped there.');
    if (!lines.length) lines.push('No temp outfits found.');
    if (locked) lines.push(slotsText(locked) + ' cannot be changed.');
    if (touched) {
      // After a failure the switch is sent even if that outfit is selected
      // already, to put the saved items back on (whether the game does so for
      // the outfit already selected is not known; it is harmless if not).
      let back = false;
      try {
        const now = await readMyself(call);
        back = !error && selectedIdOf(now.myself) === origin.id;
        if (!back && await changeOutfitApi(origin.id, call)) {
          back = selectedIdOf((await readMyself(call)).myself) === origin.id;
        }
      } catch (e) { back = false; }
      if (!back) lines.push('Could not switch back to ' + origin.name + ': check which outfit you are wearing.');
    }
    return { lines: lines, reload: touched };
  }

  // A round icon like the trash can, but red and with a warning sign (asked
  // 2026-12-26; a labelled bar was too unlike it). It sits at the right end of
  // a line of its own under the outfit box: a fifth icon in the game's row
  // would leave the outfit dropdown no room for a name on a phone. The colour
  // and the button reset are inline, so they hold outside the game's box.
  const EMPTY_ALL_CLASS = 'fl-ux-empty-all';
  const EMPTY_ALL_RED = '#b3261e';
  const EMPTY_ALL_YES_CSS = 'min-height:44px;padding:6px 16px;cursor:pointer;background:#7a1f1f;color:#ffffff;'
    + 'border:2px solid #d9534f;border-radius:3px;font:700 14px ' + UI.font + ';touch-action:manipulation;';

  function emptyAllButton() {
    const button = h('button', {
      type: 'button', className: 'buttonlet-container ' + EMPTY_ALL_CLASS,
      css: 'background:none;border:0;padding:0;cursor:pointer;touch-action:manipulation;',
      title: 'Empty all temp outfits: empties and saves EVERY outfit named temp… Asks before it starts. Other outfits are not changed.',
      on: { click: function (e) { e.preventDefault(); e.stopPropagation(); emptyAllAsk(); } },
    }, [
      h('span', { className: 'buttonlet fa-stack fa-lg buttonlet-enabled buttonlet-empty-all' }, [
        h('span', { className: 'fa fa-circle fa-stack-2x', css: 'color:' + EMPTY_ALL_RED + ' !important;' }),
        h('span', { className: 'fa fa-inverse fa-stack-1x fa-exclamation-triangle' }),
        h('span', { className: 'u-visually-hidden', textContent: 'Empty all temp outfits' }),
      ]),
    ]);
    button.setAttribute('aria-label', 'Empty all temp outfits');
    return h('div', { css: 'text-align:right;padding-right:10px;' }, [button]);
  }

  // Lines go under the box shown now; the game may have redrawn it.
  function emptyShow(lines) {
    const wrap = document.querySelector('.' + EMPTY_CLASS);
    if (wrap) emptyDraw(wrap, lines);
    return wrap;
  }

  // First tap: names what would be emptied and asks. Changes nothing.
  async function emptyAllAsk() {
    if (eoBusy) return;
    eoBusy = true;
    dropRecord(EMPTY_RESULT_KEY);
    emptyShow(['Looking for temp outfits…']);
    let plan;
    try {
      plan = await planEmptyAll(flApi);
    } catch (e) {
      plan = { lines: [eoFailText(e)] };
    }
    eoBusy = false;
    if (plan.lines) {
      emptyShow(plan.lines);
      return;
    }
    const n = plan.temps.length;
    const wrap = emptyShow([
      'Empty ' + (n === 1 ? 'this temp outfit' : 'these ' + n + ' temp outfits') + ' for good? There is no undo.',
      plan.temps.map(function (o) { return o.name; }).join(', '),
    ].concat(plan.lost ? ['Unsaved changes to ' + plan.lost + ' will be lost.'] : []));
    if (!wrap) return;
    const ids = plan.temps.map(function (o) { return o.id; });
    wrap.querySelector('.' + EMPTY_LINE).appendChild(h('div', {
      css: 'display:flex;flex-wrap:wrap;align-items:flex-end;gap:12px;margin-top:8px;',
    }, [
      h('button', {
        type: 'button', className: 'fl-ux-empty-all-no', textContent: 'Cancel', css: eoButtonCss(null),
        on: { click: function (e) { e.preventDefault(); e.stopPropagation(); if (!eoBusy) emptyShow([]); } },
      }),
      h('button', {
        type: 'button', className: 'fl-ux-empty-all-yes', css: EMPTY_ALL_YES_CSS,
        textContent: n === 1 ? 'Yes, empty it' : 'Yes, empty all ' + n,
        on: { click: function (e) { e.preventDefault(); e.stopPropagation(); emptyAllRun(ids); } },
      }),
    ]));
  }

  async function emptyAllRun(ids) {
    if (eoBusy) return;
    eoBusy = true;
    let out;
    try {
      out = await runEmptyAll(ids, flApi, function (text) { emptyShow([text]); });
    } catch (e) {
      out = { lines: [eoFailText(e)], reload: true };
    }
    eoBusy = false;
    if (out.reload) {
      keepRecord(EMPTY_RESULT_KEY, { lines: out.lines });
      location.reload();
      return;
    }
    emptyShow(out.lines);
  }

  function emptyDraw(wrap, lines) {
    const line = wrap.querySelector('.' + EMPTY_LINE);
    for (const child of Array.from(line.children)) child.remove();
    (lines || []).forEach(function (text) {
      line.appendChild(h('div', { textContent: text, css: 'color:' + UI.text + ';' }));
    });
    line.style.display = (lines && lines.length) ? 'block' : 'none';
  }

  // The button is one of the game's own round icon buttons (reported
  // 2026-11-24: a full-size text button broke the outfit box's grid). It is
  // built from the captured markup of the star / edit / save buttons beside the
  // outfit dropdown, with a trash can: `button.buttonlet-container` >
  // `span.buttonlet.fa-stack.fa-lg.buttonlet-enabled` > a `fa-circle` and the
  // icon, plus a visually hidden label. It sits right after the game's last
  // button. The result line goes under the whole outfit box, outside its grid.
  function emptySetBusy(button, busy) {
    const face = button.querySelector('.buttonlet');
    button.disabled = !!busy;
    if (face) {
      face.className = face.className.replace(/\bbuttonlet-(enabled|disabled)\b/, busy ? 'buttonlet-disabled' : 'buttonlet-enabled');
    }
  }

  async function emptyRun(button) {
    if (eoBusy) return;
    eoBusy = true;
    emptySetBusy(button, true);
    dropRecord(EMPTY_RESULT_KEY);
    const before = document.querySelector('.' + EMPTY_CLASS);
    if (before) emptyDraw(before, ['Emptying your outfit…']);
    let out;
    try {
      out = await runEmpty(flApi, eoSoftIo());
    } catch (e) {
      out = { lines: [eoFailText(e)] };
    }
    eoBusy = false;
    emptySetBusy(button, false);
    if (out.reload) {
      keepRecord(EMPTY_RESULT_KEY, { lines: out.lines });
      location.reload();
      return;
    }
    // The game redraws its screen as items come off: the line goes under the
    // box shown now, or is kept for the next one drawn.
    const now = document.querySelector('.' + EMPTY_CLASS);
    if (now && emptyAttached(now)) emptyDraw(now, out.lines);
    else keepRecord(EMPTY_RESULT_KEY, { lines: out.lines });
  }

  function emptyAttached(node) {
    if (node.isConnected !== undefined) return !!node.isConnected;
    for (let n = node; n; n = n.parentNode) if (n === document.body) return true;
    return false;
  }

  // The game's last round button beside the outfit dropdown, or null (rename
  // mode replaces them with a form). They sit INSIDE the dropdown's own flex
  // div, after the "Outfit" label, not directly in the row (seen in-game
  // 2026-11-24: the row's only child is that div).
  function emptyAnchor(controls) {
    const row = controls.querySelector('.outfit-controls__dropdown-and-buttons');
    if (!row) return null;
    const own = Array.from(row.querySelectorAll('button.buttonlet-container')).filter(function (c) {
      return !/\bfl-ux-empty\b/.test(String(c.className || ''));
    });
    return own.length ? own[own.length - 1] : null;
  }

  function emptyButton() {
    const button = h('button', {
      type: 'button', className: 'buttonlet-container fl-ux-empty',
      title: 'Empty outfit: takes off everything that can come off. A temp outfit is then saved empty.',
      on: { click: function (e) { e.preventDefault(); e.stopPropagation(); emptyRun(button); } },
    }, [
      h('span', { className: 'buttonlet fa-stack fa-lg buttonlet-enabled buttonlet-empty-outfit' }, [
        h('span', { className: 'fa fa-circle fa-stack-2x' }),
        h('span', { className: 'fa fa-inverse fa-stack-1x fa-trash' }),
        h('span', { className: 'u-visually-hidden', textContent: 'Empty outfit' }),
      ]),
    ]);
    button.setAttribute('aria-label', 'Empty outfit');
    return button;
  }

  function outfitEmptier() {
    const controls = document.querySelector('.outfit-controls');
    if (!controls) return;
    const anchor = emptyAnchor(controls);
    const mine = controls.querySelector('.fl-ux-empty');
    if (!anchor) {
      if (mine) mine.remove();
    } else if (!mine) {
      anchor.parentNode.insertBefore(emptyButton(), anchor.nextSibling);
    } else if (anchor.nextSibling !== mine) {
      anchor.parentNode.insertBefore(mine, anchor.nextSibling);
    }
    let wrap = document.querySelector('.' + EMPTY_CLASS);
    if (!wrap && controls.parentNode) {
      const line = h('div', { className: EMPTY_LINE, css: EO_PANEL_CSS });
      line.style.display = 'none';
      wrap = h('div', { className: EMPTY_CLASS, css: 'margin:8px 0;' }, [emptyAllButton(), line]);
      controls.parentNode.insertBefore(wrap, controls.nextSibling);
    }
    // The line of a run that ended in a reload (or lost its box): shown once.
    const kept = readRecord(EMPTY_RESULT_KEY);
    if (kept && wrap) {
      dropRecord(EMPTY_RESULT_KEY);
      emptyDraw(wrap, kept.lines);
    }
  }

  function outfitEmptierOff() {
    document.querySelectorAll('.fl-ux-empty, .' + EMPTY_CLASS).forEach(function (w) { w.remove(); });
  }

  // === feature registry ==================================================

  const FEATURES = [
    { name: 'launcher', run: mountLauncher },
    // Not a visible tweak: it watches for the Myself and Possessions tabs
    // going by and banks what they say (wantTab), so the Factions panel has
    // something to show from anywhere else in London -- and redraws the open
    // panel when it does.
    { name: 'tab-capture', run: captureTabs },
    // Finishes a "use" click that had to change route to get to Possessions.
    { name: 'pending-item', run: runPendingItem },
    // Possessions: stars the best item per slot for the "Show:" stat, and
    // adds BDR to that filter.
    { name: 'equipment-helper', run: equipmentHelper, off: equipmentHelperOff,
      group: 'UX tweaks', label: 'best-item stars and the BDR filter (Possessions)' },
    // Every action with a challenge: an "Optimize equipment" button that equips
    // the outfit giving the best chance, through the game's own API.
    { name: 'equipment-optimizer', run: equipmentOptimizer, off: equipmentOptimizerOff,
      group: 'UX tweaks', label: 'the Optimize equipment button' },
    // Possessions: an "Empty outfit" button that takes everything off and saves a temp outfit empty,
    // and a red warning-sign icon that does so for every temp outfit.
    { name: 'outfit-emptier', run: outfitEmptier, off: outfitEmptierOff,
      group: 'UX tweaks', label: 'the Empty outfit and Empty all temp outfits buttons (Possessions)' },
  ];

  // === switches (tm-fl-ui-settings) ======================================
  //
  // **Tested in game by the author on 2026-10-07** (ux-enhancers 3.6, choice-helper 1.52,
  // wiki-links 0.10): the Settings panel with its search box, the account-page box, and
  // switching features and menu entries off and on.
  //
  // An entry with a `group` can be switched off in Settings; one without (the launcher, which is
  // the way back, and the two captures, which draw nothing) cannot. `off` takes the entry's own
  // drawing out of the page when it is switched off, flags included, so that switching it on
  // draws it again. Only the drawing stops: nothing a capture banks depends on a switch.

  const UI_SCRIPT = 'ux';

  flUiRegister(UI_SCRIPT, 'UX Enhancers', FEATURES.filter(function (f) { return f.group; })
    .map(function (f) { return { id: f.name, label: f.label, group: f.group }; }));
  flUiRegister('menu', 'Menu entries', PANELS.map(function (p) {
    return { id: p.id, label: p.label + ' menu entry', group: 'Menu entries' };
  }));

  function featureHidden(feature) {
    return !!feature.group && flUiHidden(UI_SCRIPT, feature.name);
  }

  function equipmentHelperOff() {
    document.querySelectorAll('[data-fl-ux-equip]').forEach(function (node) {
      node.querySelectorAll('.' + EQUIP_MARK_CLASS).forEach(function (m) {
        if (m.parentNode === node) m.remove();
      });
      node.style.boxShadow = '';
      delete node.dataset[EQUIP_FLAG];
    });
    drawEquipSummary(null, '');
    const list = document.querySelector('.equipment-group-list');
    setBdrChosen(false);
    showBdrValue(list ? findShowControl() : null, false);
    document.querySelectorAll('[id$="' + EQUIP_BDR_OPTION + '"]').forEach(function (o) { o.remove(); });
  }

  function equipmentOptimizerOff() {
    document.querySelectorAll('.' + EO_CLASS + ', .fl-ux-eo-run').forEach(function (w) { w.remove(); });
  }

  // === dispatch ==========================================================

  let pending = false;
  function scan() {
    pending = false;
    flUiMountAccountBox();
    for (const feature of FEATURES) {
      if (featureHidden(feature)) continue;
      try {
        feature.run();
      } catch (e) {
        console.error('FL UX Enhancers: feature "' + feature.name + '" failed.', e);
      }
    }
    resolveWikiLinks();
  }
  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(scan);
  }

  // A page Choice Helper loaded in a hidden frame is a page this script would
  // otherwise load again for itself.
  onSharedFrame(bankSharedFrame);

  flUiOnChange(function () {
    for (const feature of FEATURES) {
      if (!featureHidden(feature) || !feature.off) continue;
      try {
        feature.off();
      } catch (e) {
        console.error('FL UX Enhancers: switching off "' + feature.name + '" failed.', e);
      }
    }
    schedule();
  });

  scan();
  new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
})();
