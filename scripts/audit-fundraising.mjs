// Guardrail for the NIS CDC donor information experience.
// Runs against the generated _site artifact. No network or credentials required.
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const base = 'https://www.niscdcghana.org/';
const routes = ['about','programmes','projects','news','nipe-international-school','school-development','corporate-partnerships','accountability'];
const get = path => readFile(resolve('_site', path), 'utf8');
const assert = (condition, message) => { if (!condition) throw new Error(message); };

const index = await get('index.html');
const sitemap = await get('sitemap.xml');
const homeLinks = ['/school-development/','/corporate-partnerships/','/accountability/'];
for (const href of homeLinks) {
  assert(index.includes('href="' + href + '"'), 'Homepage missing donor navigation: ' + href);
}
for (const id of ['donationForm','donationDesignation','donationStatus','contactForm','publicDonationInstructions']) {
  assert(index.includes('id="' + id + '"'), 'Existing donation/contact functionality was removed: ' + id);
}
assert(index.includes('id="school-development-appeal"'), 'Homepage school fundraising appeal missing');
assert(!index.includes('donations already received'), 'Avoid unsupported donation claims');

for (const route of routes) {
  const address = base + route + '/';
  const page = await get(route + '/index.html');
  assert(page.includes('<link rel="canonical" href="' + address + '">'), 'Canonical missing: ' + route);
  assert(page.includes('<h1>') && page.includes('<main id="main">'), 'Semantic page structure missing: ' + route);
  assert(page.includes('name="description"'), 'Meta description missing: ' + route);
  assert(page.includes('href="/favicon.png"'), 'Favicon missing: ' + route);
  assert(sitemap.includes('<loc>' + address + '</loc>'), 'Sitemap route missing: ' + route);
  assert(!page.includes('content="noindex'), 'Public page unexpectedly noindex: ' + route);
}
const school = await get('school-development/index.html');
for (const text of ['Classrooms and furniture','Water and sanitation','ICT and digital learning','id="liveFeed"','data-kind="projects"','donation enquiry']) {
  assert(school.includes(text), 'School development content missing: ' + text);
}
const partner = await get('corporate-partnerships/index.html');
for (const text of ['Classroom development partner','In-kind and skills partner','id="printPartnershipBrief"','due diligence','separate legal and financial assessment']) {
  assert(partner.toLowerCase().includes(text.toLowerCase()), 'Partnership page content missing: ' + text);
}
const transparency = await get('accountability/index.html');
for (const text of ['Donation enquiry','Verified donation','safeguarding','tax-deductible']) {
  assert(transparency.toLowerCase().includes(text.toLowerCase()), 'Accountability page content missing: ' + text);
}
const sources = await get('assets/section-pages.js');
assert(sources.includes('isDemo') && sources.includes("removeAttribute('href')"), 'Existing demo and school-link guards missing');
assert(sources.includes("printPartnershipBrief"), 'Printable partner brief handler missing');

// Evidence-only publishing is necessary because the original CDC project,
// campaign, leadership, partner and public-impact records contain demo seeds.
const publicApp = await get('assets/app.v3.0.0-neon-r2.js');
const projectListing = await get('assets/section-pages.js');
const schoolFunding = await get('school-development/index.html');
const corporateFunding = await get('corporate-partnerships/index.html');
assert(publicApp.includes('function isDemoPublicRecord(row)'), 'Public demo exclusion helper missing');
for (const name of ['loadImpact','loadFeed','loadNews','loadEvents','loadLeadership','loadSupporters','loadResources']) {
  const start = publicApp.indexOf('async function ' + name + '(');
  assert(start !== -1, 'Public evidence check missing: ' + name);
  const end = publicApp.indexOf('\n', start);
  assert(publicApp.slice(start,end).includes('isDemoPublicRecord('), 'Demo content can leak from ' + name);
}
assert(publicApp.includes('projectPublicationReviewed') && publicApp.includes('nipe school development'),
  'Admin project readiness gate missing');
assert(publicApp.includes("async function prefillFundingEnquiry()"),
  'Verified project-to-contact intake handoff missing');
assert(publicApp.includes(".eq('id',id).eq('is_published',true)"),
  'Project prefill must resolve a published record before using its title');
assert(schoolFunding.includes('data-school-only="true"'),
  'School development should show school-specific approved projects only');
assert(projectListing.includes("schoolOnly = root.dataset.schoolOnly === 'true'") &&
  projectListing.includes("!isDemo(x)") &&
  projectListing.includes("asText(x.category).toLowerCase() === 'nipe school development'"),
  'School project selection must exclude demo records and unrelated projects');
assert(projectListing.includes('Estimated funding requirement') &&
  !projectListing.includes('record.funding_received'),
  'School project estimates must not claim unverified money received');
assert(corporateFunding.includes('/?enquiry=corporate-partnership#contact'),
  'Partner CTA must prefill the actual contact enquiry');
console.log('PASS: demo records excluded from public evidence, school project readiness and enquiry handoff validated.');

console.log('PASS: eight canonical public routes, donor navigation, printable brief, sitemap, and existing donation/contact forms.');
console.log('PASS: donor language avoids implying payment or completed project without verification.');
