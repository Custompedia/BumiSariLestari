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
dan tombol **Lihat dulu** membukanya.

## Data awal

`npm run seed` memindahkan isi bawaan website (daftar berkasnya di README root, "Mengubah konten") ke CMS dalam keadaan
tayang: 25 produk dengan urutannya, 7 dokumen halaman, dan 59 foto. Tampilan website tidak berubah.

| Perintah | Yang dilakukan |
| --- | --- |
| `npm run seed` | Mengisi database dan bucket lokal |
| `npm run seed -- --dry-run` | Hanya memeriksa konten dan menghitung isi database; tidak menulis apa pun |
| `npm run seed -- --reset` | **Menghapus** semua konten dan foto lokal, lalu mengisi ulang. Akun tidak disentuh. Hanya lokal |
| `npm run seed -- --remote` | Mengisi database dan bucket di Cloudflare |
| `npm run photo -- <slug> cutout <berkas> --remote` | Mengganti satu foto produk langsung di website (`photo`, `cutout`, atau `wide`), juga di halaman lain yang memakai foto yang sama; isi lain dan draft staf tidak berubah |

Skrip hanya mengisi bagian yang masih kosong: produk kalau belum ada produk sama sekali, dan halaman yang belum pernah
disimpan. Yang sudah ada tidak ditimpa. Kalau ada isi yang tidak lolos syarat Publish, tidak ada yang ditulis.

## Aturan login

- Masuk dengan username dan password; tidak ada pendaftaran, semua akun dibuat admin.
- **5 kali salah password → akun terkunci.** Admin membuka kunci atau mereset password dari menu ⋯ di halaman
  Pengguna. Reset password juga mengeluarkan akun itu dari semua perangkat.
- Peran **Admin**: konten + kelola pengguna. **Editor**: konten saja. Admin aktif terakhir tidak bisa diturunkan atau dihapus.
- Password minimal 8 karakter, disimpan sebagai hash PBKDF2-SHA256; sesi berlaku 14 hari (cookie HttpOnly, Secure, SameSite=Strict).

## Tampilan untuk staf

- **Mulai** berisi tugas, bukan statistik: Ubah harga, Ganti foto produk, dan seterusnya (`src/pages/Overview.tsx`). Tugas
  produk (`src/lib/tasks.ts`) membuka daftar produk dengan pertanyaan di atasnya, lalu produknya terbuka di isian itu
  (`?isi=<isian>`). Di bawahnya ada yang belum ditayangkan dan data yang belum diisi, dihitung dari isi database.
- **Halaman** dibuka sebagai gambar bagian-bagiannya, lalu satu bagian saja yang diedit (`/pages/about/peta`). Nama dan
  isinya dari `cms/pages.ts`; isian bertanda `rare` dilipat di bawah "Jarang diubah".
- Gambarnya di `public/sections/`, difoto dari website dengan `npm run shots` di folder utama (setelah
  `npm run build && npm start -- -p 3100`). Ulangi kalau tampilan sebuah bagian berubah jauh, misalnya
  `npm run shots -- about`. Bagian baru perlu satu baris di `scripts/section-shots.config.mjs`.
- **Bahasa layar:** Tayangkan ke website (publish), Lihat dulu (preview), Sembunyikan (take down), Tempat sampah (trash),
  Belum tayang (draft). Pakai kata yang sama di teks baru.

## Produk

- **Simpan → Tayangkan → Sembunyikan → Tempat sampah.** Simpan tidak mengubah website. Mengedit produk yang tayang baru berlaku
  setelah ditayangkan lagi. Sembunyikan tidak menghapus. Isi tempat sampah bisa dikembalikan; hapus permanen hanya dari sana.
- **Dua bahasa wajib.** Tayangkan ditolak selama ada isian wajib yang kosong. Panel Status menampilkan daftarnya; klik satu
  baris untuk langsung ke isiannya.
- **Alamat terkunci** setelah pertama kali di-publish, supaya link yang sudah dibagikan tidak rusak.
- **Tiga foto, semua opsional**: utama (kartu dan halaman detail), tanpa latar (kartu halaman Produk, truk di Kontak), dan
  besar (Beranda dan halaman detail). Tanpa foto, produk tampil di tabel halaman Produk.
- **Tampil di Beranda** butuh foto utama. **Produk unggulan** tampil lebih dulu di kategorinya, dan masuk roda produk unggulan
  kalau punya foto tanpa latar.
- **Label "Menunggu konfirmasi"** bisa dimatikan per produk setelah datanya pasti.
- **Urutan** langsung berlaku di website saat disimpan, tanpa ditayangkan.
- **Lihat dulu** membuat link pratinjau yang berlaku 1 jam.

## Halaman, Sertifikat, dan Kontak & katalog

- Menu **Halaman** berisi Beranda, Tentang Kami, Daftar Produk, Berita, dan Kontak: teks dua bahasa, foto dengan titik
  fokusnya, serta judul dan ringkasan untuk Google. Angka perusahaan dan negara di peta ada di Tentang Kami.
- **Sertifikat**: nama, PDF yang bisa diunduh (boleh kosong), dan label "Menunggu konfirmasi" per sertifikat. Paling banyak 12.
- **Kontak & katalog** dipakai semua halaman: WhatsApp, email, Instagram, alamat, PDF katalog, nama menu, teks tombol, dan
  footer. Nomor `08…` dan tautan Instagram dirapikan otomatis saat disimpan.
- Semuanya memakai **Simpan → Lihat dulu → Tayangkan** seperti produk, tetapi tidak bisa disembunyikan atau dibuang.
- Animasi, video, dan susunan section tetap diatur di kode.
- Isian baru cukup ditambahkan di `cms/pages.ts` (form dan syarat Publish ikut), di
  `src/features/cms/builtin-pages.ts` (isi bawaannya), lalu dibaca komponen website lewat `getPageContent()`.

## Terjemahan, versi sebelumnya, dan peran

- **Terjemahkan otomatis** muncul di baris bahasa kalau ada teks Inggris yang kosong, atau yang Indonesianya saja berubah
  sejak terakhir tayang (`cms/translation.ts`). Hasilnya hanya mengisi form; orang tetap membaca dan menayangkannya. Mesinnya
  Workers AI (`worker/translate.ts`), gratis sampai 10.000 neuron per hari untuk satu akun Cloudflare; sekali pakai sekitar 15
  sampai 60. Nama produk mengikuti nama Inggris di katalog. Teks yang kepanjangan atau kehilangan `{kata}` dilewati.
- Di `npm run dev` terjemahan mati supaya tidak menunggu Cloudflare. Nyalakan dengan `AI=1 npm run dev` (perlu `wrangler login`).
- **Versi sebelumnya**: setiap Tayangkan menyimpan isinya di tabel `versions`, 20 terakhir per produk dan halaman
  (`worker/versions.ts`). "Pakai versi ini" hanya mengisi form. Foto versi lama tidak ikut dibersihkan otomatis.
- **Hanya Admin** yang bisa menghapus permanen, mengelola pengguna, dan mengubah bagian bertanda `adminOnly` di `cms/pages.ts`:
  menu, tombol, footer, dan tampilan di Google. Staf tidak melihatnya, dan Worker mengabaikan perubahannya.

## Foto

Foto diperkecil di browser sebelum diunggah (WebP + file asli), jadi tidak perlu Cloudflare Images. Foto yang masih dipakai
(termasuk oleh produk di tempat sampah dan halaman) tidak bisa dihapus. Foto yang 7 hari tidak dipakai dihapus otomatis tiap Senin.

## Di Cloudflare

Dashboard: **https://admin.bumisarilestari.com** (Worker `bsl-admin`, hanya di alamat ini). Tiga database D1 dan dua bucket R2
sudah dibuat dan diisi data awal; ID-nya ada di `admin/wrangler.jsonc`. Website memakai `CONTENT_DB`, `MEDIA_DB`, dan `MEDIA`
yang sama lewat `wrangler.jsonc` di root repo. Tanpa kedua blok itu, website memakai isi bawaan di `src/`.

Akun Admin baru langsung dari komputer (setelah `npx wrangler login`): `npm run create-admin -- --remote`.

Deploy dari komputer: `npm run deploy`. Log wrangler menampilkan ID `00000000-…` di daftar binding; itu
`preview_database_id`, yang terpasang tetap database asli.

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

Alamat website ada di `PUBLIC_SITE_URL` (`wrangler.jsonc`) dan `PUBLIC_SITE` (`src/layout/Shell.tsx`). Alamat dashboard yang
boleh membuka Preview ada di `next.config.ts` (`adminOrigins`), atau `CMS_ADMIN_ORIGIN` di Build variables `bsl-web`.

## Pemeriksaan

```sh
npm test          # Worker asli di SQLite memori + bucket memori; tidak menyentuh .wrangler atau Cloudflare
npm run build     # type-check + build dashboard
```
