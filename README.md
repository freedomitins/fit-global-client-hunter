# FIT Global Client Hunter

Genuine global lead generation, email verification and client acquisition platform by **Freedom IT Institutions** (Founder: Mohammad Rabiul Hossain).

**Open to everyone. One premium version — no free/premium tiers, no locked features.**

## সহজ ভাষায় (Bangla summary)

এটি আসল business খুঁজে, তাদের website-এর আসল সমস্যা দেখিয়ে, প্রকাশিত email যাচাই করে, মানবিক English email তৈরি করে এবং follow-up থেকে client হওয়া পর্যন্ত হিসাব রাখে। ভুয়া lead নেই, অনুমান করা email নেই, যাচাই ছাড়া "VALID" বলা হয় না।

## Features

- **Global Lead Finder** — real businesses from OpenStreetMap (Nominatim + Overpass), contactable-first (published email or explicit WhatsApp only), kept/dropped counts, website email enrichment with source URLs
- **Website Scanner** — HTTPS, title/meta/H1/viewport/alt/structured-data checks, technology detection (WordPress, Elementor, WooCommerce, Shopify, Webflow, Wix, Squarespace, Divi), evidence-backed issues, published-email extraction
- **Email Verification** — syntax, disposable, role-based, MX (DNS-over-HTTPS); optional ZeroBounce via `ZEROBOUNCE_API_KEY` for true VALID/INVALID. Without it, best status is UNKNOWN (MX-checked) — never fake VALID
- **Strict Send Gate** — only VALID + official-website source + authenticity ≥ 70 enters verified export/outreach
- **AI Email Writer** — humanized subject/body/follow-ups from real scanned evidence, auto signature from Settings, identity + opt-out
- **Smart CRM + Follow-up** — 15 statuses, +5/+7-day follow-ups then manual list, suppression/opt-out, lead→client conversion, CSV export, JSON backup/import
- **Academy (15 skills), 90-Day Roadmap, 12 Templates, Price Calculator, Bangla glossary** — progress saved

## Tech

Zero-dependency: static frontend (`public/`) + Vercel serverless functions (`api/`). No build step, no npm install needed.

```
public/index.html, public/app.js   Frontend (Bangla + English UI)
api/discover.js                    OpenStreetMap business discovery + email enrichment
api/scan.js                        Website scanner (SSRF-guarded)
api/verify.js                      Email verification (+ optional ZeroBounce)
api/health.js                      Health check
lib/util.js                        Shared helpers
scripts/dev.mjs                    Local dev server (npm run dev)
```

## Run locally

```bash
npm run dev        # http://localhost:3000
```

## Deploy on Vercel

1. Push this folder to a GitHub repository.
2. In Vercel: **Add New → Project → Import** the repository. No build settings needed (framework preset: Other).
3. Deploy. You get a live `*.vercel.app` link; add a custom domain in Project → Settings → Domains.
4. Optional: add `ZEROBOUNCE_API_KEY` in Settings → Environment Variables, then Redeploy.

Full Bangla step-by-step guide: see `GitHub-Vercel-Deploy-Guide-BN.md` supplied with this package.

## Honest limits

- **Data storage:** this version stores leads/CRM/settings in each user's own browser (localStorage). Use CRM → Backup Download regularly. Accounts + multi-device sync (Supabase/Postgres) is the planned next step.
- **Email verification:** without a ZeroBounce key, mailbox existence cannot be confirmed; status stays UNKNOWN.
- **No guarantees:** verification and good writing maximize inbox/reply chances; nobody can guarantee inbox placement or clients.
- **Outreach is manual-review:** emails are drafted for you to send from your own Gmail/SMTP. No silent bulk sending.
- Respect opt-outs, suppression lists, and local anti-spam/privacy laws (GDPR, CAN-SPAM, CASL).

## Data rules

Genuine data over more data. Only publicly published business emails with source evidence. Never guessed/pattern-generated. Phone ≠ WhatsApp. Catch-all/unknown/risky/invalid/disposable never enter verified export.

© Freedom IT Institutions · https://freedomitinstitutions.com · admin@freedomitinstitutions.com
