from pathlib import Path
import subprocess, shutil, sys

root = Path(".")
files = {
    "academy-advanced.html": "academy-advanced.html",
    "en/academy-advanced.html": "en/academy-advanced.html"
}
for f in files:
    if not Path(f).exists():
        sys.exit("File tidak ditemukan: " + f)

id_text = {
"title":"WEB3 Academy V3: Interactive Smart Contract Lab",
"back":"← Kembali ke Advanced Academy",
"intro":"Laboratorium interaktif untuk memahami mapping, saldo, access control, validasi input, dan keamanan smart contract.",
"notice":"Simulasi lokal untuk edukasi. Tidak terhubung ke wallet, blockchain, RPC, atau transaksi sungguhan. Jangan pernah memasukkan seed phrase atau private key.",
"mapping":"1. Latihan Mapping dan Saldo",
"desc":"Mapping menyimpan pasangan alamat dan saldo. Coba ubah saldo Alice sebagai pemilik kontrak.",
"amount":"Saldo baru Alice",
"set":"Atur saldo (onlyOwner)",
"transfer":"2. Latihan Transfer dan require",
"from":"Dari akun",
"to":"Ke akun",
"value":"Jumlah transfer",
"send":"Simulasikan transfer",
"cei":"3. Keamanan: Checks-Effects-Interactions",
"ceidesc":"Pola CEI memeriksa kondisi, memperbarui state, lalu melakukan interaksi eksternal. Ini membantu mengurangi risiko reentrancy, tetapi bukan jaminan keamanan.",
"run":"Tampilkan urutan CEI",
"cei_steps":"1. Periksa kondisi\n2. Perbarui state internal\n3. Lakukan interaksi eksternal",
"cei_detail":"1. Periksa kondisi dan saldo tersedia.\\n2. Perbarui state internal sebelum pemanggilan eksternal.\\n3. Lakukan interaksi eksternal setelah state diperbarui.\\n\\nIni contoh konseptual, bukan audit keamanan lengkap.",
"quiz":"4. Uji Pemahaman",
"question":"Mengapa state diperbarui sebelum interaksi eksternal dalam pola CEI?",
"options":["Agar tampilan lebih cepat","Mengurangi peluang reentrancy mengeksploitasi state lama","Agar transaksi tidak membutuhkan gas"],
"check":"Periksa jawaban",
"reset":"Reset simulasi",
"log":"Log simulasi",
"back2":"Kembali ke materi Advanced Academy",
"ownererr":"Ditolak: hanya owner yang boleh mengubah saldo.",
"invalid":"Ditolak: masukkan jumlah yang valid dan positif.",
"funds":"Ditolak: saldo tidak mencukupi.",
"success":"Simulasi berhasil. Tidak ada transaksi blockchain yang dikirim.",
"correct":"Benar! State diperbarui sebelum interaksi eksternal.",
"wrong":"Belum tepat. CEI memperbarui state sebelum interaksi eksternal.",
"resetmsg":"Simulasi direset."
}
en_text = {
"title":"WEB3 Academy V3: Interactive Smart Contract Lab",
"back":"← Back to Advanced Academy",
"intro":"An interactive lab for mappings, balances, access control, input validation, and smart contract security.",
"notice":"Local educational simulation only. It does not connect to a wallet, blockchain, RPC provider, or real transaction. Never enter a seed phrase or private key.",
"mapping":"1. Mapping and Balance Exercise",
"desc":"A mapping stores address-to-balance pairs. Try changing Alice's balance as the contract owner.",
"amount":"New Alice balance",
"set":"Set balance (onlyOwner)",
"transfer":"2. Transfer and require Exercise",
"from":"From account",
"to":"To account",
"value":"Transfer amount",
"send":"Simulate transfer",
"cei":"3. Security: Checks-Effects-Interactions",
"ceidesc":"The CEI pattern checks conditions, updates state, and then performs external interactions. It helps reduce reentrancy risk but is not a security guarantee.",
"run":"Show CEI sequence",
"cei_steps":"1. Check conditions\n2. Update internal state\n3. Perform external interaction",
"cei_detail":"1. Check conditions and available balance.\\n2. Update internal state before external calls.\\n3. Perform the external interaction after state is updated.\\n\\nThis is a conceptual example, not a complete security review.",
"quiz":"4. Knowledge Check",
"question":"Why is state updated before an external interaction in the CEI pattern?",
"options":["To make the interface faster","To reduce the chance that reentrancy exploits stale state","To make transactions use no gas"],
"check":"Check answer",
"reset":"Reset simulation",
"log":"Simulation log",
"back2":"Return to Advanced Academy lessons",
"ownererr":"Rejected: only the owner can change the balance.",
"invalid":"Rejected: enter a valid positive amount.",
"funds":"Rejected: insufficient balance.",
"success":"Simulation successful. No blockchain transaction was sent.",
"correct":"Correct! State is updated before the external interaction.",
"wrong":"Not quite. CEI updates state before external interaction.",
"resetmsg":"Simulation reset."
}

def make_page(t, lang):
    opts = "".join('<label><input type="radio" name="labq" value="%d"> %s</label>' % (i, x) for i,x in enumerate(t["options"]))
    canonical = "https://lukiirwansyah76-bot.github.io/" + ("en/" if lang=="en" else "") + "academy-lab.html"
    other = "en/academy-lab.html" if lang=="id" else "../academy-lab.html"
    advanced = "academy-advanced.html"
    template = '''<!DOCTYPE html>
<html lang="{{LANG}}"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="Interactive LUKI DIGITAL VISION smart contract practice lab.">
<link rel="canonical" href="{{CANONICAL}}">
<link rel="alternate" hreflang="id" href="https://lukiirwansyah76-bot.github.io/academy-lab.html">
<link rel="alternate" hreflang="en" href="https://lukiirwansyah76-bot.github.io/en/academy-lab.html">
<link rel="alternate" hreflang="x-default" href="https://lukiirwansyah76-bot.github.io/academy-lab.html">
<title>{{TITLE}} | LUKI DIGITAL VISION</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#071326;color:#eaf5ff;font:16px Arial;line-height:1.7}
header,main,footer{max-width:950px;margin:auto;padding:20px}a{color:#39dcff}
.panel{background:#0d2038;border:1px solid #24415e;border-radius:14px;padding:20px;margin:18px 0}
h1,h2,h3{color:#39dcff}button{background:#123653;color:#39dcff;border:1px solid #286080;padding:11px 15px;border-radius:9px;margin:6px 4px;cursor:pointer}
input,select{background:#071326;color:#fff;border:1px solid #42627d;padding:10px;border-radius:8px;max-width:100%}
label{display:block;margin:9px 0}.output{background:#06101e;border:1px solid #24415e;padding:13px;border-radius:9px;white-space:pre-wrap;overflow-wrap:anywhere}
.notice{border-left:4px solid #e5ae4b;padding:10px 14px;background:#302817;border-radius:6px}
small{color:#a9c4d8}
</style></head><body>
<header><a href="academy-advanced.html">{{BACK}}</a><h1>{{TITLE}}</h1><p>{{INTRO}}</p><div class="notice">{{NOTICE}}</div></header>
<main>
<section class="panel"><h2>{{MAPPING}}</h2><p>{{DESC}}</p>
<p>Owner account: <code>0xOWNER</code></p>
<label>{{AMOUNT}}<br><input id="newBalance" type="number" min="0" value="100"></label>
<button id="setBalance">{{SET}}</button><div class="output" id="balances">Alice: 100
Bob: 50</div></section>
<section class="panel"><h2>{{TRANSFER}}</h2>
<label>{{FROM}}<br><select id="from"><option>Alice</option><option>Bob</option></select></label>
<label>{{TO}}<br><select id="to"><option>Bob</option><option>Alice</option></select></label>
<label>{{VALUE}}<br><input id="amount" type="number" min="1" value="10"></label>
<button id="send">{{SEND}}</button></section>
<section class="panel"><h2>{{CEI}}</h2><p>{{CEIDESC}}</p>
<button id="showCei">{{RUN}}</button><div class="output" id="ceiOutput">{{CEISTEPS}}</div></section>
<section class="panel"><h2>{{QUIZ}}</h2><p>{{QUESTION}}</p>{{OPTIONS}}
<button id="check">{{CHECK}}</button><p id="quizResult" aria-live="polite"></p></section>
<section class="panel"><h2>{{LOG}}</h2><div class="output" id="log">{{RESETMSG}}</div>
<button id="reset">{{RESET}}</button></section>
<section class="panel"><a href="academy-advanced.html">{{BACK2}}</a></section>
</main><footer><small>© 2026 LUKI DIGITAL VISION | Educational content only. Not a security audit.</small></footer>
<script>
(()=> {
const initial={Alice:100,Bob:50};let balances={...initial};
const el=id=>document.getElementById(id);
const log=m=>el("log").textContent=m;
const render=()=>el("balances").textContent="Alice: "+balances.Alice+"\\nBob: "+balances.Bob;
el("setBalance").onclick=()=>{
 const n=Number(el("newBalance").value);
 if(!Number.isFinite(n)||n<0){log("INVALID");return;}
 balances.Alice=n;render();log("SUCCESS");
};
el("send").onclick=()=>{
 const a=el("from").value,b=el("to").value,n=Number(el("amount").value);
 if(a===b||!Number.isFinite(n)||n<=0){log("INVALID");return;}
 if(balances[a]<n){log("FUNDS");return;}
 balances[a]-=n;balances[b]+=n;render();log("SUCCESS");
};
el("showCei").onclick=()=>el("ceiOutput").textContent="{{CEIDETAIL}}";
el("check").onclick=()=>{
 const v=document.querySelector('input[name="labq"]:checked');
 el("quizResult").textContent=v&&v.value==="1"?"CORRECT":"WRONG";
};
el("reset").onclick=()=>{
 balances={...initial};el("newBalance").value=100;el("amount").value=10;
 render();el("quizResult").textContent="";log("{{RESETMSG}}");
};
render();
})();
</script>
<div style="position:fixed;right:16px;bottom:18px;background:#071326;border:1px solid #39dcff;border-radius:24px;padding:9px 14px">
<a href="{{OTHER}}">{{LANG}}</a></div>
</body></html>'''
    replacements = {
        "LANG": lang,
        "CANONICAL": canonical,
        "TITLE": t["title"],
        "BACK2": t["back2"],
        "BACK": t["back"],
        "INTRO": t["intro"],
        "NOTICE": t["notice"],
        "MAPPING": t["mapping"],
        "CEIDESC": t["ceidesc"],
        "DESC": t["desc"],
        "AMOUNT": t["amount"],
        "TRANSFER": t["transfer"],
        "VALUE": t["value"],
        "FROM": t["from"],
        "TO": t["to"],
        "SEND": t["send"],
        "CEI": t["cei"],
        "CEISTEPS": t["cei_steps"],
        "CEIDETAIL": t["cei_detail"],
        "RUN": t["run"],
        "QUIZ": t["quiz"],
        "QUESTION": t["question"],
        "OPTIONS": opts,
        "CHECK": t["check"],
        "RESETMSG": t["resetmsg"],
        "RESET": t["reset"],
        "SET": t["set"],
        "LOG": t["log"],
        "OTHER": other,
    }

    import re
    pattern = re.compile(r"\{\{([A-Z0-9_]+)\}\}")
    template = pattern.sub(
        lambda match: replacements[match.group(1)],
        template
    )

    return template


# Backup V2, then add a V3 link without touching its learning/progress scripts.
for f in files:
    p=Path(f)
    backup=Path(f+".before-v3.bak")
    if not backup.exists():
        shutil.copy2(p,backup)
    s=p.read_text()
    if "academy-lab.html" not in s:
        link = ('<section class="hero"><h2>WEB3 Academy V3</h2><p>Interactive Smart Contract Lab</p><a href="academy-lab.html">Open Interactive Lab</a></section>\n' if f=="academy-advanced.html" else
                '<section class="hero"><h2>WEB3 Academy V3</h2><p>Interactive Smart Contract Lab</p><a href="academy-lab.html">Open Interactive Lab</a></section>\n')
        s=s.replace("</main>",link+"</main>",1)
        p.write_text(s)

Path("academy-lab.html").write_text(make_page(id_text,"id"))
Path("en/academy-lab.html").write_text(make_page(en_text,"en"))

# Localize simulator messages safely in JS.
for path,t in [("academy-lab.html",id_text),("en/academy-lab.html",en_text)]:
    p=Path(path);s=p.read_text()
    for a,b in [("INVALID",t["invalid"]),("SUCCESS",t["success"]),("FUNDS",t["funds"]),("CORRECT",t["correct"]),("WRONG",t["wrong"]),("RESETMSG",t["resetmsg"])]:
        s=s.replace('"'+a+'"','"'+b.replace('"','\\"')+'"')
    p.write_text(s)

print("V3 pages created. Checking files...")
for f in ["academy-advanced.html","en/academy-advanced.html","academy-lab.html","en/academy-lab.html"]:
    s=Path(f).read_text()
    assert "<html" in s and "</html>" in s, f
    assert "academy-lab.html" in s or "Interactive Smart Contract Lab" in s, f
print("PASS: 4 files valid at basic HTML level.")
