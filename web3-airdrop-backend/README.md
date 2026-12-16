# WEB3 VISION — Airdrop Campaign API

Backend scaffold untuk menerima pengajuan kampanye dari Airdrop Live Hub dan meninjaunya melalui endpoint admin. Backend telah diuji terhubung ke form publik dan panel admin. Perubahan keamanan pada branch ini belum digabungkan atau dideploy.

## Isolasi & prasyarat
- Buat **database D1 khusus WEB3 VISION**. Jangan gunakan database LDV Finance yang sudah ada.
- Buat Worker baru, misalnya `web3-vision-airdrop-api`.
- Binding D1 pada Worker: variable name `WEB3_DB`, pilih database khusus tersebut.
- Tambahkan Worker secret bernama `ADMIN_TOKEN` (token acak panjang, minimal 32 karakter). Jangan commit token ke GitHub atau masukkan ke file HTML.
- Worker membatasi CORS ke `https://lukiirwansyah76-bot.github.io`.

## Buat database & tabel
Dengan Wrangler:
```bash
npx wrangler d1 create web3-vision-airdrop
npx wrangler d1 execute web3-vision-airdrop --remote --file=./schema.sql
```

Catat database_id dari output create, lalu isi konfigurasi Worker:
```toml
name = "web3-vision-airdrop-api"
main = "worker.js"
compatibility_date = "2026-12-16"

[[d1_databases]]
binding = "WEB3_DB"
database_name = "web3-vision-airdrop"
database_id = "ISI_DATABASE_ID_DARI_CLOUDFLARE"
```

Pasang secret dan deploy:
```bash
npx wrangler secret put ADMIN_TOKEN
npx wrangler deploy
```

## Rate limit Worker (wajib sebelum deploy patch)
Worker memakai binding Rate Limiting bernama `CAMPAIGN_SUBMISSION_LIMITER` khusus pada `POST /api/submissions`.

Tambahkan binding berikut pada konfigurasi Wrangler (`wrangler.toml`):
```toml
[[ratelimits]]
name = "CAMPAIGN_SUBMISSION_LIMITER"
namespace_id = "GANTI_DENGAN_ID_INTEGER_UNIK"

  [ratelimits.simple]
  limit = 5
  period = 60
```
Ganti `GANTI_DENGAN_ID_INTEGER_UNIK` dengan bilangan bulat positif yang belum dipakai namespace rate limit lain di akun Cloudflare ini. `period` hanya boleh `10` atau `60` detik. Batas ini bersifat perkiraan per lokasi Cloudflare, bukan kuota global yang ketat; beberapa pengguna di jaringan/IP yang sama dapat berbagi hitungan. Jika binding belum dipasang atau gagal, Worker menolak pengajuan publik dengan HTTP 503 agar endpoint tidak berjalan tanpa perlindungan.

Jika Worker dikelola lewat Dashboard, tambahkan binding Rate Limiting dengan nama yang sama dan konfigurasi setara sebelum memublikasikan kode. Jangan menghapus binding D1 `WEB3_DB` atau secret `ADMIN_TOKEN` yang sudah ada.

## API
- `GET /api/health` — status layanan.
- `POST /api/submissions` — kiriman publik, wajib nama proyek, URL website resmi, URL pengumuman resmi, dan persyaratan.
- `GET /api/admin/submissions` — daftar kiriman, wajib header `Authorization: Bearer <ADMIN_TOKEN>`.
- `GET /api/admin/submissions?status=pending` — filter status.
- `PATCH /api/admin/submissions` — ubah status menjadi `pending|reviewing|approved|rejected`, wajib token admin.

## Pengamanan sebelum dibuka untuk publik
1. Binding Worker pada patch ini membatasi `POST /api/submissions` hingga 5 hit per key per 60 detik secara perkiraan di setiap lokasi Cloudflare. Ini bukan batas global yang ketat. Jika perlu perlindungan tambahan, buat aturan WAF terpisah dan sesuaikan agar tidak bertentangan dengan limiter aplikasi.
2. Jangan pernah meminta seed phrase, private key, OTP, atau password wallet.
3. Admin token hanya dimasukkan melalui pengaturan secret Worker; jangan taruh di repo, URL, atau localStorage.
4. Persetujuan admin belum otomatis menerbitkan kampanye. Publikasi tetap harus melalui verifikasi manual sumber resmi, syarat, wilayah, biaya, dan tenggat.
5. Periksa backup D1 dan kebijakan retensi data sebelum produksi.

## Status saat ini
Integrasi form publik → Worker → D1 → panel admin telah diuji. Patch keamanan pada branch ini belum aktif sampai ditinjau, digabungkan, binding Rate Limiting dikonfigurasi, dan Worker dideploy.
