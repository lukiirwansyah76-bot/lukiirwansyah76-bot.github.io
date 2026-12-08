from pathlib import Path

p = Path("web3-vision-trade.html")
s = p.read_text(encoding="utf-8")

if "id="technical-analysis"" in s:
print("Fitur analisis sudah terpasang. Tidak ada perubahan.")
raise SystemExit(0)

css = """
.analysis-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;margin:15px 0}
.analysis-card{background:#0d1d35;border:1px solid #1b3555;border-radius:12px;padding:16px}
.analysis-card small{color:#91a9c4}
.analysis-card strong{display:block;font-size:21px;margin-top:9px}
.signal-buy{color:#32d69a}.signal-sell{color:#ff7185}.signal-hold{color:#ffd27a}
.calc-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}
.calc-grid label{display:block;color:#91a9c4;font-size:13px}
.calc-grid input{width:100%;margin-top:7px;padding:12px;border:1px solid #1b3555;border-radius:8px;background:#071326;color:#eaf5ff}
.result-box{margin-top:15px;padding:16px;background:#0c2039;border-radius:10px;line-height:1.8}
"""

s = s.replace("</style>", css + "\n</style>", 1)

html = """

<section id="technical-analysis">
<div class="section-title">
<h2>Analisis Teknikal</h2>
<span class="tag">RSI · MACD</span>
</div>
<div class="panel">
<div class="chart-head">
<strong id="analysisAsset">Bitcoin</strong>
<span id="analysisStatus">Menunggu data historis...</span>
</div>
<div class="analysis-grid">
<div class="analysis-card">
<small>RSI (14)</small>
<strong id="rsiValue">—</strong>
<small id="rsiDescription">Belum tersedia</small>
</div>
<div class="analysis-card">
<small>MACD (12,26,9)</small>
<strong id="macdValue">—</strong>
<small id="macdDescription">Belum tersedia</small>
</div>
<div class="analysis-card">
<small>Indikasi teknikal</small>
<strong id="signalValue">—</strong>
<small id="signalDescription">Menunggu analisis</small>
</div>
</div>
<button onclick="loadAnalysis(selectedAsset)">↻ Analisis Ulang</button>
<p class="notice">Indikator dihitung dari data historis CoinGecko. BUY, SELL, dan HOLD merupakan indikasi teknikal otomatis, bukan kepastian arah harga atau rekomendasi investasi.</p>
</div>
</section><section id="risk-calculator">
<div class="section-title">
<h2>Kalkulator Risiko Trading</h2>
<span class="tag">Simulasi</span>
</div>
<div class="panel">
<p>Masukkan modal, harga masuk, batas risiko, dan jarak Stop Loss.</p>
<div class="calc-grid">
<label>Modal (IDR)
<input id="riskCapital" type="number" min="1" value="1000000">
</label>
<label>Harga masuk (IDR)
<input id="entryPrice" type="number" min="1" placeholder="Contoh: 1500000000">
</label>
<label>Risiko per transaksi (%)
<input id="riskPercent" type="number" min="0.1" max="10" step="0.1" value="1">
</label>
<label>Jarak Stop Loss (%)
<input id="stopPercent" type="number" min="0.1" max="50" step="0.1" value="3">
</label>
</div>
<div class="actions">
<button onclick="calculateRisk()">Hitung Risiko</button>
<button class="secondary" onclick="resetRisk()">Reset</button>
</div>
<div class="result-box" id="riskResult">
Hasil perhitungan akan tampil di sini.
</div>
</div>
</section>
"""s = s.replace('<section id="trade">', html + '\n<section id="trade">', 1)

js = r"""
function ema(values, period){
if(values.length < period) return [];
const k=2/(period+1);
let result=[];
let previous=values.slice(0,period).reduce((a,b)=>a+b,0)/period;
result[period-1]=previous;
for(let i=period;i<values.length;i++){
previous=values[i]k+previous(1-k);
result[i]=previous;
}
return result;
}

function calculateRSI(values, period=14){
if(values.length<=period) return null;
let gains=0, losses=0;
for(let i=1;i<=period;i++){
const change=values[i]-values[i-1];
if(change>0) gains+=change;
else losses-=change;
}
let avgGain=gains/period;
let avgLoss=losses/period;

for(let i=period+1;i<values.length;i++){
const change=values[i]-values[i-1];
avgGain=(avgGain*(period-1)+Math.max(change,0))/period;
avgLoss=(avgLoss*(period-1)+Math.max(-change,0))/period;
}
if(avgLoss===0) return 100;
return 100-(100/(1+avgGain/avgLoss));
}

async function loadAnalysis(id){
const asset=ASSETS.find(a=>a.id===id);
if(!asset) return;

const status=document.getElementById('analysisStatus');
status.textContent='Mengambil data historis...';
document.getElementById('analysisAsset').textContent=asset.name;

try{
const url='https://api.coingecko.com/api/v3/coins/'
+encodeURIComponent(id)
+'/market_chart?vs_currency=idr&days=14';

const response=await fetch(url,{
  headers:{accept:'application/json'}
});

if(!response.ok){
  throw new Error('HTTP '+response.status);
}

const result=await response.json();
const prices=(result.prices||[])
  .map(item=>Number(item[1]))
  .filter(value=>Number.isFinite(value)&&value>0);

if(prices.length<35){
  throw new Error('Data historis tidak mencukupi');
}

const rsi=calculateRSI(prices);
const fast=ema(prices,12);
const slow=ema(prices,26);

const macd=[];
for(let i=0;i<prices.length;i++){
  if(Number.isFinite(fast[i])&&Number.isFinite(slow[i])){
    macd.push(fast[i]-slow[i]);
  }
}

const signal=ema(macd,9);
const lastMacd=macd[macd.length-1];
const lastSignal=signal[signal.length-1];

if(rsi===null||!Number.isFinite(lastSignal)){
  throw new Error('Perhitungan indikator gagal');
}

const rsiText=rsi.toFixed(2);
document.getElementById('rsiValue').textContent=rsiText;
document.getElementById('rsiDescription').textContent=
  rsi<30?'Zona oversold':
  rsi>70?'Zona overbought':'Zona netral';

document.getElementById('macdValue').textContent=
  lastMacd.toFixed(2);

document.getElementById('macdDescription').textContent=
  lastMacd>lastSignal?'MACD di atas signal':
  lastMacd<lastSignal?'MACD di bawah signal':'MACD seimbang';

let decision='HOLD';
let explanation='Belum ada kombinasi indikator yang kuat';

if(rsi<30&&lastMacd>lastSignal){
  decision='BUY';
  explanation='RSI rendah dan MACD di atas signal';
}else if(rsi>70&&lastMacd<lastSignal){
  decision='SELL';
  explanation='RSI tinggi dan MACD di bawah signal';
}

const signalEl=document.getElementById('signalValue');
signalEl.textContent=decision;
signalEl.className=
  decision==='BUY'?'signal-buy':
  decision==='SELL'?'signal-sell':'signal-hold';

document.getElementById('signalDescription').textContent=explanation;
status.textContent='Analisis diperbarui: '
  +new Date().toLocaleString('id-ID');

}catch(error){
status.textContent='Analisis belum tersedia: '+error.message;
document.getElementById('signalValue').textContent='—';
document.getElementById('signalDescription').textContent=
'Coba kembali nanti';
}
}

function calculateRisk(){
const capital=Number(document.getElementById('riskCapital').value);
const entry=Number(document.getElementById('entryPrice').value);
const risk=Number(document.getElementById('riskPercent').value);
const stop=Number(document.getElementById('stopPercent').value);
const output=document.getElementById('riskResult');

if(!Number.isFinite(capital)||!Number.isFinite(entry)||
!Number.isFinite(risk)||!Number.isFinite(stop)||
capital<=0||entry<=0||risk<=0||risk>10||stop<=0||stop>50){
output.textContent='Periksa input. Modal dan harga harus positif. Risiko maksimal 10% dan Stop Loss maksimal 50%.';
return;
}

const riskMoney=capitalrisk/100;
const position=riskMoney/(stop/100);
const quantity=position/entry;
const stopPrice=entry(1-stop/100);
const rupiahFormat=value=>new Intl.NumberFormat('id-ID',{
style:'currency',currency:'IDR',maximumFractionDigits:0
}).format(value);

output.textContent=
'Batas kerugian: '+rupiahFormat(riskMoney)+
' | Nilai posisi teoritis: '+rupiahFormat(position)+
' | Jumlah aset: '+quantity.toFixed(8)+
' | Harga Stop Loss: '+rupiahFormat(stopPrice)+
' | Take Profit 1:2: '+rupiahFormat(entry*(1+2*stop/100));
}

function resetRisk(){
document.getElementById('riskCapital').value=1000000;
document.getElementById('entryPrice').value='';
document.getElementById('riskPercent').value=1;
document.getElementById('stopPercent').value=3;
document.getElementById('riskResult').textContent=
'Hasil perhitungan akan tampil di sini.';
}
"""

s = s.replace("async function loadMarket(){", js + "\nasync function loadMarket(){", 1)

needle = "document.getElementById('tradingChart').src="

Tambahkan analisis ketika aset dipilih

anchor = "document.querySelectorAll('.market-row').forEach(row=>{"
s = s.replace(anchor, "loadAnalysis(id);\n\n"+anchor, 1)

p.write_text(s, encoding="utf-8")
print("WEB3 VISION TRADE berhasil ditingkatkan.")
print("RSI, MACD, sinyal BUY/SELL/HOLD, dan kalkulator risiko terpasang.")
print("Tidak ada transaksi sungguhan yang diaktifkan.")
