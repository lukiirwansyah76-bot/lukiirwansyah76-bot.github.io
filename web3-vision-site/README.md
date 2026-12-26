# WEB3 VISION — standalone site root (staging)

This directory is being prepared as the root of a separate WEB3 VISION website.
It is staged on branch `web3-separation-work`; it is not published and does not replace or modify the LDV Pusat homepage.

## Current structure
- `index.html` — independent WEB3 landing page.
- `assets/` — isolated CSS and brand icon.
- Root HTML pages — migrated market, tools, wallet, activity, ecosystem, security, airdrop, directory, community and gas-fee modules.
- `learn/` — six consolidated learning guides.
- `backend/` — isolated draft Worker, D1 schema and deployment notes.
- `TECHNICAL-AUDIT.md` — verified checks and launch blockers.

## Migration rules
1. Keep LDV Pusat production untouched.
2. Preserve original source pages until the standalone site is verified.
3. Do not invent the canonical domain; set metadata only after the final host is chosen.
4. Consolidate near-duplicate articles by preserving unique information, not by deleting blindly.
5. Never put admin tokens, wallet secrets, seed phrases, private keys, passwords or OTPs in browser code or Git.
6. Keep admin screens out of public navigation and protect admin API routes server-side.
7. Test every page, form, API route, mobile layout and external data dependency before launch.

## Current state
The independent homepage and migrated modules are in place. Static checks have passed for inline JavaScript syntax, duplicate IDs, in-page anchors and local file references in the audited pages. Browser runtime, mobile and live external-service testing remain outstanding.

## Launch blockers
- Create a truly separate GitHub repository and select the final domain/hosting.
- Set final canonical URLs, sitemap and robots policy after the host is known.
- Test CoinGecko, TradingView, public RPC and wallet-provider behavior on the actual host.
- Review article depth, source citations, accessibility and responsive layouts.
- Configure a dedicated D1 database, final CORS origin, Worker secrets and Cloudflare rate limiting before enabling Airdrop submissions.
- Do not deploy the backend while its CORS origin is a `.invalid` placeholder.
