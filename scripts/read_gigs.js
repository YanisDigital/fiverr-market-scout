// fiverr-market-scout / read_gigs.js
//
// Opens gig pages in the background (fetch, no navigation) and stores, per gig:
// all packages (price, units, delivery days, description start), the seller's completed
// orders, seller review count, account creation date and number of portfolio projects.
// Results go to sessionStorage key "fms_details" (keyed by "seller/gig-slug").
//
// How to use:
//   1. Run collect_search.js first in the same tab (it fills "fms_gigs"),
//      or list gig paths yourself in CONFIG.paths.
//   2. Edit CONFIG, paste the whole file as the javascript_tool text. It returns
//      "started"; poll  window.__fms  every ~10 s until it starts with "read done".
//   Pasting the file also installs  window.fms.read(options)  for one-line reruns,
//   e.g.  fms.read({pick: {sample: 'newest', maxSellerReviews: 0, limit: 80}})
//   (pick is replaced as a whole, so repeat the pick fields you need).
//
// Privacy: a gig page also carries data about the logged-in viewer (their username,
// email and their own "ordersCompleted"). This script reads only the seller keys
// listed below and never touches the viewer block. Keep it that way if you edit it.

(() => {
  const CONFIG = {
    paths: [],               // e.g. ['someseller/design-facebook-ad-creatives']; empty = pick from fms_gigs
    pick: {
      titleInclude: 'ad|ads|creative|banner',   // regex on the gig title (case-insensitive); '' = all
      titleExclude: 'video|ugc|reel|animation|logo|website|landing',
      maxSellerReviews: null,  // e.g. 0 = only sellers with no reviews; null = any
      sample: 'all',           // 'relevance' | 'newest' | 'all'
      onePerSeller: true,      // keep each seller's cheapest matching gig
      limit: 150,              // gig pages to read in this run
    },
    // Words that count as a deliverable unit when a package says "3 ad creatives", "10 posts", ...
    unitWords: 'creatives?|ads?|designs?|banners?|images?|posts?|variations?|graphics|concepts|posters?|carousels?',
    delayMs: 400,
    skipAlreadyRead: true,
  };

  function read(opts) {
    const C = Object.assign({}, CONFIG, opts || {});
    const P = Object.assign({}, CONFIG.pick, (opts && opts.pick) || {});
    if (window.__fmsRunning) return 'already running: ' + window.__fms;
    const load = (k, d) => { try { return JSON.parse(sessionStorage.getItem(k)) || d; } catch (e) { return d; } };
    const gigs = load('fms_gigs', {});
    const details = load('fms_details', {});

    let paths = (C.paths || []).slice();
    if (!paths.length) {
      const inc = P.titleInclude ? new RegExp(P.titleInclude, 'i') : null;
      const exc = P.titleExclude ? new RegExp(P.titleExclude, 'i') : null;
      let rows = Object.values(gigs).filter(g => g.path
        && (!inc || inc.test(g.t)) && !(exc && exc.test(g.t))
        && (P.maxSellerReviews == null || (g.sr != null && g.sr <= P.maxSellerReviews))
        && (P.sample === 'all' || (P.sample === 'relevance' ? g.r != null : g.nw)));
      if (P.onePerSeller) {
        const best = {};
        rows.forEach(g => { if (!best[g.u] || g.p < best[g.u].p) best[g.u] = g; });
        rows = Object.values(best);
      }
      paths = rows.sort((a, b) => a.p - b.p).map(g => g.path);
    }
    paths = paths.map(p => String(p).replace(/^https?:\/\/[^/]+/, '').replace(/^\/+/, '').split(/[?#]/)[0])
      // only "seller/gig-slug" on fiverr.com itself: no other hosts, no "..", no extra path parts
      .filter(p => /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.%-]+$/.test(p) && !p.includes('..'));
    if (C.skipAlreadyRead) paths = paths.filter(p => !details[p]);
    paths = paths.slice(0, P.limit);
    if (!paths.length) return 'nothing to read (all already read, or check pick filters / run collect_search.js first)';

    const unitRe = new RegExp('(\\d{1,3})\\s*(?:x\\s*)?(?:[a-z-]+\\s+){0,3}?(?:' + C.unitWords + ')\\b', 'i');
    function grabArray(h, key) {
      const i = h.indexOf(key);
      if (i < 0) return null;
      const s = h.indexOf('[', i + key.length - 1);
      let d = 0, e = s;
      for (; e < h.length; e++) { const c = h[e]; if (c === '[') d++; else if (c === ']') { d--; if (d === 0) break; } }
      try { return JSON.parse(h.slice(s, e + 1)); } catch (err) { return null; }
    }
    const num = (h, k) => { const m = h.match(new RegExp('"' + k + '"\\s*:\\s*(\\d+)')); return m ? +m[1] : null; };
    const sleep = ms => new Promise(r => setTimeout(r, ms));

    window.__fmsRunning = true;
    window.__fms = 'read: starting ' + paths.length + ' gigs';
    (async () => {
      let n = 0, blocked = false;
      try {
        for (const path of paths) {
          let h = '';
          try { h = await (await fetch('/' + path, { credentials: 'include' })).text(); } catch (e) { h = ''; }
          n++;
          const pk = grabArray(h, '"packageList":');
          if (!pk) {
            if (!h || /px-captcha|perimeterx|captcha/i.test(h)) {
              blocked = true;
              window.__fms = 'read BLOCKED at gig ' + n + '. Stop and tell the user; do not retry or bypass.';
              break;
            }
            details[path] = { u: path.split('/')[0], err: 'no packages (gig removed, paused or not a gig page)' };
            continue;
          }
          const packages = pk.map(p => {
            const text = (p.title || '') + ' ' + (p.description || '');
            const m = text.match(unitRe);
            const f = (p.features || []).find(x => /^number_of_/.test(x.name || '') && x.included && +x.value > 0);
            const fromText = m ? +m[1] : null, fromField = f ? +f.value : null;
            return {
              name: p.title || '', price: p.price / 100,
              units: fromText || fromField, unitsText: fromText, unitsField: fromField,
              days: p.duration || null,
              desc: String(p.description || '').slice(0, 140),
            };
          });
          const title = ((h.match(/<title>([^<]{0,200})/) || [])[1] || '').replace(/\s*\|\s*Fiverr.*$/, '').replace(/\s+by\s+\S+$/, '');
          const joined = num(h, 'joinedAt');
          details[path] = {
            u: path.split('/')[0], title, packages,
            orders: num(h, 'completedOrdersCount'),   // seller's completed orders ("ordersCompleted" is the VIEWER's, never use it)
            reviews: num(h, 'ratingsCount'),          // first ratingsCount on the page = seller-level review count
            joined: joined ? new Date(joined * 1000).toISOString().slice(0, 10) : null,   // account creation, not first sale
            portfolio: num(h, 'projectsCount'),       // portfolio projects on the profile
          };
          if (n % 5 === 0) sessionStorage.setItem('fms_details', JSON.stringify(details));
          window.__fms = 'read: ' + n + '/' + paths.length;
          await sleep(C.delayMs);
        }
      } finally {
        sessionStorage.setItem('fms_details', JSON.stringify(details));
        if (!blocked) window.__fms = 'read done: ' + n + ' gigs, ' + Object.keys(details).length + ' read in this tab';
        window.__fmsRunning = false;
      }
    })();
    return 'started';
  }

  window.fms = window.fms || {};
  window.fms.read = read;
  return read(CONFIG);
})()
