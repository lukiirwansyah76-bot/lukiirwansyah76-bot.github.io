# WEB3 VISION — Isolation Work Plan

Status: staging branch only; production `main` is unchanged.

## Goal
Extract WEB3 VISION from the LDV umbrella site into a standalone, single-root website with its own navigation, canonical URLs, assets, learning content, tools, and backend configuration. LDV remains the parent brand, but the WEB3 site must not depend on LDV page paths.

## Audit findings (2026-12-26)
- The current GitHub Pages repository is a mixed LDV root, not an independent WEB3 site.
- The LDV home page `index.html` contains direct links to WEB3 tools, wallet, trade, academy, airdrop, community, directory, and many blockchain articles.
- At least 105 WEB3/blockchain-related core files, 12 airdrop-related files, and 7 Academy-related files were identified in the repository root. Some categories overlap.
- A partial `web3-vision/` folder exists, but its only file `berita.html` redirects back to the LDV root; it is not a standalone site.
- The airdrop backend scaffold exists in `web3-airdrop-backend/` with README, schema, and Worker source.
- Several pages still canonicalize to `lukiirwansyah76-bot.github.io`; those URLs must be changed only after the standalone destination exists and routes are tested.
- The root `index.html` includes both LDV and WEB3 links. Do not alter it on the production branch during extraction.

## Initial extraction groups
1. WEB3 shell and brand assets: `web3-gold-theme.css`, relevant SVG/logo files under `assets/`, and the future standalone `index.html`.
2. Market and portfolio: `web3-vision-trade.html`, `web3-vision-wallet.html`.
3. Tools and network utilities: `web3-tools.html`, gas/network pages and their dependencies.
4. Airdrop: `airdrop-live-hub.html`, `airdrop-radar.html`, `airdrop.html`, `luki-airdrop*.html/js`, admin pages, privacy/terms, and `web3-airdrop-backend/`. Admin-only surfaces must not be linked publicly.
5. Learning: Academy HTML/JS/Python assets and blockchain/Web3 education pages.
6. Community/discovery: `web3-community.html`, `web3-directory.html`, `web3-activity-center.html`.

## Content consolidation candidates
- Introductory pages: `apa-itu-blockchain.html`, `blockchain.html`, `blockchain-pemula.html`, `cara-kerja-blockchain.html`, `crypto-blockchain.html`, `cryptocurrency-vs-blockchain.html`, `apa-itu-web3.html`, `web3-pemula.html`.
- Scalability/network architecture: the large `blockchain-network-scalability-*` family, plus `blockchain-scalability-untuk-pemula.html`, `blockchain-network-architecture-untuk-pemula.html`, `blockchain-network-performance-untuk-pemula.html`, and `blockchain-network-optimization-untuk-pemula.html`.
- Consensus and node operations: consensus layer/mechanism, node types, validators, RPC, bootnodes, archive nodes, topology, peer-to-peer, and transaction queue pages.
- Wallet/security: `wallet-aman.html`, `wallet-crypto-untuk-pemula.html`, `crypto-wallet-security.html`, and wallet feature pages.
- DeFi and smart contracts: `defi-pemula.html`, `defi-untuk-pemula.html`, `smart-contract.html`, `smart-contract-untuk-pemula.html`, plus Academy labs.
- Airdrop overview/how-to: `airdrop.html`, `airdrop-radar.html`, `panduan-airdrop-crypto.html`, and `luki-airdrop.html`.

These are candidates, not deletion instructions. Each page must be read and its unique value preserved before merging or retiring URLs.

## Safety / migration rules
- Keep this work on `web3-separation-work` until the standalone destination is ready.
- Do not delete or rename source files from the LDV production branch as part of this first phase.
- Preserve existing Worker/D1 production configuration; never copy secrets into Git.
- No wallet private keys, seed phrases, or passwords may be requested or stored.
- Do not change LDV QuickTools or unrelated LDV units.
- Before switching canonical URLs, navigation, DNS, or deployment, test all relative assets, routes, forms, API calls, and mobile layout.

## Current blocker
The connected GitHub actions available in this workspace can read and write files/branches but do not expose repository creation. A truly independent GitHub Pages root requires a new repository (or a separately configured hosting root). Continue preparing a clean extraction in this staging branch; do not pretend a subfolder in the mixed repository is already an independent website.
