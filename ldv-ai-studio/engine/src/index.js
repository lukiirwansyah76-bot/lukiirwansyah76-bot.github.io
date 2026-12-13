export default {
 async fetch(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = (env.ALLOWED_ORIGIN || "").split(",").map(v=>v.trim()).filter(Boolean);
  const corsOrigin = allowed.includes(origin) ? origin : "";
  const cors = {
   "Access-Control-Allow-Methods":"POST, OPTIONS",
   "Access-Control-Allow-Headers":"Content-Type",
   "Vary":"Origin"
  };
  if (corsOrigin) cors["Access-Control-Allow-Origin"] = corsOrigin;
  if (request.method === "OPTIONS") return new Response(null,{status:204,headers:cors});
  const url = new URL(request.url);
  if (url.pathname !== "/api/image") return Response.json({error:"Not found"},{status:404,headers:cors});
  if (request.method !== "POST") return Response.json({error:"Method not allowed"},{status:405,headers:cors});
  if (!corsOrigin) return Response.json({error:"Origin tidak diizinkan."},{status:403});
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const rate = await env.RATE_LIMITER.limit({key:ip});
  if (!rate.success) return Response.json({error:"Batas sementara tercapai. Coba lagi satu menit lagi."},{status:429,headers:cors});
  try {
   const body = await request.json();
   const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
   if (!prompt || prompt.length > 1800) return Response.json({error:"Prompt wajib diisi dan maksimal 1.800 karakter."},{status:400,headers:cors});
   const result = await env.AI.run("@cf/black-forest-labs/flux-1-schnell",{prompt,steps:4});
   if (!result || !result.image) return Response.json({error:"Model belum mengembalikan gambar."},{status:502,headers:cors});
   return Response.json({image:result.image,model:"FLUX.1 schnell",notice:"Penggunaan mengikuti kuota dan ketentuan Cloudflare Workers AI."},{headers:{...cors,"Cache-Control":"no-store"}});
  } catch (error) {
   return Response.json({error:"Generasi gagal atau kuota model sedang habis. Coba lagi nanti."},{status:502,headers:cors});
  }
 }
};