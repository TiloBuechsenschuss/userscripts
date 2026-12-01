/*
 * Hell's Bell Choir recorder: paste into the DevTools console on www.kingdomofloathing.com,
 * in the normal framed game window, with the console context set to "top" (the default).
 *
 * It watches the main pane (and, filtered, the charpane and chat) and records:
 *   - every page the main pane loads: URL and title, plus the full HTML, forms, bell
 *     elements and the page's bell globals (HB, hellsbells_sequence, ...) when the page
 *     looks relevant (campground, choice, fight, or anything mentioning bells or demons);
 *   - every form submit in the main pane, with all its fields;
 *   - every XHR / fetch the main pane makes, and the chat's when it mentions bells
 *     (so `/hellsbells N` replies are kept);
 *   - every click in the main pane: what was clicked, its position, and the bell
 *     elements 150 ms later, so a raised or lowered bell shows up as a change.
 * It only listens. It sends nothing itself. Every 32-digit hex string (the `pwd` hash
 * among them) is replaced by [hex32] before it is stored.
 *
 *   __hbCap.mark('label')      a labelled line in the log, so steps can be told apart
 *   __hbCap.snap('label')      a full snapshot of the main pane now
 *   __hbCap.snapCharpane()     a full snapshot of the charpane now
 *   __hbCap.summary()          a table of what is recorded so far
 *   __hbCap.save(name?)        downloads the log as JSON (default hellsbells-capture.json)
 *   __hbCap.stop()             stops listening
 *
 * Navigating the main pane is fine (the recorder lives in the top frame). Reloading the
 * whole browser tab ends the recording: save first.
 * Raw captures hold personal data: save them to the repo's temp/ folder, never commit them.
 * Kept in docs/tools/kingdom-of-loathing/.
 */
(function () {
  'use strict';
  if (window.__hbCap && window.__hbCap.active) {
    console.warn('[hbCap] Already recording. Run __hbCap.stop() first to start over.');
    return;
  }
  if (window !== window.top) {
    console.warn('[hbCap] Switch the console context to "top" and paste again.');
    return;
  }

  const t0 = Date.now();
  const log = [];
  let seq = 0;
  const cleanups = [];
  const HEX32 = /\b[0-9a-f]{32}\b/gi;
  const RELEVANT_URL = /campground|choice|fight|workshed/i;
  const RELEVANT_TEXT = /hell'?s ?bell|hellsbell|\bHB\b|demon/i;
  const MAX_TEXT = 300000;

  function scrub(s) {
    if (s == null) return s;
    s = String(s).replace(HEX32, '[hex32]');
    return s.length > MAX_TEXT ? s.slice(0, MAX_TEXT) + '\n[cut at ' + MAX_TEXT + ' chars]' : s;
  }

  function add(kind, data) {
    const entry = Object.assign({ seq: ++seq, t: Date.now() - t0, kind: kind }, data);
    log.push(entry);
    console.log('[hbCap]', entry.seq, kind, data.label || data.url || data.target || '');
    return entry;
  }

  function frameEl(name) {
    return document.querySelector('frame[name="' + name + '"], iframe[name="' + name + '"]');
  }

  function frameWin(name) {
    const el = frameEl(name);
    try {
      return el && el.contentWindow && el.contentWindow.document ? el.contentWindow : null;
    } catch (e) {
      return null;
    }
  }

  // Plain JSON copy of a page value: functions as source, nodes as names, depth-limited.
  function plain(v, depth, seen) {
    depth = depth || 0;
    seen = seen || new WeakSet();
    if (v === null || (typeof v !== 'object' && typeof v !== 'function')) {
      return typeof v === 'string' ? scrub(v) : v;
    }
    if (typeof v === 'function') return '[function] ' + String(v).slice(0, 4000);
    if (depth > 6) return '[deep]';
    if (seen.has(v)) return '[cycle]';
    seen.add(v);
    if (v.nodeType) return '[node ' + v.nodeName + ']';
    if (Array.isArray(v)) return v.slice(0, 1000).map(function (x) { return plain(x, depth + 1, seen); });
    const o = {};
    Object.keys(v).slice(0, 500).forEach(function (k) {
      try {
        o[k] = plain(v[k], depth + 1, seen);
      } catch (e) {
        o[k] = '[error]';
      }
    });
    return o;
  }

  // Page globals that look bell-related (HB, hellsbells_sequence, anything named *bell*).
  function readGlobals(w) {
    const out = {};
    let keys = [];
    try {
      keys = Object.keys(w);
    } catch (e) {
      return out;
    }
    keys.forEach(function (k) {
      if (!/^HB$|hell|bell|chord/i.test(k) || /^__hb/.test(k)) return;
      try {
        out[k] = plain(w[k]);
      } catch (e) {
        out[k] = '[error]';
      }
    });
    return out;
  }

  function describe(el) {
    if (!el || !el.tagName) return null;
    const r = el.getBoundingClientRect();
    const d = {
      tag: el.tagName.toLowerCase(),
      id: el.id || undefined,
      cls: (el.getAttribute('class') || undefined),
      src: el.getAttribute('src') || undefined,
      alt: el.getAttribute('alt') || el.getAttribute('title') || undefined,
      onclick: el.getAttribute('onclick') || undefined,
      style: el.getAttribute('style') || undefined,
      rect: { left: Math.round(r.left), top: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) },
    };
    const data = {};
    Array.prototype.forEach.call(el.attributes, function (a) {
      if (/^data-/.test(a.name)) data[a.name] = a.value;
    });
    if (Object.keys(data).length) d.data = data;
    try {
      const t = el.ownerDocument.defaultView.getComputedStyle(el).transform;
      if (t && t !== 'none') d.transform = t;
    } catch (e) { /* ignore */ }
    return d;
  }

  // Elements that look like bells, left to right.
  function bellInfo(w) {
    let nodes = [];
    try {
      nodes = Array.prototype.slice.call(w.document.querySelectorAll(
        '[id*="bell" i], [class*="bell" i], img[src*="bell" i], [data-bell], [onclick*="bell" i]'));
    } catch (e) {
      return [];
    }
    return nodes.map(describe).sort(function (a, b) {
      return a.rect.left - b.rect.left || a.rect.top - b.rect.top;
    });
  }

  function formFields(w, form, submitter) {
    let pairs = [];
    try {
      pairs = Array.from(new w.FormData(form, submitter || undefined));
    } catch (e) {
      try {
        pairs = Array.from(new w.FormData(form));
      } catch (e2) { /* ignore */ }
    }
    return pairs.map(function (p) {
      return [p[0], p[0] === 'pwd' ? '[pwd]' : scrub(typeof p[1] === 'string' ? p[1] : '[file]')];
    });
  }

  function forms(w) {
    return Array.prototype.map.call(w.document.forms, function (f) {
      return {
        name: f.getAttribute('name') || undefined,
        action: scrub(f.getAttribute('action')),
        method: f.method,
        fields: Array.prototype.filter.call(f.elements, function (el) { return el.name; }).map(function (el) {
          return {
            name: el.name,
            type: el.type,
            value: el.name === 'pwd' ? '[pwd]' : scrub(el.value),
            checked: el.type === 'checkbox' || el.type === 'radio' ? el.checked : undefined,
          };
        }),
      };
    });
  }

  function fullSnapshot(w, label) {
    const d = w.document;
    return {
      label: label,
      url: scrub(w.location.href),
      title: d.title,
      html: scrub('<!doctype html>\n' + d.documentElement.outerHTML),
      forms: forms(w),
      bells: bellInfo(w),
      globals: readGlobals(w),
    };
  }

  function bodyText(body) {
    if (body == null) return null;
    if (typeof body === 'string') return scrub(body);
    try {
      if (typeof body.entries === 'function') {
        return Array.from(body.entries()).map(function (p) {
          return [p[0], p[0] === 'pwd' ? '[pwd]' : scrub(typeof p[1] === 'string' ? p[1] : '[file]')];
        });
      }
    } catch (e) { /* ignore */ }
    return '[' + Object.prototype.toString.call(body) + ']';
  }

  function netRecord(where, filter, method, url, body, status, text) {
    const b = bodyText(body);
    if (filter && !filter.test(String(url) + JSON.stringify(b) + (text || ''))) return;
    add('net', { where: where, method: method, url: scrub(url), body: b, status: status, reply: scrub(text) });
  }

  function hookNet(w, where, filter) {
    if (w.__hbNet) return;
    w.__hbNet = true;
    const X = w.XMLHttpRequest && w.XMLHttpRequest.prototype;
    if (X) {
      const open = X.open;
      const send = X.send;
      X.open = function (m, u) {
        this.__hbInfo = { method: m, url: String(u) };
        return open.apply(this, arguments);
      };
      X.send = function (body) {
        const xhr = this;
        const info = xhr.__hbInfo;
        if (info) {
          xhr.addEventListener('loadend', function () {
            let text;
            try {
              text = xhr.responseType === '' || xhr.responseType === 'text' ? xhr.responseText : '[' + xhr.responseType + ']';
            } catch (e) {
              text = '[unreadable]';
            }
            netRecord(where, filter, info.method, info.url, body, xhr.status, text);
          });
        }
        return send.apply(this, arguments);
      };
      cleanups.push(function () {
        X.open = open;
        X.send = send;
        w.__hbNet = false;
      });
    }
    if (w.fetch) {
      const f = w.fetch;
      w.fetch = function (input, init) {
        const url = typeof input === 'string' ? input : input && input.url;
        const p = f.apply(this, arguments);
        p.then(function (r) {
          return r.clone().text().then(function (t) {
            netRecord(where, filter, (init && init.method) || 'GET', url, init && init.body, r.status, t);
          });
        }).catch(function () { /* ignore */ });
        return p;
      };
      cleanups.push(function () { w.fetch = f; });
    }
  }

  function hookMain(w) {
    if (w.__hbHooked) return;
    w.__hbHooked = true;
    const d = w.document;

    function onSubmit(e) {
      const f = e.target;
      add('submit', {
        url: scrub(w.location.href),
        action: scrub(f.getAttribute('action')),
        method: f.method,
        submitter: describe(e.submitter),
        fields: formFields(w, f, e.submitter),
      });
    }
    d.addEventListener('submit', onSubmit, true);

    const FP = w.HTMLFormElement.prototype;
    const nativeSubmit = FP.submit;
    FP.submit = function () {
      add('submit', {
        via: 'form.submit()',
        url: scrub(w.location.href),
        action: scrub(this.getAttribute('action')),
        method: this.method,
        fields: formFields(w, this),
      });
      return nativeSubmit.apply(this, arguments);
    };

    function onClick(e) {
      const entry = add('click', { target: e.target && e.target.tagName, el: describe(e.target), x: e.clientX, y: e.clientY });
      w.setTimeout(function () {
        try {
          entry.bellsAfter = bellInfo(w);
          const g = w.HB;
          if (g && typeof g === 'object') {
            const small = {};
            Object.keys(g).forEach(function (k) {
              const v = g[k];
              if (v === null || typeof v !== 'object' && typeof v !== 'function') small[k] = v;
              else if (Array.isArray(v) && v.length <= 16) small[k] = plain(v);
            });
            entry.hbAfter = small;
          }
        } catch (err) { /* page gone */ }
      }, 150);
    }
    d.addEventListener('click', onClick, true);

    cleanups.push(function () {
      try {
        d.removeEventListener('submit', onSubmit, true);
        d.removeEventListener('click', onClick, true);
        FP.submit = nativeSubmit;
        w.__hbHooked = false;
      } catch (e) { /* page gone */ }
    });
    hookNet(w, 'mainpane', null);
  }

  function onMainLoad() {
    const w = frameWin('mainpane');
    if (!w) return;
    let text = '';
    try {
      text = w.document.documentElement.outerHTML;
    } catch (e) { /* ignore */ }
    if (RELEVANT_URL.test(w.location.href) || RELEVANT_TEXT.test(text)) {
      add('page', fullSnapshot(w, 'load'));
    } else {
      add('page', { label: 'load (not relevant, URL only)', url: scrub(w.location.href), title: w.document.title });
    }
    hookMain(w);
  }

  function onCharLoad() {
    const w = frameWin('charpane');
    if (!w) return;
    let text = '';
    try {
      text = w.document.documentElement.outerHTML;
    } catch (e) { return; }
    if (RELEVANT_TEXT.test(text)) add('charpane', { url: scrub(w.location.href), html: scrub(text) });
  }

  const mainEl = frameEl('mainpane');
  if (!mainEl) {
    console.warn('[hbCap] No mainpane frame found. Open the game in its normal framed layout and paste again.');
    return;
  }
  mainEl.addEventListener('load', onMainLoad);
  cleanups.push(function () { mainEl.removeEventListener('load', onMainLoad); });

  const charEl = frameEl('charpane');
  if (charEl) {
    charEl.addEventListener('load', onCharLoad);
    cleanups.push(function () { charEl.removeEventListener('load', onCharLoad); });
  }

  const chatWin = frameWin('chatpane');
  if (chatWin) hookNet(chatWin, 'chatpane', /bell/i);

  const first = frameWin('mainpane');
  if (first) {
    add('page', fullSnapshot(first, 'at start'));
    hookMain(first);
  }
  onCharLoad();

  window.__hbCap = {
    active: true,
    log: log,
    mark: function (label) {
      add('mark', { label: String(label) });
    },
    snap: function (label) {
      const w = frameWin('mainpane');
      if (w) add('page', fullSnapshot(w, label || 'snap'));
    },
    snapCharpane: function () {
      const w = frameWin('charpane');
      if (w) add('charpane', { label: 'snap', url: scrub(w.location.href), html: scrub(w.document.documentElement.outerHTML) });
    },
    summary: function () {
      console.table(log.map(function (e) {
        return {
          seq: e.seq,
          t: e.t,
          kind: e.kind,
          what: e.label || e.url || (e.el && (e.el.id || e.el.cls || e.el.src)) || '',
          fields: e.fields ? e.fields.map(function (p) { return p.join('='); }).join('&') : '',
        };
      }));
    },
    json: function () {
      return JSON.stringify({ tool: 'hellsbells-recorder', saved: new Date().toISOString(), entries: log }, null, 1);
    },
    save: function (name) {
      const blob = new Blob([this.json()], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name || 'hellsbells-capture.json';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        URL.revokeObjectURL(a.href);
        a.remove();
      }, 1000);
    },
    stop: function () {
      cleanups.splice(0).forEach(function (fn) {
        try {
          fn();
        } catch (e) { /* ignore */ }
      });
      this.active = false;
      console.log('[hbCap] Stopped. The log is still in __hbCap.log; __hbCap.save() still works.');
    },
  };
  console.log('[hbCap] Recording. Steps: __hbCap.mark("..."), then save with __hbCap.save().');
})();
