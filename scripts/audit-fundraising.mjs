// Guardrail for the NIS CDC donor information experience.
// Runs against the generated _site artifact. No network or credentials required.
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const base = 'https://www.niscdcghana.org/';
const routes = ['about','programmes','projects','news','nipe-international-school','school-development','corporate-partnerships','accountability','sponsor-a-child','donate'];
const get = path => readFile(resolve('_site', path), 'utf8');
const assert = (condition, message) => { if (!condition) throw new Error(message); };

const index = await get('index.html');
const sitemap = await get('sitemap.xml');
const homeLinks = ['/school-development/','/corporate-partnerships/','/accountability/','/sponsor-a-child/','/donate/'];
for (const href of homeLinks) {
  assert(index.includes('href="' + href + '"'), 'Homepage missing donor navigation: ' + href);
}
for (const id of ['donationForm','donationDesignation','donationStatus','contactForm']) {
  assert(index.includes('id="' + id + '"'), 'Existing donation/contact functionality was removed: ' + id);
}
for(const id of ['donationForm','contactForm']){
  const form=index.split('id="'+id+'"')[1].split('</form>')[0];
  const tel=form.match(/<input name="phone"[^>]*>/)?.[0]||'';
  assert(tel.includes('type="tel"') && tel.includes(' required') && tel.includes('autocomplete="tel"')
    && !/phone.*?optional/i.test(form.split('name="phone"')[0].split('<label>').pop()),'Required phone input missing in '+id);
}
const contactSection = index.split('<section id="contact"')[1].split('</section>')[0];
for (const id of ['contactCall','contactMail','contactChat','contactAddress','contactMap','contactDirections','contactPrivacy','contactStatus']) {
  assert(contactSection.includes('id="'+id+'"'), 'Missing contact feature '+id);
}
const choices = contactSection.split('<select name="category"')[1].split('</select>')[0];
for (const choice of ['General','Donations','Scholarship','Partnership','Volunteer','Safeguarding','Complaint','Media','Programs','Nipe International School','Corporate','Equipment','Investment','Visit']) {
  const option = choices.split('<option value="'+choice+'"')[1]?.split('>')[0];
  assert(option!==undefined, 'Missing enquiry option '+choice);
  if (['Corporate','Equipment','Investment','Visit'].includes(choice)) {
    const route=choice==='Visit'?'Nipe International School':'Partnership';
    assert(option.includes('data-route="'+route+'"') && option.includes('data-topic='),'Missing enquiry routing for '+choice);
  }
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
  const navStart = page.indexOf('<nav class="seo-nav" id="seoNav" aria-label="Website pages">');
  const navEnd = page.indexOf('</nav>', navStart);
  const topNav = navStart >= 0 && navEnd >= 0 ? page.slice(navStart, navEnd) : '';
  assert(topNav, 'Standalone page top navigation missing: ' + route);
  assert(!topNav.includes('nipe-international-school/'),
    'School link must not occupy the top navigation: ' + route);
  assert(topNav.includes('sponsor-a-child/') && topNav.includes('donate/') &&
    topNav.includes('corporate-partnerships/'), 'Essential donor navigation missing: ' + route);
}
const schoolLanding = await get('nipe-international-school/index.html');
assert(schoolLanding.includes('<h1>Nipe International School</h1>'),
  'School landing page must still exist after removing its navigation tab');
const aboutLanding = await get('about/index.html');
assert(aboutLanding.includes('<a href="https://www.niscdcghana.org/nipe-international-school/">Nipe International School</a>'),
  'School landing page must remain discoverable through related pages');
// Unified mobile navigation must be compact, keyboard accessible, and donor-first.
assert(index.includes('id="navToggle" type="button" aria-label="Open navigation menu"') &&
  index.includes('class="mobile-menu-icon"') &&
  index.includes('class="mobile-menu-heading"'),
  'Homepage must use an accessible compact hamburger control, not an oversized Menu label');
assert(index.includes('class="btn btn-small btn-accent nav-donate-link"'),
  'Homepage mobile menu must retain a prominent Donate action');
const headerSource = await get('assets/app.v3.0.0-neon-r2.js');
assert(headerSource.includes("toggle.setAttribute('aria-label',open?'Close navigation menu':'Open navigation menu')") &&
  headerSource.includes("event.key==='Escape'") &&
  headerSource.includes("!nav.contains(event.target)"),
  'Homepage mobile menu must close on Escape and outside clicks and maintain accessible state');
const sharedCss = await get('assets/styles.v2.0.0.css');
assert(sharedCss.includes('.nav-toggle[aria-expanded="true"] .mobile-menu-icon') &&
  sharedCss.includes('.primary-nav .nav-donate-link{order:-1') &&
  sharedCss.includes('.primary-nav .mobile-menu-heading{order:-2'),
  'Mobile menu icon animation and donor-first card styles must be present');
for(const route of routes) {
  const page = await get(route + '/index.html');
  assert(page.includes('id="seoNavToggle" class="seo-menu-toggle" type="button" aria-label="Open navigation menu"') &&
    page.includes('class="seo-donate-link"') &&
    page.includes('class="mobile-menu-heading"'),
    'Standalone page mobile hamburger, styled Donate, or accessible menu header missing: '+route);
}
const navCss = await get('assets/section-pages.css');
assert(navCss.includes('.seo-page .seo-nav{flex-wrap:nowrap;') &&
  navCss.includes('@media(max-width:1260px)'),
  'Navigation must stay on one desktop row or switch to the accessible menu');
const school = await get('school-development/index.html');
for (const text of ['Modern classroom blocks','Essential facilities and care','An ICT and technology centre','id="liveFeed"','data-kind="projects"','donation enquiry']) {
  assert(school.includes(text), 'School development content missing: ' + text);
}
const partner = await get('corporate-partnerships/index.html');
for (const text of ['Fund a project','Give equipment or skills','id="printPartnershipBrief"','no financial return or ownership rights']) {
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


const child = await get('sponsor-a-child/index.html');
const donate = await get('donate/index.html');
for(const value of ['Child sponsorship','safeguarding','/?enquiry=child-sponsorship#contact','/?donation_type=monthly']) {
  assert(child.toLowerCase().includes(value.toLowerCase()), 'Safe child sponsorship journey missing: '+value);
}
for(const number of ['50','100','250','500','1,000','2,000']){
  assert(donate.includes('GH¢'+number), 'Giving amount missing: GH¢'+number);
}
assert(donate.includes('enquiry') && donate.includes('PayPal') && donate.includes('Mobile Money'),
  'Donation page must explain the actual payment readiness');
for(const level of ['Bronze','Silver','Gold']) {
  assert(partner.includes('class="tier-name tier-'+level.toLowerCase()+'">'+level+'</span>'), 'Sponsorship badge missing: '+level);
  assert(navCss.includes('.tier-'+level.toLowerCase()+'{--metal:'),'Missing metal colour for '+level);
}
for(const value of ['GH¢2,000','GH¢5,000','GH¢10,000+'])
  assert(partner.includes(value), 'Corporate tier amount missing: '+value);
for(const value of ['id="suggestedAmountLabel"','data-donation-amount="50"','data-donation-amount="2000"','id="whatsappQuickContact"','id="analyticsConsent"'])
  assert(index.includes(value), 'Donor-first homepage control missing: '+value);
const privacy = await get('assets/donor-privacy.js');
const runtime = await get('assets/runtime-config.js');
assert(privacy.includes('cdc_ga_consent_v1') && privacy.includes('page_location: cleanPageUrl') && privacy.includes("preference === 'yes'"),
  'Analytics must be consent-gated and remove potentially private query parameters');
assert(runtime.includes('analyticsMeasurementId:'), 'Optional analytics config missing');
assert(sources.includes('loadVerifiedWhatsApp()') && publicApp.includes("waButton.href='https://wa.me/'"),
  'WhatsApp must use a public verified contact rather than a fabricated number');
assert(publicApp.includes('initDonationPresets()') && publicApp.includes("btn.textContent='Submit Donation Enquiry'"),
  'Donation presets and truthful enquiry-only CTA are required');
assert(!index.includes('PayPal checkout is available') && !donate.includes('PayPal checkout is available'),
  'Unavailable payment methods must not be marketed as active');

// The private fundraising dashboard reads existing RLS-protected contact records;
// it must not be implemented as a public route or reclassify enquiries as money.
const leadClassifier = await get('assets/fundraising-leads.mjs');
assert(leadClassifier.includes("export function classifyFundraisingLead(message)"),
  'Read-only fundraising classification module not built');
assert(leadClassifier.includes('return null') && leadClassifier.includes("kind:'child'") &&
  leadClassifier.includes("kind:'corporate'"), 'Lead types and unmatched-record guard missing');
assert(publicApp.includes("fundraisingLeads:{label:'Fundraising Follow-up'") &&
  publicApp.includes("if(m.special==='fundraisingLeads')return renderFundraisingLeadsAdmin();"),
  'Fundraising enquiries must have an access-controlled admin navigation entry');
assert(publicApp.includes("async function renderFundraisingLeadsAdmin()") &&
  publicApp.includes("!moduleDefs.fundraisingLeads.roles.includes(currentAdmin.role)") &&
  publicApp.includes("from('contact_messages').select('*')"),
  'Private follow-up must respect current administrator role and existing Neon contact RLS');
assert(publicApp.includes("showMessageDetail(lead,'fundraisingLeads')") &&
  publicApp.includes("showMessageDetail(message,returnModule)"),
  'Lead follow-up navigation must preserve the originating admin module');
assert(!publicApp.includes("p_note:'Reply email opened by administrator.'"),
  'Opening an unsent email must not be recorded as a completed reply');
assert(publicApp.includes('An email draft does not send a message.'),
  'Admin must be told to mark a message replied only after sending');
assert(!index.includes('fundraisingLeadList'), 'Private admin lead lists must never appear in public homepage');

// Owner-confirmed identity: Nipe International School is the child development centre,
// not a subsidiary school belonging to a different parent NGO.
const pageAbout = await get('about/index.html');
const pageSchool = await get('nipe-international-school/index.html');
for (const [route, content] of [['homepage',index],['about',pageAbout],['school',pageSchool]]) {
  assert(!/parent ngo|parent organisation|umbrella child-development organisation|education-focused institution established under/i.test(content),
    'Outdated parent/subsidiary framing returned on '+route);
}
assert(index.includes('id="our-needs"') && index.includes('id="nis-needs-title"'),
  'The purpose and needs must be visible directly on the homepage');
assert(index.indexOf('id="support-pathways"') > index.indexOf('id="home"') &&
  index.indexOf('id="support-pathways"') < index.indexOf('id="about"'),
  'Donate, sponsor and partner options must appear before ordinary background sections');
for(const need of ['Modern classroom blocks','An ICT and technology centre','Practical skills and discovery',
  'Accommodation and staff welfare','Fairer pay and teacher motivation','Essential facilities and care']) {
  assert(index.includes(need), 'Homepage education priority missing: '+need);
}
assert(index.includes('id="verifiedImpactStrip"') && index.includes('id="verifiedImpactStrip" aria-label="Verified impact statistics" hidden'),
  'Unverified placeholder counts must remain hidden from visitors');
assert(publicApp.includes("verifiedImpactStrip').hidden=!top.length"),
  'Show impact counters only when non-demo approved statistics actually exist');
assert(pageAbout.includes('Nipe International School is the Child Development Centre'),
  'About page must explicitly state the unified school and child-development identity');
assert(pageSchool.includes('One school, a whole-child mission'),
  'School page must reflect the educational and developmental mission');
for (const item of ['Accommodation and staff welfare','Fairer pay and teacher motivation',
  'Practical skills and discovery','An ICT and technology centre']) {
  assert(schoolFunding.includes(item), 'NIS funding appeal missing: '+item);
}
assert(corporateFunding.includes('social investors') &&
  corporateFunding.includes('no financial return or ownership rights') &&
  corporateFunding.includes('/?enquiry=impact-funding#contact'),
  'Larger institutional funding must be distinct from charity or promised investment returns');
assert(publicApp.includes("params.get('enquiry')==='impact-funding'") &&
  publicApp.includes("subject.value='NIS project partnership enquiry'"),
  'Institutional funding requests need a working, categorised enquiry handoff');
for (const amount of ['50','100','250','500','1000','2000']) {
  assert(donate.includes('donation_amount='+amount+'&amp;donation_designation=Nipe%20International%20School%20Support#donate'),
    'NIS-directed giving preset missing: '+amount);
}
assert(publicApp.includes("des.value='Nipe International School Support'"),
  'School-directed giving should be preselected only when the actual designation is available');
console.log('PASS: unified NIS identity, six development needs, early support options, school-directed giving and ethical institutional funding.');


// The funding-readiness intake is a staff-only workflow over existing Neon Projects.
// Static templates are intentionally public-safe and carry no personal evidence.
const readinessAsset=await get('assets/nis-funding-readiness.mjs');
assert(readinessAsset.includes('export function newNisProjectDraft(scopeId)') &&
  readinessAsset.includes('export function assessNisProject(row)') &&
  readinessAsset.includes('externallyApproved: false'),
  'Safe NIS draft and external approval safeguards are missing');
assert(publicApp.includes("fundingReadiness:{label:'Funding Readiness'") &&
  publicApp.includes("m.special==='fundingReadiness')return renderFundingReadinessAdmin()") &&
  publicApp.includes("async function renderFundingReadinessAdmin()"),
  'Funding Readiness must exist only in the authenticated staff workspace');
assert(publicApp.includes("!m.roles.includes(currentAdmin.role)") &&
  publicApp.includes("showRecordForm(moduleDefs.projects,null,starter)") &&
  publicApp.includes("defaults?.category==='Nipe School Development'&&obj.is_published"),
  'Unpriced draft creation must be role-restricted and unable to publish immediately');
assert(publicApp.includes(".eq('category','Nipe School Development').order('updated_at'") &&
  publicApp.includes('countNisReadiness(data||[])'),
  'Funding status must derive from existing real NIS project records');
assert(!index.includes('id="nisReadyScopes"') && !index.includes('id="nisReadyCurrent"'),
  'The NIS internal readiness panel must never appear on the public homepage');
const financeGuide=await get('assets/styles.v2.0.0.css');
assert(financeGuide.includes('.nis-ready-grid') &&
  financeGuide.includes('@media(max-width:760px)'),
  'Private funding dashboard must remain mobile-readable');
console.log('PASS: role-limited NIS evidence readiness, four private draft starters, and no invented approvals.');

console.log('PASS: private fundraising triage is role-gated and does not fabricate replies or donations.');

console.log('PASS: donor routes, Ghana cedi giving presets, corporate tiers, safe child enquiries, WhatsApp and privacy-gated analytics.');
console.log('PASS: ten canonical public routes, donor navigation, printable brief, sitemap, and existing donation/contact forms.');
console.log('PASS: donor language avoids implying payment or completed project without verification.');

for(const asset of ['NIS-Institutional-Profile.pdf','NIS-Development-Brief.pdf']){
  const path='assets/'+asset;
  assert(index.includes(path) && transparency.includes(path) && (await get(path)).startsWith('%PDF-'), 'Missing public PDF '+path);
}
for(const path of ['index.html',...routes.map(route=>route+'/index.html')]){
  const page=await get(path);
  assert(!/bank transfer|account number|institutional.financing|for banks|borrower|repayment|lender|#financing|publicDonationInstructions/i.test(page),'Private financing material on '+path);
}
assert(!publicApp.includes('renderBankInstructions') && !publicApp.includes('institutional-financing'), 'Remove legacy public finance paths');
assert(index.includes('id="heroMedia"') && index.includes('Our School. Our Shared Future.') && index.includes('I Want to Help'), 'Restore the school hero');
for (const [i,slug] of ['classrooms','ict','skills','housing','teachers','care'].entries()){
  const path='assets/priorities/vision-'+i+'.webp';
  const small=path.replace(".webp","-small.webp");
  assert(index.includes(small) && school.includes(small) && (await get(small)).startsWith("RIFF"), "Small priority picture missing "+slug);
  assert(index.includes(path) && school.includes(path) && (await get(path)).startsWith('RIFF'), 'Priority picture missing '+slug);
  assert(index.includes('/?priority='+slug+'#contact') && school.includes('/?priority='+slug+'#contact'), 'Support route missing '+slug);
}
assert(index.includes('/?enquiry=payment-instructions#contact') && [index,school].every(page=>page.includes('AI-generated images') && page.includes('#campus')),'Giving request and concept disclosures required');
assert(!/NIS_(EVIDENCE_REGISTER|PROJECT_BUDGET_TEMPLATE)/.test(index+corporateFunding+transparency),
  'Keep evidence and unpriced working sheets out of the public document centre');
console.log('PASS: school appeal, six photographic concepts, private instructions and public guides.');
