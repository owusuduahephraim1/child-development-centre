# Child Development Centre

Standalone rebuild of the Child Development Centre website.

## Contact section

The homepage uses the public phone, WhatsApp, email, address and Google Maps embed in `website_settings`. Missing details hide the corresponding action. The embedded map requests road view and directions use the school name and published address.

The form uses `submit_contact_message_v2` and the existing required phone validation. Corporate, equipment and investment offers use Partnership. Visits use Nipe International School. A subject prefix identifies the topic in the inbox. Safeguarding and complaint reports stay out of the fundraising view. No migration or new environment setting is needed for this layout.

After building, run `node scripts/audit-fundraising.mjs` and `node scripts/test-fundraising-leads.mjs`. The production browser audit checks the published contact links, map URL, layout and topic changes without sending an enquiry.

## Architecture

- Frontend deployment: GitHub Pages
- Database: Neon (dedicated `child-development-centre` project)
- Authentication: Neon Auth
- Data API: Neon Data API
- Media: dedicated Cloudflare R2 + Worker

This repository is intentionally isolated from all Edusentia repositories and Neon projects.

## Deployment URL

https://www.niscdcghana.org/

The previous GitHub Pages address remains the deployment origin and legacy fallback: https://owusuduahephraim1.github.io/child-development-centre/

## Security

Do not commit database passwords, connection strings containing passwords, R2 credentials, payment-provider secrets, or signing keys.

## Public school appeal and supporter pages

Use Node 24 and Python 3. Run the following from the repository root for a static preview with no data connection. The deployment workflow supplies the existing public Neon, media, share image and optional analytics settings.

```sh
CDC_CANONICAL_URL=https://www.niscdcghana.org/ node scripts/build-pages.mjs
node scripts/audit-fundraising.mjs
node scripts/test-fundraising-leads.mjs
node scripts/validate-funding-dossiers.mjs
node scripts/test-nis-funding-readiness.mjs
python3 -m http.server 8080 --directory _site
```

The generator takes the navigation from index.html. Update the source once and test the disclosure groups, keyboard dismissal and mobile menu in both templates. Each priority opens a project enquiry for the staff follow-up view. Donation enquiries do not transfer money. Keep lender records, credentials and completed financial worksheets outside this public repository and its Pages assets. See [release notes](CHANGELOG.md).

Keep photos in `assets/campus` separate from the AI-generated concept images in `assets/priorities`. Use approved photographs to show the school today. Keep the AI disclosure on both pages if editing the six proposed projects. The homepage is the source for both sets of cards.

Apply `database/15_private_giving_instructions.sql` once after the existing settings and role policies. This change has already been applied to production. Check with the anonymous role that the hero is visible and giving instructions return no rows. Keep this restriction in place during any frontend rollback. Authorised editors and finance staff can read the instructions for individual follow-up. Never store private details in other public settings.

For new contact and donation enquiries, apply `database/16_required_enquiry_phone.sql` in a transaction with the matching public release. Use the v2 functions with `p_phone`. Local and international numbers accept 7 to 15 digits with an optional leading +, spaces, parentheses, periods and hyphens. This validates format only. No backfill is needed. Older wrappers without a phone cannot create enquiries. To roll back, restore the previous two v2 function definitions with the earlier client, retaining migration 15 and all existing grants.
