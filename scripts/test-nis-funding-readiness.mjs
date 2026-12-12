// Synthetic-only tests for admin funding readiness. No network, DB or writes.
import assert from 'node:assert/strict';
import {
 NIS_FUNDING_SCOPES,NIS_PROJECT_REQUIRED_FIELDS,
 newNisProjectDraft,isNisProject,assessNisProject,countNisReadiness
} from '../assets/nis-funding-readiness.mjs';

const expected=['NIS-CL-01','NIS-ICT-02','NIS-TW-03','NIS-PS-04'];
assert.deepEqual(NIS_FUNDING_SCOPES.map(p=>p.id),expected);
assert.equal(new Set(NIS_FUNDING_SCOPES.map(p=>p.title)).size,4);
for(const item of NIS_FUNDING_SCOPES){
 assert(item.summary && item.focus && item.evidence.length >= 4,
   'Every track must explain the scope and real verification requirements');
 assert(!/GH[¢₵]\s?\d|\bapproved for funding\b/i.test(item.summary+item.focus),
   'Never imply priced, fully approved project from a starter');
 const draft=newNisProjectDraft(item.id);
 assert.deepEqual(Object.keys(draft).sort(),[
   'budget','category','funding_requirement','is_published','status','summary','title'
 ].sort());
 assert.equal(draft.title,item.title);
 assert.equal(draft.category,'Nipe School Development');
 assert.equal(draft.status,'draft');
 assert.equal(draft.is_published,false);
 assert.equal(draft.budget,null);
 assert.equal(draft.funding_requirement,null);
 assert(!Object.hasOwn(draft,'beneficiaries') && !Object.hasOwn(draft,'location'),
   'Do not invent scope, school address or beneficiary counts');
 const readiness=assessNisProject({...draft,id:item.id});
 assert(readiness);
 assert.equal(readiness.published,false);
 assert.equal(readiness.externallyApproved,false);
 assert(readiness.missing.includes('approved budget and funding requirement'));
}
assert.equal(newNisProjectDraft('UNKNOWN'),null);
assert.equal(isNisProject({category:'Other',title:'NIS ICT'}),false);
assert.equal(isNisProject({category:'Nipe School Development',title:'(Demo) Test project'}),false);
assert.equal(isNisProject({category:'Nipe School Development',title:'Project',slug:'demo-seed-project'}),false);
assert.equal(isNisProject({category:'Nipe School Development',title:'Approved ICT plan'}),true);

const full={id:'p1',title:'Verified NIS School Room',summary:'Summary',description:'Detailed description',
 category:'Nipe School Development',location:'Verified location',
 beneficiaries:'Approved beneficiary description',objectives:'Approved objectives',
 activities:'Approved activities',milestones:'Approved milestones',
 budget:13000,funding_requirement:12000,status:'planned',is_published:false};
const checked=assessNisProject(full);
assert.equal(checked.completed,checked.total);
assert.equal(checked.costed,true);
assert.equal(checked.externallyApproved,false,'Full form alone does not certify signed evidence');
const incompleteRow={...full,id:'p2',budget:null,funding_requirement:null,is_published:true};
const incomplete=assessNisProject(incompleteRow);
assert.equal(incomplete.published,true);
assert(incomplete.missing.includes('approved budget and funding requirement'));
const totals=countNisReadiness([full,{...full,id:'p3',is_published:true},incompleteRow,
 {id:'x',category:'Other'}, {id:'demo',category:'Nipe School Development',title:'(Demo) Seed'}]);
assert.equal(totals.total,3);
assert.equal(totals.drafts,1);
assert.equal(totals.published,2);
assert.equal(totals.requiringSourceReview,3);
assert.equal(countNisReadiness(null).total,0);
assert(NIS_PROJECT_REQUIRED_FIELDS.includes('milestones') &&
       NIS_PROJECT_REQUIRED_FIELDS.includes('beneficiaries'));
console.log('PASS: four unpriced NIS draft starters, real field-gap checks, demo exclusion, and no assumed financial or management approval.');
