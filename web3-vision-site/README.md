# WEB3 VISION — standalone site root (staging)

This folder is being prepared as the root of a separate WEB3 VISION website.
It is intentionally staged on branch `web3-separation-work`; it is not yet published
and does not replace or modify the LDV Pusat homepage.

## Structure
- `index.html` — independent WEB3 landing page and primary navigation.
- `assets/web3.css` — isolated site styling.
- `assets/web3-vision-icon.svg` — brand mark copied from the existing shared assets.
- `modules/` — destination for migrated tools, learning content, market pages and airdrop.
- `backend/` — destination for the dedicated WEB3 Airdrop API source and schema.

## Migration rules
1. Keep LDV Pusat production untouched.
2. Copy only audited WEB3 content; preserve source pages until the new site is verified.
3. Rewrite internal links, canonical URLs, metadata and asset paths for the new host.
4. Consolidate near-duplicate articles by preserving unique information, not by deleting blindly.
5. Never put admin tokens, wallet secrets, seed phrases or private keys in browser code or Git.
6. Keep airdrop admin screens out of public navigation and protect their API endpoints.
7. Test every page, form, API route, mobile layout and external data dependency before launch.

## Current state
Independent site shell created. Feature modules and article migration are still pending.
