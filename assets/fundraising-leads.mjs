/* Private, read-only classification of CDC fundraising contact enquiries.
 * These classifications help staff follow up. They never imply a paid sponsorship,
 * completed donation or verified partnership agreement.
 */
export const FUNDRAISING_KIND_LABELS = Object.freeze({
  financing: 'Institutional financing meeting',
  child: 'Child sponsorship interest',
  corporate: 'Corporate partnership interest',
  project: 'School project support interest',
  donation: 'Donation question'
});
const text = value => String(value == null ? '' : value).trim();

export function classifyFundraisingLead(message) {
  if (!message || typeof message !== 'object') return null;
  const category = text(message.category).toLowerCase();
  // Keep sensitive reports in the contact inbox even if they mention a sponsor.
  if (category === 'safeguarding' || category === 'complaint') return null;
  const subject = text(message.subject).toLowerCase();
  if (category === 'partnership' && subject === 'nis institutional financing enquiry')
    return {kind:'financing',tier:null};
  const isChild = /\bchild (education )?sponsor(ship)?\b/.test(subject)
    || (category === 'scholarship' && /\bsponsor(ship)?\b/.test(subject));
  if (isChild) return {kind:'child', tier:null};
  if (/\bproject support enquiry\b|\bschool project support\b/.test(subject))
    return {kind:'project', tier:null};
  if (category === 'partnership' || /\b(corporate|school development) partnership\b/.test(subject)) {
    const match = /\b(bronze|silver|gold)\b/i.exec(subject);
    const tier = match ? match[1].slice(0,1).toUpperCase() + match[1].slice(1).toLowerCase() : null;
    return {kind:'corporate',tier};
  }
  if (category === 'donations' || /\bdonation (question|enquiry|inquiry)\b/.test(subject))
    return {kind:'donation',tier:null};
  return null;
}

export function fundraisingLeads(rows, {kind='', status='', search=''}={}) {
  const term = text(search).toLowerCase();
  return (Array.isArray(rows)?rows:[]).filter(record => {
    const classification = classifyFundraisingLead(record);
    if (!classification) return false;
    if (kind && classification.kind !== kind) return false;
    if (status && text(record.status) !== status) return false;
    return !term || [record.reference_code,record.name,record.email,record.subject,record.category,
      classification.tier].some(value => text(value).toLowerCase().includes(term));
  });
}

export function openFollowUpCount(rows) {
  return fundraisingLeads(rows).filter(row => ['new','in_review'].includes(text(row.status))).length;
}
