# WEB3 VISION — Technical Audit Snapshot

Last reviewed: 2026-12-26
Branch: `web3-separation-work`
Status: staging only; not published.

## Verified
- Local HTML/CSS/asset references across the migrated root pages resolve to files in `web3-vision-site/` (0 unresolved local references in the audit set).
- Legacy LDV host, Google Analytics measurement ID, and AdSense publisher ID/scripts were removed from the migrated public pages checked.
- The Wallet module uses `eth_requestAccounts` only to request explicit wallet address access. Its inspected code reads chain ID and balances; no `eth_sendTransaction`, private-key export, or seed phrase input was found.
- Trade module reads CoinGecko market data and TradingView embeds; watchlists, alerts, and signal history are stored locally in the browser.
- Tools module calls public RPC endpoints for Ethereum, BNB Smart Chain, Polygon, Base, Arbitrum One, and Optimism. Local campaign notes are stored in browser localStorage.
- Six consolidated learning guides are available under `learn/`.
- Airdrop backend Worker and D1 schema have been copied into `backend/` as an isolated draft. Its CORS origin is deliberately a `.invalid` placeholder.

## Not yet verified / blockers
- No browser runtime or mobile-device end-to-end test has been completed.
- Inline JavaScript syntax was compiled for the audited interactive pages; all checked scripts parsed successfully. Duplicate HTML IDs and missing in-page anchors were not found in the audited set.
- The migrated HTML pages checked have no unresolved local file references. This is a static path check, not proof that third-party services respond at runtime.
- Admin API authorization was inspected: it requires a Bearer token from the Worker secret `ADMIN_TOKEN`; the isolated backend still has no production origin or deployment.
- Public RPC and CoinGecko availability, rate limits, CORS, and response consistency must be tested on the final host.
- The final domain and standalone GitHub repository are not yet selected/created.
- Backend is not deployed; no D1 database, production CORS origin, `ADMIN_TOKEN`, Cloudflare rate limit, or form integration is configured.
- Wallet behavior needs manual testing with a test wallet and must remain read-only. No transaction-signing feature is in scope.
- Consolidated guides are initial editorial drafts; further source verification and editorial depth are required before public launch.
- SEO metadata, canonical URLs, sitemap, robots policy, accessibility, and responsive UI need final review.

## Safety constraints
- Never ask for or store seed phrases, private keys, passwords, or OTPs.
- Never deploy the backend while its CORS placeholder is present.
- Keep admin endpoints out of public navigation and require server-side authorization.
- Do not modify production `main` during this migration.
