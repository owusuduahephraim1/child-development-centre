# NIS Child Development Centre: Search-indexable information pages

Implemented for `https://www.niscdcghana.org/` on December 7, 2026.

## Canonical routes

- `/about/`: organisation overview, purpose, values and parent/school relationship
- `/programmes/`: programme focus areas and verified published programme listing
- `/projects/`: project accountability framework and verified project listing
- `/news/`: verified public news, publication and safeguarding context
- `/nipe-international-school/`: dedicated school information and independently controlled outbound links

The homepage remains unchanged in its core navigation and administrative functions. Crawlable footer links connect the homepage to these standalone routes. Google receives distinct titles, descriptions, canonical tags, breadcrumbs, structured data, favicon and public headings for each route directly in the served HTML, before JavaScript.

## How the pages are generated

- Source generator: `scripts/build-section-pages.py`.
- Shared styles: `assets/section-pages.css`.
- Read-only updates: `assets/section-pages.js`.
- Build entry: `scripts/build-pages.mjs`; generates `_site/<route>/index.html` and the canonical sitemap.
- Deployment: `.github/workflows/pages.yml`.
- Browser audit: `scripts/audit-public.mjs`; runs after a successful Pages workflow, as well as weekly and on manual request.

The XML sitemap includes the root and the five canonical section routes; redirects and administrative pages are not included. Do not add dynamic fragment identifiers (`#about`, etc.) as extra sitemap URLs.

## Source and quality policy

The production Neon database contained four programme, four project and four news records explicitly marked as demonstrations as of this implementation. These are **not verified real organisational activity**. The static pages do not promote those samples as actual work or publish fictional news.

The read-only listing script requests only published records through the existing anonymous Neon client, and excludes records marked `demo-...`, `(Demo)` and similar clearly identified demonstration/sample/fictional text. Draft records are not shown. When no genuine published records are available, the pages present a transparent empty state instead of making claims about delivered work.

**Editorial control:** The title-based demo filter is an additional safeguard and cannot replace verifying claims, dates, consent, images and publication approval before an administrator marks content public.

## Administrator updates

Programme/project/news changes are loaded through the public Neon data API on each page visit. The core SEO HTML is evergreen and remains visible without JavaScript. Individual article detail URLs are **not** generated for demonstration records. When verified, substantial articles become available, plan separate canonical article detail pages rather than publishing dummy article URLs.

Nipe International School website and admissions links are deliberately unclickable when the saved corresponding URL is empty, following the existing homepage behavior. The page script can enable each link independently after an administrator sets it.

## Safe maintenance

- Keep `www.niscdcghana.org` as the sole canonical host.
- Preserve `https://niscdcghana.org/` → `https://www.niscdcghana.org/` redirect.
- Do not add `/admin/` or old GitHub Pages URLs to the sitemap.
- Avoid `<lastmod>` without a verifiable per-page revision date.
- Avoid indexing sample or fabricated organisational claims.
- Verify the five URLs after each deploy and inspect Google Search Console for indexing. Search engines may choose not to index every submitted page.

Google guidance:
- https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics
- https://developers.google.com/search/docs/crawling-indexing/links-crawlable
- https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
