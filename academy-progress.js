(() => {
  "use strict";

  const en = document.documentElement.lang.toLowerCase().startsWith("en");
  const key = en ? "web3vision_advanced_course_en_v1" : "web3vision_advanced_course_v1";
  const labKey = en ? "luki_dv_academy_lab_en_v1" : "luki_dv_academy_lab_v1";

  const t = en ? {
    title:"Learning Progress Center", intro:"Your learning progress on this browser",
    done:"Completed", pending:"Not completed", quiz:"Advanced quiz",
    passed:"Passed", failed:"Not passed", lab:"Interactive Lab knowledge check",
    labYes:"Passed", labNo:"Not completed", name:"Learner name",
    placeholder:"Enter your full name", button:"Generate completion certificate",
    locked:"Complete all four modules and pass the quiz with at least 4/5.",
    ready:"All requirements met. Enter your name to generate your certificate.",
    cert:"CERTIFICATE OF COMPLETION", presented:"This certificate is presented to",
    body:"for completing all four Advanced Academy modules and passing the knowledge assessment.",
    date:"Date", ref:"Certificate reference", print:"Choose Print and Save as PDF.",
    score:"Score", success:"PASSED! Your progress has been saved.",
    retry:"Not passed. Review the lessons and try again.",
    enter:"Please enter your name."
  } : {
    title:"Progress Center Pembelajaran", intro:"Progres belajar tersimpan di browser ini",
    done:"Selesai", pending:"Belum selesai", quiz:"Kuis Advanced",
    passed:"Lulus", failed:"Belum lulus", lab:"Kuis pemahaman Interactive Lab",
    labYes:"Lulus", labNo:"Belum selesai", name:"Nama peserta",
    placeholder:"Masukkan nama lengkap", button:"Buat sertifikat kelulusan",
    locked:"Selesaikan keempat modul dan lulus kuis minimal 4/5.",
    ready:"Semua persyaratan terpenuhi. Masukkan nama untuk membuat sertifikat.",
    cert:"SERTIFIKAT PENYELESAIAN", presented:"Sertifikat ini diberikan kepada",
    body:"atas penyelesaian empat modul Advanced Academy dan kelulusan asesmen pemahaman.",
    date:"Tanggal", ref:"Referensi sertifikat", print:"Pilih Cetak lalu Simpan sebagai PDF.",
    score:"Nilai", success:"LULUS! Progres berhasil disimpan.",
    retry:"Belum lulus. Pelajari kembali materi dan coba lagi.",
    enter:"Masukkan nama peserta."
  };

  function read() {
    try {
      const d = JSON.parse(localStorage.getItem(key) || "{}");
      const modules = Array.isArray(d.modules)
        ? [...new Set(d.modules.filter(x => Number.isInteger(x) && x >= 0 && x < 4))]
        : [];
      return { modules, passed: d.passed === true,
        lastScore: Number.isInteger(d.lastScore) ? d.lastScore : null };
    } catch (_) {
      return { modules: [], passed: false, lastScore: null };
    }
  }

  function write(d) {
    try {
      localStorage.setItem(key, JSON.stringify(d));
      return true;
    } catch (_) {
      const s = document.getElementById("centerStatus");
      if (s) s.textContent = "Browser storage unavailable. Progress could not be saved.";
      return false;
    }
  }

  function labPassed() {
    try {
      const d = JSON.parse(localStorage.getItem(labKey) || "null");
      return !!d && d.quizPassed === true;
    } catch (_) { return false; }
  }

  function addInterface() {
    if (document.getElementById("progressCenter")) return;

    const headings = [...document.querySelectorAll("h2")];
    const next = headings.find(h =>
      h.textContent.trim() === "Next Steps" ||
      h.textContent.trim() === "Langkah Selanjutnya"
    );
    if (!next) return;

    const section = document.createElement("section");
    section.className = "hero";
    section.id = "progressCenter";
    section.innerHTML = `
      <h2>${t.title}</h2>
      <p>${t.intro}</p>
      <div class="progress"><div id="centerBar"></div></div>
      <p id="centerPercent">0%</p>
      <ul id="centerModules"></ul>
      <p id="centerQuiz"></p>
      <p id="centerLab"></p>
      <label for="certificateName">${t.name}</label>
      <input id="certificateName" maxlength="80" placeholder="${t.placeholder}">
      <p><button type="button" id="certificateButton" disabled>${t.button}</button></p>
      <p id="centerStatus" aria-live="polite">${t.locked}</p>
      <small>${en
        ? "Progress is stored locally in this browser. Clearing browser data or changing devices may remove it. This is an educational completion record, not an on-chain credential or independent security certification."
        : "Progres disimpan lokal di browser ini. Menghapus data browser atau berganti perangkat dapat menghilangkannya. Ini adalah bukti penyelesaian pembelajaran, bukan kredensial on-chain atau sertifikasi audit keamanan independen."}</small>
    `;
    next.closest("section").before(section);

    const print = document.createElement("div");
    print.id = "printCertificate";
    print.style.display = "none";
    document.body.appendChild(print);

    const style = document.createElement("style");
    style.textContent = `
      #centerBar{height:100%;width:0;background:#39dcff;transition:width .2s}
      #centerModules{padding-left:22px}
      #certificateName{width:100%;max-width:100%;padding:11px;background:#071326;color:white;border:1px solid #42627d;border-radius:8px}
      #certificateButton:disabled{opacity:.45;cursor:not-allowed}
      .certificate-sheet{background:white;color:#172235;padding:24px;min-height:650px;text-align:center;font-family:Georgia,serif}
      .certificate-frame{border:8px double #b18a3b;padding:45px 24px;min-height:590px;display:flex;flex-direction:column;justify-content:center}
      .certificate-brand{font:bold 20px Arial;color:#111}
      .certificate-sheet h1{font-size:30px;color:#9a762f;line-height:1.3}
      .certificate-sheet h2{font-size:34px;color:#172235;border-bottom:1px solid #b18a3b;padding:10px}
      .certificate-meta{margin-top:35px;font:14px Arial}
      .certificate-footer{margin-top:25px;font:13px Arial}
      @media print{
        body *{visibility:hidden!important}
        #printCertificate,#printCertificate *{visibility:visible!important}
        #printCertificate{display:block!important;position:absolute;left:0;top:0;width:100%}
        .certificate-sheet{min-height:100vh;print-color-adjust:exact;-webkit-print-color-adjust:exact}
        @page{size:A4 landscape;margin:10mm}
      }
    `;
    document.head.appendChild(style);
    document.getElementById("certificateButton").addEventListener("click", createCertificate);
  }

  function refresh() {
    const d = read();
    const count = d.modules.length;
    const percent = Math.round(count / 4 * 100);
    const bar = document.getElementById("bar");
    const text = document.getElementById("progressText");
    if (bar) bar.style.width = percent + "%";
    if (text) text.textContent = count + (en ? " of 4 modules completed" : " dari 4 modul selesai") +
      (d.passed ? " — " + t.passed + " ✓" : "");

    document.querySelectorAll(".lesson button").forEach((b, i) => {
      b.textContent = d.modules.includes(i)
        ? (en ? "Module " : "Modul ") + (i + 1) + " ✓"
        : (en ? "Mark Module " : "Tandai Modul ") + (i + 1) + (en ? " Complete" : " Selesai");
    });

    const center = document.getElementById("centerBar");
    if (!center) return;
    center.style.width = percent + "%";
    document.getElementById("centerPercent").textContent = percent + "% " + (en ? "complete" : "selesai");
    document.getElementById("centerModules").innerHTML = [0,1,2,3].map(i =>
      `<li>${en ? "Module " : "Modul "}${i+1} — ${d.modules.includes(i) ? t.done : t.pending}</li>`
    ).join("");
    document.getElementById("centerQuiz").textContent =
      t.quiz + ": " + (d.passed ? t.passed : t.failed) +
      (d.lastScore === null ? "" : ` (${d.lastScore}/5)`);
    document.getElementById("centerLab").textContent =
      t.lab + ": " + (labPassed() ? t.labYes : t.labNo);

    const eligible = count === 4 && d.passed;
    document.getElementById("certificateButton").disabled = !eligible;
    document.getElementById("centerStatus").textContent = eligible ? t.ready : t.locked;
  }

  const oldDone = window.done;
  window.done = function(i) {
    if (typeof oldDone === "function") oldDone(i);
    const d = read();
    if (!d.modules.includes(i)) d.modules.push(i);
    d.modules.sort((a,b) => a-b);
    write(d);
    refresh();
  };

  window.grade = function() {
    const answers = [1,0,2,0,1];
    let score = 0;
    answers.forEach((answer, i) => {
      const selected = document.querySelector(`input[name="q${i}"]:checked`);
      if (selected && Number(selected.value) === answer) score++;
    });
    const d = read();
    d.lastScore = score;
    d.passed = score >= 4;
    write(d);
    const result = document.getElementById("result");
    if (result) result.textContent = `${t.score} ${score}/5 — ` + (d.passed ? t.success : t.retry);
    refresh();
  };

  function escapeHTML(value) {
    return value.replace(/[&<>"']/g, c => ({
      "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
    }[c]));
  }

  function createCertificate() {
    const d = read();
    const name = (document.getElementById("certificateName").value || "").trim();
    if (d.modules.length !== 4 || !d.passed) {
      alert(t.locked);
      return;
    }
    if (!name) {
      alert(t.enter);
      return;
    }
    const now = new Date();
    const date = now.toLocaleDateString(en ? "en-US" : "id-ID", {
      year:"numeric", month:"long", day:"numeric"
    });
    let random = "";
    try { random = crypto.randomUUID().slice(0,8).toUpperCase(); }
    catch (_) { random = Math.random().toString(36).slice(2,10).toUpperCase(); }
    const ref = "LDV-ADV-" + now.getFullYear() +
      String(now.getMonth()+1).padStart(2,"0") +
      String(now.getDate()).padStart(2,"0") + "-" + random;

    const print = document.getElementById("printCertificate");
    print.innerHTML = `
      <div class="certificate-sheet"><div class="certificate-frame">
        <div class="certificate-brand">◈ LUKI DIGITAL VISION</div>
        <h1>${t.cert}</h1>
        <p>${t.presented}</p>
        <h2>${escapeHTML(name)}</h2>
        <p>${t.body}</p>
        <div class="certificate-meta">
          <p>${t.date}: ${date}</p>
          <p>${t.ref}: ${ref}</p>
        </div>
        <p class="certificate-footer">LUKI DIGITAL VISION Academy · Advanced Learning Path</p>
      </div></div>`;
    print.style.display = "block";
    window.print();
    print.style.display = "none";
    document.getElementById("centerStatus").textContent = t.print + " " + ref;
  }

  addInterface();
  refresh();
})();
