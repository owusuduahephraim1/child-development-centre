# Donor-first NIS Child Development Centre website rollout

Date: 11 December 2026

This work applies **only** to the \`owusuduahephraim1/child-development-centre\` website. The owner's previously described requirements are the working source: Homepage, About, Sponsor a Child, Donate, Partner With Us, Transparency, GH¢50–GH¢2,000 suggested donations, Bronze/Silver/Gold sponsorship tiers (GH¢2,000, GH¢5,000, GH¢10,000+), deep blue/gold-orange, mobile-first layout, WhatsApp and optional Google Analytics. The original separate document with exact page text has not been accessible in this session; copy is therefore provisional and should be checked against the approved brief before external campaigns.

## Production-ready interface changes

- Reorganise homepage navigation and calls to action around Donate, Sponsor a Child, Partner With Us, Build Our School, About and Transparency.
- Use the requested deep-blue and gold-orange card treatment consistently across the homepage and independent SEO pages. Preserve responsive mobile navigation, forms, media and administrator entry.
- \`/donate/\`: six suggested GHS contribution amounts (GH¢50, 100, 250, 500, 1,000, 2,000) and a custom-amount link that prefills the **existing donation enquiry**, not a payment.
- \`/sponsor-a-child/\`: safeguarding-conscious sponsorship pathway with enquiry and optional monthly giving interest. No identifiable child profiles, unsupported school coverage or implied live child-matching scheme.
- \`/corporate-partnerships/\`: clearly identified *proposed* Bronze/Silver/Gold tiers and package-specific prefilled contact enquiries. Recognition and reporting are subject to a written agreement and consent.
- An accessible floating WhatsApp contact on the homepage and standalone pages; visible only when the publicly configured \`website_settings.whatsapp\` value matches a valid Ghana telephone format. The 2026-12-11 database read showed \`(+233) 24 347 5416\`; this setting remains administrator-owned and was **not** changed.
- A privacy-conscious optional Google Analytics 4 integration: \`CDC_GA4_MEASUREMENT_ID\` may be configured in the Pages build environment after the NGO has a real analytics property. An invalid or absent ID disables tracking. No Google Analytics library is loaded until explicit opt-in (and Do Not Track is respected); location query strings and project enquiry identifiers are excluded from page-view URLs.

## Financial and safeguarding protections

The site remains an **enquiry-first** experience, not a payment provider. It does not initiate MoMo, debit/credit card, PayPal, subscription billing or fund transfers. All such methods must remain clearly described as pending/conditional until verified for the NGO's authorised receiving merchant. Do not reuse Edusentia's Paystack credentials. Onboarding requires server-side payment initiation and signed webhook verification, currency/amount/reference reconciliation, idempotency, refund handling, accurate receipts and relevant legal/financial approvals.

Never represent demonstration records as actual programmes, sponsors or receipts. Do not create child-identifiable public profiles without appropriate safeguarding and permissions. Donor or company recognition must be consented to. Corporate sponsorship is not an investment promising return.

## Owner dependencies before live payment or full donor campaigns

1. Approve exact editorial copy from the NGO's signed-off Website Development Brief and provide consent-approved imagery.
2. Verify school programme beneficiaries, approved project cost estimates, legal receiving entity, charitable representations and the sponsorship/partner terms.
3. Confirm the NGO's actual Paystack/Flutterwave merchant, allowed MoMo/card methods, fee handling, currencies, and whether PayPal is legitimately available to the **receiving organisation**.
4. Verify accounts and settlement with genuine signed test transactions. Only then may the site say \`Pay Now\`, accept a charge or claim successful payments.
5. Create the NGO's GA4 property and supply its *measurement ID* as a build variable if optional analytics should be activated. Review the site's privacy notice and legal requirements.
6. Test actual public donation enquiry, sponsor enquiry, corporate tier prefill, WhatsApp target, mobile layout and accessibility with the intended users.

## Engineering acceptance

The build generates ten canonical pages and sitemap entries. GitHub \`CDC v3 Guard\` checks generated content, source syntax, isolation, demo exclusion, the donation form's harmless enquiry semantics, packaged tiers and optional analytics controls. Production Pages release verifies all ten routes. A separate read-only Playwright audit checks navigation, mobile horizontal overflow, public media, donor presets, WhatsApp, admin login isolation and SEO. No production Neon data or R2 assets were changed in this rollout.
