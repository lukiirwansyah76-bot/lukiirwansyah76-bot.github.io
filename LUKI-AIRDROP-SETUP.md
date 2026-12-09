# LUKI AIRDROP — Backend Setup

## Current implementation status
- Public landing page: `/luki-airdrop.html`
- Supabase schema draft: `/supabase/luki-airdrop-schema.sql`
- Authentication UI, live database connection, admin review dashboard, and live reward accounting are not connected yet.
- No token, reward amount, or distribution date is promised.

## Important project separation
Use a dedicated Supabase project for LUKI AIRDROP. Do not paste keys from the WEB3 VISION advertising project or the LUKI PLATFORM video project into this app. The SQL file creates tables prefixed with `luki_airdrop_` but should be reviewed and run only in the intended project.

## Apply the schema
1. Open the Supabase project intended specifically for LUKI AIRDROP.
2. Open SQL Editor and create a new query.
3. Copy the complete contents of `supabase/luki-airdrop-schema.sql`.
4. Run it once, then inspect Table Editor for:
   - `luki_airdrop_profiles`
   - `luki_airdrop_missions`
   - `luki_airdrop_submissions`
   - `luki_airdrop_referrals`
5. Confirm RLS is enabled on all four tables.
6. Keep the service-role key private. It must never be placed in browser JavaScript or committed to GitHub.

## Admin authorization
The policies use the server-controlled JWT claim `app_metadata.role = admin`. Never use user-editable `user_metadata` for admin authorization. Assign this claim only through a trusted server-side/admin process, then sign in again to refresh the JWT.

## Before opening registration
- Configure and test Supabase Auth email settings.
- Add the exact GitHub Pages origin to the Auth URL allow-list.
- Implement the browser client using only the project's public anon/publishable key.
- Add rate limiting / abuse controls for submissions and referrals.
- Test member A cannot read or edit member B's profile, submissions, or referral records.
- Test a normal member cannot activate missions, approve submissions, or change referral status.
- Test an admin can review submissions and manage missions.
- Publish clear privacy, terms, eligibility, and reward rules before any points or reward program becomes active.

## Referral behavior
The `luki_airdrop_claim_referral(text)` RPC records one referral per newly authenticated account, rejects self-referrals, and does not award points. Qualification and any reward decision must be separately reviewed and documented.

## Safety
Never ask users for seed phrases, private keys, OTPs, or wallet recovery files. Do not require deposits or paid transactions to unlock a promised reward. Testnet activity and points do not guarantee tokens or income.
