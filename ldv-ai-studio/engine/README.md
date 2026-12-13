# LDV AI Studio — image engine (beta)

This Worker is an optional server-side image-generation adapter for the public Pages app.

## What it does
- Uses Cloudflare Workers AI model `@cf/black-forest-labs/flux-1-schnell`.
- Keeps the Cloudflare account credential on the server side (Workers AI binding); no provider key is placed in browser JavaScript.
- Allows only the configured Pages origin.
- Applies a per-IP burst limit of 5 requests per 60 seconds.
- Does not store prompts or generated images.

## Important cost and fairness notes
Cloudflare currently documents a free Workers AI allocation of 10,000 Neurons per account per day. It is shared by all users of this Worker/account, not 10,000 per user. When the shared allocation is exhausted, image requests can fail until reset. Paid overage requires a paid Workers plan. See the official pricing page before enabling public access:
https://developers.cloudflare.com/workers-ai/platform/pricing/

The rate limiter is a burst guard, not a guaranteed daily per-person allowance. Before a public launch, add stronger abuse protection and usage monitoring. Never promise unlimited free generations.

## Deploy
1. Create/sign in to a Cloudflare account and open Workers & Pages.
2. Install Wrangler on a computer with Node.js: `npm install -g wrangler`.
3. From this directory, authenticate: `wrangler login`.
4. Review `wrangler.toml`. Keep the Pages origin restricted to the official LDV site. Add a preview origin only when needed.
5. Deploy: `wrangler deploy`.
6. Copy the Worker URL, usually `https://ldv-ai-studio-engine.<your-subdomain>.workers.dev`.
7. Open LDV AI Studio → Prompt AI, paste the Worker URL, build a prompt and test one image.

## Security
- Do not put Cloudflare API tokens in the website, HTML, JavaScript, or GitHub.
- Keep the Worker origin allowlist narrow.
- Monitor Workers AI usage and Worker analytics.
- The Cloudflare account owner controls quota, availability, and any billing.
- Review the FLUX model terms and output rights for the intended use before commercial distribution.

## Current scope
This adapter generates still images only. It does not generate video, speech, or music. Those need separate providers/adapters and their own licence, quota, and cost checks.
