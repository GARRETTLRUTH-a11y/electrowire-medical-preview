# ElectroWire Medical website — notes for whoever edits it next

Read this before changing anything. It is written for an AI coding assistant
(ChatGPT/Codex, Claude, etc.) or a developer picking up the site cold.

## What this is

The public website for ElectroWire Medical at https://www.electrowiremedical.com.
It is a plain static site: hand-written HTML files, no framework, no build step,
no package.json. Open any `.html` file in a browser and it works.

## How changes go live

1. Commit to the `main` branch of this GitHub repo
   (`GARRETTLRUTH-a11y/electrowire-medical-preview`).
2. Vercel deploys `main` automatically, usually live within 1–2 minutes.
   Pull requests get their own Vercel preview URL before merging.
3. The domain is registered at GoDaddy. GoDaddy only holds DNS records pointing
   at Vercel (`@` A record and `www` CNAME). Content changes never need GoDaddy.
   Do not touch the MX / TXT / SRV / autodiscover records there; they run the
   company's Microsoft 365 email.

## Files

| File | Page | Live URL |
|---|---|---|
| `index.html` | Home | `/` |
| `about.html` | About Us | `/about` |
| `technology.html` | Technology (product bullets, ordering table, references) | `/technology` |
| `news.html` | News & press releases | `/news` |
| `contact.html` | Contact form | `/contact` |
| `ifu.html` | Instructions for Use (links to `assets/ifu-electrowire.pdf`) | `/ifu` |
| `isi.html` | Important Safety Information | `/isi` |
| `api/contact.js` | Vercel serverless function that emails contact-form submissions via Resend | `/api/contact` |
| `vercel.json` | Clean URLs + redirects | — |
| `sitemap.xml`, `robots.txt`, `og-image.png` | SEO / link-preview image | — |
| `assets/` | All images, the intro video, the IFU PDF | — |

## Rules that are easy to break

- **Every page is self-contained.** Each `.html` file has its own copy of the
  CSS (in a `<style>` block in the head), the nav bar, and the footer. A change
  to the nav, footer, colors, or fonts must be made in **all seven** pages.
- **Links between pages use the `.html` filename** (`href="about.html"`).
  Vercel's `cleanUrls` serves them at `/about`. Keep that pattern.
- **Canonical and social tags must use the live domain.** Each page's head has
  `<link rel="canonical">`, `og:url`, `og:image`, and `twitter:image`. They must
  point at `https://www.electrowiremedical.com/...`, never a preview or
  `github.io` URL — a wrong canonical stops Google from indexing the page.
- **Do not break printed QR codes.** Marketing materials link to
  `/safety-information` (redirects to `/isi`) and `/IFU` (redirects to `/ifu`)
  through `vercel.json`. Never remove those redirects. If a page is renamed,
  add a permanent redirect from the old path.
- **Product claims are regulated (FDA-cleared medical device).** Product copy on
  the Technology page matches the approved one-page brochure word for word,
  including footnote numbers and the References list. Do not reword, add, or
  "improve" product claims; only paste in text the company supplies. Claims
  about low crossing power (e.g. "15 W") were deliberately removed — do not
  bring them back.
- **Footnotes:** superscripts use `<sup class="fn">N</sup>` and must match the
  numbered `<ol>` under "References" at the bottom of `technology.html`.
- **Images:** put new images in `assets/`. Round "Why LightningWire" photos are
  shown in a 320 px circle (`object-fit: cover`), so crop anything with borders
  or overlay text near the edges. Delete images that are no longer referenced.
- **News items** go at the top of the list in `news.html`. The first item has
  `style="border-top:none; padding-block:0 1rem;"`; every later item is a plain
  `<div class="news-item">`. Format: date span, `<h3>` headline, one-paragraph
  summary, "Read the full release →" link to PR Newswire.

## Contact form

`contact.html` posts to `api/contact.js`, which sends through Resend. Settings
live in Vercel → Project → Settings → Environment Variables (never in code):

- `RESEND_API_KEY` — required.
- `CONTACT_TO_EMAIL` — comma-separated recipient list.
- `CONTACT_FROM_EMAIL` — optional sender; defaults to Resend's onboarding address.

After changing an environment variable, redeploy in Vercel (Deployments → latest
→ ⋯ → Redeploy). Code pushes redeploy automatically; env-var edits do not.

## Checking a change

There are no tests. After a deploy, open the changed page on
www.electrowiremedical.com on desktop and phone. For contact-form changes,
send a real test message and confirm it arrives.
