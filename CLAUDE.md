# Huron Helping Hands Food Pantry — Website

## Stack
- **Static HTML/CSS/JS** — no build system, no frameworks
- **Hosting**: AWS S3 + CloudFront (live)
- **Domain**: `www.huronhelpinghands.org` (registered at Route 53)
- **DNS**: Route53
- **Region**: us-east-2 (S3), us-east-1 (ACM/CloudFront)

## Project Structure
```
site/                          # Deploy target — all files here go to S3
├── index.html                 # Home page
├── about.html
├── events.html
├── receiving-goods.html       # "How We Can Help" — food assistance info
├── ways-to-give-monetary.html
├── ways-to-give-current-needs.html
├── ways-to-give-guidelines.html
├── get-involved-volunteers.html
├── get-involved-projects.html # Simply Give campaign
├── get-involved-newsletter.html # Newsletter signup (POSTs to API Gateway)
├── css/base.css               # Color tokens (light + dark), header, buttons, footer
├── css/pages.css              # Hero, hours strip, Home and About sections
├── css/inner.css              # Lists, steps, dates, needs, newsletter form
├── js/mark.js                 # Heart-and-hands logo shape as inline SVG (load before main.js)
├── js/main.js                 # Nav + footer injection, campaign dates, mobile menu
├── js/news.js                 # Home page: shows news/posts.json, or Facebook's page box if it can't load
└── images/                    # Logo files (webp + originals)

mockups/refresh/               # Dec 2026 redesign mockups (NOT deployed); index-with-facebook-sync.html = news layout for the Facebook sync

lambda/                        # Lambda function source
├── hhh-newsletter-signup.py   # Newsletter signup handler (Python 3.12)
└── hhh-facebook-sync.py       # Hourly: latest Facebook posts → news/ in the site bucket

scripts/
├── setup-facebook-sync.sh     # Create or update the sync (David runs it, admin profile)
└── store-facebook-token.py    # Get and store a new Facebook Page token

print-assets/                  # Print deliverables (NOT deployed) — logo master + QR/label PDFs
├── hhh_transv2.png            # Transparent logo master (source for all logo assets)
├── hhh-card-qr.pdf / .png     # /card QR — vector PDF + raster, center logo, ECC-H
└── hhh-card-qr-labels-avery22805.pdf  # 24-up QR sticker sheet; print at 100%

worklog/                       # Work Log source (NOT deployed): changelog-YYYY-qN.mjs, key, row shape, tests
scripts/publish-changelog.mjs  # Writes the Work Log to DynamoDB hhh-worklog

website/                       # OLD Squarespace code-block snippets (preserved for reference)
docs/                          # Planning documents
```

## Deployment
```bash
# Deploy to S3 (additive — `--delete` is blocked by the global safety guard;
# to prune removed files, run the delete yourself on the admin profile)
aws s3 sync site/ s3://www.huronhelpinghands.org/ --region us-east-2 --cache-control no-cache --exclude ".DS_Store" --exclude "*/.DS_Store"

# Invalidate CloudFront cache (once distribution is created)
aws cloudfront create-invalidation --distribution-id ECK9AA6465NAB --paths "/*"
```

## Work Log
Every piece of work for the pantry gets an entry, read in the HOY Portal app (no page on this site, none wanted). After shipping work:
1. Add an entry at the top of the current quarter's `worklog/changelog-YYYY-qN.mjs`: date, `dateLabel`, title, plain-language `items`, `hours` above zero (`estimated: true` unless tracked), and `cost: 0`. The pantry is not billed; use a cost above 0 only when David gives the figure.
2. Test, then publish (try `--dry-run` first):
```bash
node /Users/davidyutzy/Development/HuronFoodPantry/worklog/worklog.test.mjs
AWS_PROFILE=claude node /Users/davidyutzy/Development/HuronFoodPantry/scripts/publish-changelog.mjs
```
- Table: DynamoDB `hhh-worklog` (us-east-2, keys `PK`/`SK`). The publisher only writes: it skips rows the app marked `editedInApp` and never deletes.
- An entry's date and title make its key; don't change them once it is on an invoice.
- `worklog/` sits outside `site/`, so the deploy sync never uploads it. Keep it there.

## AWS Resources
- **S3 Bucket**: `www.huronhelpinghands.org` (us-east-2, static website hosting enabled)
- **ACM Certificate**: `arn:aws:acm:us-east-1:019524460192:certificate/e2486401-57b1-41a4-a4d5-705af2fe7247`
  - Covers: `huronhelpinghands.org` + `*.huronhelpinghands.org`
  - Status: ISSUED
- **CloudFront**: `ECK9AA6465NAB` (domain: `d3rfsda8muk9go.cloudfront.net`)
- **DynamoDB Table**: `hhh-newsletter` (us-east-2, PAY_PER_REQUEST, PK: email)
- **Lambda**: `hhh-newsletter-signup` (us-east-2, Python 3.12, 128MB)
- **IAM Role**: `hhh-newsletter-lambda-role` (DynamoDB PutItem + CloudWatch Logs)
- **API Gateway**: `hhh-api` (HTTP API, ID: `hphusllru8`)
  - Endpoint: `https://hphusllru8.execute-api.us-east-2.amazonaws.com/newsletter`
  - Route: `POST /newsletter`

- **Facebook sync**: Lambda `hhh-facebook-sync`, EventBridge rule of the same name (hourly), role `hhh-facebook-sync-role`, secret `huronfoodpantry/facebook-page-token`, alarm `hhh-facebook-sync-errors` → SNS `hhh-alerts`
  - Owns the `news/` folder in the site bucket. It isn't in `site/`, so never copy or prune it during a deploy
  - Post tags: `#noweb` keeps a post off the site, `#pin` keeps it on top. Setup and token renewal: `docs/facebook-access/setup-steps.md`

### Pull Newsletter Subscribers
```bash
aws dynamodb scan --table-name hhh-newsletter --region us-east-2 --output table
```

### Route53 Hosted Zone
- **Zone ID**: `Z023946711WSYHRBEF0CT`
- **Records**: A ALIAS (naked + www) → CloudFront, ACM validation CNAME, SPF, DKIM, DMARC
- **Nameservers** (set under Route 53 → Registered domains):
  - `ns-885.awsdns-46.net`
  - `ns-1441.awsdns-52.org`
  - `ns-417.awsdns-52.com`
  - `ns-1680.awsdns-18.co.uk`

## Architecture Notes
- Navigation and footer are injected by `js/main.js` — single source of truth
- Colors are `:root` variables in `css/base.css`; dark mode follows the visitor's system setting and overrides the same variables there
- No `!important` declarations (those were Squarespace overrides)
- Brand colors: Navy `#1E3A5F`, Red `#C41E3A`
- Font: Source Sans Pro from Google Fonts, with system stack fallback
- Responsive breakpoints: 1080px (mobile nav), 900px, 620px, 385px
- Hours, address, phone and the food assistance button stay on the first screen of the home page
- Campaigns: `CAMPAIGNS` in `js/main.js` holds each campaign's last day; after it, everything marked `data-campaign` hides itself and everything marked `data-campaign-ended` appears

## Content Guidelines
- Language should be accessible — this serves community members seeking food assistance
- Contact info: 419-616-0088 (general), 419-366-0524 (appointments)
- Email: huronfoodpantry@gmail.com
- Address: 607 S. Main St, Huron, OH 44839
- Hours: Wed 9am-3pm, Thu 10am-2pm
- Service area: Huron, Berlin Heights, 44839 zip code

## Git Remotes
- `origin` — GitHub: https://github.com/barddzen/HuronFoodPantry.git
- `YutzyNAS` — Local NAS: /Volumes/git/HuronFoodPantry.git
