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
        "title": "About NIS Child Development Centre | Our Purpose and Values",
        "desc": "Learn about NIS Child Development Centre, the parent child-development NGO in Ghana, its values and its relationship with Nipe International School.",
        "eyebrow": "About the organisation",
        "heading": "A shared commitment to children, families and communities",
        "intro": "Child Development Centre is the parent NGO and umbrella child-development organisation. Its mission brings together education, child wellbeing, protection, empowerment and community development.",
        "body": """
        <section class="seo-panel"><h2>Our organisational model</h2><p>Child Development Centre serves as the parent organisation. Nipe International School is its education-focused institution, established under the broader child-development mission.</p><p>These roles are connected but distinct. The Centre's website explains its wider community mission, while the school section introduces the educational institution.</p></section>
        <section class="seo-panel"><h2>Purpose and values</h2><p><strong>Purpose:</strong> Holistic child development through coordinated pathways.</p><p><strong>Values:</strong> Hope, compassion, opportunity, protection, empowerment, transparency, accountability and trust.</p><p>Our aim is to communicate these commitments through clear information, responsible media publication and transparent reporting of activities.</p></section>
        <section class="seo-panel"><h2>Areas of focus</h2><p>Our organisational information covers education, health and wellbeing, child protection, family engagement and community participation. Programme-specific information must be approved and verified before being described as activity already delivered.</p><a class="seo-action" href="/programmes/">Explore programme focus areas</a></section>
        """
    },
    "programmes": {
        "title": "Programmes and Child Development Priorities | NIS CDC Ghana",
        "desc": "Explore the child development programme focus areas described by NIS Child Development Centre in Ghana, including education, wellbeing and family engagement.",
        "eyebrow": "Programmes",
        "heading": "Programme areas shaped around children and families",
        "intro": "This page explains the programme themes used to organise the Centre's work. Details of a specific initiative should be based on approved, published records rather than sample or training data.",
        "body": """
        <section class="seo-panel"><h2>Programme focus areas</h2><div class="seo-cards">
          <article><h3>Education and learning</h3><p>Literacy support, access to learning materials and family participation are important themes in child-development planning.</p></article>
          <article><h3>Health and wellbeing</h3><p>Child wellbeing, age-appropriate health awareness and nutrition education are areas of interest for programme planning.</p></article>
          <article><h3>Education and empowerment for girls</h3><p>Participation in education, confidence and life skills are relevant considerations for inclusive opportunities.</p></article>
          <article><h3>Family and community engagement</h3><p>Caregivers, educators and communities have complementary roles in children's development and protection.</p></article>
        </div><p class="seo-note"><strong>Publication note:</strong> These are programme themes, not claims that the Centre has completed or is currently delivering each activity. The original database includes demonstration records that are excluded from the verified listings below.</p></section>
        <section class="seo-panel"><h2>Verified published programmes</h2><p>Only records not marked as demonstrations are presented in this live listing.</p><div id="liveFeed" data-kind="programs" class="seo-cards"></div><p id="feedStatus" class="seo-note" role="status">Checking for verified programme records.</p><a class="seo-action" href="/#programs">View the full website programme section</a></section>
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
          <article><h3>Results and accountability</h3><p>Report verified outputs and outcomes, distinguishing confirmed results from projections or demonstration examples.</p></article>
        </div><p class="seo-note"><strong>Publication note:</strong> Existing sample project records are labelled as demonstrations and do not establish that a field activity occurred. They are excluded from the verified listing below.</p></section>
        <section class="seo-panel"><h2>Verified published projects</h2><p>Approved project information appears here when it is available and not marked as a demonstration.</p><div id="liveFeed" data-kind="projects" class="seo-cards"></div><p id="feedStatus" class="seo-note" role="status">Checking for verified project records.</p><a class="seo-action" href="/#programs">Explore the programme and project section</a></section>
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
        <section class="seo-panel"><h2>Verified published articles</h2><p>The current database contains training examples. Items explicitly labelled as demonstration or fictional content are excluded here, rather than being misrepresented as real news.</p><div id="liveFeed" data-kind="news" class="seo-cards"></div><p id="feedStatus" class="seo-note" role="status">Checking for verified news articles.</p><a class="seo-action" href="/#stories">View the website's news and events section</a></section>
        """
    },
    "nipe-international-school": {
        "title": "Nipe International School | NIS Child Development Centre Ghana",
        "desc": "Discover Nipe International School, the education-focused institution of NIS Child Development Centre in Ghana, and its relationship with the parent organisation.",
        "eyebrow": "Our educational institution",
        "heading": "Nipe International School",
        "intro": "Nipe International School is the education-focused institution established under the broader child-development mission of Child Development Centre.",
        "body": """
        <section class="seo-panel"><div class="seo-school"><img id="schoolImage" src="https://cdc-media.edusentia-enterprise-neon.workers.dev/media/images/migration/website_settings/value/2026/08/8c74a273-bde4-485b-8022-fc29f9cddc07.webp" alt="Nipe International School building" loading="lazy" width="640" height="540"><div><h2>Education within a wider child-development mission</h2><p id="schoolDescription">Nipe International School is the education-focused institution established under the broader child-development mission of Child Development Centre.</p><p id="schoolRelationship">Nipe International School is the educational institution of Child Development Centre.</p><div class="seo-actions"><a id="schoolSiteLink" class="seo-action seo-disabled" aria-disabled="true" title="School website not configured">Visit School Website</a><a id="schoolAdmissionLink" class="seo-action seo-secondary seo-disabled" aria-disabled="true" title="Admissions URL not configured">Admissions Enquiry</a></div><p class="seo-note">External links become available only when the school administrator configures the corresponding official URL.</p></div></div></section>
        <section class="seo-panel"><h2>The Centre and the school</h2><p>The Centre communicates the wider organisation's work in child development, family and community support. Nipe International School represents the educational pathway within that broader mission.</p><a class="seo-action" href="/about/">Read about the parent organisation</a></section>
        """
    }
}

def page_html(slug: str, item: dict[str,str]) -> str:
    url = base + slug + "/"
    title = html.escape(item["title"], quote=True)
    desc = html.escape(item["desc"], quote=True)
    nav = [
        ("Home", base), ("About", base+"about/"), ("Programmes", base+"programmes/"),
        ("Projects", base+"projects/"), ("News", base+"news/"),
        ("Nipe International School", base+"nipe-international-school/")
    ]
    links = "".join('<a href="'+html.escape(href,quote=True)+'"'+(' aria-current="page"' if href == url else '')+'>'+html.escape(label)+'</a>' for label,href in nav)
    related = "".join('<a href="'+html.escape(href,quote=True)+'">'+html.escape(label)+'</a>' for label,href in nav[1:] if href!=url)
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
  <meta name="theme-color" content="#0f5c45">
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
  <script type="application/ld+json">{structured}</script>
  <title>{title}</title>
  <script src="/assets/runtime-config.js"></script>
  <script src="/assets/section-pages.js" defer></script>
</head>
<body class="seo-page">
<a class="skip-link" href="#main">Skip to main content</a>
<header class="site-header">
  <div class="container seo-header">
    <a class="brand" href="/" aria-label="NIS Child Development Centre home"><img src="/assets/organisation-logo.png" width="52" height="52" alt="NIS Child Development Centre logo"><span><strong>NIS Child Development Centre</strong><small>Child Development · Community · Education</small></span></a>
    <button id="seoNavToggle" class="seo-menu-toggle" type="button" aria-controls="seoNav" aria-expanded="false">Menu</button>
    <nav class="seo-nav" id="seoNav" aria-label="Website pages">{links}</nav>
  </div>
</header>
<main id="main">
  <section class="seo-hero"><div class="container"><p class="eyebrow dark">{html.escape(item["eyebrow"])}</p><h1>{html.escape(item["heading"])}</h1><p class="seo-lead">{html.escape(item["intro"])}</p><a class="seo-back" href="/">← Return to homepage</a></div></section>
  <div class="container seo-body">{item["body"]}
    <aside class="seo-explore" aria-label="Explore other pages"><h2>Continue exploring</h2><div>{related}<a href="/#contact">Contact the Centre</a></div></aside>
  </div>
</main>
<footer class="site-footer"><div class="container seo-footer"><div><strong>NIS Child Development Centre</strong><p>Child development, community and education in Ghana.</p></div><div><a href="/">Home</a><a href="/#contact">Contact</a><a href="/#resources">Safeguarding and resources</a></div></div></footer>
</body></html>
"""

for slug, item in pages.items():
    target = output / slug
    target.mkdir(parents=True, exist_ok=True)
    (target / "index.html").write_text(page_html(slug,item), encoding="utf-8")
print(json.dumps([slug + "/" for slug in pages]))
