# Child Development Centre | Cloudflare R2 backup and recovery design

Status: **Design documented, backup replication NOT yet enabled**.
Reviewed 2026-12-05. This document applies only to the dedicated Child Development Centre project.

## System boundary and existing protection

- Dedicated media Worker: \`cdc-media\` at \`https://cdc-media.edusentia-enterprise-neon.workers.dev\`.
- Source R2 bucket configured by the CDC provisioning workflow: \`cdc-media-production\`.
- Public-facing videos/images in R2 are referenced by records in the CDC Neon database.
- The Neon snapshots protect PostgreSQL records, **not** the content bytes of media objects in R2.
- Cloudflare R2's internal durability is not a substitute for separately recoverable backups against accidental deletion, credentials misuse, application bugs, or media overwrites.
- The existing Worker already uses protected administrator authentication for uploads and deletion. Do not relax it.

## Recommended independent backup architecture

1. Create a **separate private archive** with independent access controls. Ideally use a separate Cloudflare account or another reputable S3-compatible object store, so a compromise of the production account does not also compromise backups.
2. Use a dedicated **read-only credential on the source bucket** and a separate write-limited credential for the backup destination. Keep both in a managed secret store or encrypted automation secrets, never Git history, browser client JavaScript, public pages or screenshots.
3. Retain **periodic immutable restore points** (for example, weekly for 90 days) alongside daily incremental backups, after assessing storage cost and organisational data-retention policy. A dated snapshot prefix by itself is not immutable if credentials can overwrite it.
4. If using an R2 backup bucket, consider **bucket-lock rules on backup prefixes only**, after verifying their retention policy and operational effects. Do not lock \`cdc-media-production\` without assessing deletion/update workflows. Cloudflare bucket locks block overwrites and deletes while locked.
5. Use non-destructive replication: **copy**, never a destructive mirror/sync that propagates source deletions without review. Use object inventory, sizes and other supported integrity checks for each backup run.
6. Verify that private/child-identifiable media remains private in the archive. Store any inventory and reports securely because object names and metadata can reveal operational details.

## Suggested operational sequence (not executed)

**A. Inventory:** Record object count, total bytes, key prefixes and current lifecycle/lock settings of \`cdc-media-production\`; exclude credentials and URLs that grant private access from reports.

**B. Separate destination:** Provision and label a private archive; configure role-scoped access, cost limits, retention and independent credentials. Confirm the archive is NOT publicly accessible.

**C. First copy:** Using a vetted tool such as \`rclone copy\` or another S3-compatible client, copy production R2 objects to a *new archive prefix*; do not issue deletes. Support large video objects and multipart transfers, with retry and resumability.

**D. Integrity:** Compare source and destination inventories, byte totals, item sizes, and checksums where available. Multipart ETags may not be equivalent to an MD5 hash; use tool-supported comparison and representative downloads.

**E. Ongoing backups:** After the first verified copy, schedule a daily incremental/append-only backup and periodic immutable recovery points. Retention and storage/operation cost must be explicitly agreed before activation.

**F. Restore drill:** Recover one consent-safe test object into a non-production/private destination, inspect its media type, byte length and decode/playback, and check metadata references without publishing the recovered file.

**G. Evidence:** Maintain per-run timestamps, source/destination identifiers (not secrets), manifest hashes, object totals, failures, and successful restore-test dates. Alert maintainers on failed jobs.

## Emergency recovery guidance

1. Determine whether the problem is only a missing Neon database reference or missing R2 object bytes; the two have independent recovery procedures.
2. Freeze new writes/deletes to affected objects as appropriate and preserve logs.
3. Select a verified backup point and restore to a staging prefix/bucket, not the live destination.
4. Validate child protection/consent and content accuracy. Establish which Neon records reference the restored keys.
5. Make a reviewed recovery plan for bringing the content back to the live service, including rollback and communication.
6. Do not overwrite existing good production media or re-publicise previously withdrawn child-identifiable material without approval.

## Known limits and immediate next decision

**Not implemented:** No second R2 bucket, cross-account copy, automated backup job, or media restore drill has been created under this design. These would require verifying Cloudflare R2 inventory, appropriate billing, protected credentials and the intended retention period.

The repository's production health workflow confirms the Worker is available and its CORS settings work. It does **not** prove R2 has an independent recoverable copy.

Official documentation reviewed:
- R2 durability: https://developers.cloudflare.com/r2/reference/durability/
- R2 bucket locks: https://developers.cloudflare.com/r2/buckets/bucket-locks/
- R2 rclone interoperability: https://developers.cloudflare.com/r2/examples/rclone/
- R2 lifecycle rules: https://developers.cloudflare.com/r2/buckets/object-lifecycles/
