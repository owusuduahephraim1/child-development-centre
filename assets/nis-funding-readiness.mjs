/*
 * NIS funding readiness: safe in-browser administration helpers.
 * These describe UNPRICED projects. They provide draft scaffolding, not
 * verified project evidence, organisational approval or financial readiness.
 * No DB operations, storage or third-party requests occur in this module.
 */
export const NIS_FUNDING_SCOPES = Object.freeze([
  Object.freeze({
    id: 'NIS-CL-01',
    title: 'NIS Modern Classroom Development',
    summary: 'Proposed assessment and development of safer, better-equipped classrooms and learning facilities.',
    focus: 'Modern classroom blocks, furniture, ventilation, lighting, accessibility and safe facilities.',
    evidence: ['Signed current facilities survey', 'Site/land permissions and technical drawings', 'Itemised bill of quantities and supplier quotations', 'Management, safety and finance approvals'],
  }),
  Object.freeze({
    id: 'NIS-ICT-02',
    title: 'NIS ICT Learning Centre',
    summary: 'Proposed ICT learning block with age-appropriate computers, connectivity and teaching support.',
    focus: 'ICT room or block, computers, power, internet, online safety and ongoing equipment maintenance.',
    evidence: ['Existing ICT inventory and learning needs', 'Power, connectivity and room feasibility', 'Priced devices and secure network specifications', 'Teacher training and child-online-safety review'],
  }),
  Object.freeze({
    id: 'NIS-TW-03',
    title: 'NIS Teacher Accommodation and Welfare',
    summary: 'Proposed assessment of appropriate teacher accommodation, welfare and sustainable teaching support.',
    focus: 'Teacher accommodation, fair remuneration, benefits policy, professional development and long-term affordability.',
    evidence: ['Confidential staff needs assessment', 'Housing/site feasibility and quotations', 'Approved HR policy and finance sustainability plan', 'Safeguarded, private staff information and approvals'],
  }),
  Object.freeze({
    id: 'NIS-PS-04',
    title: 'NIS Practical Skills and Creative Learning',
    summary: 'Proposed accessible, supervised activities and learning equipment for children to explore skills and interests.',
    focus: 'Creative learning, practical skills, reading resources and inclusive, age-appropriate materials.',
    evidence: ['Curriculum and inclusion needs', 'Safety-approved equipment list and quotes', 'Teacher supervision and capacity plan', 'Maintenance, consumables and outcome monitoring plan'],
  })
]);

export const NIS_PROJECT_REQUIRED_FIELDS = Object.freeze([
  'title', 'summary', 'description', 'category', 'location',
  'beneficiaries', 'objectives', 'activities', 'milestones'
]);
const present = value => typeof value === 'string' ? value.trim().length > 0 : value != null && String(value).trim().length > 0;
export const isNisProject = row => row?.category?.trim().toLowerCase() === 'nipe school development' &&
  !/\(demo\)|^demo-|demonstration/i.test(String(row?.title || '')) &&
  !/^demo-/i.test(String(row?.slug || ''));

export function newNisProjectDraft(scopeId) {
  const scope = NIS_FUNDING_SCOPES.find(item=>item.id===scopeId);
  if (!scope) return null;
  return {
    title: scope.title, summary: scope.summary, category:'Nipe School Development',
    status:'draft', is_published:false, budget:null, funding_requirement:null
  };
}

export function assessNisProject(row) {
  if (!isNisProject(row)) return null;
  const missing = NIS_PROJECT_REQUIRED_FIELDS.filter(field => !present(row[field]));
  const costed = Number.isFinite(Number(row.budget)) && Number(row.budget) > 0 &&
    Number.isFinite(Number(row.funding_requirement)) && Number(row.funding_requirement) > 0;
  if (!costed) missing.push('approved budget and funding requirement');
  return {
    id: row.id, title: row.title || 'Unnamed project',
    published: row.is_published === true,
    status: String(row.status || 'draft'),
    costed, missing, completed: (NIS_PROJECT_REQUIRED_FIELDS.length + 1 - missing.length),
    total: NIS_PROJECT_REQUIRED_FIELDS.length + 1,
    // A complete form does not demonstrate signed evidence, approved budgets,
    // safe photos or a verified receiving entity.
    externallyApproved: false
  };
}

export function countNisReadiness(rows) {
  const projects=(Array.isArray(rows) ? rows : []).map(assessNisProject).filter(Boolean);
  return {
    projects, total:projects.length,
    drafts:projects.filter(p=>!p.published).length,
    published:projects.filter(p=>p.published).length,
    requiringSourceReview:projects.filter(p=>p.missing.length || !p.externallyApproved).length
  };
}
