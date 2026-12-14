# LDV AI Studio — secure GPU bridge (prototype)

This service keeps ComfyUI private on the GPU worker and exposes a small authenticated API to LDV AI Studio.

## Current scope

- Supabase Auth access-token validation through `/auth/v1/user`.
- Strict origin allowlist and JSON size limit.
- Per-user in-memory rate limit (5 submissions/minute).
- Server-owned workflow JSON; browsers can submit a prompt, not arbitrary ComfyUI node graphs.
- Job ownership checks and output-file allowlisting before proxying media.
- No API keys or ComfyUI credentials in browser code.

## Environment

```sh
PORT=3000
COMFYUI_URL=http://127.0.0.1:8188
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
LDV_ALLOWED_ORIGINS=https://lukiirwansyah76-bot.github.io
WORKFLOW_PATH=./workflows/wan22-ti2v-5b.api.json
PROMPT_NODE_ID=6
PROMPT_FIELD=text
```

Use the Supabase publishable/anon key only as intended for client authentication; never put the Supabase service-role key here. The bridge must be reachable only over HTTPS in production.

## Run

```sh
npm run check
npm start
```

Put a verified ComfyUI API-format workflow at the configured workflow path. The workflow graph is loaded on the server and the configured text node is replaced per request.

## API

- `GET /health` — process and ComfyUI reachability.
- `POST /api/jobs` — requires `Authorization: Bearer <Supabase access token>`; JSON body `{"prompt":"..."}`.
- `GET /api/jobs/:id` — status and output metadata, scoped to the authenticated user.
- `GET /api/jobs/:id/file?filename=...&subfolder=...&type=output` — proxies only a file recorded in that job's ComfyUI history.

## Important limitations before production

This is a first secure bridge, not a deployed production service. Job ownership and rate counters are in memory and reset on restart; use a persistent database/queue and atomic quotas before multi-instance deployment. Add request timeouts, observability, abuse controls, upload scanning, and explicit user quotas. The ComfyUI worker must not be publicly exposed. The included Wan workflow must be verified against the exact ComfyUI version and installed model files before a paid render. Never automatically retry an uncertain job submission.
