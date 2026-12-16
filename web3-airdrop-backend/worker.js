const ALLOWED_ORIGIN = "https://lukiirwansyah76-bot.github.io";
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
function validHttpUrl(value) {
  try {
    const u = new URL(value);
    return u.protocol === "https:" && !u.username && !u.password;
  } catch { return false; }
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
      // Public submission throttling: approximate per-IP counter in each Cloudflare location.
      if (!env.CAMPAIGN_SUBMISSION_LIMITER) {
        return response({ error: "Perlindungan rate limit belum dikonfigurasi." }, 503);
      }
      const clientIp = request.headers.get("cf-connecting-ip") || "unknown";
      try {
        const { success } = await env.CAMPAIGN_SUBMISSION_LIMITER.limit({ key: clientIp });
        if (!success) return response({ error: "Terlalu banyak pengajuan dari jaringan ini. Coba lagi sebentar." }, 429);
      } catch {
        return response({ error: "Perlindungan rate limit sedang tidak tersedia." }, 503);
      }
      let rawBody;
      try { rawBody = await request.arrayBuffer(); }
      catch { return response({ error: "Body permintaan tidak dapat dibaca." }, 400); }
      if (rawBody.byteLength > 12000) return response({ error: "Payload terlalu besar." }, 413);
      let body;
      try { body = JSON.parse(new TextDecoder().decode(rawBody)); }
      catch { return response({ error: "JSON tidak valid." }, 400); }
      if (!body || typeof body !== "object" || Array.isArray(body)) {
        return response({ error: "Format data tidak valid." }, 400);
      }
      const project = clean(body.project_name, 100);
      const website = clean(body.website_url, 500);
      const announcement = clean(body.announcement_url, 500);
      const requirements = clean(body.requirements, 3000);
      if (project.length < 2 || !validHttpUrl(website) || !validHttpUrl(announcement) || requirements.length < 10) {
        return response({ error: "Nama proyek, dua URL sumber, dan persyaratan yang valid wajib diisi." }, 400);
      }
      const id = crypto.randomUUID();
      const submittedAt = new Date().toISOString();
      try {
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
        let body;
        try { body = await request.json(); } catch { return response({ error: "JSON tidak valid." }, 400); }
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
