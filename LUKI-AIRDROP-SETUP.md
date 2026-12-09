# LUKI AIRDROP — Build and activation guide

## What is now in the repository
- Public project page: `/luki-airdrop.html`
- Member dashboard: `/luki-airdrop-dashboard.html` (noindex)
- Admin console: `/luki-airdrop-admin.html` (noindex; role-gated)
- Privacy policy draft: `/luki-airdrop-privacy.html`
- Terms of use draft: `/luki-airdrop-terms.html`
- Public browser config placeholder: `/luki-airdrop-config.js`
- Database schema: `/supabase/luki-airdrop-schema.sql`
- Owner-only bootstrap function: `/supabase/functions/bootstrap-admin/index.ts`

## What works in the front-end
Once connected to the dedicated Supabase project, the member page supports email/password sign-up and sign-in, profile creation and display-name updates, active mission listing, one submission per mission, submission history, referral code display/copy, and one-time referral claiming.
The admin console supports mission creation/editing, reviewing the latest submissions, approving/rejecting submissions, and writing approved mission points to an immutable ledger through a restricted database RPC.

## What is NOT live yet
The repository changes are committed, but no Supabase project has been provisioned or connected for LUKI AIRDROP. Therefore registration, login, mission submission, referral processing, admin review, and point accounting are not live yet. The two seed missions are drafts with zero points. There is no token, sale, guaranteed reward, or distribution date.

## Critical activation requirement
Use a dedicated Supabase project for LUKI AIRDROP. Do not reuse credentials from WEB3 VISION ADS or LUKI PLATFORM. The existing project references belong to other products and must remain separate.

1. Create/open a dedicated Supabase project for LUKI AIRDROP.
2. In SQL Editor, run the complete `supabase/luki-airdrop-schema.sql` file.
3. In Project Settings → API, copy the Project URL and the publishable key (or legacy anon key).
4. Put those two public values in `luki-airdrop-config.js`:
   - `supabaseUrl`
   - `supabaseAnonKey`
5. Never put a `service_role` key in this file, browser code, or GitHub.
6. In Supabase Auth URL Configuration, allow the exact GitHub Pages origin and set the site URL to `https://lukiirwansyah76-bot.github.io`.
7. Configure email confirmation and test registration, verification, sign-in, sign-out, and password reset before public launch.
8. Deploy the owner bootstrap function: `supabase functions deploy bootstrap-admin`.
9. Set function secrets `LUKI_AIRDROP_OWNER_EMAIL` to the exact owner email and `LUKI_AIRDROP_BOOTSTRAP_SECRET` to a long random one-time secret. Supabase provides `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to Edge Functions; never copy the service-role key into the browser.
10. Open `/luki-airdrop-admin.html`, sign in with the owner account, enter the one-time secret in the Owner Activation panel, and submit. The page invokes the function using the signed-in session. The function checks both the authenticated email and the one-time secret before setting `app_metadata.role = admin`.
11. Immediately unset `LUKI_AIRDROP_BOOTSTRAP_SECRET` after successful promotion, then sign out/in to refresh the admin claim. Never use editable `user_metadata` for authorization.
12. Test with two ordinary accounts: each must only see its own profile, submissions, referrals, and point ledger. A normal member must not manage missions, approve submissions, or write points.
13. Test an admin can create a draft mission, activate it, review a submission, and see exactly one ledger record after approval.
14. Publish privacy, terms, eligibility, anti-abuse, and reward rules before opening the program to the public.

## Database safeguards
- Row Level Security is enabled on all project tables.
- Members can submit only to active missions, and only once per mission.
- Referral claims reject self-referrals and only record one referral per new account; referral does not automatically award points.
- Members cannot directly update submission status or write the point ledger.
- Only an admin claim in `app_metadata` can use the review RPC. Approval records mission points once, with a unique ledger row per submission.
- Mission point values are activity accounting only; they do not represent cash, tokens, or a guaranteed reward.

## Known operational limits
GitHub Pages is static hosting. It cannot safely hold service-role secrets or perform trusted admin provisioning. Do not attempt to solve this by exposing a secret in JavaScript. The repository includes an owner-only Edge Function for one-time admin bootstrap. It must be deployed and configured with a one-time secret before it can run. The browser pages use only the public publishable/anon key and rely on database RLS/RPC for authorization.

## Security policy
Never ask participants for seed phrases, private keys, OTPs, passwords, or wallet recovery files. Do not require deposits or paid transactions to unlock promised rewards. Testnet activity and points do not guarantee tokens or income.
