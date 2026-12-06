# CARAKA Stage 8: Registrasi, Login, dan Profil Siswa

Paket ini menambahkan autentikasi akun dan profil siswa berbasis Supabase tanpa mengubah isi utama beranda CARAKA. Halaman beranda, Tentang, dan daftar aktivitas tetap dapat dilihat tanpa login. Halaman permainan pada `/aktivitas/knowledge`, `/aktivitas/creativity`, dan `/aktivitas/self-expression` hanya dapat dibuka setelah pengguna masuk dan memiliki profil siswa yang valid.

## Perubahan utama

1. Menambahkan halaman `/daftar`, `/masuk`, dan `/profil`.
2. Pendaftaran meminta nama panggilan siswa, kelas 3-6, email orang tua/wali, dan kata sandi.
3. Profil disimpan pada tabel `student_profiles` di Supabase. Kelas profil menjadi sumber kelas untuk ketiga aktivitas.
4. Akses halaman permainan diperiksa pada Server Component, sehingga mengetik URL aktivitas secara langsung tetap memerlukan autentikasi.
5. Setelah login, pengguna diarahkan kembali ke aktivitas yang sebelumnya dipilih.
6. Bank soal Knowledge kini disaring berdasarkan metadata kelas pada profil.
7. Data riwayat dan profil adaptasi lokal diberi namespace berdasarkan ID pengguna agar tidak tercampur ketika beberapa akun memakai browser yang sama.
8. Riwayat pada halaman daftar aktivitas hanya tampil ketika ada akun yang masuk.

## 1. Pasang dependensi

Jalankan dari direktori utama proyek:

```bash
npm install @supabase/ssr @supabase/supabase-js
```

## 2. Siapkan variabel lingkungan

Salin `.env.local.example` menjadi `.env.local`, kemudian isi URL proyek dan publishable key dari Supabase Dashboard > Project Settings > API.

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

Proyek lama yang masih menggunakan anon key dapat memakai `NEXT_PUBLIC_SUPABASE_ANON_KEY`, tetapi gunakan publishable key untuk konfigurasi baru. Jangan pernah menaruh `service_role` key pada variabel `NEXT_PUBLIC_*` atau kode browser.

## 3. Buat tabel dan kebijakan akses

Buka Supabase Dashboard > SQL Editor, lalu jalankan seluruh isi `supabase/schema.sql`. Skrip membuat tabel profil, mengaktifkan Row Level Security, menerapkan kebijakan agar akun hanya dapat membaca dan mengubah profil miliknya sendiri, serta menambahkan trigger pembentukan profil dari metadata pendaftaran.

## 4. Atur URL autentikasi

Pada Supabase Dashboard > Authentication > URL Configuration:

- Site URL untuk pengembangan: `http://localhost:3000`
- Tambahkan Redirect URL: `http://localhost:3000/auth/callback`
- Tambahkan URL callback domain produksi ketika aplikasi sudah dideploy.

Apabila konfirmasi email diaktifkan, pengguna harus membuka tautan verifikasi yang dikirim ke email orang tua/wali. Setelah verifikasi, callback mengembalikan pengguna ke halaman aktivitas yang dipilih.

## 5. Terapkan patch dan jalankan

Salin isi folder `src` dalam paket ini ke folder `src` proyek CARAKA dengan mempertahankan struktur folder, lalu izinkan file yang sama ditimpa. Salin `.env.local.example` hanya sebagai referensi; file rahasia aktual tetap dibuat sendiri sebagai `.env.local`.

Jalankan:

```bash
npm run dev
```

## 6. Skenario uji manual

1. Buka beranda tanpa login. Konten beranda harus tetap dapat dilihat.
2. Buka daftar aktivitas dan pilih Knowledge. Aplikasi harus mengarahkan pengguna ke `/masuk`.
3. Dari halaman masuk, pilih daftar. Buat akun menggunakan email orang tua/wali dan kelas siswa.
4. Verifikasi email jika fitur konfirmasi email diaktifkan, kemudian masuk.
5. Pengguna harus kembali ke aktivitas yang sebelumnya dipilih.
6. Pastikan kelas siswa muncul pada halaman aktivitas dan tidak ada lagi pilihan kelas terpisah di Creativity maupun Self-Expression.
7. Uji Knowledge dengan akun kelas berbeda. Soal yang tersedia harus berasal dari metadata kelas akun tersebut.
8. Masuk dengan dua akun berbeda pada browser yang sama. Riwayat dan profil adaptasi lokal harus menggunakan namespace berbeda.
9. Tempel langsung URL salah satu halaman permainan pada jendela privat. Pengguna yang belum login harus diarahkan ke halaman masuk.

## Catatan bank soal setelah penyaringan kelas

Bank Knowledge saat ini belum seimbang antarjenjang. Kelas 3 memiliki 70 soal secara keseluruhan, sedangkan kelas 4 memiliki 490, kelas 5 memiliki 523, dan kelas 6 memiliki 417. Secara khusus, kategori Sejarah kelas 3 hanya memiliki 6 soal; sesi pada kombinasi tersebut akan berisi 6 soal karena jumlah sesi mengikuti jumlah soal yang tersedia, bukan mengambil soal dari kelas lain. Penambahan konten untuk kelas 3 perlu menjadi tindak lanjut audit konten, bukan diatasi dengan mencampurkan soal lintas kelas.

## Batasan yang masih berlaku

Autentikasi dan profil siswa disimpan pada Supabase. Riwayat aktivitas, sesi Creativity/Self-Expression, dan profil adaptasi masih disimpan pada `localStorage`, tetapi key-nya dipisahkan berdasarkan ID akun. Artinya, riwayat pada browser/perangkat lain belum tersinkronisasi. Sinkronisasi data pembelajaran ke database dan kebijakan retensi/penghapusan data tetap menjadi pekerjaan Stage 8.3.

Pendaftaran pada versi ini menggunakan email orang tua/wali sebagai kredensial akun. Nama dan kelas pada profil adalah data siswa. Rancangan ini menghindari permintaan email pribadi siswa sekolah dasar, tetapi penggunaan pada implementasi nyata tetap perlu disertai persetujuan dan pendampingan orang tua/wali.

Versi ini menerapkan satu akun untuk satu profil siswa. Jika satu orang tua/wali mendampingi lebih dari satu siswa, setiap siswa memerlukan akun terpisah pada versi ini. Model relasi satu orang tua/wali ke beberapa profil siswa belum termasuk dalam patch ini.

## Catatan kompatibilitas

Key `localStorage` lama tanpa namespace akun tidak dipindahkan otomatis ke akun baru karena pemilik data lama tidak dapat dibuktikan. Data lama tetap berada di browser, tetapi tidak ditampilkan pada profil akun terdaftar. Keputusan ini menghindari riwayat satu pengguna terbaca oleh pengguna lain pada perangkat bersama.
