# Private fundraising follow-up

Updated December 11, 2026. Changes apply only to the dedicated NIS Child Development Centre website. No live payment providers or database schema changes.

## Using the administrator inbox

Visit https://www.niscdcghana.org/admin/ and sign in with an authorised NGO administrator account. Under Engagement, open Fundraising Follow-up. The private view classifies existing contact messages as child sponsorship interest, corporate partnership interest (including Bronze, Silver and Gold when present), school project support interest or donation questions.

Filter by interest category, follow-up status, contact reference or subject. Review Enquiry opens the existing message details and its authenticated status-setting workflow. Prepare Email only opens an email draft in the administrator's mail client. It does not send an email and it no longer automatically marks the enquiry as replied. After sending an actual message, select Replied and save the status with accurate internal notes. Mark Resolved only once the support query has been genuinely addressed.

The private view is restricted to the same roles as Messages: super_admin, ngo_executive, communications_admin, and content_admin. Neon RLS and authenticated administration remain the security boundary. Other users do not see this workspace.

## Accuracy and safeguarding

This is read-only classification of up to the 500 most recent CDC contact messages. It does not create contact records, donor identities, payments, child sponsorship matches, sales opportunities or email notifications. The private counters represent enquiries only. Needs Follow-up counts new or in_review records, not actual donations. Financial enquiries, actual payments, verification and receipts remain in the separate private Donation Enquiries and Verified Donations modules.

General school admissions and unrelated scholarship queries are not misrepresented as child sponsorship. Contact messages are visible only to authorised administrators. Do not put child-identifiable details or speculative payment instructions into public summaries or follow-up emails. Sponsorship recognition needs express permission.

## Database baseline

On December 11, 2026, a read-only aggregate query found one General contact message with status replied and no categorised fundraising enquiries. No production contacts, children, donor records or payments were created for these tests.

## Validation

The pure helper in assets/fundraising-leads.mjs and its scripts/test-fundraising-leads.mjs unit tests use only seven synthetic examples. CI covers role-restricted routing, live contact query shape, privacy, honest payment wording, lead types, tier filters, search filters and status handling. The public browser audit checks ordinary public navigation and the admin login, but does not sign in using a real account, so acceptance of actual private lead access remains an administrator task.

A live MoMo/card/PayPal/recurring payment processor is not included. It still requires the CDC NGO legal receiving entity, independent merchant credentials, signed webhooks, proper reconciliation and end-to-end acceptance. Never reuse Edusentia payments, credentials or production data.
