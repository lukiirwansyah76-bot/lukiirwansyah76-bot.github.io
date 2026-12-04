from pathlib import Path
import re

p = Path("academy.html")
s = p.read_text(encoding="utf-8")

if "WEB3 ACADEMY V3" in s:
    raise SystemExit("V3 sudah terpasang. Tidak ada perubahan.")

css = """
/* WEB3 ACADEMY V3 */
.path-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;margin:24px 0}
.path{background:#0d2038;border:1px solid #24415e;border-radius:14px;padding:18px}
.path h3{color:#39dcff;margin-top:0}
.path a,.quiz-btn{display:inline-block;margin:5px 5px 5px 0;padding:9px 12px;border-radius:8px;background:#123653;color:#39dcff;text-decoration:none;border:1px solid #286080}
.path-status{font-size:13px;color:#9bd8e8;margin-top:10px}
.quiz-box{background:#0d2038;border:1px solid #24415e;border-radius:14px;padding:18px;margin:24px 0}
.quiz-question{padding:12px 0;border-bottom:1px solid #24415e}
.quiz-question label{display:block;margin:8px 0}
.quiz-result{margin-top:15px;font-weight:bold}
"""

html = """
<!-- WEB3 ACADEMY V3 -->
<section id="academy-v3">
<h2>Jalur Belajar WEB3 Academy</h2>
<p>Pilih tingkat belajar, pelajari materi, lalu ikuti kuis untuk menyimpan progres di perangkatmu.</p>
<div class="path-grid">
 <article class="path">
  <h3>Beginner</h3><p>Kenali dasar Web3, blockchain, Bitcoin, dan keamanan wallet.</p>
  <a href="web3-pemula.html">Web3 Pemula</a><a href="blockchain.html">Blockchain</a><a href="wallet-aman.html">Wallet Aman</a>
  <div class="path-status" id="status-beginner">Belum lulus kuis</div>
 </article>
 <article class="path">
  <h3>Intermediate</h3><p>Pelajari DeFi, ekosistem blockchain, dan penerapan Web3.</p>
  <a href="defi-pemula.html">DeFi Pemula</a><a href="blockchain.html">Blockchain</a><a href="video-center.html">Video Center</a>
  <div class="path-status" id="status-intermediate">Belum lulus kuis</div>
 </article>
 <article class="path">
  <h3>Advanced</h3><p>Masuk ke keamanan Web3, smart contract, dan pengembangan dApp.</p>
  <a href="security-first.html">Security First</a><a href="video-center.html">Video Center</a>
  <div class="path-status" id="status-advanced">Belum lulus kuis</div>
 </article>
</div>
<div class="quiz-box">
 <h2>Kuis Pengetahuan Web3</h2>
 <p>Pilih tingkat dan jawab tiga pertanyaan. Nilai minimal 2 dari 3 untuk lulus.</p>
 <label for="academy-level">Tingkat kuis</label>
 <select id="academy-level">
  <option value="beginner">Beginner</option>
  <option value="intermediate">Intermediate</option>
  <option value="advanced">Advanced</option>
 </select>
 <div id="academy-quiz"></div>
 <button class="quiz-btn" type="button" onclick="gradeAcademyQuiz()">Periksa Jawaban</button>
 <div class="quiz-result" id="academy-result" aria-live="polite"></div>
</div>
</section>
"""

js = r"""
<script>
const academyQuizData = {
 beginner: [
  {q:"Apa fungsi utama blockchain?",a:["Menyimpan data dalam jaringan terdistribusi","Mengedit foto","Mempercepat layar"],c:0},
  {q:"Bitcoin dikenal sebagai apa?",a:["Mesin pencari","Mata uang kripto terdesentralisasi","Aplikasi pesan"],c:1},
  {q:"Apa yang harus dirahasiakan dari orang lain?",a:["Alamat situs","Nama jaringan","Seed phrase"],c:2}
 ],
 intermediate: [
  {q:"Apa kepanjangan DeFi?",a:["Decentralized Finance","Digital File","Defined Finance"],c:0},
  {q:"Apa fungsi smart contract?",a:["Mengirim email","Menjalankan ketentuan secara otomatis","Memperbaiki perangkat"],c:1},
  {q:"Apa itu gas fee?",a:["Biaya transaksi jaringan","Hadiah game","Harga perangkat"],c:0}
 ],
 advanced: [
  {q:"Solidity umum digunakan untuk menulis...",a:["Dokumen teks","Smart contract EVM","Desain gambar"],c:1},
  {q:"Apa tujuan audit smart contract?",a:["Menambah biaya","Mengubah logo","Menemukan kerentanan keamanan"],c:2},
  {q:"Apa fungsi testnet?",a:["Menguji aplikasi sebelum mainnet","Menyimpan seed phrase","Menghapus blockchain"],c:0}
 ]
};
const academyProgressKey = "web3vision_academy_path_v1";
function academyProgress(){
 try{return JSON.parse(localStorage.getItem(academyProgressKey)||"{}")}catch(e){return {}}
}
function updateAcademyStatus(){
 const progress=academyProgress();
 ["beginner","intermediate","advanced"].forEach(level=>{
  const el=document.getElementById("status-"+level);
  if(el) el.textContent=progress[level] ? "Lulus kuis ✓" : "Belum lulus kuis";
 });
}
function renderAcademyQuiz(){
 const level=document.getElementById("academy-level").value;
 const questions=academyQuizData[level];
 const root=document.getElementById("academy-quiz");
 root.innerHTML=questions.map((q,i)=>`
  <div class="quiz-question"><strong>${i+1}. ${q.q}</strong>
  ${q.a.map((answer,j)=>`<label><input type="radio" name="academy-q${i}" value="${j}"> ${answer}</label>`).join("")}
  </div>`).join("");
 document.getElementById("academy-result").textContent="";
}
function gradeAcademyQuiz(){
 const level=document.getElementById("academy-level").value;
 const questions=academyQuizData[level];
 let score=0;
 questions.forEach((q,i)=>{
  const chosen=document.querySelector('input[name="academy-q'+i+'"]:checked');
  if(chosen && Number(chosen.value)===q.c) score++;
 });
 const passed=score>=2;
 const progress=academyProgress();
 if(passed) progress[level]=true;
 localStorage.setItem(academyProgressKey,JSON.stringify(progress));
 document.getElementById("academy-result").textContent=
  "Nilai: "+score+"/3 — "+(passed?"LULUS! Progres tersimpan di perangkat ini.":"Belum lulus. Pelajari materi dan coba lagi.");
 updateAcademyStatus();
}
document.addEventListener("DOMContentLoaded",()=>{
 document.getElementById("academy-level")?.addEventListener("change",renderAcademyQuiz);
 renderAcademyQuiz();
 updateAcademyStatus();
});
</script>
"""

if "</style>" not in s:
    raise SystemExit("Tag </style> tidak ditemukan; file tidak diubah.")
s = s.replace("</style>", css + "\n</style>", 1)

if "</main>" not in s:
    raise SystemExit("Tag </main> tidak ditemukan; file tidak diubah.")
s = s.replace("</main>", html + "\n</main>", 1)
if "</body>" in s:
    s = s.replace("</body>", js + "\n</body>", 1)
else:
    raise SystemExit("Tag </body> tidak ditemukan; file tidak diubah.")

p.write_text(s, encoding="utf-8")
print("WEB3 Academy V3 berhasil dipasang ke academy.html")
