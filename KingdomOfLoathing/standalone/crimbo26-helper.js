// ==UserScript==
// @name         KoL Crimbo 26 Helper
// @author       Tilo
// @namespace    https://github.com/TiloBuechsenschuss
// @downloadURL  https://raw.githubusercontent.com/TiloBuechsenschuss/userscripts/refs/heads/main/KingdomOfLoathing/standalone/crimbo26-helper.js
// @version      0.1
// @description  Picks up all gem piles of one element in Crimbo 2026's Endless Hell Labyrinth.
// @match        https://www.kingdomofloathing.com/crimbo26.php*
// @match        https://kingdomofloathing.com/crimbo26.php*
// @grant        none

// ==/UserScript==

/*
 * KoL Crimbo 26 Helper
 *
 * Adds a "Gem piles" box to the top of the Endless Hell Labyrinth's list of places (the page's
 *   "Accessible Mode"; the box is not shown in Map Mode). Pick an element, say how many adventures
 *   to spend at most, press Start: it visits every "Pile of <element> Gems" in the list once,
 *   presses "Pick them Up" where the game offers it, and goes on to the next one.
 * A pile that needs more resistance than you have is skipped and costs nothing. The summary names
 *   the lowest resistance a skipped pile asked for.
 * The run ends when every pile has been tried, the maximum is spent, you are out of adventures, or
 *   you press Stop. An empty maximum means "no limit". Adventures are measured, not guessed.
 * It also stops, and says why, when a page is not one it knows, when a fight starts, or when a
 *   pickup brings no item.
 * It works in the background. Stay on the labyrinth page: leaving or reloading it ends the run.
 * It equips, casts and buys nothing. Put your resistance gear on first.
 * Confirmed working against the live page, overall (2026-12-16). Not reported one by one: the
 *   separate ways a run ends.
 *
 * This is a STANDALONE script: it lives alone in KingdomOfLoathing/standalone/, is not part of the
 *   all-in-one loader, and has no on/off setting -- installing it is what turns it on.
 */

(function () {
  'use strict';

  // The page's facts are in okf/kingdom-of-loathing/crimbo26-labyrinth.md.
  const ELEMENTS = ['Hot', 'Cold', 'Stench', 'Spooky', 'Sleaze'];
  const PREFS_KEY = 'tm-crimbo26-piles';
  const PANEL_ID = 'tm-crimbo26-piles';
  const REQUEST_DELAY_MS = 300;
  const REFRESH_MS = 2000;

  // === Reading pages (regex over text, so the tests need no DOM) ========

  function decode(text) {
    return String(text).replace(/&quot;/g, '"').replace(/&#0?39;/g, "'")
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
  }

  function plainText(html) {
    return decode(String(html)
      .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
  }

  // One attribute of a tag, quoted either way or not at all; null when absent.
  function attr(tag, name) {
    const m = new RegExp('\\s' + name + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))', 'i').exec(tag);
    if (!m) return null;
    return decode(m[1] !== undefined ? m[1] : m[2] !== undefined ? m[2] : m[3]);
  }

  // What a visited place turned out to be:
  //   { kind: 'pickup', fields, cost }  the button is live; fields is what its form posts
  //   { kind: 'blocked', needs }        the greyed-out button, which sits in no form
  //   { kind: 'gone' }                  the labyrinth itself came back instead of a pile
  //   { kind: 'unknown' }               anything else
  function parsePile(html, element) {
    const page = String(html || '');
    if (!new RegExp('>\\s*(?:A )?Pile of ' + element + ' Gems\\s*<', 'i').test(page)) {
      return { kind: /\sid=["']?(?:accintro|bartitle)\b/i.test(page) ? 'gone' : 'unknown' };
    }
    const forms = page.match(/<form\b[\s\S]*?<\/form>/gi) || [];
    for (const form of forms) {
      if (!/choice\.php/i.test(attr(form.match(/<form\b[^>]*>/i)[0], 'action') || '')) continue;
      const fields = {};
      let label = null;
      (form.match(/<input\b[^>]*>/gi) || []).forEach((tag) => {
        const type = (attr(tag, 'type') || '').toLowerCase();
        if (type === 'submit') label = attr(tag, 'value');
        else if (attr(tag, 'name')) fields[attr(tag, 'name')] = attr(tag, 'value') || '';
      });
      if (!/^\s*Pick them up/i.test(label || '')) continue;
      if (!fields.pwd || !fields.whichchoice || !fields.option) continue;
      const cost = /\((\d+)\)/.exec(label);
      return { kind: 'pickup', fields: fields, cost: cost ? Number(cost[1]) : 0 };
    }
    const needs = /requires\s+([\d,]+)\s+\w+\s+resistance/i.exec(plainText(page));
    if (needs) return { kind: 'blocked', needs: Number(needs[1].replace(/,/g, '')) };
    return { kind: 'unknown' };
  }

  // The "You acquire ..." lines of a reply, as text.
  function parseGains(html) {
    return (String(html || '').match(/You acquire[\s\S]{0,300}?<\/b>(?:\s*\(\d+\))?/gi) || [])
      .map(plainText);
  }

  // The maximum field: blank is no limit (null), a whole number from 1 is itself,
  // anything else is undefined, which Start refuses.
  function parseMax(text) {
    const t = String(text).trim();
    if (!t) return null;
    return /^\d+$/.test(t) && Number(t) >= 1 ? Number(t) : undefined;
  }

  function pilesOf(data, element) {
    return (data && data.poi && data.poi['Pile of ' + element + ' Gems']) || [];
  }

  // === The run ==========================================================
  // `io` is everything that touches the outside, so the tests can drive this:
  //   adventures()      -> adventures left, from api.php
  //   visit(pile)       -> the pile page: { url, text }
  //   pick(fields)      -> the reply to the pile's form: { url, text }
  //   leave()           -> what the game's own close button requests
  //   listed(pile)      -> whether the labyrinth still lists the pile
  //   stopped()         -> whether Stop was pressed
  //   report(run, line) -> show progress, and a log line if there is one
  async function runPiles(piles, element, max, io) {
    const run = {
      total: piles.length, tried: 0, picked: 0, blocked: 0, gone: 0, used: 0,
      lowestNeed: null, reason: ''
    };
    const num = (v) => {
      const n = v == null || v === '' ? NaN : Number(v);
      if (!Number.isFinite(n)) throw new Error('could not read your adventures from api.php');
      return n;
    };
    const end = (reason) => { run.reason = reason; io.report(run); return run; };

    let left = num(await io.adventures());
    for (const pile of piles) {
      if (io.stopped()) return end('stopped by you');
      if (left <= 0) return end('no adventures left');
      if (max != null && run.used >= max) return end('maximum reached');

      const where = pile.t + ' (' + pile.xy + ')';
      if (!io.listed(pile)) {
        run.tried++;
        run.gone++;
        io.report(run, '– ' + where + ': no longer listed');
        continue;
      }
      const page = await io.visit(pile);
      if (/\/fight\.php/i.test(page.url)) return end('you are in a fight');
      const found = parsePile(page.text, element);
      if (found.kind === 'unknown') {
        return end('unexpected page at ' + where + ': ' + plainText(page.text).slice(0, 160));
      }
      run.tried++;
      if (found.kind === 'gone') {
        run.gone++;
        io.report(run, '– ' + where + ': not there any more');
        continue;
      }
      if (found.kind === 'blocked') {
        await io.leave();
        run.blocked++;
        if (run.lowestNeed == null || found.needs < run.lowestNeed) run.lowestNeed = found.needs;
        io.report(run, '✘ ' + where + ': needs ' + found.needs + ' resistance');
        continue;
      }

      // Never begin a pickup the limits do not cover, nor one after Stop.
      const reason = io.stopped() ? 'stopped by you'
        : found.cost > left ? 'not enough adventures left'
          : max != null && run.used + found.cost > max ? 'maximum reached' : null;
      if (reason) {
        run.tried--;
        await io.leave();
        return end(reason);
      }

      const reply = await io.pick(found.fields);
      // Per-pickup difference, clamped: eating during a run must not give turns back.
      const now = num(await io.adventures());
      run.used += Math.max(0, left - now);
      left = now;
      if (/\/fight\.php/i.test(reply.url)) return end('a fight started at ' + where);
      const gains = parseGains(reply.text);
      await io.leave();
      if (!gains.length) {
        return end('no item from ' + where + ': ' + plainText(reply.text).slice(0, 160));
      }
      run.picked++;
      io.report(run, '✔ ' + where + ': ' + gains.join(', '));
    }
    return end('every pile tried');
  }

  function summary(run, max) {
    return run.used + (max != null ? ' / ' + max : '') + ' adventures · ' +
      run.tried + ' / ' + run.total + ' tried · ' + run.picked + ' picked up · ' +
      run.blocked + ' need more resistance' +
      (run.lowestNeed != null ? ' (lowest: ' + run.lowestNeed + ')' : '') +
      (run.gone ? ' · ' + run.gone + ' gone' : '');
  }

  // === The page =========================================================

  function labyrinth() {
    return typeof window.c26acc === 'function' ? window.c26acc() : null;
  }

  async function request(url, options) {
    const res = await fetch(url, Object.assign(
      { credentials: 'same-origin', cache: 'no-store' }, options));
    if (!res.ok) throw new Error('HTTP ' + res.status + ' for ' + url.split('?')[0]);
    return res;
  }
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function pageIo(element, stopped, report) {
    const page = async (url, options) => {
      await sleep(REQUEST_DELAY_MS);
      const res = await request(url, options);
      return { url: res.url, text: await res.text() };
    };
    return {
      adventures: async () =>
        (await (await request('api.php?what=status&for=tm-crimbo26')).json()).adventures,
      visit: (pile) => page(pile.h),
      pick: (fields) => page('choice.php', { method: 'POST', body: new URLSearchParams(fields) }),
      leave: () => request('crimbo26.php?action=leave'),
      listed: (pile) => pilesOf(labyrinth(), element).some((p) => p.i === pile.i),
      stopped: stopped,
      report: report
    };
  }

  function loadPrefs() {
    try { return JSON.parse(localStorage.getItem(PREFS_KEY)) || {}; } catch (e) { return {}; }
  }
  function savePrefs(prefs) {
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch (e) { /* no storage */ }
  }

  function init() {
    // Only the labyrinth page has this; the place pages crimbo26.php also serves do not.
    const acc = document.getElementById('acc');
    if (!acc || document.getElementById(PANEL_ID)) return;

    const make = (tag, css, text) => {
      const el = document.createElement(tag);
      if (css) el.style.cssText = css;
      if (text) el.textContent = text;
      return el;
    };
    const prefs = loadPrefs();
    const panel = make('div', 'border:1px solid blue;margin:8px 0;font-size:13px');
    panel.id = PANEL_ID;
    panel.appendChild(make('div',
      'background:blue;color:#fff;font-weight:bold;text-align:center;padding:3px', 'Gem piles'));
    const body = make('div', 'padding:6px 8px');
    panel.appendChild(body);

    const controls = make('div', 'display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center');
    body.appendChild(controls);
    const elementLabel = make('label', '', 'Element: ');
    const select = make('select');
    const options = ELEMENTS.map((element) => {
      const option = make('option', '', element);
      option.value = element;
      select.appendChild(option);
      return option;
    });
    if (ELEMENTS.indexOf(prefs.element) >= 0) select.value = prefs.element;
    elementLabel.appendChild(select);
    controls.appendChild(elementLabel);

    const maxLabel = make('label', '', 'Max adventures: ');
    const maxInput = make('input', 'width:5em');
    maxInput.type = 'text';
    maxInput.inputMode = 'numeric';
    maxInput.placeholder = 'no limit';
    maxInput.value = prefs.max || '';
    maxLabel.appendChild(maxInput);
    controls.appendChild(maxLabel);

    const button = make('button', '', 'Start');
    button.type = 'button';
    button.className = 'button';
    controls.appendChild(button);

    const status = make('div', 'margin-top:4px;font-weight:bold');
    status.setAttribute('role', 'status');
    body.appendChild(status);
    const logBox = make('div', 'margin-top:4px;max-height:10em;overflow:auto;display:none');
    body.appendChild(logBox);

    let running = false;
    let stopRequested = false;

    // The page loads its places after us and keeps them current by itself.
    const refreshCounts = () => {
      const data = labyrinth();
      options.forEach((option, n) => {
        const text = ELEMENTS[n] + (data ? ' (' + pilesOf(data, ELEMENTS[n]).length + ')' : '');
        if (option.textContent !== text) option.textContent = text;
      });
    };
    refreshCounts();
    setInterval(refreshCounts, REFRESH_MS);

    const start = async () => {
      const element = select.value;
      const max = parseMax(maxInput.value);
      if (max === undefined) {
        status.textContent = 'Max adventures must be a whole number from 1, or empty for no limit.';
        return;
      }
      const data = labyrinth();
      if (!data) {
        status.textContent = 'The labyrinth is still loading. Try again in a moment.';
        return;
      }
      const piles = pilesOf(data, element).slice();
      if (!piles.length) {
        status.textContent = 'No piles of ' + element.toLowerCase() + ' gems in the list.';
        return;
      }
      savePrefs({ element: element, max: maxInput.value.trim() });
      running = true;
      stopRequested = false;
      button.textContent = 'Stop';
      select.disabled = maxInput.disabled = true;
      logBox.textContent = '';
      logBox.style.display = '';
      status.textContent = 'Starting…';

      let last = '';
      const report = (run, line) => {
        last = summary(run, max);
        status.textContent = last;
        if (!line) return;
        logBox.appendChild(make('div', '', line));
        logBox.scrollTop = logBox.scrollHeight;
      };
      let reason;
      try {
        reason = (await runPiles(piles, element, max,
          pageIo(element, () => stopRequested, report))).reason;
      } catch (error) {
        reason = 'error: ' + (error && error.message ? error.message : error);
      }
      status.textContent = 'Finished: ' + reason + (last ? ' — ' + last : '');
      running = false;
      button.textContent = 'Start';
      button.disabled = false;
      select.disabled = maxInput.disabled = false;
      // The game's own pile pages do this; ours never ran in a frame.
      try { top.charpane.location.href = 'charpane.php'; } catch (e) { /* no charpane */ }
    };

    button.addEventListener('click', () => {
      if (!running) { start(); return; }
      stopRequested = true;
      button.disabled = true;
      button.textContent = 'Stopping…';
    });

    acc.insertBefore(panel, acc.firstChild);
  }

  init();
})();
