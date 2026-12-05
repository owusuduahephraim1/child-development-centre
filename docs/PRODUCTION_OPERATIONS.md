# Child Development Centre | Production operations and recovery

Last reviewed: 2026-12-05. This document describes the **Child Development Centre** system only, not Edusentia Enterprise or the separate school website.

## Production identity

- Primary public website: https://www.niscdcghana.org/
- Apex domain: https://niscdcghana.org/ (redirects to the www hostname)
- Administration entry: https://www.niscdcghana.org/admin/
- GitHub repository: https://github.com/owusuduahephraim1/child-development-centre
- Deploy: GitHub Actions workflow `.github/workflows/pages.yml`
- Media gateway: https://cdc-media.edusentia-enterprise-neon.workers.dev
- Data platform: dedicated Neon project `icy-salad-56828509`, protected default branch `production`
- Production branch ID: `br-divine-shadow-b4ubcq9f`
- Source-code rollback reference: `release/cdc-v3.0.0-production-2026-12-05`
- Verified baseline commit: `cdcb9761cc1974e5f53eb99db735853942fb235c`

## Availability monitoring

GitHub Actions workflow: `.github/workflows/production-health.yml`.

- Scheduled at 02:17, 08:17, 14:17 and 20:17 UTC. GitHub scheduled jobs can be delayed.
- A manual run is available through GitHub Actions > **CDC Production Health Monitor** > **Run workflow**.
- The monitor performs **read-only** checks of the homepage, canonical URL, apex redirect, administrator login page, robots.txt, sitemap.xml, public runtime settings, media health endpoint and CORS preflight for both new-domain origins.
- When a run fails, inspect the failed job under GitHub Actions. Workflow-failure notifications depend on the repository maintainers' GitHub notification preferences; this workflow does **not** send guaranteed SMS/email alerts.
- The monitor does **not** establish that logged-in sessions, form submissions, donations, video playback or R2 uploads work end to end. Retest those after relevant releases.

## Database backup and recovery

As verified 2026-12-05:
- Neon automatic snapshot frequency: **daily at 02:00 UTC**.
- Snapshot retention: **14 days** (`1209600` seconds).
- Production database branch: **protected**.
- Neon project point-in-time history retention: **24 hours** (`86400` seconds).
- Do not mistake the snapshot retention period for the point-in-time history window.
- The snapshot list displayed 14 retained snapshots. Snapshot expiration is automatic.

**Restoration procedure:**
1. Inspect the incident and identify a suitable snapshot/restore timestamp.
2. Preserve a record of current production state and obtain explicit approval for recovery steps.
3. Restore a chosen snapshot **into a separate non-production branch** with `finalize=false`; never automatically replace the protected production branch.
4. Validate schema, content counts, application-critical records and relevant authentication-dependent flows against that non-production branch.
5. Plan any production cutover separately, including dependencies, maintenance window and rollback.
6. Do not finalize/swap a production branch based solely on this runbook. Production restore requires a separate explicit decision.

**Important:** Neon database snapshots do **not** by themselves back up Cloudflare R2 media objects, domain DNS, GitHub repository, Worker secrets or third-party payment records. An independent recovery design is documented in [`R2_BACKUP_RECOVERY.md`](R2_BACKUP_RECOVERY.md), but no secondary-media backup has been provisioned.

**Snapshot restore drill, December 5, 2026:** Restored the December 5 02:00 UTC production snapshot `snap-wandering-wildflower-b4dddwez` into isolated branch `br-summer-field-b432lki4` using `finalize=false`. Validated 31 public tables, 57 public RLS policies, 4 programmes, 4 projects, 4 news articles and 1 active administrator record. Newer gallery/video counts differ because the snapshot predates later uploads. The branch has automatic expiration set to **2026-12-07 02:00 UTC**. Production remained the protected default branch. This verifies recoverability and selected structural/data checks, **not** a complete application authentication test or an R2 media restore.

## Website deployment and rollback

1. Make changes on a feature branch when practical, review diffs, and ensure `CDC v3 Guard` passes.
2. Merge into `main` and verify **build**, **deploy** and **verify-live** jobs in `.github/workflows/pages.yml`.
3. Confirm both `https://www.niscdcghana.org/` and `/admin/` load, then verify relevant user flows.
4. If a newly introduced problem occurs, use the preserved release branch and the commit history to plan a reviewed revert/fix. Do **not** force-reset `main`, alter DNS, or roll back the database without isolating the cause and obtaining appropriate approval.
5. Ensure future updates to the `cdc-media` Worker retain `ALLOWED_ORIGINS` for the current public domains. The deployment template is `.github/workflows/cloudflare-media.yml`.
6. Validate the current GitHub Pages custom domain and HTTPS configuration after any DNS or registrar change.

## Search visibility, accessibility and safeguarding

Existing code includes a homepage canonical URL, title/description metadata, social-preview tags, robots.txt, sitemap.xml, a skip-navigation link, labelled primary navigation, and a `noindex` directive on `/admin/`. These are foundations, **not proof of search engine indexing or WCAG conformance**.

- Verify domain ownership in search-engine webmaster tools and submit `https://www.niscdcghana.org/sitemap.xml` when authorized.
- Check mobile keyboard navigation, heading structure, contrast, form feedback, gallery controls and video captions/accessibility after major UI changes.
- Review children's photos/videos for informed consent, publication approval, child-identifiable flags and privacy considerations before publication.
- The application filters child-identifiable media without recorded consent, but publication policy and real-world consent verification require human oversight.
- Keep administrator credentials and any R2/Neon signing secrets out of GitHub, web pages and screenshots.

## Manual release checklist

- [ ] GitHub deployment and guard green
- [ ] Scheduled health monitor green
- [ ] Admin login and dashboard data verified
- [ ] Gallery image upload, display and unpublish verified as appropriate
- [ ] Video upload, playback and publication verified using consent-safe test media
- [ ] News/content editing reflected publicly
- [ ] Mobile navigation and keyboard checks
- [ ] Snapshot schedule and latest snapshot verified
- [ ] Worker origin allowlist verified
- [ ] No unexpected project crossover or secrets published

## Known follow-up

The historical `.github/workflows/full-isolated-audit.yml` has been replaced with the **CDC v3 Public Browser Audit (Read Only)**. It uses pinned Playwright, the production public site and standalone `/admin/` entry. The new script `scripts/audit-public.mjs` does **not** sign in, upload media or submit forms. It is separate from the more frequent production health workflow. Review its first complete Actions run before marking the browser audit verified.

Outstanding recovery work: a separately protected R2 media copy and a tested media-object restoration. See [`R2_BACKUP_RECOVERY.md`](R2_BACKUP_RECOVERY.md).
