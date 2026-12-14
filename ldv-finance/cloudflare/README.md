# LDV Finance API — Cloudflare D1

This replaces the blocked dedicated Supabase project path. It is a deployment scaffold, not live until a Cloudflare account creates the D1 database and deploys the Worker.

## Free-tier reference

Cloudflare's published Free limits currently include up to 10 D1 databases, 500 MB per database, 5 GB total D1 storage, 5 million rows read/day, 100,000 rows written/day, and 100,000 Worker requests/day. Limits can change; check official docs before deployment.

## Deploy from Termux

Prerequisites: a Cloudflare account, Node.js/npm, and access to the LDV repository.

1. In Termux, clone the repository or pull the latest changes.
2. From `ldv-finance/cloudflare`, authenticate: `npx wrangler login`.
3. Create the database: `npx wrangler d1 create ldv-finance-db`.
4. Copy the returned database ID into `wrangler.toml` in place of `REPLACE_WITH_D1_DATABASE_ID`.
5. Apply schema: `npx wrangler d1 execute ldv-finance-db --remote --file=schema.sql`.
6. Set a long random admin secret: `npx wrangler secret put ADMIN_TOKEN`.
7. Deploy: `npx wrangler deploy`.
8. Test the deployed URL at `/api/health`.

## Security notes

- Never commit ADMIN_TOKEN or account credentials.
- Never collect/store NIK, KTP images, passwords, PINs, OTPs, bank credentials, or full iDeb reports.
- The admin API requires the X-LDV-Admin header. Do not expose the token in public source files.
- Before public production intake, add Cloudflare Turnstile or equivalent abuse protection and complete a security review.
- The current Supabase-based admin frontend is not yet migrated to this API; do not treat the admin dashboard as operational until the frontend migration and end-to-end tests are complete.
