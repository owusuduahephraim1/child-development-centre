import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const out = resolve(root, '_site');

function cleanUrl(value) {
  const v = String(value || '').trim();
  if (!v) return '';
  return v.endsWith('/') ? v : v + '/';
}

function js(value) {
  return JSON.stringify(String(value || ''));
}

function absoluteUrl(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  try {
    const url = new URL(raw);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

function upsertHeadTag(html, pattern, tag) {
  return pattern.test(html)
    ? html.replace(pattern, tag)
    : html.replace('</head>', `  ${tag}\n</head>`);
}

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

await cp(resolve(root, 'assets'), resolve(out, 'assets'), { recursive: true });
await cp(resolve(root, 'admin'), resolve(out, 'admin'), { recursive: true });
await cp(resolve(root, 'index.html'), resolve(out, 'index.html'));
for (const icon of ['favicon.png', 'favicon.ico', 'apple-touch-icon.png']) {
  await cp(resolve(root, icon), resolve(out, icon));
}
await writeFile(resolve(out, '.nojekyll'), '');

const repoOwner = process.env.GITHUB_REPOSITORY_OWNER || '';
const repoName = String(process.env.GITHUB_REPOSITORY || '').split('/')[1] || '';
const defaultCanonical = repoOwner && repoName
  ? `https://${repoOwner}.github.io/${repoName}/`
  : '';

const canonicalUrl = cleanUrl(process.env.CDC_CANONICAL_URL || defaultCanonical);
const seoShareImageUrl = absoluteUrl(process.env.CDC_SEO_SHARE_IMAGE_URL);
const ga4Candidate = String(process.env.CDC_GA4_MEASUREMENT_ID || '').trim();
const analyticsMeasurementId = /^G-[A-Z0-9]{4,15}$/.test(ga4Candidate) ? ga4Candidate : '';
const config = `window.CDC_CONFIG = {
  neonAuthUrl: ${js(process.env.CDC_NEON_AUTH_URL)},
  neonDataApiUrl: ${js(process.env.CDC_NEON_DATA_API_URL)},
  canonicalUrl: ${js(canonicalUrl)},
  version: "3.0.0",
  videoUploadWorkerUrl: ${js(process.env.CDC_MEDIA_WORKER_URL)},
  bootstrapOrganisationLogo: ${js(process.env.CDC_ORGANISATION_LOGO_URL)},
  bootstrapSchoolLogo: ${js(process.env.CDC_SCHOOL_LOGO_URL)},
  analyticsMeasurementId: ${js(analyticsMeasurementId)}
};
`;

await writeFile(resolve(out, 'assets/runtime-config.js'), config);

let index = await readFile(resolve(out, 'index.html'), 'utf8');
if (canonicalUrl) {
  index = upsertHeadTag(index, /<link(?:\s+id="canonicalUrl")?\s+rel="canonical"[^>]*>/i, `<link id="canonicalUrl" rel="canonical" href="${canonicalUrl}">`);
  index = upsertHeadTag(index, /<meta(?:\s+id="ogUrl")?\s+property="og:url"[^>]*>/i, `<meta id="ogUrl" property="og:url" content="${canonicalUrl}">`);
}
if (seoShareImageUrl) {
  index = upsertHeadTag(index, /<meta(?:\s+id="ogImage")?\s+property="og:image"[^>]*>/i, `<meta id="ogImage" property="og:image" content="${seoShareImageUrl}">`);
  index = upsertHeadTag(index, /<meta\s+property="og:image:secure_url"[^>]*>/i, `<meta property="og:image:secure_url" content="${seoShareImageUrl}">`);
  index = upsertHeadTag(index, /<meta(?:\s+id="twitterImage")?\s+name="twitter:image"[^>]*>/i, `<meta id="twitterImage" name="twitter:image" content="${seoShareImageUrl}">`);
}
await writeFile(resolve(out, 'index.html'), index);

// Render genuine standalone HTML pages for search engines and visitors.
const sectionPaths = JSON.parse(execFileSync('python3', ['scripts/build-section-pages.py', out, canonicalUrl], { encoding: 'utf8' }));
const expectedSections = ['about/', 'programmes/', 'projects/', 'news/', 'nipe-international-school/', 'school-development/', 'corporate-partnerships/', 'accountability/', 'sponsor-a-child/', 'donate/'];
if (sectionPaths.length !== expectedSections.length || new Set(sectionPaths).size !== sectionPaths.length ||
    expectedSections.some(path => !sectionPaths.includes(path))) {
  throw new Error('Section page manifest must contain ten unique approved canonical routes');
}

const robots = canonicalUrl
  ? `User-agent: *\nAllow: /\n\nSitemap: ${canonicalUrl}sitemap.xml\n`
  : 'User-agent: *\nAllow: /\n';
await writeFile(resolve(out, 'robots.txt'), robots);

const sitemapUrls = canonicalUrl ? [canonicalUrl, ...sectionPaths.map(path => canonicalUrl + path)] : [];
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n'
  + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + sitemapUrls.map(url => '  <url><loc>' + url + '</loc></url>').join('\n')
  + '\n</urlset>\n';
await writeFile(resolve(out, 'sitemap.xml'), sitemap);

console.log(`Prepared GitHub Pages artifact at ${out}`);
