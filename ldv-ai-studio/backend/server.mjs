import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";

const PORT = Number(process.env.PORT || 3000);
const COMFYUI_URL = (process.env.COMFYUI_URL || "http://127.0.0.1:8188").replace(/\/$/, "");
const SUPABASE_URL = (process.env.SUPABASE_URL || "").replace(/\/$/, "");
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || "";
const ALLOWED_ORIGINS = new Set((process.env.LDV_ALLOWED_ORIGINS || "").split(",").map(x => x.trim()).filter(Boolean));
const WORKFLOW_PATH = process.env.WORKFLOW_PATH || "./workflows/wan22-ti2v-5b.api.json";
const PROMPT_NODE_ID = process.env.PROMPT_NODE_ID || "6";
const PROMPT_FIELD = process.env.PROMPT_FIELD || "text";
const MAX_BODY = 24 * 1024;
const RATE_WINDOW_MS = 60_000;
const RATE_MAX = 5;
const jobs = new Map();
const requests = new Map();

function send(res, status, data, headers = {}) {
  const body = Buffer.from(JSON.stringify(data));
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", "content-length": body.length, "cache-control": "no-store", ...headers });
  res.end(body);
}
function cors(req, res) {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader("access-control-allow-origin", origin);
    res.setHeader("vary", "Origin");
    res.setHeader("access-control-allow-headers", "authorization, content-type");
    res.setHeader("access-control-allow-methods", "GET, POST, OPTIONS");
  }
  return !origin || ALLOWED_ORIGINS.has(origin);
}
async function readJson(req) {
  let size = 0, chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY) throw Object.assign(new Error("Request terlalu besar."), { status: 413 });
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8")); }
  catch { throw Object.assign(new Error("JSON tidak valid."), { status: 400 }); }
}
async function authenticate(req) {
  const match = /^Bearer\s+(.+)$/i.exec(req.headers.authorization || "");
  if (!match || !SUPABASE_URL || !SUPABASE_ANON_KEY) return null;
  const response = await fetch(SUPABASE_URL + "/auth/v1/user", {
    headers: { apikey: SUPABASE_ANON_KEY, authorization: "Bearer " + match[1] }
  });
  if (!response.ok) return null;
  const user = await response.json();
  return user && typeof user.id === "string" ? user : null;
}
function rateAllowed(userId) {
  const now = Date.now();
  const entry = requests.get(userId) || { start: now, count: 0 };
  if (now - entry.start >= RATE_WINDOW_MS) { entry.start = now; entry.count = 0; }
  entry.count++;
  requests.set(userId, entry);
  return entry.count <= RATE_MAX;
}
async function comfyJson(url, options) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error("ComfyUI HTTP " + response.status);
  return response.json();
}
async function ownedJob(req, res, user) {
  const id = decodeURIComponent(new URL(req.url, "http://localhost").pathname.split("/").pop());
  const job = jobs.get(id);
  if (!job || job.userId !== user.id) { send(res, 404, { error: "Job tidak ditemukan." }); return null; }
  return job;
}
const server = http.createServer(async (req, res) => {
  if (!cors(req, res)) return send(res, 403, { error: "Origin tidak diizinkan." });
  if (req.method === "OPTIONS") { res.writeHead(204); return res.end(); }
  const url = new URL(req.url, "http://localhost");
  try {
    if (req.method === "GET" && url.pathname === "/health") {
      let comfy = false;
      try { const r = await fetch(COMFYUI_URL + "/system_stats", { signal: AbortSignal.timeout(4000) }); comfy = r.ok; } catch {}
      return send(res, 200, { ok: true, service: "LDV AI Studio GPU bridge", comfyui: comfy });
    }
    const user = await authenticate(req);
    if (!user) return send(res, 401, { error: "Login LDV diperlukan. Token Supabase tidak valid atau belum dikirim." });

    if (req.method === "POST" && url.pathname === "/api/jobs") {
      if (!rateAllowed(user.id)) return send(res, 429, { error: "Batas sementara 5 job per menit tercapai." });
      const body = await readJson(req);
      const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
      if (prompt.length < 12 || prompt.length > 12_000) return send(res, 400, { error: "Prompt harus 12–12.000 karakter." });
      const workflow = JSON.parse(await fs.readFile(WORKFLOW_PATH, "utf8"));
      const node = workflow[PROMPT_NODE_ID];
      if (!node?.inputs || typeof node.inputs[PROMPT_FIELD] !== "string") return send(res, 500, { error: "Konfigurasi node prompt workflow tidak cocok." });
      node.inputs[PROMPT_FIELD] = prompt;
      const queued = await comfyJson(COMFYUI_URL + "/prompt", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ prompt: workflow, client_id: "ldv-ai-studio-secure-bridge" })
      });
      if (!queued.prompt_id) throw new Error("ComfyUI tidak mengembalikan prompt_id.");
      jobs.set(queued.prompt_id, { userId: user.id, createdAt: Date.now() });
      return send(res, 202, { job_id: queued.prompt_id, status: "queued" });
    }

    const jobMatch = /^\/api\/jobs\/([^/]+)$/.exec(url.pathname);
    if (req.method === "GET" && jobMatch) {
      const job = await ownedJob(req, res, user); if (!job) return;
      const history = await comfyJson(COMFYUI_URL + "/history/" + encodeURIComponent(jobMatch[1]));
      const item = history[jobMatch[1]];
      if (!item) return send(res, 200, { job_id: jobMatch[1], status: "running", outputs: [] });
      const outputs = [];
      for (const [nodeId, out] of Object.entries(item.outputs || {})) {
        for (const kind of ["videos", "gifs", "images"]) {
          for (const file of out[kind] || []) outputs.push({ node_id: nodeId, kind, filename: file.filename, subfolder: file.subfolder || "", type: file.type || "output" });
        }
      }
      return send(res, 200, { job_id: jobMatch[1], status: outputs.length ? "completed" : "running", outputs });
    }

    const fileMatch = /^\/api\/jobs\/([^/]+)\/file$/.exec(url.pathname);
    if (req.method === "GET" && fileMatch) {
      const job = await ownedJob(req, res, user); if (!job) return;
      const history = await comfyJson(COMFYUI_URL + "/history/" + encodeURIComponent(fileMatch[1]));
      const item = history[fileMatch[1]];
      const filename = url.searchParams.get("filename") || "";
      const subfolder = url.searchParams.get("subfolder") || "";
      const type = url.searchParams.get("type") || "output";
      const allowed = Object.values(item?.outputs || {}).some(out =>
        ["videos", "gifs", "images"].some(kind => (out[kind] || []).some(f =>
          f.filename === filename && (f.subfolder || "") === subfolder && (f.type || "output") === type
        ))
      );
      if (!allowed) return send(res, 404, { error: "File bukan keluaran job ini." });
      const target = new URL(COMFYUI_URL + "/view");
      target.searchParams.set("filename", filename); target.searchParams.set("subfolder", subfolder); target.searchParams.set("type", type);
      const file = await fetch(target, { signal: AbortSignal.timeout(60_000) });
      if (!file.ok) return send(res, 502, { error: "Gagal mengambil hasil dari worker." });
      res.writeHead(200, { "content-type": file.headers.get("content-type") || "application/octet-stream", "cache-control": "private, no-store" });
      return res.end(Buffer.from(await file.arrayBuffer()));
    }
    return send(res, 404, { error: "Rute tidak ditemukan." });
  } catch (error) {
    return send(res, error.status || 502, { error: error.message || "Kesalahan server." });
  }
});
server.listen(PORT, "0.0.0.0", () => console.log("LDV secure GPU bridge listening on " + PORT));
