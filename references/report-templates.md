# Report templates (Markdown)

Write the report in the user's language: translate the headings and the labels. Keep gig titles and usernames as they are. Link every seller to their gig: `[short title](https://www.fiverr.com/<seller>/<slug>)`. The rows below are placeholders; never copy them as data.

**Chat first.** Unless the user asked for a report, give the answer in chat in the shape below (a short version of the template) and offer to save it. Write the file when the user asks or agrees. When the user asks to "check X in more detail" after a saved report, offer to append a new section to that file instead of starting a new one.

Keep tables narrow enough to read. Put the long "all packages" detail in its own column only when price per unit matters.

---

## Template A: Market (buyer or seller mode)

```markdown
# Fiverr market: <service> (<buyer | seller> view)

Date: <YYYY-MM-DD>. Queries: <q1>, <q2>, … Samples: relevance <n> gigs / <m> sellers, newest <n> gigs / <m> sellers.

## Key numbers
| Metric | Relevance (what buyers see) | Newest arrivals (newcomers) |
|---|---|---|
| Starting price, median (p25–p75) | $35 ($20–55) | $30 ($15–50) |
| Share of gigs at $5 | 7% | 7% |
| Sellers with 0 reviews | 1% | 86% (title-filtered) |
| Level mix | L2 53%, L1 21%, Top 11%, New 8% | New 92% |
| Top countries | PK, BD, US | US, NG, PK |

## Price ladder
| Seller group | Median starting price | Typical price per unit (if measured) |
|---|---|---|
| 0 reviews | | |
| 1–9 reviews | | |
| 10–99 reviews | | |
| 100+ reviews / Top Rated | | |

## <Buyer view: value options | Seller view: where to enter>
(Buyer: 5–10 sellers with low price per unit and proof, as a table:
seller + link, package, $/unit, reviews, orders, level, country.
Seller: barrier numbers, gaps, and a concrete positioning:
gig angle and a Basic/Standard/Premium structure with prices.)

## Newcomers (0 reviews / 0 orders)
| # | Seller | Gig | Starting price | $/unit | Country | Joined |
|---|---|---|---|---|---|---|

## Findings
1. …
2. …

## Method and caveats
- Supply only: Fiverr does not publish orders or demand; reviews are a partial, lagging proxy.
- Starting price = the cheapest package, often a teaser; real jobs often need Standard.
- Search shows a sample chosen by Fiverr; Newest arrivals is unstable between reloads.
- Unit counts and "management days" are seller claims (field-only counts flagged).
- Snapshot date and season.
```

---

## Template B: Best freelancer

```markdown
# Fiverr: best freelancer for <task>

Date: <YYYY-MM-DD>. Brief: <quantity> × <unit>, <budget>, <deadline>, <language/niche>.
Pool: <N> gigs read (relevance <a>, newest <b>, MCP <c>); <k> sellers with 0 orders included.

## Pick
**<seller>**, [<gig title>](link): <quantity> units for $<cost> (<plan, e.g. Premium $25 for 8 + Basic $5 for 3>).
Why: fit …, proof …, price …, communication ….
Risks: ….

Runner-up: **<seller>**, [<gig>](link). Choose it if ….

## Order plan
1. Test order: <package> for $<x> (<units>), to check brief handling and quality.
2. Then: <package or custom offer> for $<y>.
3. Agree in advance: sizes/formats, text, revisions, source files, delivery date.

## Shortlist
| # | Seller | Gig | $/unit | <quantity> units cost | Reviews | Orders | Level | Country | Joined | Portfolio verdict |
|---|---|---|---|---|---|---|---|---|---|---|

## Newcomers considered (0 reviews or 0 orders)
| # | Seller | Gig | $/unit | Portfolio verdict |
|---|---|---|---|---|

## Excluded and why
- <seller>: <reason> (e.g. sells ad accounts; audit only; portfolio is templates).

## Method and caveats
- Pool sources and sizes; unit counts from package descriptions (field-only flagged).
- A portfolio cannot prove authorship; reviews cannot show order prices.
```

---

## Template C: Demand check / niche choice (seller side)

In chat, keep it to: one-line verdict, the segment table, the leaders table, 3–5 conclusions with a gig suggestion, and a caveat line. The file version adds the method section.

```markdown
# Fiverr demand: <niche> (<YYYY-MM-DD>)

**Verdict:** <alive / growing / slowing / small but open>, in one or two sentences with the deciding numbers.

Method: <n> queries, relevance <a> pages + newest <b> pages per query, <N> gigs / <M> sellers; review dates of <k> leaders checked.

## Where past orders went (segments)
| Segment | Gigs / sellers | Starting price p25–median–p75 | Sellers with 0 reviews | Share of gig reviews |
|---|---|---|---|---|

## Is demand still coming (leaders)
| Seller (country, level, from $) | Reviews 30 d / 90 d | Unique buyers 90 d | What the reviews are about | Verdict |
|---|---|---|---|---|
(Verdict: active / slowing / dormant / renamed / one-client / suspicious.)

Fresh demand floor: about <x> on-topic reviews in 30 days, <y>% of them at <z> sellers.

## Can a newcomer be seen (visibility)
| Query | Sellers under 10 reviews on page 1 | With 0 reviews | Newest on-topic |
|---|---|---|---|

## Conclusions and what to sell
1. …
Gig suggestion: title angle, Basic / Standard / Premium with prices, keywords for the title.

## Caveats
- Reviews are a floor on orders; `list_seller_reviews` is per seller, not per gig.
- Leaders come from Fiverr's ranking; renamed and one-client sellers excluded from totals.
- Snapshot date and season.
```

For "which niche" questions, put the ranking table from `demand-check.md` (section 5) at the top instead of the segment table.
