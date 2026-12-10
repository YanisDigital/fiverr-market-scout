# Best freelancer for a specific task

Goal: end with **one** recommended seller, a runner-up, and an order plan, chosen from a pool that deliberately includes sellers with no reviews and no orders.

## 1. Brief

Get these from the user's message. Ask only for what is missing and changes the result, in one short question:
- **Deliverable and unit**: "static ad creatives", "Meta campaign setup + management days", "blog posts of ~1000 words".
- **Quantity** (10 creatives, 7 days of management) and the **maximum units per package** worth counting. Default 20: a 50-pack price says little about a 10-unit order.
- **Budget** (if any), **deadline**, **language** of communication or content, **niche or market** (e.g. real estate, Arabic-speaking audience).
- **Must-haves and exclusions** (source files, ad sizes 1:1/4:5/9:16, "setup only, no audit-only gigs").

If the user only says "cheapest", rank by price per unit but still run the profile and portfolio checks on the top candidates. Cheapest-and-useless is not an answer.

## 2. Exclusions

Decide these before collecting, and list them in the report:
- Gigs that do something adjacent to the request: an audit when setup was asked for, coaching or calls, pixel-only work, page creation only, organic "promotion" (followers, likes).
- Gigs selling ad accounts, Business Managers, verified profiles or "unbanned" accounts. They break Meta/TikTok/Google rules and put the buyer's business at risk. Never recommend them.
- For deliverable gigs: wrong format (video when static was asked for), wrong category (logo gigs in an ad-creative search).

## 3. Candidate pool: three sources, always

1. **Fiverr MCP.** 4–8 `find_freelancers` calls with different filters (budget bands, a few seller countries, languages, delivery 1 and 3 days, levels). Use them to find established sellers. Note that this source almost never returns sellers with 0 reviews.
2. **Search by relevance.** `collect_search.js` with 3–6 queries, `pagesRelevance` 3–5.
3. **Newest arrivals.** The same run with `pagesNewest` 3–8. This is where sellers with 0 reviews and 0 orders are. For a "newcomers only" request, use more newest pages (8–12) and set `maxSellerReviews: 0` in the later steps.

Merge sources by username. Sellers found through MCP but missing from the browser rows can be read with `read_gigs.js` by listing their gig paths in `CONFIG.paths` (get the slugs from `list_seller_gigs`).

## 4. Packages and price per unit

- Run `read_gigs.js`, filtering by title (`pick.titleInclude` / `titleExclude`). Set `unitWords` to the user's unit, for example `campaigns?`, `posts?`, `articles?|blogs?`, `designs?|creatives?|ads?|banners?`. Read 50–150 gigs: one per seller, cheapest first, from both samples.
- Then `fms.summarize({mode: 'rank', quantity: N, maxUnitsPerPackage: 20})`. Each row shows:
  - the best price per unit and its package;
  - all packages;
  - the cheapest way to get N units (it may mean two orders or two packages);
  - seller reviews and completed orders, level, country, join date, portfolio project count.
- Run it again with `maxOrders: 0` (or `maxSellerReviews: 0`) to get the newcomer ranking separately.
- Rows marked `field-only` or `(field N)` take their unit count from the package field, not the description. Open the description (`fms_details` → `packages[].desc`) or flag it as "confirm with the seller".
- Day-based units (management days): the "N days" in a package is often the **delivery time**, not management. Read the descriptions yourself for the top candidates.

## 5. Profile check (top 10–15)

For each candidate, use `get_seller_profile` (and `get_seller_reviews_summary` if the browser data is missing). Record:
- **focus**: does the profile and title match the task, or is the gig a side line (an SEO profile selling ads, a logo designer selling ad creatives)?
- languages and English level;
- response time (ignore 0 for sellers with no orders);
- level, country;
- **red flags**: sells accounts or Business Managers; claims 7–12 languages; generic copy-paste description; "minor, account run by parents"; the gig slug does not match its title (rename or reused gig).

## 6. Portfolio check (top 5–10)

Required for sellers with few or no reviews, and recommended for everyone. A high review count does not mean fit: in testing, a Level Two seller with 177 reviews and the cheapest price per creative turned out to show holiday greeting posts, not ads.

Follow `portfolio-review.md`. Look at 5 candidates per batch; give the user a one-line progress note between batches.

## 7. Scoring and the pick

Score each finalist 1–5 on:

| Criterion | What earns a 5 |
|---|---|
| **Fit** | Profile, gig and portfolio are about exactly this deliverable and ideally this niche |
| **Proof** | Real client work in the portfolio (named brands, real contacts, campaign series) and/or many relevant reviews |
| **Price** | Cost of the user's quantity among the lowest of the shortlist |
| **Communication** | Fluent English (or the user's language), clear package descriptions |
| **Risk** (inverted) | No red flags; unit counts stated in the description; reasonable delivery |

There is no fixed weighting. Explain the trade-off in words. For a first order with a newcomer, proof weighs most. For a repeat bulk order, price weighs more.

Pick **one**. Give the runner-up and say when the user should choose the runner-up instead (e.g. "if you need Arabic", "if you want reviews over price").

## 8. Order plan

- **Test order first** when the pick has few or no reviews: the cheapest package (often $5 for 1–3 units). This verifies brief handling, sizes and quality before the bigger package.
- **Custom offer**: new sellers often accept "N units for $X" via a message. Suggest a concrete number (around the cheapest combination from the ranking).
- **Agree in advance**: sizes and formats, who writes the text, number of revisions, source files, commercial use, delivery date.
- **Do not pay outside Fiverr**, and do not give account passwords. Use partner/role access for ad accounts.

## 9. Output

Use the "Best freelancer" template in `report-templates.md`, in the user's language; save it to `fiverr_best_<task>_<YYYY-MM-DD>.md` when the user asks or agrees (chat-first rule in SKILL.md). In chat, give:
- the pick with link and why;
- the cost of the user's quantity;
- the runner-up;
- the order plan;
- the 2–3 main risks.
