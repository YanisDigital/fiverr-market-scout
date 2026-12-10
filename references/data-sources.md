# Data sources: what each one gives and where it misleads

Verified in December 2026 with a logged-in Fiverr account. Fiverr changes its pages; if a field below is missing, look at the page HTML again rather than guessing.

## 1. Fiverr MCP connector

Tool names look like `mcp__<id>__find_freelancers`. If they are deferred, load them with ToolSearch first (one call for all five).

| Tool | Gives | Watch out |
|---|---|---|
| `find_freelancers` | Up to **5** sellers per call, ranked by relevance. Filters: budget `[min,max]`, `seller_level`, `seller_language`, `seller_location` (ISO-2), `delivery_time` | No pagination, no total. Heavily biased toward sellers **with** reviews: it almost never returns sellers with 0 reviews. Vary filters (countries, languages, delivery 1/3 days, levels) to widen the pool; it is still a sample, not a census |
| `get_seller_profile` | Level (`new`, `level_one_seller`, ...), country, languages with levels, title, description, response time, rating, starting price | `level` comes only from here (not from `find_freelancers`). `response_time_minutes: 0` on a seller with no orders means "not measured", not "instant" |
| `list_seller_gigs` | All published gigs with all package prices and descriptions | Page through until `has_next_page` is false |
| `get_seller_reviews_summary` | `total_reviews_count` and rating breakdown | The reliable seller-level review count |
| `list_seller_reviews` | Review text, rating, date, buyer country | **No order price.** Dates are the only demand signal (reviews per month of a leader) |

The connector only searches and reads. It cannot message sellers, order or pay.

## 2. Fiverr website in the browser

Needed for anything the connector does not show: new sellers with 0 reviews, search result counts, package unit counts, completed orders, portfolio images. Use the browser tool available in the session (Claude in Chrome `javascript_tool`, or the desktop app's built-in browser `javascript_tool`). Work in one tab: the scripts keep their data in that tab's `sessionStorage`.

### Search pages

- URL, relevance (Fiverr's default order, what buyers see):
  `https://www.fiverr.com/search/gigs?query=<q>&source=pagination&search_in=everywhere&page=<n>`
- URL, Newest arrivals: add `&source=sorting_by&sort=newest&filter=new`. **`sort=newest` alone is silently ignored**; it needs `filter=new`.
- 48 gigs per page. Newest arrivals results are unstable: reloading the same page can return a different set.
- **Newest arrivals is loosely matched.** It returns recently published gigs from the query's wider neighbourhood, and the same gigs come back for different queries (December 2026: 437 unique gigs for 12 related queries, 0–13% of each query's rows containing the query words). Filter by title before using any newest statistic.
- The HTML embeds the results as JSON after `"listings":[{"gigs":`. Fields used by the scripts:

| Field | Meaning |
|---|---|
| `seller_name`, `gig_url` (path + query string), `title`, `gig_id` | Identity. Build links as `https://www.fiverr.com/<path without query string>` |
| `price_i` | Starting price (cheapest package), USD |
| `seller_rating.count` / `.score` | **Seller-level** review count and rating |
| `buying_review_rating_count` | **This gig's** review count: the number shown on the card. Not the seller's total |
| `seller_level` | `''` (new), `level_one_seller`, `level_two_seller`, `top_rated_seller` |
| `is_pro`, `seller_country`, `packages.recommended.duration` (delivery days) | |
| `category_id`, `sub_category_id`, `nested_sub_category_id` | Useful to spot off-topic results |
| `appData.pagination.total` | Fiverr's result count for the query. It is a loose match (tens of thousands for a narrow phrase), so it is not the size of a niche and barely compares queries (about 30,000 for any Telegram query). Do not put it in reports |

### Gig pages

The HTML of `https://www.fiverr.com/<seller>/<slug>` contains:

| Key | Meaning |
|---|---|
| `"packageList":[…]` | Each package: `title`, `description`, `price` (in **cents**), `duration`, `features[]` with names like `number_of_images`, `number_of_posts` |
| `"completedOrdersCount"` | **Seller's** completed orders. 0 = no orders yet |
| `"ratingsCount"` (first occurrence) | Seller-level review count (a later occurrence is the gig's) |
| `"joinedAt"` | Unix seconds: **account creation**, not the first sale. A 2019 account can be a seller with 0 orders |
| `"projectsCount"` | Portfolio projects on the profile |
| `<title>` | The gig's current title. `gig_url` from search can be stale after a rename (the link still redirects) |

**Viewer data in the same page:** the HTML also carries the logged-in user's own block (username, email, `"ordersCompleted"`, account type). `"ordersCompleted"` is the **viewer's** count, not the seller's. Never read, store or print that block; the scripts only match the seller keys above.

### Unit counts in packages

- Count units from the package title + description first ("3 ad creatives", "10 posts"), then fall back to the `number_of_*` feature.
- They sometimes disagree (description 6, field 10). Prefer the description and mention the mismatch. A count that comes only from the field is marked `field-only`: confirm it with the seller before ordering, because the field can count something else (for example images vs. campaigns).
- Management days, campaigns, "unlimited revisions": the seller's own claim, never verified by reviews.

### Review prices

On the site, a review shows a price range, but the lowest range is labelled "$50" and covers every order under $50. A seller with Basic $5 can have 124 of 125 reviews in the "$50" range. You cannot prove that a $5 order was ever delivered from reviews.

## 3. javascript_tool mechanics

- **45-second limit per call.** Long loops must run in a non-awaited async function; the scripts write progress to `window.__fms` and data to `sessionStorage`. Poll with a 10-second `wait` and then `window.__fms`.
- **Output limits.** Results longer than ~1000 characters are cut, and output that looks like a query string or cookie (`name=value`, URLs with parameters) is blocked. Return compact lines, strip query strings, avoid `=`, and page through with `offset`.
- **Scope.** Each paste runs inside its own function, so pasting the same script twice is safe. Pasting also installs one-line helpers (`fms.collect`, `fms.read`, `fms.summarize`) that last until the tab navigates; `sessionStorage` data lasts for the tab.
- **Speed.** Expect about 5–6 s per search page in practice, so 60 pages take ~6 minutes. Tell the user, and run the MCP review checks while the collection runs.
- **Pace.** The scripts fetch one page at a time with a 400 ms pause and stop at `maxPages` / `limit`. A full market run is about 40–120 search pages and 50–150 gig pages. Do not raise the caps to "get everything".
- **Blocks.** If a response has no listings and looks like a CAPTCHA or access block, the scripts stop with status `BLOCKED`. Tell the user and stop. Never try to solve or route around a CAPTCHA or block.

## 4. Browser and tab housekeeping

- **Which browser.** Use Claude in Chrome if it is connected, otherwise the Claude desktop app's built-in browser. If neither can run JavaScript on fiverr.com, run on MCP only and say that newcomers are almost invisible. If the user says they have just started Chrome, retry the Chrome tools once before falling back.
- **The tab changes between turns.** Get the tab list at the start of each turn. A new tab has no `window.fms` and no `sessionStorage` data: paste the scripts again, and re-run the collection if the data is gone.
- After a navigation in the same tab, `sessionStorage` survives but the `fms.*` helpers do not: paste `summarize.js` again.

## 5. Review payloads (MCP)

`list_seller_reviews` returns long texts and image URLs; 50 reviews can be 15–20k characters. Start with `limit: 10` to see whether a seller is active at all, and go to 30–50 only for active leaders (see `demand-check.md`). `get_seller_reviews_summary` is cheap but has no dates.

## 6. Viewing portfolios (visual check)

- Gig page gallery: click the **thumbnails** under the main image one by one and `zoom` on the main image. The arrow buttons and clicking the main image open a full-screen lightbox; press Escape to close it.
- Thumbnails sit just under the main image; their vertical position shifts when the title wraps to two lines, so take a screenshot first.
- Profile page `https://www.fiverr.com/<seller>`: scroll to the "Portfolio" heading (find it with a small script that calls `scrollIntoView` on the element whose text is "Portfolio"), click a project to open its modal and scroll inside it. `projectsCount` tells you in advance whether there is anything to see.
- Some galleries start with a video; the still frames after it are usually more informative.
