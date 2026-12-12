// Read-only checks for internal, unpriced NIS development proposal templates.
// This test MUST NOT connect to Neon, write public data, or introduce fake prices.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(path,'utf8');
const ids=['NIS-CL-01','NIS-ICT-02','NIS-TW-03','NIS-PS-04'];
const scopes=read('docs/funding/PRIORITY_PROJECT_SCOPES.md');
const dossier=read('docs/funding/PROJECT_DOSSIER_TEMPLATE.md');
const guide=read('docs/funding/README.md');
const review=read('docs/funding/SUPPORTER_DUE_DILIGENCE_CHECKLIST.md');
for(const id of ids) {
  assert(scopes.includes(id), 'Missing priority project scope: '+id);
  assert(guide.includes(id), 'Funding project not indexed: '+id);
}
for(const name of ['NIS Child Development Centre','Needs assessment','Financial plan in Ghana cedis',
                     'Safeguarding','Publication rule']) {
  assert((dossier+scopes+review).toLowerCase().includes(name.toLowerCase()),
    'Critical fundraising protection missing: '+name);
}
assert(dossier.includes('Pending verified estimate'),'Unknown project costs must remain explicitly unverified');
assert(review.includes('No') || review.includes('not'),'Due diligence restrictions missing');
const csvParse=line=>{
  const cells=[];let value='',quoted=false;
  for(let i=0;i<line.length;i++){
    const ch=line[i];
    if(ch==='"'){if(quoted&&line[i+1]==='"'){value+='"';i++}else quoted=!quoted}
    else if(ch===','&&!quoted){cells.push(value);value=''}
    else value+=ch;
  }
  if(quoted)throw new Error('Unbalanced CSV quote');
  cells.push(value);
  return cells;
};
const parse=path=>read(path).trim().split(/\r?\n/).map(csvParse);
const costs=parse('docs/funding/NIS_PROJECT_BUDGET_TEMPLATE.csv');
const evidence=parse('docs/funding/NIS_EVIDENCE_REGISTER.csv');
const costHeader=['project_id','cost_line','scope_description','unit','quantity','unit_cost_ghs','estimated_total_ghs','cost_status','quotation_or_source_ref','approved_by','approved_date','notes'];
const evidenceHeader=['project_id','evidence_item','evidence_ref','record_date','custodian','reviewer','review_date','status','public_release_allowed','notes'];
assert.deepEqual(costs[0],costHeader,'Budget CSV schema changed unexpectedly');
assert.deepEqual(evidence[0],evidenceHeader,'Evidence register CSV schema changed unexpectedly');
assert.equal(costs.length,33,'Expected 32 blank costing categories plus header');
assert.equal(evidence.length,41,'Expected 40 evidence rows plus header');
for(const row of costs.slice(1)){
  assert.equal(row.length,costHeader.length,'Malformed costing row');
  assert(ids.includes(row[0]),'Unknown NIS project ID');
  assert(row[1].length>4,'Cost categories need clear descriptions');
  assert(row[4]===''&&row[5]===''&&row[6]==='',
    'Quantity and GHS prices must remain unfilled until actually verified');
  assert(row[7]==='Pending verified estimate','Unknown costs must never be represented as zero');
  assert(row[8]===''&&row[9]===''&&row[10]==='',
    'Do not invent supplier evidence or finance approvals');
}
for(const row of evidence.slice(1)){
  assert.equal(row.length,evidenceHeader.length,'Malformed evidence row');
  assert(ids.includes(row[0]),'Unknown evidence project ID');
  assert(row[7]==='Unverified','Do not mark unknown evidence as received');
  assert(row[8]==='No','Do not disclose unapproved project evidence');
  assert(row[2]===''&&row[3]===''&&row[4]===''&&row[5]===''&&row[6]==='',
    'Do not create fake evidence metadata');
}
for(const id of ids) {
  assert(costs.slice(1).filter(r=>r[0]===id).length===8,'Missing 8 costing categories for '+id);
  assert(evidence.slice(1).filter(r=>r[0]===id).length===10,'Missing 10 evidence requirements for '+id);
}
console.log('PASS: four unpriced NIS dossiers, 32 blank cost categories, 40 unverified evidence requests, safeguarding and approval gates.');
