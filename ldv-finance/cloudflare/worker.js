const ORIGIN = "https://lukiirwansyah76-bot.github.io";
const json = (data, status=200) => new Response(JSON.stringify(data), {status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
const id = () => crypto.randomUUID();
function cors(request, response) {
 const origin=request.headers.get("Origin");
 const h=new Headers(response.headers);
 if(origin===ORIGIN){h.set("Access-Control-Allow-Origin",ORIGIN);h.set("Vary","Origin");h.set("Access-Control-Allow-Headers","Content-Type, X-LDV-Admin");h.set("Access-Control-Allow-Methods","GET,POST,PATCH,OPTIONS");}
 return new Response(response.body,{status:response.status,headers:h});
}
function validText(v,max){return typeof v==="string" && v.trim().length>0 && v.length<=max;}
function admin(request,env){return !!env.ADMIN_TOKEN && request.headers.get("X-LDV-Admin")===env.ADMIN_TOKEN;}
export default {
 async fetch(request,env){
  const url=new URL(request.url), path=url.pathname;
  if(request.method==="OPTIONS") return cors(request,new Response(null,{status:204}));
  try {
   if(path==="/api/health" && request.method==="GET") return cors(request,json({ok:true,service:"LDV Finance API"}));
   if(path==="/api/inquiries" && request.method==="POST"){
    const b=await request.json();
    if(!validText(b.category,80)||!validText(b.message_summary,2000)||!b.consent) return cors(request,json({error:"Data tidak lengkap atau persetujuan belum diberikan."},400));
    if(b.contact_email && (typeof b.contact_email!=="string"||b.contact_email.length>254)) return cors(request,json({error:"Email tidak valid."},400));
    const result=await env.LDV_FINANCE_DB.prepare("INSERT INTO ldv_finance_inquiries (id,category,contact_email,message_summary,consent_at) VALUES (?,?,?,?,?)").bind(id(),b.category.trim(),(b.contact_email||"").trim(),b.message_summary.trim(),new Date().toISOString()).run();
    return cors(request,json({ok:!!result.success},201));
   }
   if(path==="/api/partners" && request.method==="POST"){
    const b=await request.json();
    if(!validText(b.organization_name,180)||!validText(b.service_scope,1000)) return cors(request,json({error:"Nama organisasi dan ruang lingkup layanan wajib diisi."},400));
    const result=await env.LDV_FINANCE_DB.prepare("INSERT INTO ldv_finance_partners (id,organization_name,contact_name,business_email,website,service_scope,license_claim) VALUES (?,?,?,?,?,?,?)").bind(id(),b.organization_name.trim(),(b.contact_name||"").slice(0,120),(b.business_email||"").slice(0,254),(b.website||"").slice(0,500),b.service_scope.trim(),(b.license_claim||"").slice(0,500)).run();
    return cors(request,json({ok:!!result.success},201));
   }
   if(path.startsWith("/api/admin/")){
    if(!admin(request,env)) return cors(request,json({error:"Unauthorized"},401));
    if(path==="/api/admin/inquiries" && request.method==="GET"){
     const {results=[]}=await env.LDV_FINANCE_DB.prepare("SELECT * FROM ldv_finance_inquiries ORDER BY created_at DESC LIMIT 100").all();
     return cors(request,json({data:results}));
    }
    if(path==="/api/admin/partners" && request.method==="GET"){
     const {results=[]}=await env.LDV_FINANCE_DB.prepare("SELECT * FROM ldv_finance_partners ORDER BY created_at DESC LIMIT 100").all();
     return cors(request,json({data:results}));
    }
    const m=path.match(/^\/api\/admin\/(inquiries|partners)\/([0-9a-f-]+)$/i);
    if(m && request.method==="PATCH"){
     const b=await request.json(), table=m[1], record=m[2];
     if(table==="inquiries" && ["new","in_review","replied","referred","closed"].includes(b.status)){
      await env.LDV_FINANCE_DB.prepare("UPDATE ldv_finance_inquiries SET status=? WHERE id=?").bind(b.status,record).run(); return cors(request,json({ok:true}));
     }
     if(table==="partners" && ["unverified","checking","verified","rejected"].includes(b.verification_status) && ["new","contacted","due_diligence","proposal","active","rejected","closed"].includes(b.pipeline_status)){
      await env.LDV_FINANCE_DB.prepare("UPDATE ldv_finance_partners SET verification_status=?,pipeline_status=? WHERE id=?").bind(b.verification_status,b.pipeline_status,record).run(); return cors(request,json({ok:true}));
     }
     return cors(request,json({error:"Invalid update"},400));
    }
   }
   return cors(request,json({error:"Not found"},404));
  } catch(e){return cors(request,json({error:"Server error"},500));}
 }
};