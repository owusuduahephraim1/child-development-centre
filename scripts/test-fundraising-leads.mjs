// Synthetic-only tests. No DB access and no production donor data.
import assert from 'node:assert/strict';
import {classifyFundraisingLead,fundraisingLeads,openFollowUpCount,FUNDRAISING_KIND_LABELS} from '../assets/fundraising-leads.mjs';
for (const category of ['Safeguarding','Complaint']) {
  assert.equal(classifyFundraisingLead({category,subject:'Child sponsorship concern'}),null);
}
const fixtures=[
  {id:'a',name:'Child Sponsor Interest',subject:'Child education sponsorship enquiry',category:'Scholarship',status:'new',reference_code:'REQ-001'},
  {id:'b',name:'Business Interest',subject:'Nipe school development partnership enquiry (Bronze)',category:'Partnership',status:'in_review',reference_code:'REQ-002'},
  {id:'c',name:'Gold Partner',subject:'Corporate partnership Gold',category:'Partnership',status:'replied',reference_code:'REQ-003'},
  {id:'d',name:'School Supporter',subject:'Project support enquiry: approved classroom plan',category:'General',status:'resolved',reference_code:'REQ-004'},
  {id:'e',name:'Donation Enquirer',subject:'Donation question',category:'Donations',status:'new',reference_code:'REQ-005'},
  {id:'f',name:'Unrelated Person',subject:'School admissions help',category:'General',status:'new',reference_code:'REQ-006'},
  {id:'g',name:'Ordinary scholarship question',subject:'Scholarship eligibility query',category:'Scholarship',status:'new',reference_code:'REQ-007'}
];
assert.deepEqual(classifyFundraisingLead(fixtures[0]),{kind:'child',tier:null});
assert.deepEqual(classifyFundraisingLead(fixtures[1]),{kind:'corporate',tier:'Bronze'});
assert.deepEqual(classifyFundraisingLead(fixtures[2]),{kind:'corporate',tier:'Gold'});
assert.deepEqual(classifyFundraisingLead(fixtures[3]),{kind:'project',tier:null});
assert.deepEqual(classifyFundraisingLead(fixtures[4]),{kind:'donation',tier:null});
assert.equal(classifyFundraisingLead(fixtures[5]),null);
assert.equal(classifyFundraisingLead(fixtures[6]),null);
assert.equal(classifyFundraisingLead(null),null);
assert.equal(fundraisingLeads(fixtures).length,5);
assert.equal(openFollowUpCount(fixtures),3);
assert.deepEqual(fundraisingLeads(fixtures,{kind:'corporate'}).map(r=>r.id),['b','c']);
assert.deepEqual(fundraisingLeads(fixtures,{kind:'child'}).map(r=>r.id),['a']);
assert.deepEqual(fundraisingLeads(fixtures,{kind:'corporate',status:'in_review'}).map(r=>r.id),['b']);
assert.deepEqual(fundraisingLeads(fixtures,{search:'gold'}).map(r=>r.id),['c']);
assert.deepEqual(fundraisingLeads(fixtures,{search:'REQ-004'}).map(r=>r.id),['d']);
assert.equal(fundraisingLeads(null).length,0);
assert.deepEqual(Object.keys(FUNDRAISING_KIND_LABELS).sort(),['child','corporate','donation','financing','project']);
assert.deepEqual(classifyFundraisingLead({category:'Partnership',subject:'School project support: An ICT and technology centre'}),{kind:'project',tier:null});
const lender={category:'Partnership',subject:'NIS institutional financing enquiry'};
assert.deepEqual(classifyFundraisingLead(lender),{kind:'financing',tier:null});
assert.deepEqual(fundraisingLeads([...fixtures,lender],{kind:'financing'}),[lender]);
assert.equal(classifyFundraisingLead({...lender,category:'General'}),null);
console.log('PASS: seven synthetic leads, classification boundaries, tier, status and search filters.');
