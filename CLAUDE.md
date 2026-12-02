# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Marketing / lead-generation site for SmartStitch, a Karachi custom-apparel manufacturer selling B2B to US, UAE and UK brands. Next.js 14 App Router, React 18, TypeScript (strict), plain CSS. No database-backed pages: all content is static data compiled into the build. Deployed on Vercel (env vars live in the Vercel dashboard).

## Commands

```
npm install
cp .env.example .env.local   # then fill in values
npm run dev                  # local dev server
npm run build                # production build — also the only type check
npm run start
```

There is no lint script and no test suite. Verify changes with `npm run build` (runs `tsc` + static generation of every route, so a bad slug or missing data field fails here).

## Architecture

**Content lives in data files, not pages.** `src/data/content.ts` holds all business facts and page content (`SITE`, `FACTS`, `TIERS`, `MARKETS`, `PRODUCT_PAGES`, `LOOKS`, FAQs, etc.); `src/data/guides.ts` holds the long-form guide articles. Pages import from these. Comments tagged `CONFIRM` mark placeholder/estimated facts awaiting the owner's sign-off — don't present them as verified, and don't invent new numbers (pricing percentages were removed on purpose).

**Dynamic routes are data-driven and fully static.** `/custom/[slug]` (from `PRODUCT_PAGES`), `/markets/[slug]` (from `MARKETS`), `/guides/[slug]` (from `GUIDES`) use `generateStaticParams` with `dynamicParams = false`, so unknown slugs 404. Adding an entry to the data array creates the page.

**Adding/removing a page touches several places** that are maintained by hand:
- `src/app/sitemap.ts` (static pages and `/custom/*` slugs are hardcoded; guides and markets come from data)
- `src/app/llms.txt/route.ts` (key page links hardcoded; guides come from data)
- `src/components/Footer.tsx` link columns, and `src/components/Header.tsx` `LINKS` if it belongs in the nav
- `next.config.mjs` `redirects()` — old-site URLs are permanently redirected to the closest new page to preserve SEO; add a redirect when retiring a URL

**Per-page SEO conventions.** Each page sets `metadata`/`generateMetadata` with `alternates.canonical`; root `layout.tsx` sets the title template `%s | SmartStitch`. Structured data comes from `src/components/Schema.tsx` (`JsonLd`, `SiteJsonLd`, `BreadcrumbJsonLd`) and `FaqJsonLd` in `src/components/Shell.tsx` — pages with an FAQ render both `Faq` and `FaqJsonLd` from the same array. Most routes have an `opengraph-image.tsx` that is a one-liner calling `og(title, sub)` from `src/lib/og.tsx`.

**Shared UI.** `src/components/Shell.tsx` exports reusable sections (`Faq`, `CtaBand`, `Steps`, `Gallery`, …); `EdHero` is the standard page hero. Components are server components unless marked `'use client'` (Header, LeadForm, DiscountSlider, Fx, Reels). All styling is in `src/app/globals.css` (CSS variables at the top: navy/gold palette); fonts are Fraunces (display) and Manrope (body) via `next/font`. Images are `.webp` in `public/images/` referenced by base name (e.g. `img: 'polo-golf'` → `/images/polo-golf.webp`) with explicit `w`/`h` in the data.

**Lead pipeline.** `LeadForm` (client) POSTs to `src/app/api/lead/route.ts`, sending an `elapsed` ms timer and a `source` tag, and fires a GA4 `generate_lead` event on success. The route:
1. rate-limits per IP in memory (`src/lib/leads.ts`, 5 per 10 min),
2. silently "succeeds" for submissions under 2.5s (bot check),
3. sanitizes/validates via `parseLead`,
4. delivers in parallel to every configured channel — MongoDB (`src/lib/mongo.ts`, `MONGODB_URI`), SMTP email (`src/lib/mail.ts`, `SMTP_*` + `LEAD_NOTIFY_TO`), and forward to `LEADS_API_URL` (same payload as the old site's backend).

Success if at least one channel works; 503 if none is configured, 502 if all fail — never a fake success for real submissions. In dev the response includes a `debug` map of per-channel results. Optional customer auto-reply when `AUTOREPLY=on`. `mongodb` and `nodemailer` are listed in `serverComponentsExternalPackages`.

**Analytics** (`src/components/Analytics.tsx`): GA4, Facebook Pixel and Microsoft Clarity each load only if their `NEXT_PUBLIC_*` ID is set, and only in production (nothing tracks on localhost). Pixel and Clarity use `lazyOnload`. All `NEXT_PUBLIC_*` vars are inlined at build time, so changing them requires a rebuild from the latest commit (never "Redeploy" an old deployment).

## Business rules (do not contradict these in copy)

- Bulk MOQ is 50 pieces per design. Samples are paid and start from 1 piece; the sample cost is adjusted in the first bulk invoice if bulk is confirmed.
- Free digital proof before production. Air or sea freight, DAP and FOB.
- Payment: 50% advance, balance before dispatch, Payoneer or bank transfer.
- Never show public discount percentages. Tier names are internal.
- Do not repeat `CONFIRM` facts in new copy, `llms.txt` or schema until the owner confirms them.

## Gotchas

- `<Script id="...">` creates a DOM element, so the id clobbers `window[id]`. The Clarity script id must stay `ms-clarity-init`, never `clarity`.
- Keep the hero look as is. Do not change visuals (animations, gallery, header) without the owner's approval.
- Performance: avoid large `filter: blur`, `backdrop-filter` and infinite animations; they hurt LCP and INP.
- The Loader (`src/components/Loader.tsx`) shows once per browser session.
- Mail: `AUTOREPLY` must be exactly `on`, and `SMTP_FROM` must be an address on the verified Resend domain.
- `npm run build` needs internet for Google Fonts; offline sandboxes fail on fonts, which is not a code bug.