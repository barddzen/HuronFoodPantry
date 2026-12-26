# HuronFoodPantry - Code Patterns

Community food pantry website hosted on AWS S3 + CloudFront.

---

## Project Structure

```
HuronFoodPantry/
├── site/                      # Deploy target (synced to S3)
│   ├── index.html             # Home page
│   ├── about.html             # About the pantry
│   ├── events.html            # Events calendar
│   ├── receiving-goods.html   # How to receive assistance
│   ├── ways-to-give-*.html    # Donation pages (monetary, guidelines, current needs)
│   ├── get-involved-*.html    # Volunteer pages (volunteers, projects, newsletter)
│   ├── css/base.css           # Color tokens (light + dark), header, buttons, footer
│   ├── css/pages.css          # Hero, hours strip, Home and About sections
│   ├── css/inner.css          # Lists, steps, dates, needs, newsletter form
│   ├── js/mark.js             # Logo shape as inline SVG, loaded before main.js
│   ├── js/main.js             # Nav/footer injection, campaign dates, mobile menu
│   └── images/                # Logos (webp + originals)
├── website/                   # OLD Squarespace code-block snippets (archived)
├── docs/                      # Planning documents
├── *.pdf                      # Marketing materials
└── CLAUDE.md                  # Project docs for Claude Code
```

## Page Template

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Page Title | Huron Helping Hands Food Pantry</title>
  <meta name="description" content="...">
  <link rel="icon" type="image/webp" href="images/hhh-logo.webp">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Source+Sans+Pro:wght@400;600;700&display=swap">
  <link rel="stylesheet" href="css/base.css">
  <link rel="stylesheet" href="css/pages.css">
  <link rel="stylesheet" href="css/inner.css">
</head>
<body>
  <main id="main-content">
    <section class="hero hero--page">
      <div class="wrap hero__inner">
        <div class="hero__mark" data-mark></div>
        <div class="hero__text"><h1>Page title</h1><p>One or two sentences.</p></div>
      </div>
    </section>
    <!-- Then sections: <section class="section"> alternating with "section section--band" -->
  </main>
  <script src="js/mark.js"></script>
  <script src="js/main.js"></script>
</body>
</html>
```

## Rules

- Static HTML only — no build system, no frameworks
- All deployable pages in `site/` directory
- Nav and footer live in `js/main.js` — single source of truth
- Styles in `css/base.css`, `css/pages.css` and `css/inner.css` — no `!important`
- Colors only through the variables in `css/base.css`, so dark mode keeps working
- Keep language accessible — this serves community members seeking assistance
- Deploy: `aws s3 sync site/ s3://www.huronhelpinghands.org/ --region us-east-2 --cache-control no-cache --exclude ".DS_Store" --exclude "*/.DS_Store"`
