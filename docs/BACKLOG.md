# Backlog — Huron Helping Hands Website

Stage vocab: In progress, To verify, TODO, Blocked, Deferred, Won't do, Done, Archived.

This doc is the only record of outstanding work. The records carried over on 2026-09-17 are in `docs/todoist-archive/huron-food-pantry.md` — read-only history, never edited, never re-imported. Stages in order: In progress / To verify / TODO / Blocked / Deferred / Won't do / Done / Archived.

## In progress

(none)

## To verify

(none)

## TODO

- **Show the pantry the simplified logo.** The redesign uses the heart-and-hands shape without its lettering, and it went live 2026-12-26 with no record that they have seen it. `/card` still uses the original.
- **Prune the unused `css/style.css` from the site bucket** (David, admin profile). The redesign replaced it on 2026-12-26; nothing links to it.

- **Photography** (design overhaul): pull usable images from Facebook; request specific shots from client for the gaps.
- **Flag to confirm — Vine & Olive location.** Research places it in Sandusky (4917 Milan Rd), not Huron. Cards omit city so nothing wrong is shown, but confirm it's the intended sponsor.
- **Flag to confirm — GFS** = Gordon Food Service, a national distributor (HQ Grand Rapids, MI) — included as supplier/sponsor.

## Blocked

- **CashApp/Venmo block** (monetary page): tap-to-pay deep-link buttons (primary on mobile) + QR with "tap vs scan" explainer. Waiting on handles + QR images.
- **Meet the Team + volunteer spotlight.** Waiting on photos + bios.

## Deferred

- **Check the Facebook token after 2027-03-26.** Facebook lists that as the date "data access expires". Revisit that week: check that new posts still reach the home page; if not, repeat recipe steps 4 and 5 in `docs/facebook-access/setup-steps.md`.

## Won't do

(none)

## Done

### Facebook posts on the home page (2026-12-26, deployed + verified live)

- "News from the pantry" shows the latest three Facebook posts, newest largest. `hhh-facebook-sync` runs hourly and writes `news/posts.json` and photos to the site bucket; `site/js/news.js` displays them and falls back to Facebook's page box if they can't load.
- `#noweb` in a post keeps it off the site and `#pin` keeps it on top. Repeated text shows once, and posts without words are skipped.
- Failure alerts go to `admin@hookedonyutz.com`; the subscription was confirmed 2026-12-26.

### Stray S3 object (closed 2026-12-26)

- **Client action — delete stray S3 object:** `aws s3 rm s3://www.huronhelpinghands.org/.DS_Store` (run on admin profile — deletes are blocked on the `claude` profile). A bucket listing on 2026-12-26 shows it is gone.

### Site redesign (2026-12-26, deployed + verified live)

- All 10 pages rebuilt: new header with the heart-and-hands mark and the name as text, full-width sections instead of cards, hours/address/phone on the first screen, automatic dark mode. `/card` unchanged.
- `css/style.css` replaced by `css/base.css`, `css/pages.css`, `css/inner.css`; the logo shape lives in `js/mark.js`. The old `css/style.css` is still in the S3 bucket, unused.
- Fixed the stray line at the top of the page: the hidden skip link was 1.6px taller than its offset.
- The large Facebook feed box returned no posts to logged-out visitors, so it is now the small page box plus a link.
- `CAMPAIGNS` in `js/main.js` now holds an end date instead of `true`; Simply Give surfaces hide themselves after 2026-12-26.
- About page: "29 years" and "nearly 30 years" are now 30.

### Fall 2026 Simply Give + needs refresh (2026-09-16)

- Simply Give campaign copy updated for Sept 27 – Dec 26, 2026 run: single Double Match Day (Sat Dec 12), partnering store Meijer Sandusky (4702 Milan Rd) — home banner, projects, events, monetary highlight. `CAMPAIGNS['simply-give']` flipped to `true`.
- Current Needs refreshed per Pastor John: jelly, oatmeal, ramen, Hamburger Helper, mac & cheese, diced tomatoes, chicken broth added to Most Needed; peanut butter and cereal demoted. Date stamp → September 2026.

### Batch 1 (2026-07-06, deployed + verified live)

- Hero secondary buttons fixed — were rendering white-on-white; `.hero .btn` now keeps navy text, no underline ([style.css](../site/css/style.css)).
- Address relocation 820 Cleveland Rd E → **607 S. Main St** across all pages, footer ([main.js](../site/js/main.js)), Google Maps links, and CLAUDE.md.
- 501(c)(3) highlighted: footer line, About callout, monetary-page copy (no EIN — client didn't have it).
- Newsletter unlinked from nav. Page file + AWS infra (Lambda/DynamoDB/API GW) intentionally kept dormant (~$0).
- Simply Give master off-switch: `CAMPAIGNS` flag in [main.js](../site/js/main.js) hides every `[data-campaign="simply-give"]` surface (home banner, events promos, monetary highlight, About mention, Projects nav link). Flip to `true` to restore.
- Community Partners section on homepage — Firelands Vending, Humane Society of Erie County, Gordon Food Service, Cornell's Foods, Vine & Olive. Logos hosted locally under `site/images/sponsors/`, cards link out to each site.
- CLAUDE.md CloudFront note corrected to "live".

### Batch 2/3 (2026-07-06, deployed + verified live)

- NFC/QR digital card at **[/card](https://www.huronhelpinghands.org/card)** — standalone `card/index.html` + vCard (`huron-helping-hands.vcf`). Save-to-Contacts, contact rows, Donate/Facebook/Website buttons. `/card` 302-redirects to `/card/` via the S3 website origin. URL handed to client for card production.
- Facebook feed on the homepage — Page Plugin iframe, sized to container (up to 500px) via a guarded script in main.js so it never clips on mobile. Confirmed pulling live posts.
- Design overhaul **iteration 1** — "warm & community" system pass (cream neutrals, larger radii, softer navy-tinted shadows, more section spacing). Applies site-wide via shared CSS. Direction chosen by client.

### Batch 4 (2026-07-07)

- **Logo swap — corrected hands.** The prior upscaled mark had AI-mangled fingers (two thumbs); replaced with new transparent master `print-assets/hhh_transv2.png`. Regenerated the webp set (header/card `hhh-logo-full.webp`, favicon `hhh-logo.webp`) + `hhh-logo.jpg` — deployed to S3, CloudFront-invalidated, verified live (byte-match). No HTML/CSS change: header + card already plate the logo on white.
- **QR + print collateral for [/card](https://www.huronhelpinghands.org/card/).** Standalone QR — vector PDF (scales for print) + 2400px PNG, navy modules, center logo, error-correction H so the logo doesn't break decoding. Plus a 24-up **Avery 22805** label sheet (`hhh-card-qr-labels-avery22805.pdf`). All in `print-assets/` — local print deliverables, not deployed. Print at 100% / actual size. Real 22805 die verified (side margin 0.78125", col pitch 1.8125", top 0.5", row 1.7"); positions confirmed perfect on a test print.

### Design overhaul

- Homepage restructured (compact two-column hero, split sections, logo strip).
- Interior content pages restructured with a reusable `.two-col` wrapper (about, events, receiving-goods, monetary, current-needs, guidelines, volunteers) + two-column FAQ + tighter section padding. `get-involved-projects` (Simply Give, unlinked) and `get-involved-newsletter` (unlinked) left on the old structure since they're dormant.

## Archived

- **Optional design polish**: warm accent (`--hhh-warm`) used more, hero imagery. Superseded 2026-12-26: the redesign dropped the warm palette, and hero photos are covered by the Photography row.


## Carried rows, not yet folded in (2026-09-17)

Rows below were carried in on 2026-09-17 and never merged into the stage sections above: fold each into its section (or strike it as a duplicate) on the next pass through this doc. Full descriptions and comments are in `docs/todoist-archive/`.

### TODO

- **Photography pass: pull usable images from Facebook, request gap shots from client** — Design overhaul remainder **Possible duplicate of:** “- **Photography** (design overhaul): pull usable images from Facebook; request specific sh”
- **Use warm accent (--hhh-warm) more and add hero imagery** — Marked optional in the design overhaul status **Possible duplicate of:** “- **Optional design polish**: warm accent (`--hhh-warm`) used more, hero imagery.”
- **Refresh Current Needs list and stale date** — ways-to-give-current-needs.html still reads 'Last updated: January 2026'

### Blocked

- **Build CashApp/Venmo block on the monetary page** — Tap-to-pay deep links + QR with tap-vs-scan explainer; waiting on handles and QR images **Possible duplicate of:** “- **CashApp/Venmo block** (monetary page): tap-to-pay deep-link buttons (primary on mobile”
- **Add Meet the Team + volunteer spotlight** — Waiting on photos and bios **Possible duplicate of:** “- **Meet the Team + volunteer spotlight.** Waiting on photos + bios.”
- **Delete stray S3 object .DS_Store from the site bucket** — Must run on the admin profile — deletes are blocked on the claude profile
- **Confirm Vine & Olive is the intended sponsor** — Research places it in Sandusky (4917 Milan Rd), not Huron; cards omit city so nothing wrong is shown **Possible duplicate of:** “- **Flag to confirm — Vine & Olive location.** Research places it in Sandusky (4917 Milan ”
