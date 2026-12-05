// CDC public browser audit. No authentication, submissions, updates or uploads.
// Only read-only navigation of the public production domain.
import { chromium } from 'playwright';

const SITE = 'https://www.niscdcghana.org/';
function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function requirePublishedContent(page) {
  await page.waitForFunction(() => (
    document.querySelectorAll('#videoGrid .video-card video source[src]').length >= 1 &&
    document.querySelectorAll('#galleryGrid .album-card').length >= 1
  ), null, { timeout: 35000 });
}

const browser = await chromium.launch({ headless: true });
try {
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  desktop.setDefaultTimeout(20000);
  await desktop.goto(SITE, { waitUntil: 'domcontentloaded', timeout: 35000 });
  await desktop.locator('#heroTitle').waitFor({ state: 'visible' });
  await requirePublishedContent(desktop);

  const desktopChecks = await desktop.evaluate(() => ({
    canonical: document.querySelector('link[rel="canonical"]')?.href || '',
    title: document.title,
    h1: document.querySelectorAll('h1').length,
    skipTarget: !!document.querySelector('#main'),
    skipLink: !!document.querySelector('a.skip-link[href="#main"]'),
    galleryCount: document.querySelectorAll('#galleryGrid .album-card').length,
    videoCount: document.querySelectorAll('#videoGrid .video-card').length,
    videoUrls: [...document.querySelectorAll('#videoGrid video source[src]')].map(x => x.src),
    forms: ['contactForm', 'donationForm', 'newsletterForm'].every(id => !!document.getElementById(id)),
    navigation: !!document.querySelector('nav[aria-label="Primary navigation"]'),
  }));
  assert(desktopChecks.canonical === SITE, 'Production canonical URL mismatch');
  assert(desktopChecks.title.includes('Child Development Centre'), 'Incorrect page title');
  assert(desktopChecks.h1 === 1, 'Expected exactly one homepage H1');
  assert(desktopChecks.skipLink && desktopChecks.skipTarget, 'Skip link or target missing');
  assert(desktopChecks.navigation, 'Primary navigation missing');
  assert(desktopChecks.forms, 'A public contact, donation or newsletter form is missing');
  assert(desktopChecks.galleryCount >= 1 && desktopChecks.videoCount >= 1, 'Published media missing');
  assert(desktopChecks.videoUrls.every(url => new URL(url).protocol === 'https:'), 'Non-HTTPS video URL detected');

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  mobile.setDefaultTimeout(20000);
  await mobile.goto(SITE, { waitUntil: 'domcontentloaded', timeout: 35000 });
  await mobile.locator('#navToggle').waitFor({ state: 'visible' });
  await requirePublishedContent(mobile);
  const before = await mobile.locator('#navToggle').getAttribute('aria-expanded');
  await mobile.locator('#navToggle').click();
  const after = await mobile.locator('#navToggle').getAttribute('aria-expanded');
  assert(before === 'false' && after === 'true', 'Mobile navigation did not open');
  const overflow = await mobile.evaluate(() => Math.max(0, document.documentElement.scrollWidth - window.innerWidth));
  assert(overflow <= 4, 'Mobile horizontal overflow of ' + overflow + ' px');
  await mobile.close();

  const admin = await browser.newPage({ viewport: { width: 1366, height: 900 } });
  await admin.goto(SITE + 'admin/', { waitUntil: 'domcontentloaded', timeout: 35000 });
  await admin.locator('#loginForm').waitFor({ state: 'visible' });
  const adminChecks = await admin.evaluate(() => ({
    title: document.title,
    noindex: document.querySelector('meta[name="robots"]')?.content || '',
    login: !!document.querySelector('#loginForm input[type="password"]'),
    recovery: !!document.querySelector('#forgotPassword'),
    oldSignup: !!document.querySelector('#adminSignupForm'),
  }));
  assert(adminChecks.title.includes('Administration'), 'Administration title missing');
  assert(adminChecks.noindex.includes('noindex'), 'Admin page must remain excluded from indexing');
  assert(adminChecks.login && adminChecks.recovery && !adminChecks.oldSignup, 'Current v3 admin entry UI regression');

  console.log('PASS: desktop public site, canonical URL, navigation, forms (not submitted), published gallery and videos.');
  console.log('PASS: mobile navigation and layout (horizontal overflow ' + overflow + ' px).');
  console.log('PASS: standalone admin login page (no credentials used).');
  console.log('Read-only audit complete. No production records or media were changed.');
} finally {
  await browser.close();
}
