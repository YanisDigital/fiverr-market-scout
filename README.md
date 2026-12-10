# fiverr-market-scout

A Claude skill for researching Fiverr. It covers three jobs:

1. **Market analysis**: what a service costs on Fiverr and how crowded it is, from the buyer's side or the seller's side. It reports price ladders by seller level and review count, price per unit (per creative, post, campaign…), countries, delivery times, review concentration, and how visible new sellers are.
2. **Demand check and niche choice**: which sub-niches past orders went to, whether the leaders still get orders (dated reviews, with checks for renamed gigs and one-client review counts), how visible a new gig is for each query, and which niche gives the best chance of a first order.
3. **Best freelancer for a task**: a shortlist ranked by price per unit and by the cost of *your* quantity, profile checks, a visual portfolio review, then **one pick** with a runner-up and an order plan.

What makes it different: **it always includes sellers with 0 reviews and 0 orders.** Fiverr's default ranking and the Fiverr MCP connector almost never show them. In one test, they were 1% of relevance results but 86% of "Newest arrivals" for the same queries (Newest is loosely matched, so the skill filters it by title). New sellers are often the cheapest and most motivated; the skill finds them and judges them by their portfolio instead of their reviews.

Ready query maps cover marketing and business services (Meta/TikTok/Google ads, ad creatives, social media, copywriting, SEO, branding, lead generation), bots and automation (Telegram, n8n), AI/LLM services (chatbots, agents, Claude training), video and translation; the method works for any Fiverr category.

## Requirements

- **Claude Code** (CLI or desktop app) or another Claude client that supports skills.
- **A browser Claude can drive and run JavaScript in**: Claude in Chrome (the browser extension) or the Claude desktop app's built-in browser, with fiverr.com open. This is what reveals new sellers, package details, completed orders and portfolios.
- **Recommended: the Fiverr connector (MCP)** with `find_freelancers`, `get_seller_profile`, `list_seller_gigs`, `get_seller_reviews_summary`, `list_seller_reviews`. Without it, the skill still works from the browser (no review-date demand proxy).

## Install

Copy the `fiverr-market-scout` folder into your skills directory:

```bash
# macOS / Linux
cp -r fiverr-market-scout ~/.claude/skills/

# Windows (PowerShell)
Copy-Item -Recurse fiverr-market-scout "$env:USERPROFILE\.claude\skills\"
```

Start a new Claude session. The skill triggers on its own for Fiverr research requests.

## Example requests

- "How much does a Meta ads campaign setup cost on Fiverr, and who is cheap but reliable?"
- "I want to start selling TikTok ads setup on Fiverr. How strong is the competition, and how should I price it?"
- "Find the best Fiverr freelancer for 10 static Meta ad creatives. Include new sellers without reviews."
- «Найди на Fiverr лучшего исполнителя для 10 креативов для Meta Ads, учитывай новичков без отзывов.»
- «Проанализируй рынок фрилансеров на Fiverr по настройке TikTok Ads: цены и конкуренция.»
- «Скільки коштує логотип на Fiverr і хто дешевий, але надійний?»
- «Проверь спрос на платёжные Telegram-боты на Fiverr подробнее.»
- "Which Fiverr niche gives a new seller the best chance of a first order?"

Answers come in chat first, in the language you write in; on request they are saved as Markdown reports in your working folder.

## How it works

```
SKILL.md                      workflow and rules
references/data-sources.md    Fiverr MCP + page fields, traps, tool limits
references/market-analysis.md buyer and seller market analysis
references/best-freelancer.md shortlist → profiles → portfolios → one pick
references/portfolio-review.md red and green flags in portfolios
references/niche-map.md       query maps and segment regexes (marketing, bots, AI/LLM, video, more)
references/demand-check.md    demand and niche choice: segments, visibility, leader review checks
references/report-templates.md Markdown report templates
scripts/collect_search.js     sweeps search pages (relevance + Newest arrivals)
scripts/read_gigs.js          reads gig pages: packages, units, orders, portfolio count
scripts/summarize.js          statistics, segments, visibility, leaders, price-per-unit ranking
evals/                        test cases (claude plugin eval format)
```

The scripts run inside your browser tab through Claude's JavaScript tool. They fetch pages one at a time with pauses and page caps, keep data in the tab's `sessionStorage`, and read only public seller and gig fields. A Fiverr page also contains data about the logged-in viewer; the scripts never read it.

## Limits to keep in mind

- Fiverr shows supply, not demand: there are no order counts per gig. Reviews are a partial, lagging proxy.
- Review price ranges start at "up to $50", so reviews cannot prove that a $5 order happened.
- Unit counts and "days of management" are seller claims.
- Search results are a sample chosen by Fiverr; Newest arrivals changes between reloads.
- A portfolio cannot prove authorship. For new sellers, start with a small test order.

## Disclaimer

This project is not affiliated with, endorsed by, or connected to Fiverr. It reads public pages in your own logged-in browser session at low volume, for personal research. Use it in line with Fiverr's Terms of Service. If Fiverr shows a CAPTCHA or blocks access, the skill stops; it never tries to bypass it. It never messages sellers, places orders or makes payments.

## License

MIT, see [LICENSE](LICENSE).
