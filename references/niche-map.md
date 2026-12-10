# Query maps by niche

Starting points for search queries, units and exclusions. Adjust the queries to the user's wording, and check the first `fms.summarize({mode: 'list'})` page for noise before trusting a query.

"Measured" prices come from runs during the skill's development (December 2026). They are a sanity check, not current prices: always re-measure.

In the tables, `\|` inside a regex stands for a plain `|` (escaped for Markdown).

Unit words are listed with commas; join them with `|` for `unitWords` in `read_gigs.js` (e.g. `creatives?|ads?|designs?`).

## Paid ads

| Service | Queries | Unit (`unitWords`) | Exclude | Measured |
|---|---|---|---|---|
| Meta (Facebook/Instagram) ads setup | `facebook ads setup`, `meta ads campaign`, `instagram ads`, `facebook ads campaign setup`, `meta business suite` | `campaigns?`; management in days (read descriptions) | audit-only, pixel-only, coaching/calls, page creation, organic promotion, selling ad accounts/BM | Many Basic $5 gigs exist (dozens); newcomers with 0 reviews usually start at $10–60 |
| Meta ads management | `facebook ads manager`, `manage facebook ads` | days of management (manual) | same as above | Cheapest "setup + 3–7 days management" packages: $5–30 |
| TikTok ads | `tiktok ads setup`, `tiktok ads campaign` | `campaigns?` | TikTok Shop setup, UGC video, organic growth | Starting price median ~$35 (relevance), ~$30 (newest); 0-review share: 1% on relevance vs. 86% in newest (newest not title-filtered, so partly other services) |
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

## Bots, automation and development

| Service | Queries | Segment regexes (for `segments`) | Exclude | Measured (Dec 2026) |
|---|---|---|---|---|
| Telegram bots | `telegram bot`, `telegram bot development`, `telegram mini app`, `telegram payment bot`, `telegram subscription bot` | payments `pay\|stripe\|subscri\|paid\|membership`; crypto `crypto\|token\|wallet\|ton\b`; moderation `group\|moderat\|admin\|member`; forwarding `forward\|copy\|signal`; trading `trading\|forex\|mt4\|mt5`; mini app `mini.?app\|web.?app`; AI `\bai\b\|gpt\|chatgpt` | Telegram promotion/members, "Telegram Ads" growth, account selling | 735 gigs / 638 sellers. Gig-review share: crypto 20%, moderation 19%, payments 13%, promotion 12%, forwarding 9%, trading 5%, mini app 4%, AI 3%, "funnel" ≈0%. Payment bots: 70 sellers, median $30 (p25 $20, p75 $70), 57% with 0 reviews |
| Sales funnels in messengers | `telegram funnel`, `telegram sales funnel`, `whatsapp chatbot` | funnel `funnel\|autoresponder\|drip`; payments as above | | On Fiverr the "funnel" that sells is a payment/subscription bot |
| n8n / Zapier / Make automation | `n8n automation`, `zapier automation`, `make com automation`, `ai automation` | n8n `n8n`; zapier `zapier`; make `make\.com\|make com\|integromat`; CRM `crm\|hubspot\|gohighlevel\|ghl` | | <10-review sellers on page 1: 8 of 48 (n8n) |
| Chrome extensions, scripts, scraping | `chrome extension`, `python script`, `web scraping` | | scraping personal data at scale | <10-review sellers on page 1: chrome extension 9, python script 3, web scraping 2 |

## AI and LLM services

Choose gigs where AI is the core of the deliverable, not a tool used along the way.

| Service | Queries | Segment regexes | Measured (Dec 2026) |
|---|---|---|---|
| AI/LLM development | `ai chatbot development`, `ai agent development`, `llm integration`, `openai api integration`, `rag chatbot`, `langchain`, `custom gpt`, `fine tune llm`, `mcp server`, `ai voice agent` | chatbot `chatbot\|chat bot`; agent `agent`; automation `n8n\|zapier\|make\|automat`; API `api\|integrat`; MCP `mcp\|claude code`; voice `voice\|call\|receptionist`; RAG `rag\|document\|pdf\|knowledge`; GPT `custom gpt\|gpts`; prompts `prompt`; fine-tune `fine.?tun` | Gig-review share: chatbots 31%, agents 26%, automation 24%, LLM API 18%, MCP/Claude Code 9%, voice 8%, RAG 8%, custom GPT 5%, prompts 2%, fine-tuning 1%. Many leaders are renamed accounts |
| Claude help and training | `claude ai`, `claude code`, `claude ai training`, `claude ai setup`, `claude cowork`, `claude code mentor` | training `train\|teach\|tutor\|coach\|mentor\|lesson\|session\|course\|consult`; setup `set ?up\|configur\|install`; build `build\|develop\|automat` | 129 training gigs / 122 sellers, median $30 (p25 $20, p75 $70), 39% with 0 reviews. About 30–35 on-topic reviews in 30 days, mostly at 4 sellers. <10-review sellers on page 1: claude ai setup 27, claude cowork 24, claude code 23, claude ai 14 |
| AI training for business (generic) | `ai coaching`, `ai training for business`, `chatgpt training`, `ai consultant`, `ai tutor` | as above | `ai consultant`: only 6 under-10-review sellers on page 1 |

## Video, design and other first-order niches

| Service | Queries | Notes | Measured (Dec 2026) |
|---|---|---|---|
| Video editing | `video editing`, `youtube video editing`, `short form video editing`, `video editing subtitles captions`, `video editing for course`, `motion graphics video` | Segment by format: shorts/reels, long-form YouTube, captions, course, motion | Plain "video editing": 0 under-10-review sellers on page 1. "subtitles captions": 35% sellers with 0 reviews, median $10. Leaders move fast both ways (one went from 8 to 31 reviews a month, others slowed) |
| Translation | `ukrainian translation`, `russian translation` | Language niches are the most open to newcomers | ukrainian: 28% with 0 reviews in relevance |
| Other checked | `excel formulas`, `data entry`, `shopify bug fix`, `google sheets automation`, `remove background`, `figma to html`, `wordpress fix`, `resume writing`, `presentation design`, `podcast editing` | | All closed to newcomers: 0–3 under-10-review sellers on page 1 |

## Building a map for another service

1. Start with the plain buyer phrase, then 2–4 specific variants.
2. Run a quick collection (1–2 pages per sort), then `fms.summarize({mode: 'list'})` to see which titles come back.
3. Turn recurring off-topic words into `titleExclude`, and the core words into `titleInclude`.
4. Define the unit by reading 3–5 package descriptions, not by guessing.
