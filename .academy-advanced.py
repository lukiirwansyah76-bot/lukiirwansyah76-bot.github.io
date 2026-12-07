from pathlib import Path

page = Path("academy-advanced.html")
academy = Path("academy.html")

if not academy.exists():
    raise SystemExit("academy.html tidak ditemukan.")

s = academy.read_text(encoding="utf-8")

old = '<a href="security-first.html">Security First</a><a href="video-center.html">Video Center</a>'
new = '<a href="academy-advanced.html">Advanced Learning</a><a href="security-first.html">Security First</a><a href="video-center.html">Video Center</a>'

if new not in s:
    if old not in s:
        raise SystemExit("Tautan Advanced lama tidak ditemukan. File utama tidak diubah.")
    s = s.replace(old, new, 1)
    academy.write_text(s, encoding="utf-8")

content = r'''<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="Materi lanjutan WEB3 Academy tentang Solidity, EVM, dApp, testing dan keamanan smart contract.">
<link rel="canonical" href="https://lukiirwansyah76-bot.github.io/academy-advanced.html">
<title>Advanced Web3 Learning | LUKI DIGITAL VISION</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#071326;color:#eaf5ff;font-family:Arial,sans-serif;line-height:1.7}
header,main,footer{max-width:950px;margin:auto;padding:20px}
header{border-bottom:1px solid #24415e}
a{color:#39dcff}
.hero,.lesson,.quiz{background:#0d2038;border:1px solid #24415e;border-radius:14px;padding:20px;margin:18px 0}
h1,h2,h3{color:#39dcff}
.tag{display:inline-block;background:#123653;padding:5px 10px;border-radius:20px;font-size:13px}
.lesson li{margin:8px 0}
button{background:#123653;color:#39dcff;border:1px solid #286080;padding:12px 16px;border-radius:9px;margin:8px 5px 8px 0}
label{display:block;margin:9px 0}
.progress{height:10px;background:#20344b;border-radius:10px;overflow:hidden}
#bar{height:100%;width:0;background:#39dcff}
.result{font-weight:bold;margin-top:15px}
small{color:#a9c4d8}
</style>
</head>
<body>
<header>
<a href="academy.html">← Kembali ke WEB3 Academy</a>
<h1>WEB3 Academy — Advanced</h1>
<span class="tag">Advanced Learning Path</span>
<p>Memahami fondasi pengembangan aplikasi blockchain dan keamanan smart contract.</p>
</header>
<main>
<section class="hero">
<h2>Tujuan Pembelajaran</h2>
<p>Setelah mempelajari modul ini, kamu diharapkan memahami dasar Solidity, EVM, dApp, serta proses pengujian dan pemeriksaan keamanan kontrak pintar.</p>
<div class="progress"><div id="bar"></div></div>
<p id="progressText">0 dari 4 modul selesai</p>
</section>

<section class="lesson">
<h2>1. Solidity dan Smart Contract</h2>
<p>Solidity adalah bahasa pemrograman yang banyak digunakan untuk menulis smart contract pada jaringan yang kompatibel dengan Ethereum Virtual Machine (EVM).</p>
<ul>
<li><b>Contract:</b> unit program yang dideploy ke blockchain.</li>
<li><b>State variable:</b> data yang disimpan oleh kontrak.</li>
<li><b>Function:</b> instruksi yang dapat dipanggil sesuai aturan akses.</li>
<li><b>Event:</b> catatan aktivitas yang dapat dibaca aplikasi eksternal.</li>
<li><b>Modifier:</b> mekanisme untuk membatasi kondisi pemanggilan fungsi.</li>
</ul>
<p>Contoh konsep sederhana:</p>
<pre><code>pragma solidity ^0.8.20;

contract Counter {
    uint public count;

    function increment() public {
        count += 1;
    }
}</code></pre>
<p>Contoh ini hanya untuk pembelajaran. Kontrak nyata memerlukan pengujian dan pemeriksaan keamanan sebelum digunakan.</p>
<button onclick="done(0)">Tandai Modul 1 Selesai</button>
</section>

<section class="lesson">
<h2>2. Ethereum Virtual Machine (EVM)</h2>
<p>EVM adalah lingkungan eksekusi yang menjalankan bytecode smart contract pada jaringan yang kompatibel.</p>
<ul>
<li>Transaksi dapat memicu eksekusi kode kontrak.</li>
<li>Gas mengukur sumber daya komputasi yang digunakan.</li>
<li>Validator atau node memproses transaksi berdasarkan aturan konsensus jaringan.</li>
<li>Setiap jaringan dapat memiliki biaya, parameter, dan karakteristik berbeda.</li>
</ul>
<p>Memahami gas dan batas komputasi membantu pengembang membuat kontrak yang lebih efisien.</p>
<button onclick="done(1)">Tandai Modul 2 Selesai</button>
</section>

<section class="lesson">
<h2>3. dApp dan Integrasi Blockchain</h2>
<p>Decentralized Application (dApp) biasanya menggabungkan antarmuka pengguna, penyedia koneksi wallet, dan smart contract.</p>
<ul>
<li>Frontend menampilkan antarmuka aplikasi.</li>
<li>Wallet membantu pengguna menyetujui koneksi dan transaksi.</li>
<li>Provider menghubungkan aplikasi dengan jaringan blockchain.</li>
<li>Smart contract menjalankan logika on-chain.</li>
</ul>
<p>Jangan meminta atau menyimpan seed phrase pengguna di frontend. Tampilkan detail transaksi dan minta persetujuan secara jelas sebelum tindakan yang berdampak pada aset.</p>
<button onclick="done(2)">Tandai Modul 3 Selesai</button>
</section>

<section class="lesson">
<h2>4. Testing, Debugging, dan Audit Keamanan</h2>
<p>Pengujian harus dilakukan sebelum kontrak digunakan dengan aset bernilai.</p>
<ul>
<li>Unit test: memeriksa fungsi secara terpisah.</li>
<li>Integration test: memeriksa interaksi antarbagian aplikasi.</li>
<li>Negative test: memeriksa input dan kondisi yang tidak valid.</li>
<li>Testnet: lingkungan uji sebelum deployment ke jaringan utama.</li>
<li>Audit: pemeriksaan kode, hak akses, dan potensi kerentanan.</li>
</ul>
<p>Perhatikan risiko seperti reentrancy, kesalahan kontrol akses, manipulasi harga, dan kesalahan validasi input. Audit bukan jaminan bahwa kontrak bebas risiko.</p>
<button onclick="done(3)">Tandai Modul 4 Selesai</button>
</section>

<section class="quiz">
<h2>Kuis Advanced</h2>
<p>Jawab lima pertanyaan. Nilai minimal 4/5 untuk lulus.</p>
<form id="quiz">
<div>
<b>1. Solidity umum digunakan untuk apa?</b>
<label><input type="radio" name="q0" value="0"> Membuat dokumen</label>
<label><input type="radio" name="q0" value="1"> Menulis smart contract</label>
<label><input type="radio" name="q0" value="2"> Mengedit gambar</label>
</div>
<div>
<b>2. Apa fungsi EVM?</b>
<label><input type="radio" name="q1" value="0"> Menjalankan bytecode smart contract</label>
<label><input type="radio" name="q1" value="1"> Menyimpan foto</label>
<label><input type="radio" name="q1" value="2"> Mengirim email</label>
</div>
<div>
<b>3. Apa fungsi testnet?</b>
<label><input type="radio" name="q2" value="0"> Menjamin keuntungan</label>
<label><input type="radio" name="q2" value="1"> Menghapus biaya transaksi</label>
<label><input type="radio" name="q2" value="2"> Menguji aplikasi sebelum mainnet</label>
</div>
<div>
<b>4. Apa tujuan unit test?</b>
<label><input type="radio" name="q3" value="0"> Memeriksa fungsi secara terpisah</label>
<label><input type="radio" name="q3" value="1"> Mengganti jaringan</label>
<label><input type="radio" name="q3" value="2"> Menyimpan private key</label>
</div>
<div>
<b>5. Apa yang tidak boleh diminta oleh dApp?</b>
<label><input type="radio" name="q4" value="0"> Persetujuan koneksi wallet</label>
<label><input type="radio" name="q4" value="1"> Seed phrase pengguna</label>
<label><input type="radio" name="q4" value="2"> Alamat wallet publik</label>
</div>
<button type="button" onclick="grade()">Periksa Jawaban</button>
</form>
<div class="result" id="result" aria-live="polite"></div>
</section>

<section class="hero">
<h2>Langkah Selanjutnya</h2>
<p>Lanjutkan belajar melalui materi keamanan LUKI DIGITAL VISION dan Video Center.</p>
<a href="security-first.html">Materi Security First</a> ·
<a href="video-center.html">Buka Video Center</a>
</section>
</main>
<footer><small>© 2026 LUKI DIGITAL VISION | Education & Information. Materi edukasi, bukan nasihat investasi atau jaminan keamanan.</small></footer>
<script>
const key="web3vision_advanced_course_v1";
function data(){try{return JSON.parse(localStorage.getItem(key)||'{"modules":[],"passed":false}')}catch(e){return {modules:[],passed:false}}}
function save(d){localStorage.setItem(key,JSON.stringify(d))}
function render(){
 const d=data(),n=d.modules.length;
 document.getElementById("bar").style.width=(n/4*100)+"%";
 document.getElementById("progressText").textContent=n+" dari 4 modul selesai"+(d.passed?" — Kuis lulus ✓":"");
 d.modules.forEach(i=>{const b=document.querySelectorAll(".lesson button")[i];if(b)b.textContent="Modul "+(i+1)+" Selesai ✓"});
}
function done(i){const d=data();if(!d.modules.includes(i))d.modules.push(i);save(d);render()}
function grade(){
 const answers=[1,0,2,0,1];let score=0;
 answers.forEach((a,i)=>{const v=document.querySelector('input[name="q'+i+'"]:checked');if(v&&Number(v.value)===a)score++});
 const d=data();if(score>=4)d.passed=true;save(d);
 document.getElementById("result").textContent="Nilai "+score+"/5 — "+(score>=4?"LULUS! Progres Advanced tersimpan.":"Belum lulus. Pelajari kembali materi dan coba lagi.");
 render();
}
render();
</script>
</body>
</html>'''

page.write_text(content, encoding="utf-8")
print("Advanced Learning dibuat.")
print("academy.html diperbarui.")
