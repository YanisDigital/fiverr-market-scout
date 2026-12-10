// fiverr-market-scout / collect_search.js
//
// Sweeps Fiverr search result pages in the background and stores one row per gig
// in sessionStorage (key "fms_gigs"), plus per-query result counts (key "fms_meta").
//
// How to use:
//   1. Open any https://www.fiverr.com/ page in the browser tab you will keep using
//      (sessionStorage lives per tab, so stay in this tab for the whole run).
//   2. Edit CONFIG below, then paste the whole file as the javascript_tool text.
//   3. It returns "started" at once. Poll progress with the expression  window.__fms
//      (wait ~10 s between polls). Done when it starts with "collect done".
//   Pasting the file also installs  window.fms.collect(options)  for one-line reruns,
//   e.g.  fms.collect({queries: ['meta ads'], pagesNewest: 5})  (lost on navigation).
//
// Two samples are collected and kept apart in each row:
//   r  (relevance) = Fiverr's default order, what a buyer sees first; r = best rank
//   nw (newest)    = "Newest arrivals" (sort=newest only works together with filter=new);
//                    this is where sellers with 0 reviews actually show up. It is matched
//                    loosely: most newest rows are from neighbouring services and the same
//                    gigs repeat across queries, so always filter it by title before use.
//   rq             = best rank per query ({query: rank}); nq = queries whose newest pages had it.
//
// Speed: about 5-6 s per page in practice (fetch + delay), so 60 pages take ~6 minutes.
// Do the MCP review checks while it runs.
//
// Only public seller/gig fields from the search JSON are stored. Nothing about the
// logged-in viewer is read.

(() => {
  const CONFIG = {
    queries: ['facebook ads setup', 'meta ads campaign'],
    pagesRelevance: 3,   // pages per query in Fiverr's default (relevance) order; 48 gigs per page
    pagesNewest: 3,      // pages per query sorted by Newest arrivals
    maxPages: 120,       // hard cap per run; keep the load on Fiverr modest
    delayMs: 400,        // pause between requests
    reset: false,        // true = forget rows (and gig details) from earlier runs in this tab
  };

  function collect(opts) {
    const C = Object.assign({}, CONFIG, opts || {});
    if (window.__fmsRunning) return 'already running: ' + window.__fms;

    const load = (k, d) => { try { return JSON.parse(sessionStorage.getItem(k)) || d; } catch (e) { return d; } };
    if (C.reset) ['fms_gigs', 'fms_meta', 'fms_details'].forEach(k => sessionStorage.removeItem(k));
    const gigs = load('fms_gigs', {});
    const meta = load('fms_meta', { queries: [], totals: {}, pages: 0, blocked: false, started: '' });
    meta.blocked = false;

    const jobs = [];
    for (const q of C.queries) {
      const base = '/search/gigs?query=' + encodeURIComponent(q) + '&search_in=everywhere';
      for (let p = 1; p <= C.pagesRelevance; p++) jobs.push({ q, sort: 'r', p, url: base + '&source=pagination&page=' + p });
      for (let p = 1; p <= C.pagesNewest; p++) jobs.push({ q, sort: 'n', p, url: base + '&source=sorting_by&sort=newest&filter=new&page=' + p });
    }
    const todo = jobs.slice(0, C.maxPages);

    function grabArray(h, key) {
      const i = h.indexOf(key);
      if (i < 0) return null;
      const s = h.indexOf('[', i + key.length - 1);
      let d = 0, e = s;
      for (; e < h.length; e++) { const c = h[e]; if (c === '[') d++; else if (c === ']') { d--; if (d === 0) break; } }
      try { return JSON.parse(h.slice(s, e + 1)); } catch (err) { return null; }
    }
    const sleep = ms => new Promise(r => setTimeout(r, ms));

    window.__fmsRunning = true;
    window.__fms = 'collect: starting ' + todo.length + ' pages';
    meta.started = meta.started || new Date().toISOString().slice(0, 10);

    (async () => {
      let done = 0, skip = '';
      try {
        for (const j of todo) {
          const key = j.q + '|' + j.sort;
          if (skip === key) continue;            // this query/sort ran out of results
          let h = '';
          try { h = await (await fetch(j.url, { credentials: 'include' })).text(); } catch (e) { h = ''; }
          done++;
          const list = grabArray(h, '"listings":[{"gigs":');
          if (!list) {
            if (!h || /px-captcha|perimeterx|captcha/i.test(h)) {
              meta.blocked = true;
              window.__fms = 'collect BLOCKED at page ' + done + ' (' + j.q + '). Stop and tell the user; do not retry or bypass.';
              break;
            }
            skip = key;                           // past the last page
            continue;
          }
          if (j.p === 1 && j.sort === 'r') {
            const m = h.match(/"pagination":\{[^}]*"total":(\d+)/);
            if (m) meta.totals[j.q] = +m[1];
          }
          list.forEach((g, pos) => {
            const id = String(g.gig_id || g.gigId);
            const rank = (j.p - 1) * 48 + pos + 1;
            const row = gigs[id] || {
              id, u: g.seller_name, path: String(g.gig_url || '').split('?')[0], t: g.title,
              p: g.price_i, c: g.seller_country, lv: g.seller_level || 'new', pro: !!g.is_pro,
              sr: g.seller_rating ? g.seller_rating.count : null,   // seller-level review count
              ss: g.seller_rating ? g.seller_rating.score : null,
              gr: g.buying_review_rating_count,                       // this gig's review count (what the card shows)
              d: g.packages && g.packages.recommended ? g.packages.recommended.duration : null,
              cat: g.category_id, sc: g.sub_category_id, r: null, nw: false, q: [], rq: {}, nq: [],
            };
            row.rq = row.rq || {}; row.nq = row.nq || [];
            if (j.sort === 'r') {
              row.r = row.r == null ? rank : Math.min(row.r, rank);
              row.rq[j.q] = Math.min(row.rq[j.q] || 1e9, rank);   // best rank within this query
            } else {
              row.nw = true;
              if (!row.nq.includes(j.q)) row.nq.push(j.q);        // queries whose newest pages showed it
            }
            if (!row.q.includes(j.q)) row.q.push(j.q);
            gigs[id] = row;
          });
          meta.pages += 1;
          if (!meta.queries.includes(j.q)) meta.queries.push(j.q);
          sessionStorage.setItem('fms_gigs', JSON.stringify(gigs));
          sessionStorage.setItem('fms_meta', JSON.stringify(meta));
          window.__fms = 'collect: pages ' + done + '/' + todo.length + ', gigs ' + Object.keys(gigs).length;
          await sleep(C.delayMs);
        }
      } finally {
        sessionStorage.setItem('fms_gigs', JSON.stringify(gigs));
        sessionStorage.setItem('fms_meta', JSON.stringify(meta));
        if (!meta.blocked) window.__fms = 'collect done: pages ' + done + ', gigs ' + Object.keys(gigs).length;
        window.__fmsRunning = false;
      }
    })();
    return 'started';
  }

  window.fms = window.fms || {};
  window.fms.collect = collect;
  return collect(CONFIG);
})()
