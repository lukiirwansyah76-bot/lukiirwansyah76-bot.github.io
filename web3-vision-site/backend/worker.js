const ALLOWED_ORIGIN = "https://SET-WEB3-DOMAIN-BEFORE-DEPLOY.invalid";
const JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };

function response(data, status = 200, origin = ALLOWED_ORIGIN) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...JSON_HEADERS,
      "access-control-allow-origin": origin,
      "access-control-allow-methods": "GET,POST,PATCH,OPTIONS",
      "access-control-allow-headers": "content-type,authorization",
      "vary": "Origin"
    }
  });
}
function clean(value, max = 2000) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

// Best-effort per-isolate throttle; globally enforced limits need a separately configured Cloudflare binding.
const submissionAttempts = new Map();
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 5;
async function readJsonLimited(request, maxBytes) {
  const declared = Number(request.headers.get("content-length") || 0);
  if (declared > maxBytes) return { error: "Payload terlalu besar.", status: 413 };
  if (!(request.headers.get("content-type") || "").toLowerCase().includes("application/json"))
    return { error: "Content-Type harus application/json.", status: 415 };
  if (!request.body) return { error: "Body request kosong.", status: 400 };
  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        return { error: "Payload terlalu besar.", status: 413 };
      }
      chunks.push(value);
    }
  } catch { return { error: "Body request tidak dapat dibaca.", status: 400 }; }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  try {
    const body = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
    if (!body || typeof body !== "object" || Array.isArray(body))
      return { error: "Format JSON harus berupa object.", status: 400 };
    return { body };
  } catch { return { error: "JSON tidak valid.", status: 400 }; }
}
function allowSubmission(ip, now = Date.now()) {
  for (const [key, entry] of submissionAttempts)
    if (now - entry.startedAt >= RATE_WINDOW_MS) submissionAttempts.delete(key);
  const key = ip || "unknown-client";
  const entry = submissionAttempts.get(key);
  if (!entry || now - entry.startedAt >= RATE_WINDOW_MS) {
    submissionAttempts.set(key, { startedAt: now, count: 1 });
    return true;
  }
  if (entry.count >= RATE_MAX) return false;
  entry.count += 1;
  return true;
}
function validHttpUrl(value) {
  try { const u = new URL(value); return u.protocol === "https:" || u.protocol === "http:"; }
  catch { return false; }
}
async function authorized(request, env) {
  const expected = env.ADMIN_TOKEN;
  const supplied = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!expected || !supplied || supplied.length !== expected.length) return false;
  const a = new TextEncoder().encode(supplied);
  const b = new TextEncoder().encode(expected);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}
export default {
  async fetch(request, env) {
    const origin = request.headers.get("origin") || "";
    if (origin && origin !== ALLOWED_ORIGIN) return response({ error: "Origin tidak diizinkan." }, 403);
    if (request.method === "OPTIONS") return new Response(null, {
      status: 204,
      headers: {
        "access-control-allow-origin": ALLOWED_ORIGIN,
        "access-control-allow-methods": "GET,POST,PATCH,OPTIONS",
        "access-control-allow-headers": "content-type,authorization",
        "access-control-max-age": "86400",
        "vary": "Origin"
      }
    });

    const url = new URL(request.url);
    if (url.pathname === "/api/health" && request.method === "GET") {
      return response({ ok: true, service: "WEB3 VISION Campaign API", storage: "D1" });
    }

    if (url.pathname === "/api/submissions" && request.method === "POST") {
      if (origin !== ALLOWED_ORIGIN) return response({ error: "Pengiriman harus berasal dari situs WEB3 VISION." }, 403);
      const ip = request.headers.get("cf-connecting-ip") || "";
      if (!allowSubmission(ip)) return response({ error: "Terlalu banyak pengiriman dari koneksi ini. Coba lagi setelah 10 menit." }, 429);
      const parsed = await readJsonLimited(request, 12000);
      if (parsed.error) return response({ error: parsed.error }, parsed.status);
      const body = parsed.body;
      const project = clean(body.project_name, 100);
      const website = clean(body.website_url, 500);
      const announcement = clean(body.announcement_url, 500);
      const requirements = clean(body.requirements, 3000);
      if (body.attest !== true) {
        return response({ error: "Persetujuan pemeriksaan sumber dan keamanan wallet wajib dicentang." }, 400);
      }
      if (project.length < 2 || !validHttpUrl(website) || !validHttpUrl(announcement) || requirements.length < 10) {
        return response({ error: "Nama proyek, dua URL sumber, dan persyaratan yang valid wajib diisi." }, 400);
      }
      const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      try {
        const duplicate = await env.WEB3_DB.prepare(
          "SELECT id FROM campaign_submissions WHERE lower(project_name)=lower(?) AND lower(website_url)=lower(?) AND lower(announcement_url)=lower(?) AND submitted_at>=? LIMIT 1"
        ).bind(project, website, announcement, cutoff).first();
        if (duplicate) return response({ error: "Usulan yang sama sudah tercatat dalam 24 jam terakhir.", duplicate: true, id: duplicate.id }, 409);
        const id = crypto.randomUUID();
        const submittedAt = new Date().toISOString();
        await env.WEB3_DB.prepare(`INSERT INTO campaign_submissions
          (id,project_name,website_url,announcement_url,chain,campaign_type,observed_status,deadline,known_cost,requirements,notes,submitted_at)
          VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`)
          .bind(id, project, website, announcement, clean(body.chain,80), clean(body.campaign_type,80),
            clean(body.observed_status,80), clean(body.deadline,80), clean(body.known_cost,300),
            requirements, clean(body.notes,2000), submittedAt).run();
        return response({ ok: true, id, submitted_at: submittedAt }, 201);
      } catch {
        return response({ error: "Penyimpanan belum tersedia. Coba lagi nanti." }, 503);
      }
    }

    if (url.pathname === "/api/admin/submissions") {
      if (!(await authorized(request, env))) return response({ error: "Akses admin ditolak." }, 401);
      if (request.method === "GET") {
        const status = clean(url.searchParams.get("status"), 20);
        const allowed = ["pending","reviewing","approved","rejected"];
        const query = allowed.includes(status)
          ? env.WEB3_DB.prepare("SELECT * FROM campaign_submissions WHERE review_status=? ORDER BY submitted_at DESC LIMIT 200").bind(status)
          : env.WEB3_DB.prepare("SELECT * FROM campaign_submissions ORDER BY submitted_at DESC LIMIT 200");
        const { results } = await query.all();
        return response({ ok: true, submissions: results || [] });
      }
      if (request.method === "PATCH") {
        const parsed = await readJsonLimited(request, 4000);
        if (parsed.error) return response({ error: parsed.error }, parsed.status);
        const body = parsed.body;
        const id = clean(body.id, 80);
        const status = clean(body.review_status, 20);
        const note = clean(body.reviewer_note, 1000);
        if (!id || !["pending","reviewing","approved","rejected"].includes(status)) {
          return response({ error: "ID atau status tidak valid." }, 400);
        }
        const result = await env.WEB3_DB.prepare(
          "UPDATE campaign_submissions SET review_status=?, reviewer_note=?, reviewed_at=? WHERE id=?"
        ).bind(status, note, new Date().toISOString(), id).run();
        if (!result.meta || result.meta.changes < 1) return response({ error: "Kiriman tidak ditemukan." }, 404);
        return response({ ok: true, id, review_status: status });
      }
    }
    return response({ error: "Endpoint tidak ditemukan." }, 404);
  }
};
