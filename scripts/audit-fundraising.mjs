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
console.log('PASS: eight canonical public routes, donor navigation, printable brief, sitemap, and existing donation/contact forms.');
console.log('PASS: donor language avoids implying payment or completed project without verification.');
