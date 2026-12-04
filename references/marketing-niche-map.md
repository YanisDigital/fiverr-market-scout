# Marketing and business services: query map

Starting points for search queries, units and exclusions. Adjust the queries to the user's wording, and check the first `fms.summarize({mode: 'list'})` page for noise before trusting a query.

"Measured" prices come from runs during the skill's development (December 2026). They are a sanity check, not current prices: always re-measure.

Unit words are listed with commas; join them with `|` for `unitWords` in `read_gigs.js` (e.g. `creatives?|ads?|designs?`).

## Paid ads

| Service | Queries | Unit (`unitWords`) | Exclude | Measured |
|---|---|---|---|---|
| Meta (Facebook/Instagram) ads setup | `facebook ads setup`, `meta ads campaign`, `instagram ads`, `facebook ads campaign setup`, `meta business suite` | `campaigns?`; management in days (read descriptions) | audit-only, pixel-only, coaching/calls, page creation, organic promotion, selling ad accounts/BM | Many Basic $5 gigs exist (dozens); newcomers with 0 reviews usually start at $10–60 |
| Meta ads management | `facebook ads manager`, `manage facebook ads` | days of management (manual) | same as above | Cheapest "setup + 3–7 days management" packages: $5–30 |
| TikTok ads | `tiktok ads setup`, `tiktok ads campaign` | `campaigns?` | TikTok Shop setup, UGC video, organic growth | Starting price median ~$35 (relevance), ~$30 (newest); 0-review share: 1% on relevance vs. 86% in newest |
| Google Ads | `google ads campaign`, `google ads setup`, `ppc management` | `campaigns?` | audit-only, GA4-only, conversion tracking only | not measured |

## Creative and content

| Service | Queries | Unit | Exclude | Measured |
|---|---|---|---|---|
| Static ad creatives | `facebook ad design`, `meta ad creatives`, `static ad creatives`, `facebook ad creatives`, `instagram ad design`, `social media ad design` | `creatives?`, `ads?`, `designs?`, `banners?`, `images?`, `variations?` | video, UGC, reels, animation, logo, website, landing, HTML display banners (unless wanted) | Cheapest per creative: ~$1.7–4 from reviewed L2 sellers; ~$1–3 from sellers with 0 orders |
| Social media posts | `social media post design`, `instagram post design`, `canva social media posts` | `posts?`, `designs?` | management/SMM, video | ~$3–3.75 per post among cheap bulk packages |
| UGC / video ads | `ugc video ads`, `video ads for facebook` | `videos?` | static design | not measured |
| Copywriting (ads, landing pages) | `facebook ad copy`, `ad copywriting`, `landing page copy` | `variations?`, `ads?`, `pages?` | ghostwriting books, SEO articles | not measured |
| SEO articles / blogs | `seo blog posts`, `seo article writing` | `articles?`, `blogs?`, `posts?` (check the word count per unit) | backlinks, guest posts | not measured |
| Logo and branding | `logo design`, `minimalist logo`, `brand identity` | `concepts?`, `logos?` | mascots, 3D, NFT (unless wanted) | not measured |

## Growth, sales and business

| Service | Queries | Unit | Exclude | Measured |
|---|---|---|---|---|
| Social media management (SMM) | `social media manager`, `instagram management` | days, posts per month (manual) | follower growth "promotion", engagement pods | not measured |
| Email marketing | `klaviyo email flows`, `email marketing campaign`, `mailchimp` | `emails?`, `flows?` | list buying, email scraping | not measured |
| Lead generation | `b2b lead generation`, `linkedin leads` | `leads?` (check the price per lead) | purchased lists, scraping personal data at scale | not measured |
| E-commerce marketing | `shopify marketing`, `shopify store setup` | manual | dropshipping "winning product" lists | not measured |
| Business plans / pitch decks | `business plan`, `pitch deck`, `financial model` | `pages?`, `slides?` | visa or immigration business plans (unless wanted) | not measured |
| Market research | `market research`, `competitor analysis` | manual | | not measured |

## Building a map for another service

1. Start with the plain buyer phrase, then 2–4 specific variants.
2. Run a quick collection (1–2 pages per sort), then `fms.summarize({mode: 'list'})` to see which titles come back.
3. Turn recurring off-topic words into `titleExclude`, and the core words into `titleInclude`.
4. Define the unit by reading 3–5 package descriptions, not by guessing.
