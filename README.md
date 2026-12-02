# FORGE

FORGE is a fictional fitness website and portfolio project by [PAVANP](https://pavanp.me). The production site is static. Memberships, trials and bookings run locally in the browser, collect no personal details and send no payments or reservations.

## Develop locally

Use Node.js 22 or later with npm. Run these commands from the repository root.

```sh
npm ci
npm run dev -- --host 0.0.0.0
npm test
npm run build
npm run test:browser
```

Vite serves the development application on port 5173. The browser suite uses Chromium at `/usr/bin/chromium` by default. Set `CHROMIUM_PATH` for another installation and `FORGE_SCREENSHOT_DIR` to change the output directory. Browser checks target the production build and write desktop and mobile screenshots to `test-results/`.

## Edit and publish content

| Editable content | Location |
| --- | --- |
| Brand name, credit, campaign text, image references and page metadata | `src/content.mjs`, sections `brand`, `images` and `routes` |
| Facility descriptions and hotspot positions | `src/content.mjs`, section `zones`. Hotspot coordinates are percentages from the image’s left and top edges. |
| Training programmes, trainers, classes and weekly schedule | `src/content.mjs`, sections `programmes`, `trainers`, `classTypes` and `schedule`. Schedule tuples hold a day index starting with Monday, time, class ID and sample spots. |
| Sample AUD prices and access options | `src/content.mjs`, section `membership`. Duration discounts apply to the base rate after visit frequency, before extras. |
| Exercise catalogue and planning rules | `src/logic.mjs` |
| FAQ | `src/content.mjs`, section `faqs` |
| Page layouts, supporting copy and visual tokens | `src/app.jsx`, `src/pages.jsx`, `src/tools.jsx` and `src/style.css` |
| Campaign, facility and trainer imagery | `public/media/`. Replace the WebP files or update their references in `images`. Publish only imagery you have permission to use. |
| Equipment meshes, lighting and particles | `src/scene.js`. The models and textures are generated in code. |
| Wordmark icon and document defaults | `public/forge.svg` and `index.html` |

Content is exported as plain data from a single module so it can be migrated to a CMS or PAVANP Studio without replacing the presentation or demo logic. PAVANP Studio integration is future work. FORGE does not call any hosted AI or paid API. The campaign imagery represents fictional people and places and is served as static WebP files.

## Host the site

Run `npm ci` and `npm run build`, then publish `dist/` to a static host at the root of the approved domain. Each route has an HTML entry with pre-rendered page content, metadata and the shared asset bundle. Enable directory index serving and use `404.html` for missing paths. Confirm direct navigation, including `/facilities` and `/timetable`, before connecting the approved domain. No database, server secrets, checkout service, external fonts or APIs are required.

### GitHub Pages

In the repository's **Settings → Pages**, choose **GitHub Actions** as the source. The workflow in `.github/workflows/pages.yml` builds, tests and publishes `dist/` on pushes to `main`. Run the workflow manually from **Actions** if Pages was enabled after the last push. The workflow detects the Pages URL and builds for its path.

In **Settings → Pages → Custom domain**, save `fitness.pavanp.me`. In the DNS zone for `pavanp.me`, add a **CNAME** named `fitness` pointing to `pavan0710-1.github.io`. Use **DNS only** in Cloudflare. Once GitHub verifies the domain and provisions its certificate, enable **Enforce HTTPS**. Run the workflow again if the first deployment was built for the default project URL.
