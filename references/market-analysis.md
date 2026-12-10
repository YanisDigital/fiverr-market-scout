# Market analysis: buyer mode and seller mode

Both modes use the same data. They differ in the question they answer and in what you put first in the report.

- **Buyer mode** answers: what does this service cost, what does "cheap but reliable" cost, and which sellers are the value options, newcomers included.
- **Seller mode** answers: how crowded is this service, how do established sellers price it compared with newcomers, how hard is it for a new gig to be seen, and where a new seller could enter.

Fiverr does not publish orders or demand. Everything below is about **supply** (gigs, sellers, prices, reviews). Reviews are a lagging, partial proxy for past orders. Say this in every report.

## 1. Query map

Build 4–10 search queries for the service. Use `niche-map.md` (marketing, bots and automation, AI/LLM, video and other niches). Mix:
- the plain service name buyers type ("facebook ads", "logo design");
- 2–4 specific variants ("meta ads campaign setup", "facebook ad creatives");
- for seller mode, one adjacent service, to compare crowding.

Keep queries short (2–4 words). Fiverr search matches loosely, so long queries do not narrow the results much.

Show the map to the user in one line and continue. Do not wait for approval when the map is obvious.

## 2. Collect two samples

Run `scripts/collect_search.js` with the query list. Suggested sizes:

| Run | pagesRelevance | pagesNewest | Pages |
|---|---|---|---|
| Quick (1–2 queries) | 3 | 3 | 6–12 |
| Normal (4–6 queries) | 3–5 | 3–5 | 24–60 |
| Deep (up to 10 queries) | 5 | 5 | ≤ 100 |

The two samples answer different questions, so **never pool them silently**:
- **Relevance** = the market as a buyer sees it. Use it for price levels, the level mix and "how visible are newcomers".
- **Newest** = recently published gigs. Most of their sellers have 0 reviews. Use it for the newcomer segment: their prices, countries and offers.

A gig can be in both samples; the row records both (`r` = best relevance rank, `nw` = seen in newest).

**Why both are needed:** in a test on TikTok Ads setup (2 queries, 2 pages each), sellers with 0 reviews were 1% of the relevance sample and 86% of the newest sample. A relevance-only analysis would conclude that newcomers do not exist.

**But filter Newest by title first.** Newest arrivals (`filter=new`) matches loosely: it returns recently published gigs from the whole neighbourhood of the query, and the same gigs repeat across queries. In a December 2026 run on 12 Claude/AI-training queries, only 0–13% of each query's newest rows contained the query words. Set `titleInclude` to the service's core words before reading any newest statistic; `market` mode warns when you do not.

## 3. Summarize

Run `scripts/summarize.js`, then call `fms.summarize({...})` for each cut you need. Use `mode: 'market'` with `sample: 'relevance'`, then again with `sample: 'newest'`. Add `query:` for a per-query cut and `titleInclude` / `titleExclude` to drop off-topic gigs (always check a `mode: 'list'` page to see what noise the search returned).

Market lines and how to read them:
- **Starting price quantiles and the share at $5.** This is `price_i`, the cheapest package, which is often a teaser. Real jobs often need the Standard package. Note this.
- **Level mix with median price per level.** It shows how much buyers pay for level and track record.
- **Review buckets (0 / 1–9 / 10–99 / 100+) with median prices.** It shows what newcomers charge compared with established sellers.
- **First results page (rank 1–48):** the share of sellers with 0 reviews vs. 100+ reviews. This is the visibility barrier for a new gig.
- **Review concentration:** the share of all reviews held by the top 10% of sellers. High (over 60%) means a few incumbents take most of the orders.
- **Countries and delivery days.** Delivery days are for the cheapest package.

For price per unit (creatives, posts, campaigns), add a gig-page pass: `scripts/read_gigs.js` on 40–150 gigs from both samples, then `fms.summarize({mode: 'rank', quantity: N})`. See `best-freelancer.md` for unit rules.

## 4. Demand, sub-niches and visibility

When the user asks about demand, whether a niche is alive, which sub-niche to pick, or where a newcomer can get a first order, follow `demand-check.md`: `segments`, `visibility` and `leaders` modes, then dated review checks of the leaders with the red-flag list (renamed gigs, one-buyer counts, bursts). Never report Fiverr's per-query result count (`pagination.total`) as the size of a niche: it is a loose match (about 30,000 for any Telegram query).

## 5. Interpreting

**Buyer mode.** Lead with price bands:
- the floor (newcomers, $5 teasers);
- the typical price (median of the relevance sample);
- what L2/Top Rated cost.

Then give the value options: sellers whose price per unit is low and who have either reviews or a convincing portfolio. Then the newcomer segment, as its own table, with the trade-off explained: cheaper and motivated, but unproven.

**Seller mode.** Lead with the barrier:
- the share of 0-review sellers on page 1;
- review concentration;
- how many new gigs appear (newest pages that still have results; gig IDs in the newest sample, where higher means newer).

Then the price ladder (newcomers → L1 → L2 → Top) and the gaps in it. Then where to enter:
- narrower variants with fewer strong players;
- language or country niches;
- package designs that compete on per-unit value rather than a $5 teaser.

Give a concrete positioning suggestion (gig title angle, Basic/Standard/Premium structure and prices).

**For both modes:**
- Gaps under ~10% between groups with fewer than ~20 sellers each are noise. Say so.
- Note when a sample is small (under 50 sellers) or when the query returned off-topic categories.
- Caveats, always:
  - supply only, no order data;
  - the starting price is not the real job price;
  - Newest arrivals is unstable;
  - search is a sample of what Fiverr chose to show;
  - the date of the snapshot.

## 6. Output

Follow the output rule in SKILL.md: answer in chat first (3–5 key numbers, the main finding, caveats) and offer to save; write `fiverr_market_<topic>_<YYYY-MM-DD>.md` with the "Market" template in `report-templates.md` when the user asks for a report or agrees. A follow-up on the same topic ("check X in more detail") can be appended to the existing file as a new section.
