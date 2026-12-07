# Google Search Console indexing review: NIS Child Development Centre

Reviewed: December 7, 2026
Canonical public homepage: https://www.niscdcghana.org/
Domain property: niscdcghana.org

## Owner-provided Search Console evidence

Two examples appeared in the screenshot's December 4, 2026 Page indexing report:
- One "Page with redirect".
- One "Crawled - currently not indexed".
- Zero indexed pages.

The screenshot did not identify either exact example URL. The December 4 snapshot precedes the December 5 domain and SEO cutover, so it does not prove the current website is blocked.

## Website verification

- `https://niscdcghana.org/` redirects to `https://www.niscdcghana.org/`. This is intentional and should remain.
- `https://www.niscdcghana.org/` is the single canonical public homepage.
- `https://www.niscdcghana.org/robots.txt` allows crawling and refers to the sitemap.
- `https://www.niscdcghana.org/sitemap.xml` lists the single canonical homepage and no redirecting apex URL.
- Canonical meta tag, official favicon and Organization/WebSite structured data are present in the initial HTML.
- Homepage title and description were updated on December 7 to identify NIS Child Development Centre and Ghana.
- A production health monitor now checks canonical HTTP 200, absence of a noindex directive and canonical sitemap alignment. The first successful post-deployment rerun was GitHub run 47828071288.
- The site remains a JavaScript-enhanced single-page website. Googlebot generally renders JavaScript, but search indexing is not guaranteed.

## How to interpret reports and avoid misleading "fixes"

"Page with redirect" is expected if its example is `https://niscdcghana.org/`. Google's index normally holds the redirect *destination*, not its source. Do not remove the apex redirect or submit both URL variants in the sitemap.

"Crawled - currently not indexed" means Google discovered/crawled a page but has not added it to the index. This is not sufficient to identify a technical defect without seeing the example URL, last crawl, page fetch and canonical details. Brand-new canonical URLs can remain in that state while Google evaluates their contents.

## Search Console operator procedure

1. Select the verified **Domain property** `niscdcghana.org`.
2. Go to Indexing > Pages > Crawled - currently not indexed, then open the affected example URL.
3. Inspect the *Google Index* tab for the exact URL, most recent crawl date, page fetch status, user-declared canonical and Google-selected canonical.
4. For the intended homepage `https://www.niscdcghana.org/`, use Test Live URL and Request Indexing once if eligible and updated.
5. Do not run "Validate Fix" against an intentional redirect and do not repeatedly resubmit an unchanged sitemap. Check the index report after its data refresh.
6. If the exact affected URL turns out to be the public homepage and still remains unindexed after Google's new crawl, review Googlebot rendered HTML, server responses, relevant content quality, and link discovery before making further changes.

## Limitations

Google alone determines indexing and ranking. GitHub and site monitoring can validate crawl readiness but cannot mark a Search Console URL indexed. The precise report example URLs are not available in the two screenshots.

Official Google references:
- https://support.google.com/webmasters/answer/7440203
- https://support.google.com/webmasters/answer/9012289
- https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics
- https://developers.google.com/search/docs/appearance/title-link
