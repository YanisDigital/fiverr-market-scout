// fiverr-market-scout / summarize.js
//
// Turns what collect_search.js and read_gigs.js stored in this tab into short text
// lines you can read back through javascript_tool. Runs synchronously (no polling).
//
// Pasting this file once also installs  window.fms.summarize(options) , so later calls
// can be one line, e.g.  fms.summarize({sample: 'newest'})  or
// fms.summarize({mode: 'rank', quantity: 10, maxOrders: 0, offset: 12}) .
// The helper is lost when the tab navigates to another page; paste the file again then.
// The data itself (sessionStorage) survives navigation within the same tab.
//
// Modes:
//   'market' - price, level, review and country mix of the collected search rows,
//              for one sample at a time (relevance OR newest; never mix them silently)
//   'segments'   - sub-niches by title regex: gigs, sellers, prices, newcomers, and the
//                  share of gig reviews each one holds (where past orders went)
//   'visibility' - per query: sellers under 10 / with 0 reviews on the first results page,
//                  and how much of Newest arrivals is on topic (set titleInclude)
//   'leaders'    - one row per seller, most gig reviews first, with a "rev elsewhere?" hint;
//                  the list to check with list_seller_reviews (see references/demand-check.md)
//   'rank'   - sellers ranked by price per unit from the gig pages read by read_gigs.js,
//              plus the cheapest way to buy `quantity` units (one row per seller)
//   'links'  - same order and filters as 'rank', but prints "seller  gig-path" for links
//   'list'   - raw search rows (filtered), cheapest first, for a quick look
//
// Output is plain text without "=" or URL parameters: javascript_tool blocks output that
// looks like a query string or cookie, and cuts long results at ~1000 characters, so
// page through with offset / limit.

(() => {
  const CONFIG = {
    mode: 'market',          // 'market' | 'segments' | 'visibility' | 'leaders' | 'rank' | 'links' | 'list'
    sample: 'relevance',     // market/list/segments/leaders: 'relevance' | 'newest' | 'all'
    query: '',               // only rows found by this exact query; '' = all queries
    titleInclude: '',        // regex filter on gig title ('' = none); also "on topic" for visibility
    titleExclude: '',
    segments: null,          // segments: {name: 'regex', ...} or [['name', 'regex'], ...]
    topN: 48,                // visibility: size of the first results page
    quantity: 10,            // rank: units the user needs
    maxUnitsPerPackage: 20,  // rank: ignore packages with more units than this
    maxSellerReviews: null,  // rank/list/market: e.g. 0 = newcomers only
    maxOrders: null,         // rank: e.g. 0 = sellers with no completed orders
    offset: 0,
    limit: 12,
    maxChars: 950,
  };

  function summarize(opts) {
    const C = Object.assign({}, CONFIG, opts || {});
    const load = (k, d) => { try { return JSON.parse(sessionStorage.getItem(k)) || d; } catch (e) { return d; } };
    const gigs = Object.values(load('fms_gigs', {}));
    const meta = load('fms_meta', { totals: {} });
    const details = load('fms_details', {});
    const clean = s => String(s == null ? '' : s).replace(/[^\w $.,+():\/|%-]/g, ' ').replace(/\s+/g, ' ').trim();
    const inc = C.titleInclude ? new RegExp(C.titleInclude, 'i') : null;
    const exc = C.titleExclude ? new RegExp(C.titleExclude, 'i') : null;
    const titleOk = t => (!inc || inc.test(t || '')) && !(exc && exc.test(t || ''));
    const q = (arr, p) => { if (!arr.length) return null; const s = arr.slice().sort((a, b) => a - b); const i = (s.length - 1) * p; const lo = Math.floor(i), hi = Math.ceil(i); return +(s[lo] + (s[hi] - s[lo]) * (i - lo)).toFixed(1); };
    const pct = (a, b) => b ? Math.round(100 * a / b) + '%' : 'n/a';
    const lvName = lv => ({ level_one_seller: 'L1', level_two_seller: 'L2', top_rated_seller: 'Top', new: 'New', '': 'New' }[lv] || lv || 'New');
    const revBucket = n => n == null ? 'unknown' : n === 0 ? '0' : n < 10 ? '1-9' : n < 100 ? '10-99' : '100+';

    function out(lines) {
      const page = lines.slice(C.offset, C.offset + C.limit);
      let text = '', shown = 0;
      for (const l of page) { if ((text + l).length > C.maxChars) break; text += l + '\n'; shown++; }
      const next = C.offset + shown;
      if (next < lines.length) text += '[more: offset ' + next + ' of ' + lines.length + ']';
      return text;
    }
    function sampleRows() {
      return gigs.filter(g => (C.sample === 'all' || (C.sample === 'relevance' ? g.r != null : g.nw))
        && (!C.query || (g.q || []).includes(C.query)) && titleOk(g.t)
        && (C.maxSellerReviews == null || (g.sr != null && g.sr <= C.maxSellerReviews)));
    }

    if (C.mode === 'market') {
      const rows = sampleRows();
      if (!rows.length) return 'no rows for this sample: run collect_search.js first or loosen filters';
      const sellers = {};
      rows.forEach(g => { if (!sellers[g.u] || g.p < sellers[g.u].p) sellers[g.u] = g; });
      const S = Object.values(sellers);
      const prices = rows.map(g => g.p).filter(p => p > 0);
      const lines = [];
      lines.push('sample ' + C.sample + (C.query ? ' (' + clean(C.query) + ')' : '') + ': gigs ' + rows.length + ', sellers ' + S.length + (C.titleInclude || C.titleExclude ? ' (title filtered)' : ''));
      if (C.titleInclude || C.titleExclude) lines.push('rows in this sample before the title filter: ' + gigs.filter(g => C.sample === 'all' || (C.sample === 'relevance' ? g.r != null : g.nw)).length);
      if (C.sample === 'newest' && !C.titleInclude) lines.push('WARNING newest is loosely matched: set titleInclude, or most rows are other services');
      lines.push('starting price $ per gig: min ' + q(prices, 0) + ' p25 ' + q(prices, .25) + ' median ' + q(prices, .5) + ' p75 ' + q(prices, .75) + ' p90 ' + q(prices, .9) + ' max ' + q(prices, 1) + '; at $5 ' + pct(prices.filter(p => p <= 5).length, prices.length));
      const byLv = {}; S.forEach(g => { const k = (g.pro ? 'Pro ' : '') + lvName(g.lv); (byLv[k] = byLv[k] || []).push(g.p); });
      lines.push('seller levels: ' + Object.entries(byLv).sort((a, b) => b[1].length - a[1].length).map(([k, v]) => k + ' ' + pct(v.length, S.length) + ' (median $' + q(v, .5) + ')').join(', '));
      const byRev = {}; S.forEach(g => { const k = revBucket(g.sr); (byRev[k] = byRev[k] || []).push(g.p); });
      lines.push('seller reviews: ' + ['0', '1-9', '10-99', '100+', 'unknown'].filter(k => byRev[k]).map(k => k + ' ' + pct(byRev[k].length, S.length) + ' (median $' + q(byRev[k], .5) + ')').join(', '));
      const cc = {}; S.forEach(g => { cc[g.c || '?'] = (cc[g.c || '?'] || 0) + 1; });
      lines.push('countries: ' + Object.entries(cc).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => k + ' ' + pct(v, S.length)).join(', '));
      const days = rows.map(g => g.d).filter(d => d > 0);
      lines.push('delivery days of the cheapest package: median ' + q(days, .5) + ', 1 day ' + pct(days.filter(d => d <= 1).length, days.length));
      if (C.sample !== 'newest') {
        const top = rows.filter(g => g.r != null && g.r <= 48);
        lines.push('first results page (rank 1-48 in any query): gigs ' + top.length + ', sellers with 0 reviews ' + pct(top.filter(g => g.sr === 0).length, top.length) + ', with 100+ reviews ' + pct(top.filter(g => g.sr >= 100).length, top.length));
      }
      const revs = S.map(g => g.sr || 0).sort((a, b) => b - a), tot = revs.reduce((a, b) => a + b, 0);
      const k10 = Math.max(1, Math.round(S.length / 10));
      lines.push('review concentration: top 10% of sellers hold ' + pct(revs.slice(0, k10).reduce((a, b) => a + b, 0), tot) + ' of ' + tot + ' seller reviews');
      return out(lines);
    }

    if (C.mode === 'segments') {
      // Split the (title-filtered) sample into sub-niches by title regex. A gig can fall
      // into several segments; gigs matching none go to "other".
      const rows = sampleRows();
      if (!rows.length) return 'no rows for this sample';
      const segs = Array.isArray(C.segments) ? C.segments : Object.entries(C.segments || {});
      if (!segs.length) return 'pass segments, e.g. {payments: "pay|stripe|subscri", crypto: "crypto|token"}';
      const allGr = rows.reduce((a, g) => a + (g.gr || 0), 0);
      const groups = segs.map(([name, re]) => [name, rows.filter(g => new RegExp(re, 'i').test(g.t || ''))]);
      const matched = new Set(); groups.forEach(([, gs]) => gs.forEach(g => matched.add(g.id)));
      groups.push(['other', rows.filter(g => !matched.has(g.id))]);
      const lines = ['segments of ' + rows.length + ' gigs (sample ' + C.sample + '), gig reviews total ' + allGr + '. cols: gigs/sellers | start p25/50/75 | 0-rev sellers | sellers under 10 rev | gig reviews (share) | top seller (gig rev)'];
      groups.sort((a, b) => b[1].reduce((s, g) => s + (g.gr || 0), 0) - a[1].reduce((s, g) => s + (g.gr || 0), 0));
      groups.forEach(([name, gs]) => {
        if (!gs.length) { lines.push(clean(name) + ': none'); return; }
        const by = {}; gs.forEach(g => { if (!by[g.u] || (g.gr || 0) > (by[g.u].gr || 0)) by[g.u] = g; });
        const S = Object.values(by), pr = gs.map(g => g.p).filter(p => p > 0), gr = gs.reduce((a, g) => a + (g.gr || 0), 0);
        const top = S.slice().sort((a, b) => (b.gr || 0) - (a.gr || 0))[0];
        lines.push(clean(name) + ': ' + gs.length + '/' + S.length + ' | $' + q(pr, .25) + '/' + q(pr, .5) + '/' + q(pr, .75)
          + ' | ' + pct(S.filter(g => !g.sr).length, S.length) + ' | ' + S.filter(g => (g.sr || 0) < 10).length
          + ' | ' + gr + ' (' + pct(gr, allGr) + ') | ' + clean(top.u) + ' ' + (top.gr || 0));
      });
      return out(lines);
    }

    if (C.mode === 'visibility') {
      // Per query: who a buyer sees on the first results page, and how on-topic Newest is.
      // titleInclude/titleExclude define "on topic"; the first page is ranks 1..topN.
      const qs = C.query ? [C.query] : (meta.queries || []);
      const lines = ['per query: first page (ranks 1-' + C.topN + ') gigs, on-topic, sellers under 10 rev, with 0 rev | newest rows, on-topic, on-topic sellers with 0 rev'];
      qs.forEach(qq => {
        const rankIn = g => (g.rq && g.rq[qq] != null) ? g.rq[qq] : ((g.q || []).length === 1 && g.q[0] === qq ? g.r : null);
        const top = gigs.filter(g => { const r = rankIn(g); return r != null && r <= C.topN; });
        const on = top.filter(g => titleOk(g.t));
        const by = {}; on.forEach(g => { by[g.u] = g; }); const S = Object.values(by);
        const nw = gigs.filter(g => g.nw && (g.nq ? g.nq.includes(qq) : (g.q || []).includes(qq)));
        const nwOn = nw.filter(g => titleOk(g.t)); const nb = {}; nwOn.forEach(g => { nb[g.u] = g; }); const NS = Object.values(nb);
        lines.push(clean(qq) + ': ' + top.length + ', ' + on.length + ', ' + S.filter(g => (g.sr || 0) < 10).length + ', ' + S.filter(g => !g.sr).length
          + ' | ' + nw.length + ', ' + nwOn.length + ', ' + NS.filter(g => !g.sr).length);
      });
      return out(lines);
    }

    if (C.mode === 'leaders') {
      // One row per seller, most reviews on the gig first: the input for the demand check.
      // "rev elsewhere?" = the seller has far more reviews than this gig: they come from the
      // seller's other gigs or from this gig before a rename. Not a verdict; read review texts.
      const rows = sampleRows();
      const by = {}; rows.forEach(g => { if (!by[g.u] || (g.gr || 0) > (by[g.u].gr || 0)) by[g.u] = g; });
      const S = Object.values(by).sort((a, b) => (b.gr || 0) - (a.gr || 0) || (b.sr || 0) - (a.sr || 0));
      return out(S.map((g, i) => (i + 1) + '. ' + clean(g.u) + ' ' + clean(g.c) + ' ' + lvName(g.lv) + ' $' + g.p + ' | gig rev ' + (g.gr == null ? '?' : g.gr) + ' seller rev ' + (g.sr == null ? '?' : g.sr)
        + ((g.sr || 0) >= 3 * (g.gr || 0) + 20 ? ' rev elsewhere?' : '') + (g.r != null ? ' | rank ' + g.r : ' | newest only') + ' | ' + clean(g.t).slice(0, 50)));
    }

    if (C.mode === 'list') {
      const rows = sampleRows().sort((a, b) => a.p - b.p);
      return out(rows.map((g, i) => (i + 1) + '. ' + clean(g.u) + ' $' + g.p + ' | rev ' + (g.sr == null ? '?' : g.sr) + ' | ' + lvName(g.lv) + ' ' + clean(g.c) + (g.r != null ? ' | rank ' + g.r : '') + (g.nw ? ' | newest' : '') + ' | ' + clean(g.t).slice(0, 60)));
    }

    // rank / links
    function cheapestFor(pk, need) {
      // fewest dollars to get at least `need` units by buying packages (repeat orders allowed)
      const dp = new Array(need + 1).fill(Infinity); dp[0] = 0;
      for (let i = 1; i <= need; i++) for (const p of pk) dp[i] = Math.min(dp[i], dp[Math.max(0, i - p.units)] + p.price);
      return isFinite(dp[need]) ? +dp[need].toFixed(2) : null;
    }
    const bySearch = {}; gigs.forEach(g => { bySearch[(g.path || '').replace(/^\//, '')] = g; });
    const rows = [];
    Object.entries(details).forEach(([path, d]) => {
      if (d.err || !d.packages) return;
      const g = bySearch[path] || {};
      if (!titleOk(d.title || g.t)) return;
      const sr = d.reviews != null ? d.reviews : g.sr;
      if (C.maxSellerReviews != null && !(sr != null && sr <= C.maxSellerReviews)) return;
      if (C.maxOrders != null && !(d.orders != null && d.orders <= C.maxOrders)) return;
      const pk = d.packages.filter(p => p.units > 0 && p.units <= C.maxUnitsPerPackage && p.price > 0);
      if (!pk.length) return;
      const best = pk.reduce((a, b) => (b.price / b.units < a.price / a.units ? b : a));
      rows.push({ path, u: d.u, per: best.price / best.units, best, d, g, sr, cost: cheapestFor(pk, C.quantity) });
    });
    const bestPerSeller = {};
    rows.forEach(r => { if (!bestPerSeller[r.u] || r.per < bestPerSeller[r.u].per) bestPerSeller[r.u] = r; });
    const ranked = Object.values(bestPerSeller).sort((a, b) => a.per - b.per || (a.cost || 1e9) - (b.cost || 1e9));
    if (!ranked.length) return 'no ranked rows: run read_gigs.js first, or no package states a unit count (check maxUnitsPerPackage and unitWords)';
    if (C.mode === 'links') return out(ranked.map((r, i) => (i + 1) + '. ' + clean(r.u) + '  ' + clean(r.path)));
    return out(ranked.map((r, i) => {
      const all = r.d.packages.map(p => '$' + p.price + '/' + (p.units || '?') + (p.unitsText && p.unitsField && p.unitsText !== p.unitsField ? '(field ' + p.unitsField + ')' : '')).join(' ');
      return (i + 1) + '. ' + clean(r.u) + ' $' + r.per.toFixed(2) + '/unit [' + clean(r.best.name).slice(0, 14) + ' $' + r.best.price + '/' + r.best.units + (r.best.unitsText ? '' : ' field-only') + '] all ' + all
        + ' | ' + C.quantity + ' units $' + (r.cost == null ? 'n/a' : r.cost)
        + ' | rev ' + (r.sr == null ? '?' : r.sr) + ' ord ' + (r.d.orders == null ? '?' : r.d.orders) + ' | ' + (r.g.lv === undefined ? '?' : lvName(r.g.lv)) + ' ' + clean(r.g.c || '')
        + ' | joined ' + (r.d.joined || '?') + ' | portfolio ' + (r.d.portfolio == null ? '?' : r.d.portfolio);
    }));
  }

  window.fms = window.fms || {};
  window.fms.summarize = summarize;
  return summarize(CONFIG);
})()
