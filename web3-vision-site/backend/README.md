# WEB3 VISION — Airdrop Campaign API

Backend scaffold untuk menerima pengajuan kampanye dari Airdrop Live Hub dan meninjaunya melalui endpoint admin. Ini **belum aktif/deployed** sampai D1 dan Worker dipasang di akun Cloudflare.

## Isolasi & prasyarat
- Buat **database D1 khusus WEB3 VISION**. Jangan gunakan database LDV Finance yang sudah ada.
- Buat Worker baru, misalnya `web3-vision-airdrop-api`.
- Binding D1 pada Worker: variable name `WEB3_DB`, pilih database khusus tersebut.
- Tambahkan Worker secret bernama `ADMIN_TOKEN` (token acak panjang, minimal 32 karakter). Jangan commit token ke GitHub atau masukkan ke file HTML.
- Worker membatasi CORS ke `https://SET-WEB3-DOMAIN-BEFORE-DEPLOY.invalid`.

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

## API
- `GET /api/health` — status layanan.
- `POST /api/submissions` — kiriman publik, wajib nama proyek, URL website resmi, URL pengumuman resmi, dan persyaratan.
- `GET /api/admin/submissions` — daftar kiriman, wajib header `Authorization: Bearer <ADMIN_TOKEN>`.
- `GET /api/admin/submissions?status=pending` — filter status.
- `PATCH /api/admin/submissions` — ubah status menjadi `pending|reviewing|approved|rejected`, wajib token admin.

## Pengamanan sebelum dibuka untuk publik
1. Aktifkan Cloudflare rate limiting/WAF untuk `POST /api/submissions` (misalnya batas awal 5 request per IP per 10 menit, sesuaikan setelah pemantauan).
2. Jangan pernah meminta seed phrase, private key, OTP, atau password wallet.
3. Admin token hanya dimasukkan melalui pengaturan secret Worker; jangan taruh di repo, URL, atau localStorage.
4. Persetujuan admin belum otomatis menerbitkan kampanye. Publikasi tetap harus melalui verifikasi manual sumber resmi, syarat, wilayah, biaya, dan tenggat.
5. Periksa backup D1 dan kebijakan retensi data sebelum produksi.

## Status migrasi mandiri\nSalinan ini adalah draft untuk WEB3 VISION. Origin CORS masih placeholder `.invalid`; jangan deploy atau hubungkan form sebelum domain final dipilih, origin diubah, D1 khusus dibuat, secret ADMIN_TOKEN dipasang, dan rate limiting Cloudflare aktif.\n\n## Status saat ini
File ini adalah fondasi backend. Worker belum dipasang ke akun Cloudflare dan form publik belum diarahkan ke API. Airdrop Live Hub yang sekarang tetap berjalan dengan penyimpanan draft lokal sampai integrasi backend selesai.
