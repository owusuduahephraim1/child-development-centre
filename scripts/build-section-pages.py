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

# Use the homepage as the shared source for navigation and six project cards.
home_source = (output / "index.html").read_text(encoding="utf-8")
primary_links = home_source.split('aria-label="Primary navigation">', 1)[1].split('</nav>', 1)[0]
primary_links = primary_links.replace('btn btn-small btn-accent nav-donate-link', 'seo-donate-link')
priorities = home_source.split('<div class="nis-needs-grid">',1)[1].split('</article>\n    </div>',1)[0] + '</article>'

def page(kicker, heading, intro, body):
    return dict(title=heading+" | NIS Child Development Centre Ghana", desc=intro,
                eyebrow=kicker, heading=heading, intro=intro, body=body)

def feed(kind, school=False):
    scope = ' data-school-only="true"' if school else ''
    return f'''<section class="seo-panel" hidden>
      <h2>Updates from the school</h2>
      <div id="liveFeed" data-kind="{kind}"{scope} class="seo-cards"></div>
      <p id="feedStatus" role="status"></p>
    </section>'''

def photo(key, alt, caption):
    return f'''<figure><img src="/assets/campus/{key}.webp" alt="{alt}" width="1200" height="900" loading="lazy"><figcaption>{caption}</figcaption></figure>'''

def feature(key, alt, title, copy, link, action):
    return f'''<section class="seo-panel story-feature"><img src="/assets/campus/{key}.webp" alt="{alt}" width="1200" height="900">
      <div><h2>{title}</h2><p>{copy}</p><a class="seo-action" href="{link}">{action}</a></div></section>'''

pages = {
    "about": page("Our story","A school where every child can grow",
        "Nipe International School is the Child Development Centre. In Ghana, our goal is to make a well-rounded education affordable and help children grow into confident, caring members of their communities.",
        feature("school","School name above the main entrance","What matters to us",
        "We want a child to enjoy reading, discover a talent for making things and feel confident using a computer. That takes a teacher who has time to guide them and a classroom with the right tools.",
        "/school-development/","Explore the school’s priorities")+"""
        <section class="seo-panel" id="governance"><h2>Meet the school community</h2>
          <p>See the children’s creative activities, cultural celebrations and sport in our gallery. If you would like to visit or discuss helping the school, please arrange a conversation with our team first.</p>
          <div class="funding-actions"><a class="seo-action" href="/#gallery">View school life</a><a class="seo-action seo-secondary" href="/#contact">Contact our team</a><a class="seo-action seo-secondary" href="/assets/NIS-Institutional-Profile.pdf" download>About NIS (PDF)</a></div>
        </section>"""),
    "programmes": page("Our work","Learning inside and outside the classroom",
        "Reading, making things, sharing ideas and playing together all give children different ways to learn at NIS.",
        """<section class="seo-panel"><h2>What children can explore</h2><div class="seo-cards">
        <article><h3>Reading and discovery</h3><p>A wider choice of books would give children more chances to practise reading independently and share a story with a friend.</p></article>
        <article><h3>Practical skills</h3><p>With simple tools and materials, children can measure, build and test what they learn in class.</p></article>
        <article><h3>Sport and teamwork</h3><p>Football brings children together to practise, solve problems and look out for one another.</p></article>
        <article><h3>Culture and creativity</h3><p>Our African Day celebration and creative activities give children opportunities to express themselves and learn from each other.</p></article>
        </div><a class="seo-action" href="/#gallery">Explore school life</a> <a class="seo-action seo-secondary" href="/?enquiry=volunteer#contact">Offer your time</a></section>"""+feed("programs")),
    "projects": page("Our work","Projects you can support",
        "Show us what your team can offer. A useful project can begin with a set of desks, a working computer or the skills to help a teacher use new equipment.",
        feature("courtyard","School building beside the courtyard","Choose a need with our team",
        "We’ll discuss what would help learners, what it will cost and how we can show you the result. Please confirm quantities and specifications with us before buying supplies.",
        "/school-development/#plan","See six ways to help")+feed("projects")),
    "news": page("School life","News from Nipe International School",
        "Our school gallery brings together classroom moments, African Day celebrations, a creativity quiz and the NIS football club.",
        feed("news")+feature("entrance","View across the school courtyard towards the entrance","A look around NIS",
        "See photographs from our school community and the learning spaces we hope to improve. You can also join our mailing list to hear about new opportunities to help.",
        "/#gallery","Visit the gallery")+"""<a class="seo-action" href="/#updates">Sign up for school news</a>"""),
    "nipe-international-school": page("Our school","Nipe International School",
        "NIS is a child development centre in Ghana. Our ambition is to give children an education that meets international standards while keeping them connected to their community.",
        """<section class="seo-panel"><div class="seo-school">
        <img id="schoolImage" src="/assets/campus/school.webp" alt="Entrance to Nipe International School" width="1200" height="900">
        <div><h2>One school, a whole-child mission</h2>
        <p id="schoolDescription">We want children to learn, create and grow with teachers who know them well.</p>
        <p id="schoolRelationship">You can help provide the spaces and equipment that make this possible.</p>
        <div class="seo-actions"><a id="schoolSiteLink" class="seo-action seo-disabled" aria-disabled="true">Visit School Website</a><a id="schoolAdmissionLink" class="seo-action seo-secondary seo-disabled" aria-disabled="true">Admissions Enquiry</a></div>
        <a class="seo-action" href="/school-development/">Support the school</a></div></div></section>"""),
    "school-development": page("Build our school","From our classrooms to our courtyard",
        "Help Nipe International School give every learner room to study, the tools to explore technology and a safe place to play.",
        """<section id="campus"><h2>Our campus today</h2><p>School photographs from December 2026 show the buildings and grounds after rain. Water collects in parts of the yard, where better drainage and a more even surface could make outdoor activities easier.</p><div class="campus-photos">"""
        +photo('courtyard','Blue school building, hedge and puddles','Our school buildings')
        +photo('flag','A flagpole beside the school building and water tank','A view along the classrooms')
        +photo('grounds','Standing water on the outdoor surface after rain','The courtyard after rain')+"""
        </div></section>
        <section id="plan"><h2>What we hope to build together</h2>
        <p>Choose a priority to ask about costs and next steps. These AI-generated images show what we hope to achieve. <a href="#campus">See the school today.</a></p>
        <div class="nis-needs-grid">"""+priorities+"""</div></section>
        <section class="seo-panel"><h2>Start with one project</h2>
        <p>Tell us whether you would like to give funds, offer materials or share a skill. We’ll agree the scope, costs and progress updates with you before you commit.</p>
        <div class="funding-actions"><a class="seo-action" href="/#donate">Make a donation enquiry</a><a class="seo-action seo-secondary" href="/assets/NIS-Development-Brief.pdf" download>Download the project guide (PDF)</a></div></section>"""+feed("projects",True)),
    "corporate-partnerships": page("Get involved","Partner with Nipe International School",
        "We welcome companies, foundations, alumni, community groups and social investors who want to give children in Ghana a stronger start.",
        """<section class="seo-panel"><h2>What could we do together?</h2>
        <div class="seo-cards">
          <article><h3>Fund a project</h3><p>Bring a team together to improve classrooms, equip an ICT centre or support teachers over time.</p><a href="/?enquiry=impact-funding#contact">Discuss a project →</a></article>
          <article><h3>Give equipment or skills</h3><p>Offer computers, desks, books or professional expertise. Ask us what we need before arranging delivery.</p><a href="/?enquiry=equipment#contact">Make an offer →</a></article>
        </div><p>We welcome philanthropic investment in education. Gifts and sponsorships offer no financial return or ownership rights.</p>
        </section>
        <section class="seo-panel" id="sponsorship-packages"><h2>Sponsorship options</h2>
          <p>Choose a suggested contribution or tell us what works for your organisation. We’ll agree how to use your gift and what progress updates you would like.</p>
          <div class="funding-tier-grid">
          """+''.join(f'''<article class="funding-tier{' featured' if tier=='Silver' else ''}"><span class="tier-name tier-{tier.lower()}">{tier}</span><strong class="tier-amount">GH¢{cost}</strong><p>{desc}</p><a class="seo-action" href="/?enquiry=corporate-partnership&amp;tier={tier}#contact">Enquire about {tier}</a></article>''' for tier,cost,desc in [
            ('Bronze','2,000','Help provide books, art materials or teaching supplies.'),
            ('Silver','5,000','Contribute towards desks, classroom improvements or digital learning tools.'),
            ('Gold','10,000+','Help fund a larger project with a clear scope and agreed milestones.')])+"""
          </div>
          <div class="funding-actions"><a class="seo-action" href="/?enquiry=corporate-partnership#contact">Talk to us about partnering</a>
          <button class="seo-action seo-secondary funding-print-button" id="printPartnershipBrief" type="button">Print this guide</button></div>
        </section>"""),
    "accountability": page("Our commitment","How we handle your support",
        "Before you give, ask us what the school needs, who will use your contribution and how you can follow its progress.",
        """<section class="seo-panel"><h2>From enquiry to acknowledgement</h2>
         <dl class="plan-list">
          <div><dt>Donation enquiry</dt><dd>Choose a purpose and amount. The form sends your interest to NIS and takes no payment.</dd></div>
          <div><dt>Giving instructions</dt><dd>Confirm the instructions directly with the school. Keep your reference and never share a PIN or password.</dd></div>
          <div><dt>Verified donation</dt><dd>Once NIS confirms receipt of funds, use your reference to request an acknowledgement or receipt. We cannot promise that a gift is tax-deductible.</dd></div>
          <div><dt>Project updates</dt><dd>Agree what information you would like to receive, such as a summary of purchases or photographs of the finished work.</dd></div>
          <div><dt>Child safeguarding</dt><dd>We protect children’s privacy. Sponsorship enquiries go through the school. Please keep children’s names and personal circumstances off public forms.</dd></div>
         </dl><a class="seo-action" href="/#contact">Ask a question or raise a concern</a></section>
        <section class="seo-panel" id="documents"><h2>School information</h2><div class="brief-links">
         <a href="/assets/NIS-Institutional-Profile.pdf" download>About NIS <span>PDF ↓</span></a>
         <a href="/assets/NIS-Development-Brief.pdf" download>Ways to support NIS <span>PDF ↓</span></a>
         <a href="/#resources">School reports and resources <span>→</span></a>
        </div></section>"""),
    "sponsor-a-child": page("Child sponsorship","Help a child take part in school",
        "A set of books, learning materials or help with school costs can make it easier for a child to join in and keep learning.",
        """<section class="seo-panel"><h2>How sponsorship works</h2>
        <p>Tell us whether you are considering a single contribution or regular help. Our team will discuss current needs and how your support could reach a learner. An enquiry does not reserve a place or match you with a child.</p>
        <div class="funding-actions"><a class="seo-action" href="/?enquiry=child-sponsorship#contact">Ask about sponsoring a child</a>
        <a class="seo-action seo-secondary" href="/?donation_type=monthly#donate">Enquire about monthly giving</a></div>
        <h3 class="safety-title">Child safeguarding</h3><p>Our school coordinates communication and updates. We do not offer private access to a child or publish profiles for sponsors to choose from. Monthly enquiries do not start automatic payments.</p></section>"""),
    "donate": page("Give to NIS","Choose a gift for our school",
        "Your support could put books on a shelf, tools in a teacher’s hands or a computer within a child’s reach. Choose an amount to start a donation enquiry.",
        """<section class="seo-panel"><h2>How much would you like to give?</h2>
        <div class="funding-amount-grid" aria-label="Suggested amounts in Ghana cedis">"""+
        ''.join(f'<a href="/?donation_amount={amount}&amp;donation_designation=Nipe%20International%20School%20Support#donate">GH¢{amount:,}</a>' for amount in [50,100,250,500,1000,2000])+"""
        </div><div class="funding-actions"><a class="seo-action" href="/#donate">Choose another amount</a>
        <a class="seo-action seo-secondary" href="/#our-needs">Choose a project</a></div>
        <p>We will follow up directly with giving instructions. This form does not charge a card, Mobile Money or PayPal account.</p>
        <a href="/?enquiry=payment-instructions#contact">Request giving instructions →</a></section>""")
}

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
    related_items = [nav[2],nav[4],nav[5],nav[6],nav[8]] + ([("Nipe International School", base+"nipe-international-school/")] if slug=="about" else [])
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
  <link rel="stylesheet" href="/assets/section-pages.css?v=mobile3">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&amp;family=Playfair+Display:wght@700;800&amp;display=swap">
  <link rel="stylesheet" href="/assets/institution.css?v=vision5">
  <script defer src="/assets/navigation.js"></script>
  <script type="application/ld+json">{structured}</script>
  <title>{title}</title>
  <script src="/assets/runtime-config.js"></script>
  <script src="/assets/section-pages.js?v=mobile3" defer></script>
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
  <section class="seo-hero" style="--campus:url(/assets/campus/garden.webp)"><div class="container"><p class="eyebrow dark">{html.escape(item["eyebrow"])}</p><h1>{html.escape(item["heading"])}</h1><p class="seo-lead">{html.escape(item["intro"])}</p><a class="seo-back" href="/">← Return to homepage</a></div></section>
  <div class="container seo-body">{item["body"]}
    <aside class="seo-explore" aria-label="Explore other pages"><h2>Continue exploring</h2><div>{related}<a href="/#contact">Contact the Centre</a></div></aside>
  </div>
</main>
<footer class="site-footer"><div class="container seo-footer"><div><strong>NIS Child Development Centre</strong><p>Nipe International School · Ghana<br>Developed by Nana K IT Solutions Consult</p></div><div><a href="/">Home</a><a href="/donate/">Donate</a><a href="/sponsor-a-child/">Sponsor a Child</a><a href="/corporate-partnerships/">Partner With Us</a><a href="/accountability/">Transparency</a><a href="/#contact">Contact</a></div></div></footer>
<a id="whatsappQuickContact" class="whatsapp-quick-contact" target="_blank" rel="noopener noreferrer" aria-label="Chat with NIS Child Development Centre on WhatsApp" hidden><svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 17a9.5 9.5 0 1 1 3.1 3L2 21.5z"/><path fill="currentColor" stroke="none" d="M8.6 6.7c-.7 0-1.8 1.1-1.8 2.6 0 3.4 5.3 8.1 8.4 7.9 1.5-.1 2.5-1.2 2.5-2.5l-3.1-1.5-1.3 1.4a8.4 8.4 0 0 1-3.8-3.6l1.2-1.5-1.2-2.8z"/></svg><span class="whatsapp-label">WhatsApp</span></a>
<div id="analyticsConsent" class="analytics-consent" role="region" aria-label="Website analytics preference" hidden><p>May we use privacy-conscious analytics to understand website visits? Optional, and not required for donations or enquiries.</p><div><button type="button" id="analyticsAllow">Allow analytics</button><button type="button" id="analyticsDecline">No thanks</button></div></div>
</body></html>
"""

for slug, item in pages.items():
    target = output / slug
    target.mkdir(parents=True, exist_ok=True)
    (target / "index.html").write_text(page_html(slug,item), encoding="utf-8")
print(json.dumps([slug + "/" for slug in pages]))
