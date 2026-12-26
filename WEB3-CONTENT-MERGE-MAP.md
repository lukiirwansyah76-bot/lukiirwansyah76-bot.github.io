# WEB3 VISION — Content consolidation map

This map is an editorial migration guide, not an instruction to delete source pages. Keep every source file intact until its content has been compared and its replacement has been reviewed.

## Proposed learning architecture

| Destination guide | Source pages to compare and consolidate |
|---|---|
| `learn/blockchain-fundamentals.html` | `apa-itu-blockchain.html`, `blockchain.html`, `blockchain-pemula.html`, `cara-kerja-blockchain.html`, `crypto-blockchain.html`, `cryptocurrency-vs-blockchain.html` |
| `learn/what-is-web3.html` | `apa-itu-web3.html`, `web3-pemula.html` |
| `learn/scalability-and-trilemma.html` | `blockchain-scalability-untuk-pemula.html`, `blockchain-network-scalability-untuk-pemula.html`, `blockchain-network-scalability-challenges-untuk-pemula.html`, `blockchain-network-scalability-solutions-untuk-pemula.html`, `blockchain-network-scalability-trilemma-untuk-pemula.html`, `blockchain-network-scalability-trade-offs-untuk-pemula.html` |
| `learn/scaling-architecture.html` | `blockchain-layer-1-untuk-pemula.html`, `layer-2-blockchain.html`, `blockchain-layer-2-vs-layer-1-untuk-pemula.html`, `blockchain-rollups-untuk-pemula.html`, `blockchain-sharding-untuk-pemula.html`, `blockchain-data-availability-untuk-pemula.html`, `blockchain-modular-vs-monolithic-untuk-pemula.html`, `blockchain-execution-layer-untuk-pemula.html`, `blockchain-consensus-layer-untuk-pemula.html` |
| `learn/network-performance-operations.html` | `blockchain-network-architecture-untuk-pemula.html`, `blockchain-network-bandwidth-untuk-pemula.html`, `blockchain-network-congestion-untuk-pemula.html`, `blockchain-network-latency-untuk-pemula.html`, `blockchain-network-throughput-untuk-pemula.html`, `blockchain-network-performance-untuk-pemula.html`, `blockchain-network-optimization-untuk-pemula.html`, `blockchain-network-monitoring-untuk-pemula.html`, `blockchain-network-diagnostics-untuk-pemula.html`, `blockchain-network-reliability-untuk-pemula.html`, `blockchain-network-troubleshooting-untuk-pemula.html`, `blockchain-network-protocol-untuk-pemula.html`, `blockchain-network-topology-untuk-pemula.html`, `blockchain-network-infrastructure-untuk-pemula.html` |
| `learn/infrastructure-capacity-and-efficiency.html` | All `blockchain-network-scalability-*` pages about capacity planning/optimization, infrastructure capacity, infrastructure cost, infrastructure operations, infrastructure performance, infrastructure reliability, resource requirements, resource efficiency, resource allocation, resource consumption, resource monitoring, resource prioritization, resource scheduling, resource utilization, load balancing, traffic management, and benchmarking. Retain distinct methods, metrics, examples, and trade-offs inside one coherent technical guide; do not create near-identical pages. |
| `learn/decentralized-network-governance.html` | `blockchain-network-decentralization-untuk-pemula.html`, `blockchain-network-scalability-decentralization-untuk-pemula.html`, `blockchain-network-scalability-governance-untuk-pemula.html`, `blockchain-network-scalability-interoperability-untuk-pemula.html`, `blockchain-interoperability-untuk-pemula.html` |
| `learn/nodes-and-validators.html` | `blockchain-nodes-untuk-pemula.html`, `blockchain-node-vs-validator-untuk-pemula.html`, `blockchain-validator-untuk-pemula.html`, `blockchain-full-node-vs-light-node-untuk-pemula.html`, `blockchain-archive-node-untuk-pemula.html`, `blockchain-bootnode-untuk-pemula.html`, `blockchain-rpc-node-untuk-pemula.html`, `blockchain-peer-to-peer-network-untuk-pemula.html`, `blockchain-transaction-queue-untuk-pemula.html` |
| `learn/consensus-mechanisms.html` | `blockchain-consensus-mechanism-untuk-pemula.html` and consensus material from the consensus-layer page; preserve distinct protocol comparisons |
| `learn/smart-contracts.html` | `smart-contract.html`, `smart-contract-untuk-pemula.html`; connect to Academy lab exercises without duplicating the explanations |
| `learn/wallet-security.html` | `wallet-aman.html`, `wallet-crypto-untuk-pemula.html`, `crypto-wallet-security.html`; wallet connection feature remains a separate functional module |
| `learn/defi.html` | `defi-pemula.html`, `defi-untuk-pemula.html` |
| `learn/airdrops-and-campaign-risk.html` | `airdrop.html`, `panduan-airdrop-crypto.html`; live campaign radar/evaluation remains a separate tool |
| `learn/crypto-risk.html` | `7-risiko-crypto.html` and verified risk material from the other guides |
| `learn/cross-chain-and-oracles.html` | `cross-chain-bridge-untuk-pemula.html`, `oracle-blockchain-untuk-pemula.html` |
| `learn/nft-tokenization-and-tokenomics.html` | `nft-untuk-pemula.html`, `tokenomics-untuk-pemula.html`, plus any verified RWA/DAO/DePIN/zero-knowledge guides discovered in the full repository |
| `learn/web3-use-cases.html` | `web3-gaming-untuk-pemula.html`, `web3-identity-untuk-pemula.html` |

## Functional modules (keep separate from editorial guides)

- Market: `web3-vision-trade.html`
- Wallet connection: `web3-vision-wallet.html`
- Tools hub: `web3-tools.html`
- Airdrop campaign hub: `airdrop-live-hub.html`
- Airdrop evaluation/radar: `airdrop-radar.html`
- Airdrop submission/member system: `luki-airdrop.html`, `luki-airdrop-dashboard.html`, privacy/terms pages, config JS and the dedicated Worker/D1 backend.
- Academy: `academy.html`, `academy-lab.html`, `academy-advanced.html`, `academy-progress.js`; inspect and merge overlapping learning paths before migration.
- Discovery/community: `web3-directory.html`, `web3-community.html`, `web3-activity-center.html`.
- Knowledge index: `blockchain-knowledge-center.html` should become the learning library index, not a second copy of every article.

## Important audit warnings

1. Several WEB3 pages still link to unrelated LDV pages such as `ecosystem.html`, `security-first.html`, `about.html`, `contact.html`, `privacy.html`, and `editorial-policy.html`. Create WEB3-specific versions of required policy/about pages and remove unrelated LDV navigation.
2. Some pages reference root-relative `index.html`; all internal routes must be rewritten to the standalone site's route map.
3. Existing canonical tags point to the LDV GitHub Pages host. Do not change them to a guessed domain. Set final canonical URLs only after the independent repository/domain is selected.
4. `web3-airdrop-backend/README.md` currently documents CORS for the old GitHub Pages origin. Update CORS only after the new production origin is known and verified.
5. Do not expose `admin-airdrop.html` or `luki-airdrop-admin.html` in public navigation. Verify authentication and authorization server-side before launch.
6. Keep source articles and existing URLs until replacements are complete; then add redirects where the hosting platform supports them.

## Migration sequence
1. Create isolated site shell (done on staging branch).
2. Move brand assets and shared CSS/JS after dependency review.
3. Move functional modules and backend source, then rewrite paths and origins.
4. Consolidate article content into the proposed guides; preserve useful unique material.
5. Run route, link, security, mobile and API checks.
6. Publish to an independent repository/host only after the destination and deployment configuration are available.
