# BSL CMS (bsl-admin)

Dashboard untuk mengelola konten website PT Bumi Sari Lestari. Kerangkanya diadaptasi dari admin Sajiwa.
Konten disimpan di Cloudflare **D1**, foto di **R2**.

Yang sudah ada: login, pengguna, media, dan produk (tahap 1); halaman, sertifikat, serta kontak & footer (tahap 2).
Menyusul: artikel dan Artikel Flow (tahap 3).

## Arsitektur

| Bagian | Isi |
| --- | --- |
| Worker `bsl-admin` (folder ini) | Dashboard (React + Kumo UI) + API `/api/*` + `/media/*` |
| Worker `bsl-web` (root repo) | Website; hanya membaca konten tayang dan `/media/*` |
| `cms/` (root repo) | Bentuk konten, syarat Publish, dan pengirim foto. Dipakai bersama oleh kedua Worker |
| D1 `bsl-auth` | Akun dan sesi login (tidak pernah dibaca website) |
| D1 `bsl-content` | Produk dan urutannya, tujuh dokumen halaman (tabel `pages`), masing-masing draft + versi tayang; link preview |
| D1 `bsl-media` | Data foto (ukuran, warna, ukuran tersedia) |
| R2 `bsl-media` | Foto WebP 640 / 1080 / 1600 / 2400 (`media/{id}-{lebar}.webp`) dan PDF |
| R2 `bsl-originals` | File asli upload (privat) |

## Menjalankan di laptop

```sh
npm install                   # di root repo: skrip data awal memakai paket pengolah foto dari sana
cd admin
npm install
npm run db:migrate:local      # sekali: buat tabel di D1 lokal (../.wrangler/state, dipakai bersama website)
npm run create-admin          # sekali: buat akun Admin pertama (username, nama, password ditanyakan)
npm run seed                  # sekali: isi dengan produk dan halaman yang sekarang tampil di website
npm run dev                   # dashboard di http://localhost:5174
```

Tidak ada akun bawaan dan tidak ada password di repo. Akun berikutnya dibuat dari menu **Pengguna**.
Jalankan juga `npm run dev` di root repo (terminal lain): website di http://localhost:3000 membaca database lokal yang sama,
dan tombol **Preview** membukanya.

## Data awal

`npm run seed` memindahkan isi bawaan website (daftar berkasnya di README root, "Mengubah konten") ke CMS dalam keadaan
tayang: 25 produk dengan urutannya, 7 dokumen halaman, dan 59 foto. Tampilan website tidak berubah.

| Perintah | Yang dilakukan |
| --- | --- |
| `npm run seed` | Mengisi database dan bucket lokal |
| `npm run seed -- --dry-run` | Hanya memeriksa konten dan menghitung isi database; tidak menulis apa pun |
| `npm run seed -- --reset` | **Menghapus** semua konten dan foto lokal, lalu mengisi ulang. Akun tidak disentuh. Hanya lokal |
| `npm run seed -- --remote` | Mengisi database dan bucket di Cloudflare |

Skrip hanya mengisi bagian yang masih kosong: produk kalau belum ada produk sama sekali, dan halaman yang belum pernah
disimpan. Yang sudah ada tidak ditimpa. Kalau ada isi yang tidak lolos syarat Publish, tidak ada yang ditulis.

## Aturan login

- Masuk dengan username dan password; tidak ada pendaftaran, semua akun dibuat admin.
- **5 kali salah password → akun terkunci.** Admin membuka kunci atau mereset password dari menu ⋯ di halaman
  Pengguna. Reset password juga mengeluarkan akun itu dari semua perangkat.
- Peran **Admin**: konten + kelola pengguna. **Editor**: konten saja. Admin aktif terakhir tidak bisa diturunkan atau dihapus.
- Password minimal 8 karakter, disimpan sebagai hash PBKDF2-SHA256; sesi berlaku 14 hari (cookie HttpOnly, Secure, SameSite=Strict).

## Produk

- **Draft → Publish → Turunkan → Trash.** Simpan draft tidak mengubah website. Mengedit produk yang tayang baru berlaku
  setelah di-publish lagi. Turunkan menyembunyikan tanpa menghapus. Trash bisa dipulihkan; hapus permanen hanya dari Trash.
- **Dua bahasa wajib.** Publish ditolak selama ada isian wajib yang kosong. Panel Publikasi menampilkan daftarnya; klik satu
  baris untuk langsung ke isiannya.
- **Alamat terkunci** setelah pertama kali di-publish, supaya link yang sudah dibagikan tidak rusak.
- **Tiga foto, semua opsional**: utama (kartu dan halaman detail), tanpa latar (kartu halaman Produk, truk di Kontak), dan
  besar (Beranda dan halaman detail). Tanpa foto, produk tampil di tabel halaman Produk.
- **Tampil di Beranda** butuh foto utama. **Prioritas 1** tampil lebih dulu di kategorinya, dan masuk roda produk unggulan
  kalau punya foto tanpa latar.
- **Label "Menunggu konfirmasi"** bisa dimatikan per produk setelah datanya pasti.
- **Urutan** langsung berlaku di website saat disimpan, tanpa Publish.
- **Preview** membuat link pratinjau draft yang berlaku 1 jam.

## Halaman, Sertifikat, dan Kontak & Footer

- Menu **Halaman** berisi Beranda, Tentang Kami, Daftar Produk, Berita, dan Kontak: teks dua bahasa, foto dengan titik
  fokusnya, serta judul dan ringkasan untuk Google. Angka perusahaan dan negara di peta ada di Tentang Kami.
- **Sertifikat**: nama, PDF yang bisa diunduh (boleh kosong), dan label "Menunggu konfirmasi" per sertifikat. Paling banyak 12.
- **Kontak & Footer** dipakai semua halaman: WhatsApp, email, Instagram, alamat, PDF katalog, nama menu, teks tombol, dan
  footer. Nomor `08…` dan tautan Instagram dirapikan otomatis saat disimpan.
- Semuanya memakai **Simpan draft → Preview → Publish** seperti produk, tetapi tidak bisa diturunkan atau dibuang.
- Animasi, video, dan susunan section tetap diatur di kode.
- Isian baru cukup ditambahkan di `cms/pages.ts` (form dan syarat Publish ikut), di
  `src/features/cms/builtin-pages.ts` (isi bawaannya), lalu dibaca komponen website lewat `getPageContent()`.

## Foto

Foto diperkecil di browser sebelum diunggah (WebP + file asli), jadi tidak perlu Cloudflare Images. Foto yang masih dipakai
(termasuk oleh produk di Trash dan halaman) tidak bisa dihapus. Foto yang 7 hari tidak dipakai dihapus otomatis tiap Senin.

## Naik ke Cloudflare

Sekali saja, berurutan, di folder `admin/`:

1. `npx wrangler login`
2. Buat database dan bucket:
   ```sh
   npx wrangler d1 create bsl-auth
   npx wrangler d1 create bsl-content
   npx wrangler d1 create bsl-media
   npx wrangler r2 bucket create bsl-media
   npx wrangler r2 bucket create bsl-originals
   ```
3. Ganti ketiga `TODO-…` di `admin/wrangler.jsonc` dengan `database_id` yang ditampilkan. `preview_database_id` biarkan.
4. `npm run db:migrate:remote`, `npm run create-admin -- --remote`, lalu `npm run seed -- --remote`.
5. `npm run deploy`, buka `https://bsl-admin.hello-aaf.workers.dev`, dan coba masuk.
6. Baru sambungkan website: di `wrangler.jsonc` root repo, salin `d1_databases` (`CONTENT_DB` dan `MEDIA_DB`) dan `r2_buckets`
   (`MEDIA`) dari blok `env.local` ke tingkat teratas dengan `database_id` asli, lalu push.

Deploy otomatis (Workers Builds, dasbor > Workers & Pages > `bsl-admin` > Settings > Build):

| Setelan | Nilai |
| --- | --- |
| Git repository | `Custompedia/BumiSariLestari`, branch `main` |
| Root directory | `admin` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Build watch paths | Include `admin/*`, `cms/*` |

Di `bsl-web`, isi Build watch paths > Exclude dengan `admin/*` supaya perubahan admin saja tidak membangun ulang website.
Kalau `migrations/` berubah, jalankan `npm run db:migrate:remote` **sebelum** push kode yang memakainya:
website yang membaca tabel yang belum ada akan terus menampilkan isi terakhir.

Setelah domain asli dipasang, ganti alamat website di `PUBLIC_SITE_URL` (`wrangler.jsonc`) dan `PUBLIC_SITE`
(`src/layout/Shell.tsx`). Kalau alamat dashboard juga berubah, isi `CMS_ADMIN_ORIGIN` di Build variables `bsl-web` supaya
Preview tetap bisa dibuka di dalam dashboard.

## Pemeriksaan

```sh
npm test          # Worker asli di SQLite memori + bucket memori; tidak menyentuh .wrangler atau Cloudflare
npm run build     # type-check + build dashboard
```
