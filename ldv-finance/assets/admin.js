/* LDV Finance admin client. Public anon key only; never place service_role here. */
(function(){
 const $=id=>document.getElementById(id), notice=$('notice'), login=$('login-panel'), dashboard=$('dashboard');
 const cfg=window.LDV_FINANCE_SUPABASE||{};
 const ready=!!(window.supabase&&cfg.url&&cfg.anonKey&&!cfg.url.includes('YOUR_')&&!cfg.anonKey.includes('YOUR_'));
 let client=null;
 const say=(msg,kind='')=>{notice.textContent=msg;notice.className='notice '+kind};
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const options=(values,current)=>values.map(v=>'<option value="'+v+'" '+(v===current?'selected':'')+'>'+v+'</option>').join('');
 if(!ready){say('Belum aktif: isi URL dan anon/publishable key proyek Supabase khusus LDV Finance di assets/supabase-config.js. Jangan gunakan service_role key.');$('login-form').querySelector('button').disabled=true;return;}
 client=window.supabase.createClient(cfg.url,cfg.anonKey);
 async function load(){
  const {data:admin,error:ae}=await client.from('ldv_finance_admins').select('user_id').limit(1);
  if(ae||!admin||!admin.length){say('Akses ditolak atau akun belum didaftarkan sebagai admin.','error');await client.auth.signOut();login.hidden=false;dashboard.hidden=true;return;}
  login.hidden=true;dashboard.hidden=false;say('Login berhasil. Data dibaca langsung dari database LDV Finance.','success');
  const [iq,pa]=await Promise.all([client.from('ldv_finance_inquiries').select('*').order('created_at',{ascending:false}).limit(100),client.from('ldv_finance_partners').select('*').order('created_at',{ascending:false}).limit(100)]);
  if(iq.error||pa.error){say('Gagal memuat data. Periksa skema dan kebijakan RLS. '+(iq.error?.message||pa.error?.message),'error');return;}
  $('inquiry-count').textContent=iq.data.length;$('partner-count').textContent=pa.data.length;
  $('inquiries').replaceChildren();iq.data.forEach(row=>{const tr=document.createElement('tr');tr.innerHTML='<td>'+esc(new Date(row.created_at).toLocaleDateString('id-ID'))+'</td><td>'+esc(row.category)+'</td><td>'+esc(row.contact_email||'—')+'</td><td>'+esc(row.message_summary)+'</td><td><select data-status>'+options(['new','in_review','replied','referred','closed'],row.status)+'</select></td><td><button class="table-save" data-save>Update</button></td>';tr.querySelector('[data-save]').addEventListener('click',async()=>{const {error}=await client.from('ldv_finance_inquiries').update({status:tr.querySelector('[data-status]').value}).eq('id',row.id);say(error?'Gagal update: '+error.message:'Status permintaan diperbarui.',error?'error':'success');});$('inquiries').append(tr);});
  $('partners').replaceChildren();pa.data.forEach(row=>{const tr=document.createElement('tr');tr.innerHTML='<td>'+esc(row.organization_name)+'</td><td>'+esc(row.business_email||'—')+'</td><td>'+esc(row.license_claim||'—')+'</td><td><select data-verify>'+options(['unverified','checking','verified','rejected'],row.verification_status)+'</select></td><td><select data-pipeline>'+options(['new','contacted','due_diligence','proposal','active','rejected','closed'],row.pipeline_status)+'</select></td><td><button class="table-save" data-save>Simpan</button></td>';tr.querySelector('[data-save]').addEventListener('click',async()=>{const {error}=await client.from('ldv_finance_partners').update({verification_status:tr.querySelector('[data-verify]').value,pipeline_status:tr.querySelector('[data-pipeline]').value}).eq('id',row.id);say(error?'Gagal update: '+error.message:'Status mitra diperbarui.',error?'error':'success');});$('partners').append(tr);});
 }
 $('login-form').addEventListener('submit',async e=>{e.preventDefault();const {error}=await client.auth.signInWithPassword({email:$('email').value,password:$('password').value});if(error){say('Login gagal: '+error.message,'error');return;}await load();});
 $('logout').addEventListener('click',async()=>{await client.auth.signOut();dashboard.hidden=true;login.hidden=false;say('Anda sudah keluar.');});
 document.querySelectorAll('[data-refresh]').forEach(b=>b.addEventListener('click',load));
 client.auth.getSession().then(({data})=>{if(data.session)load();});
})();