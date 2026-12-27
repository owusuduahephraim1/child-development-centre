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


  // Production should never present seeded demo records as actual NGO work.
  await desktop.waitForFunction(() => (document.querySelector('#programFeed')?.textContent || '').trim().length > 0, null, {timeout: 35000});
  const demoViolations = await desktop.evaluate(() => {
    const targets = ['#programFeed','#newsGrid','#eventsGrid','#impactCards','#impactStats','#partnerLogoGrid','#supporterGrid','#leadershipGrid','#resourceList'];
    return targets.filter(selector => {
      const value = document.querySelector(selector)?.textContent || '';
      return /\(\s*Demo\s*\)/i.test(value) || /(?:^|\n)\s*Demo (?:Executive|Programmes|Community|Education|Health|Supporter|Learning)/i.test(value);
    });
  });
  assert(demoViolations.length === 0, 'Demonstration content appeared as verified public evidence in: ' + demoViolations.join(', '));

  const desktopChecks = await desktop.evaluate(() => ({
    canonical: document.querySelector('link[rel="canonical"]')?.href || '',
    favicon: document.querySelector('link[rel="icon"]')?.href || '',
    organisationSchema: !!document.querySelector('script[type="application/ld+json"]'),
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
  assert(desktopChecks.favicon === SITE + 'favicon.png', 'Search favicon is not the first-party PNG');
  assert(desktopChecks.organisationSchema, 'Organisation structured data is missing');
  // Verify the private staff dashboard's read-only classification helper is deployed.
  // No administrator session or donor information is fetched by this check.
  const fundraiserHelper = await desktop.request.get(SITE + 'assets/fundraising-leads.mjs');
  assert(fundraiserHelper.ok(), 'Private fundraising classifier asset is missing from the live deployment');
  const helperSource = await fundraiserHelper.text();
  assert(helperSource.includes('export function classifyFundraisingLead(message)') &&
    helperSource.includes('export function fundraisingLeads(rows,'),
    'Live fundraising classifier asset is incomplete');
  // Asset availability only; do not log in, inspect private drafts, or insert data.
  const nisReadiness = await desktop.request.get(SITE + 'assets/nis-funding-readiness.mjs');
  assert(nisReadiness.ok(), 'NIS project readiness helper missing in production');
  const nisSource = await nisReadiness.text();
  assert(nisSource.includes('export function newNisProjectDraft(scopeId)') &&
    nisSource.includes('export function assessNisProject(row)') &&
    nisSource.includes('externallyApproved: false'),
    'Private funding readiness must preserve unpriced draft and external approval boundaries');
  const faviconResponse = await desktop.request.get(SITE + 'favicon.png');
  assert(faviconResponse.ok() && (faviconResponse.headers()['content-type'] || '').includes('image/png'), 'The favicon PNG is not publicly readable');
  assert(desktopChecks.title.includes('Child Development Centre'), 'Incorrect page title');
  assert(desktopChecks.h1 === 1, 'Expected exactly one homepage H1');
  assert(desktopChecks.skipLink && desktopChecks.skipTarget, 'Skip link or target missing');
  assert(desktopChecks.navigation, 'Primary navigation missing');
  assert(desktopChecks.forms, 'A public contact, donation or newsletter form is missing');
  assert(desktopChecks.galleryCount >= 1 && desktopChecks.videoCount >= 1, 'Published media missing');
  assert(desktopChecks.videoUrls.every(url => new URL(url).protocol === 'https:'), 'Non-HTTPS video URL detected');

  // Donation controls can be exercised without creating an enquiry or charging money.
  const choices = await desktop.locator('#donationForm button[data-donation-amount]').count();
  assert(choices === 6, 'Expected six one-time GHS donation suggestions');
  await desktop.locator('#donationForm button[data-donation-amount="250"]').click();
  assert(await desktop.locator('#donationAmount').inputValue() === '250', 'Donation preset did not populate the enquiry amount');
  assert(await desktop.locator('#donationForm button[data-donation-amount="250"]').getAttribute('aria-pressed') === 'true',
    'Donation preset selection is not accessible');
  assert((await desktop.locator('#donationSubmitButton').textContent()).includes('Enquiry'),
    'Donation CTA must not claim to charge or open checkout');
  const whatsapp = await desktop.locator('#whatsappQuickContact').evaluate(el=>({hidden:el.hidden,href:el.getAttribute('href')}));
  if(!whatsapp.hidden)assert(/^https:\/\/wa\.me\/233\d{9}\?text=/.test(whatsapp.href||''),
    'Public WhatsApp must use a valid configured Ghana contact');
  const analytics = await desktop.evaluate(() => ({
    configured: !!String(window.CDC_CONFIG?.analyticsMeasurementId||'').trim(),
    trackingLoaded: !!document.querySelector('script[src*="googletagmanager.com/gtag/js"]')
  }));
  if(!analytics.configured)assert(!analytics.trackingLoaded,'Analytics must remain off without a GA4 property');

  const schoolLinks = await desktop.evaluate(() => {
    const ids = ['schoolWebsiteButton', 'schoolWebsiteHero', 'schoolDiscoverButton', 'footerSchoolLink', 'schoolAdmissionsButton'];
    return Object.fromEntries(ids.map(id => {
      const el = document.getElementById(id);
      return [id, el ? { href: el.getAttribute('href'), disabled: el.getAttribute('aria-disabled') } : null];
    }));
  });
  const schoolHref = schoolLinks.schoolWebsiteButton?.href || null;
  for (const id of ['schoolWebsiteButton', 'schoolWebsiteHero', 'schoolDiscoverButton', 'footerSchoolLink']) {
    const entry = schoolLinks[id];
    assert(entry !== null, 'School link missing: ' + id);
    if (schoolHref === null) assert(entry.href === null && entry.disabled === 'true', 'Unconfigured school link is navigable: ' + id);
    else assert(entry.href === schoolHref && entry.disabled !== 'true' && (entry.href.startsWith('https://') || entry.href.startsWith('http://')), 'School link invalid: ' + id);
  }
  const admissions = schoolLinks.schoolAdmissionsButton;
  assert(admissions !== null, 'Admissions link missing');
  if (admissions.href === null) assert(admissions.disabled === 'true', 'Empty admissions URL still navigates');
  else assert(admissions.disabled !== 'true' && (admissions.href.startsWith('https://') || admissions.href.startsWith('http://')), 'Admissions URL invalid');

  // Check each standalone page in the HTML source, without waiting for client-side rendering.
  const routes = ['about','programmes','projects','news','nipe-international-school','school-development','corporate-partnerships','accountability','sponsor-a-child','donate'];
  const sitemapSource = await (await desktop.request.get(SITE + 'sitemap.xml')).text();
  for (const route of routes) {
    const address = SITE + route + '/';
    const response = await desktop.request.get(address, { maxRedirects: 0 });
    assert(response.status() === 200, 'Standalone page must return HTTP 200: ' + address);
    const source = await response.text();
    assert(source.includes('<link rel="canonical" href="' + address + '">'), 'Missing self canonical: ' + route);
    assert(source.includes('<h1>') && source.includes('<main id="main">'), 'Missing heading/body: ' + route);
    assert(source.includes('meta name="description"'), 'Unique metadata missing: ' + route);
    assert(!source.includes('content="noindex'), 'Standalone page excluded from search: ' + route);
    assert(source.includes('href="/favicon.png"'), 'Brand favicon missing: ' + route);
    assert(sitemapSource.includes('<loc>' + address + '</loc>'), 'Sitemap omits route: ' + route);
    if (['news','projects','programmes'].includes(route)) {
      assert(source.includes('id="liveFeed"'), 'Verified listing missing: ' + route);
      assert(!source.includes('demo-community-learning-support'), 'Demo records must not be hardcoded as real news: ' + route);
    }
  }
  // Nipe International School remains a valid page but is no longer a top navigation tab.
  // Check a wide desktop where the full donor navigation should occupy only one row.
  const wideSchool = await browser.newPage({ viewport: { width: 1800, height: 950 } });
  await wideSchool.goto(SITE + 'nipe-international-school/', {waitUntil:'domcontentloaded',timeout:35000});
  const wideNavigation = await wideSchool.evaluate(() => {
    const nav = document.querySelector('#seoNav');
    const links = [...(nav?.querySelectorAll('a') || [])];
    const rect = nav?.getBoundingClientRect();
    return {
      visible:!!nav && getComputedStyle(nav).display !== 'none',
      containsSchool:links.some(link=>link.pathname==='/nipe-international-school/'),
      rows:new Set([...nav.querySelectorAll(':scope > a, :scope > details > summary')].map(link=>Math.round(link.getBoundingClientRect().top))).size,
      navRight:rect?.right||0,
      horizontalOverflow:Math.max(0,document.documentElement.scrollWidth-window.innerWidth),
      hasRelatedSchool:!!document.querySelector('.seo-explore a[href$="/nipe-international-school/"]')
    };
  });
  assert(wideNavigation.visible && !wideNavigation.containsSchool,'School navigation tab was not removed');
  assert(wideNavigation.rows===1,'Top navigation wrapped into multiple desktop lines');
  assert(wideNavigation.navRight<=1800 && wideNavigation.horizontalOverflow<=4,
    'Standalone desktop header overflows available space');
  assert(!wideNavigation.hasRelatedSchool,
    'The school page should not link to itself in its related-page collection');
  const involvement = wideSchool.getByText('Get Involved', {exact:true}).first();
  await involvement.click();
  assert(await wideSchool.locator('#seoNav a[href="/corporate-partnerships/"]').isVisible(),'Project partnership navigation missing');
  await wideSchool.keyboard.press('Escape');
  assert(!(await wideSchool.locator('#seoNav a[href="/corporate-partnerships/"]').isVisible()),'Submenu must close');
  for (const file of ['NIS-Development-Brief.pdf','NIS-Institutional-Profile.pdf']) {
    const brief = await desktop.request.get(SITE + 'assets/' + file);
    assert(brief.ok() && (await brief.body()).subarray(0,5).toString()==='%PDF-', 'Missing public brief '+file);
  }
  await wideSchool.goto(SITE+'?priority=ict#contact', {waitUntil:'domcontentloaded'});
  await wideSchool.waitForFunction(() => document.querySelector('#contactForm [name="subject"]')?.value === 'School project support: An ICT and technology centre');
  assert(await wideSchool.locator('#contactForm [name="category"]').inputValue()==='Partnership','ICT offer misrouted');
  await wideSchool.locator('#contactCall[href]').waitFor({state:'visible'});
  assert(await wideSchool.evaluate(()=>{
    const rect=s=>document.querySelector(s).getBoundingClientRect();
    const link=(id,prefix)=>document.getElementById(id).href.startsWith(prefix);
    const src=document.getElementById('contactMap').src;
    return link('contactCall','tel:+') && link('contactMail','mailto:') &&
      link('contactChat','https://wa.me/') && link('contactDirections','https://www.google.com/maps/dir/') &&
      src.includes('google.com/maps') && !src.includes('!5e1!3m2!1s') &&
      Math.abs(rect('.contact-campus').top-rect('#contactForm').top)<2 &&
      rect('#contactDetails').right<=rect('#contactForm').left;
  }),'Check desktop contact links, street map configuration and panel alignment');
  await wideSchool.locator('#contactForm textarea').fill('Synthetic visit question');
  await wideSchool.locator('#contactForm select').selectOption('Visit');
  assert(await wideSchool.locator('#contactForm [name="subject"]').inputValue()==='' &&
    await wideSchool.locator('#contactForm textarea').inputValue()==='Synthetic visit question',
    'Switching topics must clear only untouched prefilled text');
  const pictures = wideSchool.locator('#our-needs article img');
  assert(await pictures.count()===6,'Missing school development images');
  for (const img of await pictures.all()) {
    await img.scrollIntoViewIfNeeded();
    await img.evaluate(el=>el.decode());
    assert(await img.evaluate(el=>el.naturalWidth>0 && el.currentSrc.includes('?v=5') && Math.abs(el.naturalWidth/el.naturalHeight-1.5)<.02),'Priority image is missing or outdated');
  }
  assert(!await wideSchool.locator('#publicDonationInstructions, #bank-transfer').count(),'Public payment details must stay off the page');
  await wideSchool.close();
  const schoolPhone = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await schoolPhone.goto(SITE + 'nipe-international-school/',{waitUntil:'domcontentloaded',timeout:35000});
  await schoolPhone.locator('#seoNavToggle').waitFor({state:'visible'});
  assert(await schoolPhone.locator('#seoNavToggle').getAttribute('aria-expanded')==='false',
    'School page mobile menu must start collapsed');
  await schoolPhone.locator('#seoNavToggle').click();
  assert(await schoolPhone.locator('#seoNavToggle').getAttribute('aria-expanded')==='true' &&
    await schoolPhone.locator('#seoNav').isVisible(),
    'School page mobile menu must expand accessibly');
  assert(await schoolPhone.locator('#seoNavToggle').getAttribute('aria-label') === 'Close navigation menu',
    'School mobile hamburger needs an accessible close label');
  assert(await schoolPhone.locator('.seo-nav .seo-donate-link').isVisible(),
    'Styled Donate action must be visible in school mobile menu');
  await schoolPhone.keyboard.press('Escape');
  assert(await schoolPhone.locator('#seoNavToggle').getAttribute('aria-expanded') === 'false' &&
    !(await schoolPhone.locator('#seoNav').isVisible()),
    'Escape must close school mobile navigation and reset its ARIA state');
  await schoolPhone.locator('#seoNavToggle').click();
  await schoolPhone.locator('body').dispatchEvent('pointerdown');
  assert(await schoolPhone.locator('#seoNavToggle').getAttribute('aria-expanded') === 'false',
    'Outside tap must close standalone mobile menu');
  const schoolOverflow = await schoolPhone.evaluate(()=>
    Math.max(0,document.documentElement.scrollWidth-window.innerWidth));
  assert(schoolOverflow<=4,'Standalone mobile page horizontal overflow: '+schoolOverflow);
  await schoolPhone.close();

  const standalone = await browser.newPage({ viewport: { width: 1366, height: 920 } });
  await standalone.goto(SITE + 'nipe-international-school/', { waitUntil: 'domcontentloaded' });
  await standalone.locator('#schoolSiteLink').waitFor({ state: 'visible' });
  const standaloneLinks = await standalone.evaluate(() => ['schoolSiteLink','schoolAdmissionLink'].map(id => ({
    href:document.getElementById(id).getAttribute('href'),disabled:document.getElementById(id).getAttribute('aria-disabled')
  })));
  for (const link of standaloneLinks) if(link.href === null)
    assert(link.disabled === 'true', 'Unconfigured school external link is active');
  await standalone.close();

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  mobile.setDefaultTimeout(20000);
  await mobile.goto(SITE, { waitUntil: 'domcontentloaded', timeout: 35000 });
  await mobile.locator('#navToggle').waitFor({ state: 'visible' });
  await requirePublishedContent(mobile);
  await mobile.locator('#contactDetails').waitFor({state:'visible'});
  assert(await mobile.evaluate(()=>{
    const rect=s=>document.querySelector(s).getBoundingClientRect();
    const actions=Array.from(document.querySelectorAll('#contactDetails a[href]'));
    return actions.length===3 && actions.every(a=>a.getBoundingClientRect().height>=44) &&
      rect('#contactDetails').bottom<=rect('#contactForm').top &&
      rect('#contactForm').bottom<=rect('.contact-campus').top &&
      rect('.contact-campus').bottom<=rect('#contactVisit').top+1;
  }),'Mobile contact shortcuts, form and visitor information must fit in order');
  console.log('PASS: public contact actions, map configuration, topic switching and mobile layout');
  for (const form of ['#contactForm','#donationForm']) {
    const tel=mobile.locator(form+' [name="phone"]');
    assert(await tel.evaluate(el=>el.required && el.type==='tel' && el.autocomplete==='tel'
      && el.validity.valueMissing && parseFloat(getComputedStyle(el).fontSize)>=16),
      'A required mobile phone field is missing on '+form);
  }
  const tiers=await browser.newPage({viewport:{width:320,height:640},isMobile:true,hasTouch:true});
  await tiers.goto(SITE+'corporate-partnerships/',{waitUntil:'domcontentloaded'});
  const badges=await tiers.locator('.tier-name').evaluateAll(labels=>labels.map(el=>({
    name:el.textContent, background:getComputedStyle(el).backgroundImage,
    tap:el.parentElement.querySelector('a').getBoundingClientRect().height
  })));
  assert(badges.map(b=>b.name).join(',')==='Bronze,Silver,Gold'
    && new Set(badges.map(b=>b.background)).size===3 && badges.every(b=>b.tap>=44),
    'Sponsorship tags must be distinct and links easy to tap');
  assert(await tiers.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Sponsorship page overflow at 320px');
  await tiers.close();
  console.log('PASS: required phone controls, distinct tier colours and compact sponsorship layout.');
  const before = await mobile.locator('#navToggle').getAttribute('aria-expanded');
  await mobile.locator('#navToggle').click();
  const after = await mobile.locator('#navToggle').getAttribute('aria-expanded');
  assert(before === 'false' && after === 'true', 'Mobile navigation did not open');
  assert(await mobile.locator('#navToggle').getAttribute('aria-label') === 'Close navigation menu' &&
    await mobile.locator('.primary-nav .nav-donate-link').isVisible(),
    'Homepage mobile menu must expose its close label and clear Donate action');
  const mobileHeader = await mobile.evaluate(() => ({
    height:document.querySelector('.nav-wrap')?.getBoundingClientRect().height || 0,
    toggle:document.querySelector('#navToggle')?.getBoundingClientRect().width || 0,
    hasBars:document.querySelectorAll('#navToggle .mobile-menu-icon span').length === 3
  }));
  assert(mobileHeader.height <= 80 && mobileHeader.toggle >= 44 && mobileHeader.toggle <= 50 && mobileHeader.hasBars,
    'Homepage mobile header must be compact and have a 44px-plus accessible hamburger button');
  await mobile.keyboard.press('Escape');
  assert(await mobile.locator('#navToggle').getAttribute('aria-expanded') === 'false' &&
    !(await mobile.locator('#primaryNav').isVisible()),
    'Escape should close homepage menu and reset ARIA state');
  await mobile.locator('#navToggle').click();
  await mobile.locator('body').dispatchEvent('pointerdown');
  assert(await mobile.locator('#navToggle').getAttribute('aria-expanded') === 'false',
    'Touch outside the mobile menu must dismiss it');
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
  console.log('PASS: public activity, impact, partnerships, leaders and resource sections do not expose demonstration seeds as actual evidence.');
  console.log('PASS: optional school and admissions URLs respect configured availability.');
  console.log('PASS: ten standalone SEO pages and sitemap entries with self-canonical URLs.');
  console.log('PASS: mobile navigation and layout (horizontal overflow ' + overflow + ' px).');
  console.log('PASS: standalone admin login page (no credentials used).');
  console.log('Read-only audit complete. No production records or media were changed.');
} finally {
  await browser.close();
}
