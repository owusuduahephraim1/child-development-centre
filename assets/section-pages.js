/* Independent public information pages for NIS CDC. Read-only Neon access.
 * Never exposes drafts, donation details, admin data, or demonstration stories.
 * School link behavior matches the homepage: no URL => no href/redirect.
 */
(() => {
  'use strict';
  const menu = document.getElementById('seoNavToggle');
  const nav = document.getElementById('seoNav');
  if (menu && nav) {
    const setOpen = open => {
      menu.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      nav.classList.toggle('is-open', open);
    };
    menu.addEventListener('click', () => setOpen(menu.getAttribute('aria-expanded') !== 'true'));
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        menu.focus();
      }
    });
    document.addEventListener('pointerdown', event => {
      if (nav.classList.contains('is-open') && !nav.contains(event.target) && !menu.contains(event.target)) setOpen(false);
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 1260 && nav.classList.contains('is-open')) setOpen(false);
    });
  }

  const cfg = window.CDC_CONFIG || {};
  let clientPromise;
  function client() {
    if (!clientPromise) {
      clientPromise = (async () => {
        if (!cfg.neonAuthUrl || !cfg.neonDataApiUrl) throw new Error('Public content service is not configured');
        const mod = await import('https://cdn.jsdelivr.net/npm/@neondatabase/neon-js@0.7.0-beta/+esm');
        return mod.createClient({
          auth: { adapter: mod.SupabaseAuthAdapter(), url: cfg.neonAuthUrl, allowAnonymous: true },
          dataApi: { url: cfg.neonDataApiUrl }
        });
      })();
    }
    return clientPromise;
  }
  function asText(value) { return String(value == null ? '' : value).trim(); }
  function isDemo(record) {
    const title = asText(record.title);
    const slug = asText(record.slug);
    const body = asText(record.body || record.description || '');
    const summary = asText(record.summary || record.excerpt || '');
    return /^\s*demo[-_]/i.test(slug) || /\(demo\)\s*$/i.test(title)
      || /^(demo(?:nstration)?|sample|fictional)\b/i.test(summary)
      || /^(demo(?:nstration)?|educational sample|sample|fictional)\b/i.test(body);
  }
  function textNode(tag, value, className) {
    const el = document.createElement(tag);
    el.textContent = asText(value);
    if (className) el.className = className;
    return el;
  }
  function safeExternalUrl(raw) {
    const text = asText(raw);
    if (!text) return '';
    try {
      const url = new URL(text);
      return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : '';
    } catch { return ''; }
  }
  function setExternalLink(id, raw) {
    const el = document.getElementById(id);
    if (!el) return;
    const url = safeExternalUrl(raw);
    if (!url) {
      el.removeAttribute('href');
      el.removeAttribute('target');
      el.removeAttribute('rel');
      el.setAttribute('aria-disabled', 'true');
      el.classList.add('seo-disabled');
    } else {
      el.href = url;
      el.target = '_blank';
      el.rel = 'noopener noreferrer';
      el.removeAttribute('aria-disabled');
      el.removeAttribute('title');
      el.classList.remove('seo-disabled');
    }
  }
  async function loadPublicItems() {
    const root = document.getElementById('liveFeed');
    if (!root) return;
    const status = document.getElementById('feedStatus');
    const kind = root.dataset.kind;
    const schoolOnly = root.dataset.schoolOnly === 'true';
    if (!['programs','projects','news'].includes(kind)) return;
    try {
      const db = await client();
      let result;
      if (kind === 'news') {
        result = await db.from('news_articles')
          .select('title,slug,excerpt,body,category,status,published_at')
          .eq('status','published').order('published_at',{ascending:false}).limit(40);
      } else if (kind === 'projects') {
        result = await db.from('projects')
          .select('id,title,slug,summary,description,status,is_published,category,location,beneficiaries,objectives,milestones,budget,funding_requirement')
          .eq('is_published',true).limit(60);
      } else {
        result = await db.from(kind)
          .select('title,slug,summary,description,status,is_published')
          .eq('is_published',true).limit(60);
      }
      if (result.error) throw new Error(result.error.message);
      const items = (result.data || []).filter(x => !isDemo(x) && (!schoolOnly || asText(x.category).toLowerCase() === 'nipe school development'));
      root.replaceChildren();
      for (const record of items) {
        const card = document.createElement('article');
        card.appendChild(textNode('h3', record.title));
        const summary = asText(record.summary || record.excerpt || record.description);
        if (summary) card.appendChild(textNode('p',summary.slice(0,450)));
        if (kind === 'news' && record.published_at) {
          const date = new Date(record.published_at);
          if (!Number.isNaN(date.getTime())) {
            const time = textNode('time',date.toLocaleDateString('en-GH',{year:'numeric',month:'long',day:'numeric'}),'seo-date');
            time.dateTime = date.toISOString().slice(0,10);
            card.appendChild(time);
          }
        }

        if (kind === 'projects') {
          const details = document.createElement('dl');
          details.className = 'seo-project-facts';
          for (const [label, value] of [['Focus',record.category],['Location',record.location],['Who benefits',record.beneficiaries],['Milestones',record.milestones]]) {
            if (!asText(value)) continue;
            const dt=textNode('dt',label),dd=textNode('dd',asText(value).slice(0,480));
            details.append(dt,dd);
          }
          if(details.children.length)card.appendChild(details);
          if (asText(record.category).toLowerCase() === 'nipe school development') {
            // These are organisation estimates, never a verified donor-receipts counter.
            const target=Number(record.funding_requirement);
            if(Number.isFinite(target)&&target>0) {
              const formatted=new Intl.NumberFormat('en-GH',{style:'currency',currency:'GHS',maximumFractionDigits:2}).format(target);
              card.appendChild(textNode('p','Estimated funding requirement: '+formatted+'. Planning estimate, not confirmed donations.','seo-project-estimate'));
            }
            if (/^[0-9a-f-]{36}$/i.test(asText(record.id))) {
              const link=document.createElement('a');
              link.className='seo-action seo-secondary';
              link.textContent='Request this project brief';
              link.href='/?support_project='+encodeURIComponent(record.id)+'#contact';
              card.appendChild(link);
            }
          }
        }
        root.appendChild(card);
      }
      if (status) status.textContent = items.length
        ? 'Showing ' + items.length + ' published ' + (kind === 'news' ? 'news article(s).' : kind + ' record(s).')
        : schoolOnly ? 'No approved, non-demonstration school development projects have been published yet. Please contact the Centre for its current verified priorities.' : 'No non-demonstration published ' + (kind === 'news' ? 'news articles' : kind) + ' are available in this section yet.';
    } catch (err) {
      console.error('Section listing could not load',err);
      if (status) status.textContent = 'The latest records could not be loaded. Please use the main website for current information.';
    }
  }
  async function loadVerifiedWhatsApp() {
    const button = document.getElementById('whatsappQuickContact');
    if (!button) return;
    try {
      const db = await client();
      const result = await db.from('website_settings').select('key,value').eq('key','whatsapp').limit(1);
      if (result.error) throw new Error(result.error.message);
      let digits = asText((result.data || [])[0]?.value).replace(/\D/g,'');
      if (/^0\d{9}$/.test(digits)) digits = '233' + digits.slice(1);
      if (!/^233\d{9}$/.test(digits)) return;
      const message = 'Hello NIS Child Development Centre. I would like to learn about supporting children and education.';
      button.href = 'https://wa.me/' + digits + '?text=' + encodeURIComponent(message);
      button.hidden = false;
    } catch (error) { console.warn('WhatsApp contact is not currently available', error); }
  }
  async function loadSchool() {
    if (!document.getElementById('schoolSiteLink')) return;
    try {
      const db = await client();
      const result = await db.from('school_profile')
        .select('school_name,description,relationship_description,website_url,admissions_url')
        .limit(1);
      if (result.error) throw new Error(result.error.message);
      const school = (result.data || [])[0];
      if (!school) return;
      for (const [id,value] of [
        ['schoolDescription',school.description],
        ['schoolRelationship',school.relationship_description]
      ]) {
        if (asText(value)) document.getElementById(id).textContent = asText(value);
      }
      setExternalLink('schoolSiteLink',school.website_url);
      setExternalLink('schoolAdmissionLink',school.admissions_url);
    } catch (err) { console.error('School profile could not load',err); }
  }
  // Printable partnership briefing uses the browser's native Print / Save as PDF.
  // No third-party processor or personal data is involved.
  const printBrief = document.getElementById('printPartnershipBrief');
  if (printBrief) printBrief.addEventListener('click', () => window.print());

  loadPublicItems();
  loadSchool();
  loadVerifiedWhatsApp();
})();
