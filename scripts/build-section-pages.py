"""Create standalone, crawlable CDC information pages from verified organisation facts.

The app's current demonstration programmes/projects/news are deliberately NOT
promoted as completed real-world activities or as indexable articles.
"""
from __future__ import annotations

import html
import json
import sys
from pathlib import Path

output = Path(sys.argv[1])
base = sys.argv[2].rstrip("/") + "/"
if not base.startswith("https://"):
    raise ValueError("An HTTPS canonical base URL is required")

pages = {
    "about": {
        "title": "About Nipe International School | NIS Child Development Centre",
        "desc": "Discover Nipe International School (NIS), a child development centre in Ghana seeking support for education, modern classrooms, ICT, practical skills and teacher wellbeing.",
        "eyebrow": "Institutional profile",
        "heading": "Nipe International School",
        "intro": "Nipe International School (NIS) is a child development centre with a clear purpose: nurture children through quality learning, care, creativity and practical opportunity. Improving the school environment and supporting its teachers are essential parts of that mission.",
        "body": """
        <section class="seo-panel">
          <h2>Our identity</h2>
          <p>Nipe International School is the Child Development Centre. NIS is the abbreviation for the school. We use the name NIS Child Development Centre to describe our work in education, care and practical learning in Ghana.</p>
          <div class="funding-actions"><a class="seo-action" href="/assets/NIS-Institutional-Profile.pdf" download>Download institutional profile (PDF)</a><a class="seo-action seo-secondary" href="/#gallery">View school gallery</a></div>
        </section>
        <section class="seo-panel" id="governance">
          <h2>Leadership &amp; governance</h2>
          <p>Contact school management to confirm who can represent the school, approve a project or sign a financing agreement. Ask for the current registration, operating licence and relevant authorisations before entering an agreement.</p>
          <div class="seo-cards">
            <article><h3>For families and supporters</h3><p>Ask about educational priorities, school history, staff responsibilities or a safeguarding concern. Avoid sending identifying information about a child through the public form.</p></article>
            <article><h3>For institutional reviewers</h3><p>Confirm the legal borrower, account holder and authorised signatories independently against current records. The public school profile describes our mission and does not certify borrowing authority.</p></article>
          </div>
          <div class="funding-actions"><a class="seo-action" href="/#contact">Contact school management</a><a class="seo-action seo-secondary" href="/corporate-partnerships/#financing">Institutional financing</a></div>
        </section>
        <section class="seo-panel">
          <h2>Our purpose is bigger than a school building</h2>
          <div class="seo-cards">
            <article><h3>Better places to learn</h3><p>Develop modern classrooms, learning furniture and essential school facilities for children and staff.</p></article>
            <article><h3>Technology and creativity</h3><p>Work toward a modern ICT learning block and more hands-on opportunities in digital literacy and practical skills.</p></article>
            <article><h3>Teachers who can thrive</h3><p>Explore sustainable staff accommodation, fairer compensation, professional development and effective teaching resources.</p></article>
            <article><h3>Children at the centre</h3><p>Make space for inclusion, confidence, exploration, wellbeing and the opportunity to discover individual interests.</p></article>
          </div>
          <p class="seo-note">These are the institution's stated development priorities. The existence of a priority is not evidence of a costed construction project, an approved funding target or a completed outcome.</p>
        </section>
        <section class="seo-panel">
          <h2>Why we invite supporters to become part of this story</h2>
          <p>There is meaningful work to do. Strengthening buildings and facilities matters because children learn better when their surroundings are welcoming and equipped for discovery. Supporting teachers matters because children depend on educators who are prepared, motivated and cared for.</p>
          <p>Whether you can contribute a small gift, provide equipment, sponsor an educational opportunity, offer professional expertise or explore a larger development partnership, NIS welcomes an honest conversation about how your support can be used responsibly.</p>
          <div class="funding-actions"><a class="seo-action" href="/school-development/">See our priority needs</a><a class="seo-action seo-secondary" href="/corporate-partnerships/">Partner or become an impact funder</a></div>
        </section>
        <section class="seo-panel funding-cta">
          <h2>Help build the next chapter</h2>
          <p>We will explain proposed activities, required assessments, suitable giving options and accountability arrangements before a commitment is made.</p>
          <div class="funding-actions"><a class="seo-action" href="/donate/">Explore giving</a><a class="seo-action seo-secondary" href="/sponsor-a-child/">Explore child sponsorship</a><a class="seo-action seo-secondary" href="/accountability/">Read our transparency commitments</a></div>
        </section>
        """
    },
        "programmes": {
        "title": "Programmes and Child Development Priorities | NIS CDC Ghana",
        "desc": "Explore the child development programme focus areas described by NIS Child Development Centre in Ghana, including education, wellbeing and family engagement.",
        "eyebrow": "Programmes",
        "heading": "Programme areas shaped around children and families",
        "intro": "This page explains the programme themes used to organise the Centre's work. Explore learning, health and family engagement priorities below.",
        "body": """
        <section class="seo-panel"><h2>Programme focus areas</h2><div class="seo-cards">
          <article><h3>Education and learning</h3><p>Literacy support, access to learning materials and family participation are important themes in child-development planning.</p></article>
          <article><h3>Health and wellbeing</h3><p>Child wellbeing, age-appropriate health awareness and nutrition education are areas of interest for programme planning.</p></article>
          <article><h3>Education and empowerment for girls</h3><p>Participation in education, confidence and life skills are relevant considerations for inclusive opportunities.</p></article>
          <article><h3>Family and community engagement</h3><p>Caregivers, educators and communities have complementary roles in children's development and protection.</p></article>
        </div><p class="seo-note"><strong>Publication note:</strong> These are programme themes, not claims that the Centre has completed or is currently delivering each activity. </p></section>
        <section class="seo-panel"><h2>Verified published programmes</h2><p>See the latest programme information from the school.</p><div id="liveFeed" data-kind="programs" class="seo-cards"></div><p id="feedStatus" class="seo-note" role="status">Checking for verified programme records.</p><a class="seo-action" href="/#programs">View the full website programme section</a></section>
        """
    },
    "projects": {
        "title": "Community Projects and Reporting | NIS Child Development Centre",
        "desc": "Learn how NIS Child Development Centre presents community project objectives, beneficiaries, activities and outcomes in Ghana.",
        "eyebrow": "Projects",
        "heading": "Community projects with accountable reporting",
        "intro": "Projects connect an identified need with a practical plan, responsible implementation and evidence of progress. This page explains the project information that can be published and followed.",
        "body": """
        <section class="seo-panel"><h2>What a project record should explain</h2><div class="seo-cards">
          <article><h3>Purpose and beneficiaries</h3><p>Explain the need being addressed, the population the project intends to support and the project location, where appropriate.</p></article>
          <article><h3>Activities and milestones</h3><p>Describe planned activities and progress updates without presenting proposed work as completed.</p></article>
          <article><h3>Results and accountability</h3><p>Report verified outputs and outcomes, distinguishing confirmed results from projections.</p></article>
        </div><p class="seo-note"><strong>Publication note:</strong> For school facilities and proposed work, see the <a href="/school-development/">development plan</a>.</p></section>
        <section class="seo-panel"><h2>Verified published projects</h2><p>Approved project information appears here when it is available.</p><div id="liveFeed" data-kind="projects" class="seo-cards"></div><p id="feedStatus" class="seo-note" role="status">Checking for verified project records.</p><a class="seo-action" href="/#programs">Explore the programme and project section</a></section>
        """
    },
    "news": {
        "title": "News and Organisation Updates | NIS Child Development Centre",
        "desc": "Find verified news and official updates about NIS Child Development Centre, Nipe International School, and community initiatives in Ghana.",
        "eyebrow": "News and updates",
        "heading": "Organisation news, shared responsibly",
        "intro": "News should help families, supporters and community members understand verified organisational developments. Reports about children and their communities require appropriate safeguards and publication approval.",
        "body": """
        <section class="seo-panel"><h2>What we publish</h2><p>This section is intended for confirmed announcements, programme milestones, relevant events and community updates. Each article should make clear what happened, when it happened and which organisation or educational activity it concerns.</p><p>Child-identifiable photos and videos require safeguarding review and consent before publication.</p></section>
        <section class="seo-panel"><h2>Verified published articles</h2><p>News and notices from Nipe International School appear here.</p><div id="liveFeed" data-kind="news" class="seo-cards"></div><p id="feedStatus" class="seo-note" role="status">Checking for verified news articles.</p><a class="seo-action" href="/#contact">Contact the school for news</a></section>
        """
    },
    "nipe-international-school": {
        "title": "Nipe International School | Child Development Centre in Ghana",
        "desc": "Nipe International School is a child development centre in Ghana seeking better classrooms, modern ICT learning facilities, practical skills opportunities and teacher support.",
        "eyebrow": "Nipe International School · Child Development Centre",
        "heading": "Nipe International School",
        "intro": "At Nipe International School, education is part of the wider work of child development. We aspire to give children safe classrooms, contemporary technology, practical skills and confident teachers, and we are inviting supporters to help strengthen these foundations.",
        "body": """
        <section class="seo-panel">
          <div class="seo-school">
            <img id="schoolImage" src="https://cdc-media.edusentia-enterprise-neon.workers.dev/media/images/migration/website_settings/value/2026/08/8c74a273-bde4-485b-8022-fc29f9cddc07.webp" alt="Nipe International School building" loading="lazy" width="640" height="540">
            <div><h2>One school, a whole-child mission</h2>
              <p id="schoolDescription">Nipe International School (NIS) is a child development centre dedicated to meaningful learning, child wellbeing, creativity and practical opportunity.</p>
              <p id="schoolRelationship">The school's development mission depends on improved facilities, a modern ICT learning space and sustained support for its teachers.</p>
              <div class="seo-actions"><a id="schoolSiteLink" class="seo-action seo-disabled" aria-disabled="true" title="School website not configured">Visit School Website</a><a id="schoolAdmissionLink" class="seo-action seo-secondary seo-disabled" aria-disabled="true" title="Admissions URL not configured">Admissions Enquiry</a></div>
              <p class="seo-note">External links are enabled only when the school's official addresses are configured. This is NIS's development and support website.</p>
            </div>
          </div>
        </section>
        <section class="seo-panel">
          <h2>What NIS is working to build</h2>
          <p>Modern classrooms, an ICT block and computer equipment, practical learning opportunities, appropriate teacher accommodation and better staff welfare are central needs. Families, alumni, donors, sponsors and mission-aligned institutions can help develop these priorities into approved, accountable projects.</p>
          <div class="funding-actions"><a class="seo-action" href="/school-development/">Explore school development needs</a><a class="seo-action seo-secondary" href="/about/">Read our purpose</a><a class="seo-action seo-secondary" href="/corporate-partnerships/">Discuss long-term partnership</a></div>
        </section>
        """
    }

}


# Funding propositions are invitations to support proposed work, not claims that
# infrastructure, committed funding, verified outcomes, or tax status exist.
pages.update({
    "school-development": {
        "title": "Help Build NIS | Classrooms, ICT and Teacher Support",
        "desc": "Support Nipe International School with modern classrooms, a dedicated ICT block, practical skills, staff accommodation and teacher welfare through verified proposals.",
        "eyebrow": "School development appeal",
        "heading": "School development plan",
        "intro": "Nipe International School (NIS), a child development centre, is inviting compassionate supporters to help improve its learning conditions. It needs modern classrooms, an ICT learning block, practical skills opportunities, teacher accommodation and more sustainable staff support. These priorities require verified designs, budgets and implementation plans.",
        "body": """
        <section class="seo-panel" id="plan">
          <p class="funding-kicker">Planning stage · December 2026</p>
          <h2>What the school is planning</h2>
          <p>School leaders have identified a need for better classrooms, equipment and teaching conditions. The proposed first step is a site assessment to compare refurbishment with new construction and identify the most urgent work.</p>
          <dl class="plan-list">
            <div><dt>Design and capacity</dt><dd>Measure existing rooms and usable seats, then compare them with proposed floor plans. Capacity and enrolment projections await assessment.</dd></div>
            <div><dt>Budget and funding gap</dt><dd>Obtain itemised quotations for works, equipment, installation and upkeep. Calculate the gap using only confirmed funding for the same scope. No cost or funding total is published for this plan.</dd></div>
            <div><dt>Delivery and oversight</dt><dd>Agree permits, funding, responsibilities and a construction schedule before work begins. Check invoices and site progress against each agreed milestone.</dd></div>
            <div><dt>Long-term use</dt><dd>Allow for maintenance, connectivity, teacher training and equipment replacement. Track usable classrooms, ICT access and ongoing costs after handover.</dd></div>
          </dl>
          <div class="funding-actions"><a class="seo-action" href="/assets/NIS-Development-Brief.pdf" download>Download project brief (PDF)</a><a class="seo-action seo-secondary" href="/corporate-partnerships/#financing">Discuss financing</a><a class="seo-action seo-secondary" href="/#donate">Make a donation enquiry</a></div>
        </section>
        <section class="seo-panel">
          <h2>Proposed improvements</h2>
          <div class="seo-cards funding-priorities">
            <article><span class="funding-number">01</span><h3>Classrooms and furniture</h3><p>Safe, well-ventilated rooms, appropriate seating, desks, lighting and accessible learning spaces.</p></article>
            <article><span class="funding-number">02</span><h3>Water and sanitation</h3><p>Reliable drinking water, appropriate toilets and handwashing facilities for everyday school use.</p></article>
            <article><span class="funding-number">03</span><h3>Library and reading</h3><p>Age-appropriate books, shelving, reading areas and teaching resources.</p></article>
            <article><span class="funding-number">04</span><h3>ICT and digital learning</h3><p>Plan a purpose-built ICT learning block with computers, connectivity, digital literacy, secure infrastructure, maintenance and teacher capability.</p></article>
            <article><span class="funding-number">05</span><h3>Play and wellbeing</h3><p>Safe recreation, shade, accessible outdoor areas and learner wellbeing facilities.</p></article>
            <article><span class="funding-number">06</span><h3>Teaching and inclusion</h3><p>Curriculum resources, inclusive materials, professional development and support that make teaching more effective.</p></article>
            <article><span class="funding-number">07</span><h3>Teacher accommodation and welfare</h3><p>Explore suitable accommodation, essential staff amenities and support for a stable, motivated teaching team.</p></article>
            <article><span class="funding-number">08</span><h3>Teacher remuneration and motivation</h3><p>Design sustainable, approved support for salaries, fairer pay, training and practical incentives that strengthen teaching quality.</p></article>
            <article><span class="funding-number">09</span><h3>Hands-on skills and creativity</h3><p>Explore innovation, creative learning, practical skills and learning equipment that help children pursue their interests.</p></article>
          </div>
          <p class="seo-note">NIS leadership has identified these development needs. Specific scope, cost estimates, designs, eligibility for restricted funds and delivery dates must still be reviewed and approved.</p>
        </section>
        <section class="seo-panel">
          <h2>Turning a shared vision into responsible projects</h2>
          <ol class="funding-steps">
            <li><strong>Assess essential needs.</strong><span>Document current facilities, safety, water, sanitation, and accessibility with the school.</span></li>
            <li><strong>Publish costed projects.</strong><span>Obtain estimates, permissions, delivery plans and designated project owners.</span></li>
            <li><strong>Deliver and report.</strong><span>Carry out approved work in accountable phases, documenting milestones and expenditure.</span></li>
            <li><strong>Sustain improvements.</strong><span>Plan ongoing maintenance, ICT replacement, teacher development, sustainable staff welfare and practical educational use.</span></li>
          </ol>
        </section>
        <section class="seo-panel">
          <h2>Published project information</h2>
          <p>Follow approved project updates here. School photographs in the gallery show school life and do not establish construction progress.</p>
          <div id="liveFeed" data-kind="projects" data-school-only="true" class="seo-cards"></div>
          <p id="feedStatus" class="seo-note" role="status">Checking for approved school development projects.</p>
          <a class="seo-action seo-secondary" href="/projects/">Explore all project reporting</a> <a class="seo-action seo-secondary" href="/#gallery">School gallery</a>
        </section>
        <section class="seo-panel funding-cta">
          <h2>Be part of the future NIS is building</h2>
          <p>Individuals may enquire about giving or child sponsorship, while companies, diaspora organisations, foundations and mission-aligned funders can explore larger construction, ICT or teacher-development proposals. Ask for approved costs, receiving arrangements and reporting before committing.</p>
          <div class="funding-actions"><a class="seo-action" href="/#donate">Enquire about giving</a><a class="seo-action seo-secondary" href="/accountability/">How accountability works</a></div>
        </section>
        """
    },
    "corporate-partnerships": {
        "title": "Partner, Sponsor or Fund NIS Development | Child Development Centre",
        "desc": "Explore responsible corporate sponsorship, foundation grants, mission-aligned impact funding and in-kind partnerships for classrooms, ICT and teacher support at Nipe International School.",
        "eyebrow": "Partners, sponsors and institutional funders",
        "heading": "Partnerships and financing",
        "intro": "Nipe International School (NIS) is a child development centre seeking companies, foundations, alumni groups, diaspora partners and mission-aligned funders to help strengthen classrooms, ICT facilities, practical learning and the wellbeing of teachers.",
        "body": """
        <section class="seo-panel">
          <div id="financing">
            <p class="funding-kicker">For banks and financial institutions</p>
            <h2>Institutional financing</h2>
            <p>We welcome discussions about financing school facilities and equipment. A bank can request a meeting, identify the records it needs and agree a secure way to exchange documents with management.</p>
            <div class="funding-actions"><a class="seo-action" href="/?enquiry=institutional-financing#contact">Request a management meeting</a><a class="seo-action seo-secondary" href="/assets/NIS-Institutional-Profile.pdf" download>Institutional profile (PDF)</a><a class="seo-action seo-secondary" href="/school-development/#plan">View development plan</a></div>
            <h3 class="finance-title">Financial sustainability and repayment review</h3>
            <dl class="plan-list">
              <div><dt>Authority to borrow</dt><dd>Review the registered entity, licence, signing authority and project approvals. Confirm site rights where building work is proposed.</dd></div>
              <div><dt>Use of funds</dt><dd>Match each proposed drawdown to a costed item, quotation and inspection milestone. Separate grant support, school contributions and any borrowing.</dd></div>
              <div><dt>Repayment capacity</dt><dd>Compare historical income and term-by-term collections with payroll, running costs and existing obligations. Test whether cash can cover instalments if collections arrive late or costs rise.</dd></div>
              <div><dt>Monitoring</dt><dd>Agree the reporting period, responsible officers and evidence for each release. Review spending against the approved budget and actual cash flow against forecasts.</dd></div>
            </dl>
            <p class="seo-note">These are proposed review steps. Loan terms, repayment sources and security require separate documentation. A donation enquiry creates no loan commitment. Please keep private records off the public form.</p>
          </div>
        </section>
        <section class="seo-panel">
          <h2>Partnership pathways</h2>
          <div class="seo-cards funding-priorities">
            <article><h3>Classroom development partner</h3><p>Explore an independently costed classroom block, refurbishment or suitable school furniture.</p></article>
            <article><h3>Technology and digital learning partner</h3><p>Explore funding for a purpose-built ICT block, computers, internet access, safe technology deployment and maintenance.</p></article>
            <article><h3>Library and literacy partner</h3><p>Provide appropriate books, furniture, reading resources or technical support.</p></article>
            <article><h3>Water, sanitation and wellbeing partner</h3><p>Explore water, sanitation, safety and wellbeing priorities assessed by the school and relevant professionals.</p></article>
            <article><h3>In-kind and skills partner</h3><p>Offer materials, engineering, architecture, training, logistics or supervised services.</p></article>
            <article><h3>Long-term school development partner</h3><p>Discuss phased commitments for approved buildings, ICT resources, teaching support or staff accommodation with agreed reporting.</p></article>
          </div>
          <p class="seo-note">Descriptions are partnership opportunities, not announcements that agreements or project funding already exist.</p>
        </section>
        <section class="seo-panel" id="impact-funding">
          <h2>Different partners, one mission to improve child development</h2>
          <div class="seo-cards">
            <article><h3>Individual and family donors</h3><p>Contribute an approved gift towards priority educational needs or an identified child-support programme, with a verified receipt once funds are confirmed.</p><a class="seo-action seo-secondary" href="/donate/">Explore donating</a></article>
            <article><h3>Corporate sponsors and CSR teams</h3><p>Discuss equipment, construction materials, ICT, staff support or financial sponsorship under clear written agreements and appropriate recognition permissions.</p><a class="seo-action seo-secondary" href="#sponsorship-packages">View sponsorship tiers</a></article>
            <article><h3>Foundations and grant-makers</h3><p>Request a project dossier containing approved needs, cost estimates, safeguarding, implementation responsibilities and proposed monitoring.</p><a class="seo-action seo-secondary" href="/?enquiry=impact-funding#contact">Request institutional proposal</a></article>
            <article><h3>Mission-aligned impact funders</h3><p>Explore long-term philanthropic or institutional development support for NIS. If commercial investment returns are being considered, these require separate legal, financial and governance assessment; no returns, equity or regulated investment product are offered here.</p><a class="seo-action seo-secondary" href="/?enquiry=impact-funding#contact">Discuss impact funding</a></article>
          </div>
          <p class="seo-note">An expression of interest is not a pledged, received or verified contribution. Project costs and partnership terms require authorised review before agreements or fundraising claims are made.</p>
        </section>
        <section class="seo-panel" id="sponsorship-packages">
          <h2>Corporate sponsorship packages</h2>
          <p>Choose an introductory sponsorship tier or propose tailored in-kind support. Amounts are suggested GHS commitments, subject to a verified school project and a written agreement. Package descriptions are proposals, not promises of completed outcomes or tax benefits.</p>
          <div class="funding-tier-grid">
            <article class="funding-tier"><span class="tier-name">Bronze</span><strong class="tier-amount">GH¢2,000</strong><p>Discuss contributing towards a defined education, materials or facilities priority.</p><ul><li>Written acknowledgement of a verified contribution</li><li>Relevant approved programme updates</li><li>Recognition only where mutually agreed</li></ul><a class="seo-action" href="/?enquiry=corporate-partnership&amp;tier=Bronze#contact">Enquire about Bronze</a></article>
            <article class="funding-tier featured"><span class="tier-name">Silver</span><strong class="tier-amount">GH¢5,000</strong><p>Explore a larger contribution to an approved school-development initiative.</p><ul><li>Written agreement and project scope</li><li>Progress updates where reporting is available</li><li>Optional consent-based sponsor acknowledgement</li></ul><a class="seo-action" href="/?enquiry=corporate-partnership&amp;tier=Silver#contact">Enquire about Silver</a></article>
            <article class="funding-tier"><span class="tier-name">Gold</span><strong class="tier-amount">GH¢10,000+</strong><p>Discuss significant project support, a phased contribution or a customised partnership.</p><ul><li>Costed proposal and defined milestones</li><li>Agreed accountability and reporting plan</li><li>Optional recognition with written permission</li></ul><a class="seo-action" href="/?enquiry=corporate-partnership&amp;tier=Gold#contact">Enquire about Gold</a></article>
          </div>
          <p class="seo-note">Sponsorship is charitable or corporate social responsibility support, not an equity investment or a guarantee of financial returns. Package features require the Centre's authorisation and written agreement.</p>
        </section>
        <section class="seo-panel">
          <h2>How a responsible partnership starts</h2>
          <ol class="funding-steps">
            <li><strong>Enquiry and initial conversation.</strong><span>Describe the organisation, preferred area of support, intended duration and contact details.</span></li>
            <li><strong>Due diligence and project brief.</strong><span>Review legal credentials, safeguarding controls, approved needs, budgets, procurement and deliverables.</span></li>
            <li><strong>Written agreement.</strong><span>Confirm responsibilities, restrictions on funds, recognition permissions and reporting commitments.</span></li>
            <li><strong>Implementation and updates.</strong><span>Publish appropriate milestone evidence and reconcile financial reports with verified records.</span></li>
          </ol>
        </section>
        <section class="seo-panel">
          <h2>What partners can expect</h2>
          <div class="seo-cards">
            <article><h3>Clarity before commitment</h3><p>Project proposals should explain beneficiaries, estimates, timetable, implementation owner and intended results.</p></article>
            <article><h3>Accountability throughout</h3><p>Written acknowledgements, approved expenditure summaries and relevant progress reporting can be agreed.</p></article>
            <article><h3>Appropriate recognition</h3><p>Logos, photographs and publicity require permission. Child-identifiable content requires specific safeguarding review.</p></article>
            <article><h3>No implied investment returns</h3><p>Sponsorship and donations are not equity investments. Any return-seeking arrangement would require separate legal and financial assessment.</p></article>
          </div>
        </section>
        <section class="seo-panel funding-cta">
          <h2>Request a school development partnership brief</h2>
          <p>The organisation can prepare a tailored, costed proposal after verifying project details and the prospective partner's interests. This page is a printable introductory brief, not a claim of approved funding.</p>
          <div class="funding-actions"><a class="seo-action" href="/?enquiry=corporate-partnership#contact">Send a partnership enquiry</a><a class="seo-action seo-secondary" href="/school-development/">Explore proposed development needs</a><button class="seo-action seo-secondary funding-print-button" id="printPartnershipBrief" type="button">Print this brief</button></div>
        </section>
        """
    },
    "accountability": {
        "title": "Donation Transparency & Project Accountability | NIS CDC",
        "desc": "Understand NIS Child Development Centre's approach to verified projects, donation acknowledgements, safeguarding, and responsible reporting.",
        "eyebrow": "Transparency and donor confidence",
        "heading": "Transparency and accountability",
        "intro": "NIS Child Development Centre aims to help donors and partners distinguish proposed work from completed activities, enquiries from confirmed payments and verified results from projections.",
        "body": """
        <section class="seo-panel">
          <h2 id="documents">Document centre</h2>
          <div class="brief-links">
            <a href="/assets/NIS-Institutional-Profile.pdf" download>Institutional profile <span>PDF ↓</span></a>
            <a href="/assets/NIS-Development-Brief.pdf" download>School development brief <span>PDF ↓</span></a>
            <a href="/#resources">Public documents and updates <span>→</span></a>
          </div>
          <p>For verification of financial statements, registration, licensing or land records, <a href="/?enquiry=institutional-financing#contact">contact management</a> to arrange a confidential review.</p>
        </section>
        <section class="seo-panel">
          <h2>Project reporting commitments</h2>
          <div class="seo-cards">
            <article><h3>Before fundraising</h3><p>An approved needs assessment, realistic supplier quotations, responsible officers, beneficiary context, required permissions and project scope.</p></article>
            <article><h3>During fundraising</h3><p>A dated funding target, any restrictions on donations, amounts received after reconciliation and a clear description of what remains unfunded.</p></article>
            <article><h3>During implementation</h3><p>Approved milestones, procurement decisions, expenditure summaries and safeguarding-approved photographs of progress.</p></article>
            <article><h3>After completion</h3><p>Appropriate outcome evidence, practical maintenance responsibilities, remaining balances and lessons learned.</p></article>
          </div>
        </section>
        <section class="seo-panel">
          <h2>Understand the difference between an enquiry and a donation</h2>
          <p><strong>Donation enquiry:</strong> A supporter expresses an intention to contribute. This does not establish that any money has been transferred.</p>
          <p><strong>Verified donation:</strong> Funds are confirmed through the organisation's authorised financial process, recorded and eligible for an acknowledgement or receipt.</p>
          <p><strong>Project funding progress:</strong> Reported receipts must be reconciled and linked to the correct purpose before being included in a campaign total. Never treat a pledge or a pending transfer as a completed contribution.</p>
          <a class="seo-action" href="/#donate">Visit the donation enquiry form</a>
        </section>
        <section class="seo-panel">
          <h2>Governance, safeguarding and privacy</h2>
          <p>Only approved, current legal registration or licensing information should be published. Partners may request relevant organisational documents and financial reports through authorised channels.</p>
          <p>Public child-identifiable photographs, stories and video must have appropriate consent and publication approval. Donation records and personal contact information must remain private; public recognition is optional and consent-based.</p>
          <p>Charitable or tax-deductible status must never be implied without verifiable legal authority. Sponsorship, giving and commercial investment are different arrangements.</p>
          <div class="funding-actions"><a class="seo-action seo-secondary" href="/#resources">View published resources</a><a class="seo-action seo-secondary" href="/#contact">Request verified documents</a></div>
        </section>
        <section class="seo-panel funding-cta">
          <h2>Evidence first, commitments second</h2>
          <p>Before approving a major contribution, request the appropriate project proposal, costings, accountability plan and a documented mechanism for receiving and acknowledging funds.</p>
          <a class="seo-action" href="/corporate-partnerships/">Explore partnership due diligence</a>
        </section>
        """
    }
})


# Donor-first routes are editorial information and enquiry entry points.
# They are not evidence that payment processors or named child sponsorships are live.
pages.update({
    "sponsor-a-child": {
        "title": "Sponsor Children and Learning | Nipe International School",
        "desc": "Support the child-development mission of Nipe International School through learning materials, access, technology, practical skills and safeguards for children.",
        "eyebrow": "Sponsor a Child",
        "heading": "Help children discover what they can become",
        "intro": "At Nipe International School (NIS Child Development Centre), a child's potential deserves opportunity. Sponsors can enquire about learning materials, access to education, creative exploration and carefully approved support for children. Individual child matching and recurring payments are not active until safeguarding, eligibility, costs and terms are verified.",
        "body": """
        <section class="seo-panel">
          <h2>What your support could make possible</h2>
          <div class="seo-cards funding-priorities">
            <article><h3>Learning materials</h3><p>Books, teaching resources and suitable classroom supplies to help learners participate with confidence, where an approved support plan identifies the need.</p></article>
            <article><h3>Access to education</h3><p>Support for educational participation through properly assessed and approved scholarship or school-support opportunities.</p></article>
            <article><h3>Wellbeing and inclusion</h3><p>Learning, ICT exploration and practical skills opportunities that nurture confidence and children's interests without exposing personal records.</p></article>
            <article><h3>Responsible updates</h3><p>Where appropriate and agreed, sponsors may receive verified programme and spending updates. A child's identity or personal history is never a default sponsorship benefit.</p></article>
          </div>
          <p class="seo-note"><strong>Programme readiness:</strong> This page invites enquiries. It does not mean individual children have been listed for sponsorship, that a matching scheme is already operating, or that all proposed services are funded.</p>
        </section>
        <section class="seo-panel">
          <h2>How sponsorship begins</h2>
          <div class="funding-steps">
            <article><span>01</span><div><h3>Tell us how you would like to help</h3><p>Individuals, families and companies can ask about one-time, monthly or in-kind education support.</p></div></article>
            <article><span>02</span><div><h3>Review a verified sponsorship proposal</h3><p>The Centre confirms eligible programmes, school oversight, costs, appropriate restrictions and reporting arrangements.</p></div></article>
            <article><span>03</span><div><h3>Agree the terms and payment channel</h3><p>Only authorised receiving arrangements and confirmed transactions lead to a donation acknowledgement.</p></div></article>
          </div>
        </section>
        <section class="seo-panel funding-cta">
          <h2>Start a child sponsorship enquiry</h2>
          <p>Contact NIS for the current approved opportunities. You do not need to provide an individual child's name, photograph, medical information or family circumstances to begin.</p>
          <div class="funding-actions"><a class="seo-action" href="/?enquiry=child-sponsorship#contact">Enquire about child sponsorship</a><a class="seo-action seo-secondary" href="/?donation_type=monthly&amp;donation_designation=Scholarships#donate">Explore monthly giving</a><a class="seo-action seo-secondary" href="/accountability/">Read our safeguarding and accountability approach</a></div>
        </section>
        """
    },
    "donate": {
        "title": "Donate to Help Nipe International School Grow | NIS CDC",
        "desc": "Explore giving from GH¢50 to GH¢2,000 to help Nipe International School strengthen classrooms, ICT learning, teaching and child development.",
        "eyebrow": "Make a difference",
        "heading": "Support our school development",
        "intro": "Nipe International School needs better spaces for learning, modern ICT equipment and stronger support for educators. Choose an amount and tell us which approved priority matters to you. The form currently records a donation enquiry and does not automatically transfer funds.",
        "body": """
        <section class="seo-panel">
          <h2>Choose your giving amount</h2>
          <div class="funding-actions"><a class="seo-action" href="/#donate">Donation enquiry &amp; bank details</a><a class="seo-action seo-secondary" href="/#our-needs">Explore funding priorities</a></div>
          <p>These are suggested contributions, not prices for a classroom, computer or scholarship. You may select a custom amount and discuss approved school priorities before making a commitment.</p>
          <div class="funding-amount-grid" aria-label="Suggested one-time donation amounts in Ghana cedis">
            <a href="/?donation_amount=50&amp;donation_designation=Nipe%20International%20School%20Support#donate">GH¢50</a>
            <a href="/?donation_amount=100&amp;donation_designation=Nipe%20International%20School%20Support#donate">GH¢100</a>
            <a href="/?donation_amount=250&amp;donation_designation=Nipe%20International%20School%20Support#donate">GH¢250</a>
            <a href="/?donation_amount=500&amp;donation_designation=Nipe%20International%20School%20Support#donate">GH¢500</a>
            <a href="/?donation_amount=1000&amp;donation_designation=Nipe%20International%20School%20Support#donate">GH¢1,000</a>
            <a href="/?donation_amount=2000&amp;donation_designation=Nipe%20International%20School%20Support#donate">GH¢2,000</a>
          </div>
          <div class="funding-actions"><a class="seo-action" href="/#donate">Choose a custom amount</a><a class="seo-action seo-secondary" href="/sponsor-a-child/">Consider monthly sponsorship</a></div>
        </section>
        <section class="seo-panel">
          <h2>Payment method availability</h2>
          <div class="seo-cards">
            <article><h3>Bank transfer</h3><p>Confirm the account details with the school and keep your transaction reference so management can trace your contribution.</p><a href="/?enquiry=payment-instructions#contact">Request instructions →</a></article>
            <article><h3>Online payments</h3><p>The enquiry form does not take payment by Mobile Money, card or PayPal. Monthly support enquiries do not start recurring billing.</p></article>
          </div>
        </section>
        <section class="seo-panel funding-cta">
          <h2>Support NIS with clarity and care</h2>
          <p>Tell us the cause you wish to support. We will distinguish your expression of interest from an actual confirmed gift and provide financial documentation as appropriate.</p>
          <div class="funding-actions"><a class="seo-action" href="/#donate">Open the donation form</a><a class="seo-action seo-secondary" href="/accountability/">See transparency commitments</a></div>
        </section>
        """
    }
})

home_source = (output / "index.html").read_text(encoding="utf-8")
primary_links = home_source.split('aria-label="Primary navigation">', 1)[1].split('</nav>', 1)[0]
primary_links = primary_links.replace('btn btn-small btn-accent nav-donate-link', 'seo-donate-link')

def page_html(slug: str, item: dict[str,str]) -> str:
    url = base + slug + "/"
    title = html.escape(item["title"], quote=True)
    desc = html.escape(item["desc"], quote=True)
    nav = [
        ("Home", base), ("About Us", base+"about/"), ("Sponsor a Child", base+"sponsor-a-child/"),
        ("Donate", base+"donate/"), ("Partner With Us", base+"corporate-partnerships/"),
        ("Transparency", base+"accountability/"), ("Build Our School", base+"school-development/"),
        ("Programmes", base+"programmes/"), ("Projects", base+"projects/"),
        ("News", base+"news/")
    ]
    # The School has a full standalone page, homepage section and related links,
    # but no top-level navigation tab. Keep the donor-focused header uncluttered.
    # Share the same keyboard-friendly navigation across every generated route.
    links = primary_links.replace('href="/'+slug+'/"', 'aria-current="page" href="/'+slug+'/"')
    related_items = nav[1:] + [("Nipe International School", base+"nipe-international-school/")]
    related = "".join('<a href="'+html.escape(href,quote=True)+'">'+html.escape(label)+'</a>' for label,href in related_items if href!=url)
    structured = json.dumps({
        "@context":"https://schema.org","@type":"WebPage","name":item["title"],"url":url,
        "description":item["desc"],"isPartOf":{"@type":"WebSite","url":base,"name":"NIS Child Development Centre"},
        "publisher":{"@type":"Organization","name":"NIS Child Development Centre","url":base,
                     "logo":base+"assets/organisation-logo.png"},
        "breadcrumb":{"@type":"BreadcrumbList","itemListElement":[
            {"@type":"ListItem","position":1,"name":"Home","item":base},
            {"@type":"ListItem","position":2,"name":slug.replace("-"," ").title(),"item":url}
        ]}
    },ensure_ascii=False,separators=(",",":")).replace("<","\\u003c")
    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#12365b">
  <meta name="description" content="{desc}">
  <meta name="robots" content="index,follow">
  <link rel="canonical" href="{html.escape(url,quote=True)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="NIS Child Development Centre">
  <meta property="og:title" content="{title}">
  <meta property="og:description" content="{desc}">
  <meta property="og:url" content="{html.escape(url,quote=True)}">
  <meta property="og:image" content="{base}assets/organisation-logo.png">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="{title}">
  <meta name="twitter:description" content="{desc}">
  <link rel="icon" type="image/png" sizes="96x96" href="/favicon.png">
  <link rel="shortcut icon" href="/favicon.ico">
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
  <link rel="stylesheet" href="/assets/styles.v2.0.0.css">
  <link rel="stylesheet" href="/assets/section-pages.css">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&amp;family=Playfair+Display:wght@700;800&amp;display=swap">
  <link rel="stylesheet" href="/assets/institution.css">
  <script defer src="/assets/navigation.js"></script>
  <script type="application/ld+json">{structured}</script>
  <title>{title}</title>
  <script src="/assets/runtime-config.js"></script>
  <script src="/assets/section-pages.js" defer></script>
  <script src="/assets/donor-privacy.js" defer></script>
</head>
<body class="seo-page">
<a class="skip-link" href="#main">Skip to main content</a>
<header class="site-header">
  <div class="container seo-header">
    <a class="brand" href="/" aria-label="NIS Child Development Centre home"><img src="/assets/organisation-logo.png" width="52" height="52" alt="NIS Child Development Centre logo"><span><strong>NIS Child Development Centre</strong><small>Nipe International School · Ghana</small></span></a>
    <button id="seoNavToggle" class="seo-menu-toggle" type="button" aria-label="Open navigation menu" aria-controls="seoNav" aria-expanded="false"><span class="mobile-menu-icon" aria-hidden="true"><span></span><span></span><span></span></span></button>
    <nav class="seo-nav" id="seoNav" aria-label="Website pages">{links}</nav>
  </div>
</header>
<main id="main">
  <section class="seo-hero"><div class="container"><p class="eyebrow dark">{html.escape(item["eyebrow"])}</p><h1>{html.escape(item["heading"])}</h1><p class="seo-lead">{html.escape(item["intro"])}</p><a class="seo-back" href="/">← Return to homepage</a></div></section>
  <div class="container seo-body">{item["body"]}
    <aside class="seo-explore" aria-label="Explore other pages"><h2>Continue exploring</h2><div>{related}<a href="/#contact">Contact the Centre</a></div></aside>
  </div>
</main>
<footer class="site-footer"><div class="container seo-footer"><div><strong>NIS Child Development Centre</strong><p>Nipe International School · Ghana<br>Developed by Nana K IT Solutions Consult</p></div><div><a href="/">Home</a><a href="/donate/">Donate</a><a href="/sponsor-a-child/">Sponsor a Child</a><a href="/corporate-partnerships/">Partner With Us</a><a href="/accountability/">Transparency</a><a href="/#contact">Contact</a></div></div></footer>
<a id="whatsappQuickContact" class="whatsapp-quick-contact" target="_blank" rel="noopener noreferrer" aria-label="Chat with NIS Child Development Centre on WhatsApp" hidden><span aria-hidden="true">✦</span> WhatsApp</a>
<div id="analyticsConsent" class="analytics-consent" role="region" aria-label="Website analytics preference" hidden><p>May we use privacy-conscious analytics to understand website visits? Optional, and not required for donations or enquiries.</p><div><button type="button" id="analyticsAllow">Allow analytics</button><button type="button" id="analyticsDecline">No thanks</button></div></div>
</body></html>
"""

for slug, item in pages.items():
    target = output / slug
    target.mkdir(parents=True, exist_ok=True)
    (target / "index.html").write_text(page_html(slug,item), encoding="utf-8")
print(json.dumps([slug + "/" for slug in pages]))
