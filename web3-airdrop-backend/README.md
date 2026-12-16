# WEB3 VISION — Airdrop Campaign API

Backend scaffold untuk menerima pengajuan kampanye dari Airdrop Live Hub dan meninjaunya melalui endpoint admin. Backend telah diuji terhubung ke form publik dan panel admin. Perubahan keamanan pada branch ini belum digabungkan atau dideploy.

## Isolasi & prasyarat
- Gunakan **database D1 khusus WEB3 VISION**. Jangan gunakan database LDV Finance.
- Worker yang sudah berjalan bernama `web3-vision-airdrop-api`.
- Binding D1 pada Worker: variable name `WEB3_DB`, terhubung ke database khusus WEB3 VISION.
- Secret Worker bernama `ADMIN_TOKEN`. Nilai secret tetap dikelola di Cloudflare dan tidak boleh dimasukkan ke GitHub, file konfigurasi, atau HTML.
- Worker membatasi CORS ke `https://lukiirwansyah76-bot.github.io`.

## Status konfigurasi yang sudah ada
Worker dan D1 yang aktif sudah pernah diuji: form publik → Worker → D1 → panel admin. Jangan membuat Worker atau database baru, jangan menjalankan ulang schema, dan jangan mengganti `WEB3_DB` maupun `ADMIN_TOKEN` untuk menerapkan patch ini.

## Menyiapkan Wrangler dari Worker Dashboard yang sudah ada
Rate Limiting binding **tidak dapat dibuat atau dilihat dari Cloudflare Dashboard**. Binding ini harus didefinisikan dalam konfigurasi Wrangler. Karena Worker awalnya dikelola melalui Dashboard, langkah aman adalah mengimpor konfigurasi Worker yang sudah ada terlebih dahulu, bukan membuat konfigurasi kosong.

Gunakan Wrangler versi 4.36.0 atau lebih baru. Di Termux, buat direktori kerja sementara agar file proyek yang ada tidak tertimpa:
```bash
mkdir -p ~/web3-airdrop-worker-import
cd ~/web3-airdrop-worker-import
npx wrangler --version
npx wrangler init --from-dash web3-vision-airdrop-api
```

Ikuti proses login Cloudflare jika diminta. Periksa file konfigurasi yang dihasilkan Wrangler sebelum mengedit atau deploy. Pastikan konfigurasi hasil impor tetap memuat binding D1 `WEB3_DB` yang mengarah ke database yang sama. Secret `ADMIN_TOKEN` tetap disimpan di Cloudflare; jangan menyalin nilainya ke file. Perintah impor tidak boleh dianggap sebagai bukti bahwa perubahan sudah diterapkan.

Setelah konfigurasi hasil impor diperiksa dan diselaraskan dengan source `worker.js` dari branch ini, tambahkan binding rate limit berikut ke konfigurasi yang sama:

```toml
[[ratelimits]]
name = "CAMPAIGN_SUBMISSION_LIMITER"
namespace_id = "GANTI_DENGAN_ID_INTEGER_UNIK"

  [ratelimits.simple]
  limit = 5
  period = 60
```

Ganti placeholder namespace dengan bilangan bulat positif yang unik untuk akun Cloudflare ini. Jangan menebak atau memakai contoh ID tanpa memastikan belum dipakai. Periode yang didukung hanya 10 atau 60 detik. Batas 5/60 detik ini bersifat perkiraan per lokasi Cloudflare, bukan kuota global yang ketat. Pembatasan berdasarkan IP juga dapat membuat beberapa pengguna pada jaringan seluler/Wi-Fi yang sama berbagi hitungan.

**Jangan jalankan `wrangler deploy` sebelum konfigurasi hasil impor, nama Worker, entry point, binding D1, dan binding rate limit diperiksa.** Jangan jalankan `wrangler d1 create`, jangan eksekusi ulang `schema.sql`, dan jangan jalankan `wrangler secret put ADMIN_TOKEN` untuk patch ini. Jika binding rate limit belum tersedia atau gagal, kode patch menolak pengajuan publik dengan HTTP 503 sebagai fail-closed.

## API
- `GET /api/health` — status layanan.
- `POST /api/submissions` — kiriman publik, wajib nama proyek, URL website resmi, URL pengumuman resmi, dan persyaratan.
- `GET /api/admin/submissions` — daftar kiriman, wajib header `Authorization: Bearer <ADMIN_TOKEN>`.
- `GET /api/admin/submissions?status=pending` — filter status.
- `PATCH /api/admin/submissions` — ubah status menjadi `pending|reviewing|approved|rejected`, wajib token admin.

## Pengamanan sebelum dibuka untuk publik
1. Binding Worker pada patch ini membatasi `POST /api/submissions` hingga 5 hit per key per 60 detik secara perkiraan di setiap lokasi Cloudflare. Ini bukan batas global yang ketat.
2. Jangan pernah meminta seed phrase, private key, OTP, atau password wallet.
3. Admin token hanya dikelola sebagai Worker secret; jangan taruh di repo, URL, atau localStorage.
4. Persetujuan admin belum otomatis menerbitkan kampanye. Publikasi tetap harus melalui verifikasi manual sumber resmi, syarat, wilayah, biaya, dan tenggat.
5. Periksa backup D1 dan kebijakan retensi data sebelum produksi.

## Status saat ini
Integrasi form publik → Worker → D1 → panel admin telah diuji. Patch keamanan pada branch ini belum aktif sampai ditinjau, konfigurasi Wrangler hasil impor diperiksa, namespace rate limit dipilih, lalu perubahan digabungkan dan Worker dideploy dengan binding yang sudah lengkap.
