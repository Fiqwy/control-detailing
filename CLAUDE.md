# Control Detailing — project notes

## What this is
Premium single-page website for **Control Detailing** — Macy's mobile auto detailing business serving the Gold Coast & Scenic Rim. Built to be Macy's first look at her own website, then sent live for client work and Google indexing.

Phone: **0448 337 126** · Instagram: [@controldetailing_](https://instagram.com/controldetailing_)

## Stack
Vanilla HTML + CSS + JS. Lenis (smooth scroll) and GSAP/ScrollTrigger (parallax + scrub) served from `vendor/`. No build step. Deploys as static to Cloudflare Pages.

## Files
- `index.html` — single-page document, all sections, JSON-LD LocalBusiness schema
- `styles.css` — design tokens (`:root`), components, responsive (1024/640 breakpoints)
- `script.js` — Lenis init, IntersectionObserver reveals, GSAP parallax, FAQ accordion, contact form (Formspree), magnetic CTAs, custom cursor (desktop)
- `vendor/` — `lenis.min.js`, `gsap.min.js`, `ScrollTrigger.min.js` (local copies, no CDN)
- `assets/`
  - `gallery/cd-01..11.jpg` — real photos from Macy's Instagram
  - `gallery/cd-12-founder.jpg` — rebrand post (used in About section)
  - `logo/profile-pic.jpg` — IG profile pic
  - `logo/favicon.svg`
  - `og-image.jpg` — social share preview
  - `_source-urls.json` — provenance of every photo + her bio + founder story
- `robots.txt`, `sitemap.xml`, `_headers` — Cloudflare config

## Brand
Dark + champagne gold. Premium automotive editorial. Fonts: **Manrope** (display) + **Inter** (body), both via Google Fonts.

Tokens are at the top of `styles.css` — change `--gold` and `--bg-deep` to adjust the entire palette.

## Content sources

All photos and the founder story are real, pulled from Instagram on 2026-05-20. We grabbed 11 of her 77 IG posts before hitting the login wall — Facebook page wasn't publicly indexed.

**Phase 2 content pass needs:**
- Remaining 66 IG posts (login required to scrape)
- Facebook page URL + photos + reviews (private/uncrawlable from Google)
- Higher-res versions of these photos (IG only serves 640px-wide)
- Real customer testimonials (we shipped with no fake reviews — the site uses her own captions and founder story as voice instead)

## Formspree
Form `action="https://formspree.io/f/xpwlggdz"` — placeholder. Nicholas needs to:
1. Sign in at formspree.io
2. Create a new form (target email: Macy's, with CC to Nicholas)
3. Replace the form ID in `index.html` (search for `xpwlggdz`)

## Deploy
```
cd "/Users/nicholasmatthews/claude code projects/control-detailing"
npx wrangler pages deploy . --project-name=control-detailing --commit-dirty=true
```
First deploy creates the project. Subsequent deploys overwrite. Live link returned by wrangler is `https://control-detailing.pages.dev`.

## To-do after Macy approves
- [ ] Pull remaining 66 IG posts + all FB photos (with login)
- [ ] Add real customer reviews carousel
- [ ] Pricing — confirm with Macy what she wants public
- [ ] Suburb landing pages (Surfers Paradise, Broadbeach, Burleigh, Mudgeeraba etc.) for local SEO
- [ ] Register `controldetailing.com.au` + connect to Cloudflare Pages
- [ ] Create Google Business Profile and link site
- [ ] Add Calendly / booking calendar embed if Macy wants self-serve bookings
