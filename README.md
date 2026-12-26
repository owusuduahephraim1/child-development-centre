# Child Development Centre

Standalone rebuild of the Child Development Centre website.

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

## Public development and financing pages

Use Node 24 and Python 3. Run the following from the repository root for a static preview with no data connection. The deployment workflow supplies the existing public Neon, media, share image and optional analytics settings.

```sh
CDC_CANONICAL_URL=https://www.niscdcghana.org/ node scripts/build-pages.mjs
node scripts/audit-fundraising.mjs
node scripts/test-fundraising-leads.mjs
node scripts/validate-funding-dossiers.mjs
node scripts/test-nis-funding-readiness.mjs
python3 -m http.server 8080 --directory _site
```

The generator takes the navigation from index.html. Update the source once and test the disclosure groups, keyboard dismissal and mobile menu in both templates. Staff can filter the existing Fundraising Follow-up view for institutional financing meetings. A contact is only a request for discussion. Keep lender records, credentials and completed financial worksheets outside this public repository and its Pages assets. See [release notes](CHANGELOG.md).
