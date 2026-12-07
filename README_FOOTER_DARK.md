# CARAKA — Dark Footer Patch

Patch ini hanya mengubah tampilan footer dari latar putih menjadi Deep Teal `#0C3846`.

## File
- `src/components/SiteFooter.tsx` — mengganti struktur kelas footer dengan gaya dark, teks terang, border transparan, dan hover Warm Cream.
- `public/images/caraka-logo-footer-white.png` — variasi logo untuk latar gelap; warna cyan dan aksen kuning tetap dipertahankan.

## Cara menerapkan
1. Cadangkan `src/components/SiteFooter.tsx` dan folder `public/images`.
2. Salin `src/components/SiteFooter.tsx` dari patch ke lokasi yang sama di proyek CARAKA.
3. Salin `public/images/caraka-logo-footer-white.png` ke folder `public/images` proyek CARAKA.
4. Tidak perlu mengubah `globals.css`, database, autentikasi, atau konfigurasi Next.js.
5. Muat ulang halaman dan periksa footer pada desktop serta mobile.

Patch mempertahankan link FAQ, Tentang Kami, Aktivitas, serta placeholder kontak dari `src/data/siteContacts.ts`.
