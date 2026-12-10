# Demand check and niche choice (seller side)

Use this when the user asks whether a service is in demand on Fiverr, whether a niche is alive or dying, which sub-niche to build a gig or case study for, or where a new seller can get a first order. In practice this is the most frequent request, more frequent than price questions.

Fiverr publishes no order counts. The method combines three signals, each weak alone:
1. **Where past orders went**: gig review counts by sub-niche (`segments`).
2. **Whether orders are still coming**: the dates of recent reviews of the leaders (`list_seller_reviews`).
3. **Whether a newcomer is seen**: sellers with few reviews on the first results page (`visibility`).

## 1. Collect and segment

1. Query map: 6–14 short queries covering the niche and its variants (see `niche-map.md`). For "which niche overall" questions, 2–3 queries per candidate niche.
2. `collect_search.js` with `pagesRelevance: 3`, `pagesNewest: 1–2`. Expect about 5–6 s per page; start the leader review checks (step 3) as soon as the first queries are in.
3. Paste `summarize.js`. Look at `mode: 'list'` for both samples, then set `titleInclude` to the niche's core words. **Newest arrivals is loosely matched**: in a December 2026 run on Claude queries, 437 unique gigs came back for 12 queries and only 0–13% of them per query matched the query words. Without `titleInclude`, newcomer shares from Newest describe neighbouring services.
4. `fms.summarize({mode: 'segments', sample: 'all', titleInclude: ..., segments: {...}})` with 5–10 title regexes for sub-niches (examples in `niche-map.md`). Read the "gig reviews (share)" column as "where past orders went", not as current demand.
5. `fms.summarize({mode: 'visibility', titleInclude: ...})` for every query. "Sellers under 10 reviews on the first page" is the best single measure of how open a query is to a new gig. Compare queries: in December 2026, "claude cowork" and "claude ai setup" showed 24–27 such sellers out of 48, AI chatbots 6 of 69, voice agents 5 of 57.

## 2. Pick the leaders to check

`fms.summarize({mode: 'leaders', sample: 'relevance', titleInclude: ...})`, then for each important segment a run with that segment's regex as `titleInclude`. Take 5–10 sellers per niche: the top by gig reviews, plus 2–3 fast-rising small sellers (10–40 gig reviews, high rank).

Rows marked `rev elsewhere?` have far more seller reviews than gig reviews. The extra reviews come from the seller's other gigs or from this gig before a rename, so the seller total is not evidence for this niche. It is only a hint: a multi-gig seller in the same niche gets the mark too (in a December 2026 check, the fastest-growing payment-bot seller had it). Decide from the review texts.

## 3. Check each leader's reviews

`list_seller_reviews` with `sort_by: recent`. **Start with `limit: 10`**: review payloads are long and eat context.
- If the 10th review is older than 90 days, the seller is dormant; stop there.
- If it is within the last 30 days, fetch `limit: 30–50` to count properly.

For each seller, record:

| Field | How |
|---|---|
| Reviews in the last 30 / 90 days | Count by `created_at` against today's date |
| Unique buyers in 90 days | Distinct `reviewer_username` |
| Max reviews from one buyer | One buyer leaving 5–12 reviews is a retainer client, not market demand |
| On-topic share | Reviews whose text mentions the niche (the tool, the deliverable) vs. other work |
| Buyer countries | Rough market geography |
| Verdict | active / slowing / dormant / renamed / suspicious |

## 4. Red flags (do not count these as niche demand)

- **Renamed gig.** The old reviews describe another service (websites, CRM, coding tutoring, writing), and only the last few match the new title. This was the most common trap in December 2026 runs: most AI and Claude "leaders" with hundreds of reviews were renamed accounts.
- **One buyer, many reviews.** A seller whose 90-day count is mostly one or two buyers has a client, not a market.
- **Bursts.** Several near-identical short reviews within days, from pattern-named accounts in one country, on a seller who was quiet before.
- **Generated review texts.** Long, generic, evenly structured praise with no detail of the task, repeated in the same shape across buyers.
- **Off-topic review content on an on-topic gig**: `list_seller_reviews` is per seller, not per gig. Judge by the text.

Mark these in the table and exclude them from the niche totals.

## 5. Read the result

Per niche or segment, report:
- **Fresh demand floor**: the sum of on-topic reviews in the last 30 days over the checked leaders (after red-flag exclusions), plus the number of sellers who share it. "About 30 on-topic reviews in 30 days, 80% of them at four sellers" is the kind of statement to make.
- **Trend**: the 30-day count against a third of the 90-day count. Clearly lower = slowing; clearly higher = growing. Name the sellers behind it.
- **Openness**: visibility numbers per query.
- **Price to enter**: segment p25/median of starting prices.

For "which niche" questions, rank candidates in one table:

| Niche | Fresh demand (on-topic reviews 30 d, checked leaders) | Sellers sharing it | Under-10-review sellers on page 1 | Entry price (median) | Verdict |
|---|---|---|---|---|---|

The verdict balances demand against openness: a niche with modest demand spread over many sellers and a page 1 open to newcomers beats a bigger niche held by 3 incumbents. Say which signal decided it.

To test a hypothesis such as "demand dropped sharply", compare the leaders' 30-day counts with their 31–90-day rate, and say how many leaders are slowing vs. growing. One slowing leader is not a market trend.

## 6. Caveats, always

- Reviews are a floor on orders: many buyers leave none, and gig-level counts lag.
- `list_seller_reviews` covers the whole seller, not one gig.
- Leaders were chosen from Fiverr's ranking, so small sellers who sell without ranking are missed.
- Snapshot date. Seasonality (December, summer) moves review counts.
