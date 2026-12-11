# NIS CDC fundraising and sponsorship rollout

Updated 2026-12-11. This work is scoped to the separate Child Development Centre website, not Edusentia Enterprise, TeachAxis, or the Nipe school's own systems.

## Shipped as a public-website feature

- \`/school-development/\` sets out proposed education infrastructure priorities, responsible funding routes, and phased planning, without claiming funding, completed facilities or approved budgets.
- \`/corporate-partnerships/\` offers corporate social responsibility, grant, professional-skills and in-kind partnership options, a documented due-diligence pathway and a browser-printable introductory brief.
- \`/accountability/\` distinguishes donor enquiries, verified gifts, project costs, reporting, child safeguarding and publication of legal credentials.
- The homepage features the appeal and links supporters to the dedicated pages while preserving all existing forms, administrator paths and school website link behaviour.
- The build generates eight canonical pages and sitemap entries. The PR guard and Pages deployment check generated routes before release. Read-only public browser auditing also covers the new routes.

## Existing application facilities to reuse

The CDC app already contains administrator-managed \`projects\`, \`campaigns\`, \`programs\`, \`donation_designations\`, \`donation_payment_methods\`, \`donation_intents\`, \`donations\`, \`donors\`, \`partners\`, \`contact_messages\`, and \`documents\`.

- \`projects\`: \`title\`, \`summary\`, \`description\`, \`category\`, \`location\`, \`beneficiaries\`, \`budget\`, \`funding_requirement\`, \`funding_received\`, \`milestones\`, \`progress\`, \`status\`, \`is_published\` and media URL.
- \`campaigns\`: \`goal_amount\`, \`amount_raised\`, \`currency\`, \`related_project_id\`, \`status\` and \`is_published\`.
- \`donation_intents\`: one-time or monthly enquiry, donation designation, payment preference and follow-up status.
- \`donations\`: actual received/verified donation records and receipt information, managed by authorised administrators.
- \`partners\`: publication can be controlled via \`is_published\`, with required consent for public logos and child-associated publicity.

**Do not treat an enquiry, pledge, provider callback, donation intent, draft campaign or manually entered \`funding_received\` value as verified revenue.** Use finance-approved reconciliation and supporting records before publishing claimed receipts, fundraising totals or progress bars. These static pages do not activate a payment processor, transfer funds, or change production data.

## Owner editorial readiness checklist

1. Obtain a documented Nipe school facilities survey with real photographs and explicit consent where children are identifiable.
2. Define a small number of approved, school-specific projects, with owner, scope, beneficiaries, milestones, land/permit information, professional estimates, maintenance plan and start criteria.
3. Enter real projects in the existing administrator workspace. Keep each draft unpublished until its statements and media have been verified. Never repurpose demonstration rows as real records.
4. Agree with the authorised NGO/school representatives on the receiving legal entity, permitted purposes for restricted donations, bank details or verified digital channels, and donation acknowledgements.
5. Confirm legal registration/licensing and publish current documents only when independently checked for accuracy, appropriate disclosure and privacy.
6. Publish financial summaries and actual project updates only after reconciliation and approval; redact personal donor and learner data.
7. Create a donor/partner proposal from the approved costings. The printable partnership page is an introduction, not a replacement for a verified, priced proposal.
8. Agree on recognition permissions before displaying a sponsor's identity or logo.
9. Test the existing contact, donation enquiry, admin project publishing, consent filtering, media, responsive navigation and receipt flows after deployment.

## Payment acceptance gate

Do not describe donation intake as instant checkout unless a provider has been configured and the full payment lifecycle has been tested with the NGO's authorised receiving account: signed provider callback/webhook, reference and amount reconciliation, currency handling, idempotency, reversal/refund/chargeback behaviour, proper restriction of donor identity, receipt correctness and administrator visibility. A Paystack integration used by another separate project is **not** automatically part of CDC.

## Future engineering enhancements

- Link verified donation ledger allocations to approved project and campaign totals, with currency-aware reconciliation and audit history.
- Add a moderated document-download pack and publicly accessible, redacted, verified project progress reports.
- Add permissioned donor correspondence and follow-up reminders, without exposing personal data to anonymous visitors.
- Publish programme metrics only with source, collection date, consent, calculation and responsible officer.
- If recurring payment charging is desired, implement a separate authorised provider integration; the current monthly selection is an enquiry/pledge type.

## Acceptance criteria

- Homepage and eight SEO pages generate with the correct canonical host and appear in sitemap.
- The three new pages render meaningfully without JavaScript.
- No fake donor counts, project budgets, construction status, partner logos or legal/tax claims are introduced.
- Donation and contact forms remain present and the existing administrator and school link logic is unmodified.
- Mobile width and menu behaviour remain usable; partner brief can be printed with the browser.
- Public API content remains read-only on the standalone pages. No new secret is shipped to the browser.
- GitHub guard and Pages artifact validation pass before release; read-only live audits pass after release.


## Read-only production-data findings, December 11, 2026

The dedicated CDC Neon production project \`icy-salad-56828509\` was inspected without database writes. As of this review:

- 4 projects were published but all clearly marked as demonstrations.
- 3 campaigns were published but all clearly marked as demonstrations.
- 3 partners, 2 publicly recognised supporters, 3 leadership records, 4 news articles, 3 events and 4 impact statistics were also published demonstration records.
- 0 \`donations\` rows had \`status='verified'\`.
- The CDC payment method named Paystack Secure Online Payment was \`online_enabled=false\`. The live workflow is donation enquiries, not instant card checkout.

The site now filters demo records from its homepage activity, partner, leader, news, resources and impact views, matching the separate public section pages' existing exclusion policy. It does **not** modify, delete or relabel any database records.

### Use the project editor to prepare genuine school funding

Sign in at \`/admin/\`, enter the existing **Projects** module, and add a **new** real project. Do not convert an existing demo project into a real one. The editor now provides:

- Title, summary and evidence-based description.
- **Category exactly \`Nipe School Development\`** (required to appear on the school fundraising page), location and beneficiaries.
- Objectives, activities, planned milestones, GHS budget estimate, GHS funding requirement, start and expected-completion dates.
- Status, consent-approved project image and public publication toggle.

Save the record as **unpublished** while acquiring verified supplier estimates, school approval, beneficiary figures, rights/permissions, safeguarding reviews and an implementable work plan. Only select \`Published = Yes\` after an authorised review and the on-screen publication checklist. For school-specific projects, the editor validates positive budget and funding requirement figures and required narrative fields.

**Caution:** The checklist is an administrative UI publishing control, not a legally binding digital signature or server-enforced attestation. PostgreSQL RLS remains the actual access-control boundary. Future funding claims needing third-party assurance should add dated approvals and a reconciled, project-linked financial ledger.

Approved school-specific project summaries appear dynamically on \`/school-development/\`. For a positive funding requirement, the public card labels the figure explicitly as an **estimated GHS requirement**, not cash raised. The public project card links to the existing contact form with a project-specific prefilled enquiry; the server-side contact RPC still handles submission.

Corporate partnership requests also prefill the existing contact form. These features **do not** allocate donations to projects, charge a payment method, promise a return to investors, or claim financial verification.

### Before broad external fundraising

Obtain real photographs with approval, professional estimates, signed project scope and financial controls. Publish an accurate donor brief once the verified details exist. The existing GitHub Issue #2 tracks those owner evidence and finance acceptance conditions.
