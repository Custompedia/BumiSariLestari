# PT Bumi Sari Lestari — Website

Website company profile **PT Bumi Sari Lestari (BSL)**, eksportir buah tropis, sayuran, dan umbi dari Jawa Tengah.
Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS v4, GSAP + Lenis untuk animasi dan scroll.
Dua bahasa: `/en` (utama) dan `/id`.

> Versi Next.js di proyek ini punya perubahan dari versi lama. Baca `AGENTS.md` dan dokumentasi di
> `node_modules/next/dist/docs/` sebelum mengubah kode.

## Menjalankan

Butuh Node.js 22 (`.node-version`).

```bash
npm install
cp .env.example .env.local   # opsional, lihat "Environment"
npm run dev                  # http://localhost:3000
```

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Server pengembangan |
| `npm run build` | Build produksi ke `.next` |
| `npm run start` | Menjalankan hasil build produksi |
| `npm run lint` | ESLint |
| `npm run typecheck` | `next typegen` + `tsc --noEmit` |
| `npm test` | Unit test (Vitest) |
| `npm run images` | Varian WebP untuk semua foto di `public/img` (lihat "Foto dan video") |
| `npm run map` | Menggambar ulang peta dunia di halaman About |
| `npm run shots` | Memotret bagian-bagian website untuk admin (`admin/public/sections`), lewat server di port 3100 |
| `npm run check:routes` | Membuka semua halaman di 4 lebar layar dan mengecek error (lihat "Pengujian") |
| `npm run cf:build` | Build untuk Cloudflare (OpenNext) ke `.open-next` |
| `npm run cf:preview` | Build yang sama, dijalankan di komputer seperti di Cloudflare |
| `npm run cf:preview:cms` | Sama, tetapi membaca CMS lokal (lihat "CMS") |
| `npm run cf:deploy` | Build lalu deploy ke Cloudflare dari komputer (perlu `npx wrangler login` dulu) |

Untuk melihat build produksi tanpa mengganggu `npm run dev`, pakai folder keluaran terpisah (Git Bash):

```bash
NEXT_DIST_DIR=.next-prod npm run build
NEXT_DIST_DIR=.next-prod npm run start -- -p 3200   # http://localhost:3200
```

## Environment

Semua boleh kosong saat pengembangan. Nilai asli disimpan di `.env.local` dan di server, tidak pernah di Git.

| Variabel | Isi |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Alamat situs live tanpa `/` di akhir, untuk canonical, hreflang, dan gambar share. Kosong = alamat staging |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Opsional. Pengganti nomor WhatsApp di `site.ts`, format E.164 tanpa `+` |
| `CMS_ARTICLES_API_URL`, `CMS_ARTICLES_SITE_ID`, `CMS_ARTICLES_READ_KEY` | Koneksi berita ke Artikel Flow. Rahasia server: jangan diberi awalan `NEXT_PUBLIC_` |

Variabel `NEXT_PUBLIC_*` ditanam saat build, jadi perubahannya perlu build ulang.

## Arah desain

### Warna

Palet mengikuti logo BSL. Tokennya ada di `src/shared/styles/globals.css`.

| Token | Hex | Pemakaian |
| --- | --- | --- |
| `forest` / `forest-deep` | `#173A2A` / `#0F271C` | Judul, latar gelap |
| `leaf` / `leaf-soft` | `#3F9468` / `#DCEBDD` | Aksen hijau |
| `paper` / `paper-2` | `#F4F1E8` / `#E9E4D6` | Latar terang |
| `ink` / `muted` | `#14201A` / `#55625A` | Teks |
| `red` / `red-deep` | `#C2373D` / `#A12A30` | Tombol: hanya Request a Quote dan kirim penawaran. Selain itu tanda error dan aksen kecil (label, garis, pin peta) |
| `sun` | `#E9C04A` | Aksen kecil di latar gelap |

### Font

**Fraunces** (judul) dan **Manrope** (teks), keduanya SIL Open Font License. File subset latin disimpan di
`src/assets/fonts` dan dimuat lewat `next/font/local` (`src/shared/styles/fonts.ts`), jadi build tidak mengunduh font.

### Aturan tampilan

- Satu tempat per ajakan: Request a Quote hanya di tab merah tepi kanan (ponsel: bar bawah), Download Catalogue di header.
- Tombol melayang menyingkir selama blok bertanda `data-quote-avoid`, `data-actionbar-avoid`, atau `data-float-avoid`
  terlihat di layar (`src/shared/layout/useStepAside.ts`).

## Halaman

| Route | Isi |
| --- | --- |
| `/[lang]` | Hero → Who We Are → The Harvest → The Quality → How We Work → Latest News |
| `/[lang]/about` | Pembuka → tim → petani → proses kerja → kualitas dan sertifikat → peta pasar ekspor → tujuan perusahaan |
| `/[lang]/products` | Roda produk unggulan → indeks kategori → Fruits, Tubers, Vegetables |
| `/[lang]/products/[slug]` | Foto, ukuran, tabel kemasan, kalender panen, tombol tambah ke keranjang, produk lain |
| `/[lang]/news` | Artikel utama → cerita produk unggulan → satu artikel besar → artikel terbaru, dengan filter topik |
| `/[lang]/news/[slug]` | Isi artikel dan berita lain |
| `/[lang]/contact` | Form penawaran tiga langkah dengan gambar isometrik yang mengikuti isian → kontak langsung → foto gudang dan peta |

Alamat tanpa bahasa diarahkan ke `/en` oleh `src/proxy.ts`. URL yang tidak cocok dengan rute mana pun ditangani
`src/app/global-not-found.tsx`.

## Struktur

Folder disusun per fitur (*feature-based*):

```text
src/
├─ app/                 rute tipis: hanya memanggil komponen halaman dari fitur
├─ features/
│  ├─ home/             section halaman depan
│  ├─ about/            halaman About dan angka perusahaan
│  ├─ products/         data produk, halaman Products dan detailnya
│  ├─ news/             halaman News, artikel contoh, pembaca Artikel Flow
│  ├─ contact/          halaman Contact dan gambar isometrik
│  ├─ inquiry/          form Request a Quote (modal dan tiga langkah)
│  ├─ cart/             keranjang di browser pengunjung
│  ├─ export-process/   tahap How We Work
│  ├─ quality/          sertifikat dan angka mutu
│  ├─ markets/          pasar ekspor dan peta dunia
│  ├─ not-found/        halaman 404
│  └─ shell/            PageShell: header, footer, tombol melayang, modal form
├─ shared/              UI dasar, layout, motion, i18n, SEO, config
├─ assets/fonts/
└─ proxy.ts
admin/                  dashboard CMS, Worker sendiri (admin/README.md)
cms/                    bentuk konten yang dipakai website dan dashboard
public/                 foto, video, logo yang tampil di situs
scripts/                varian foto, peta, cek halaman
worker.mjs              pintu masuk Worker Cloudflare (lihat "Deploy")
```

Aturannya:

- `index.ts` adalah pintu publik sebuah fitur. Fitur lain dan `src/app` mengimpor dari `@/features/<fitur>`.
  Beberapa berkas mengimpor langsung ke dalam fitur lain, misalnya `inquiry` ke `@/features/products/lib/queries`
  untuk mencegah impor melingkar.
- `shared` tidak pernah mengimpor dari `features`.
- Markup section ada di Server Component (`Nama.tsx`), animasinya di file klien di sebelahnya (`Nama.motion.tsx`).

## Animasi

- `scoped()` (`src/shared/motion/scoped.tsx`) membungkus animasi satu section dan membersihkannya saat pindah halaman.
  Setup dijalankan berurutan lewat `queue.ts`, satu section per task, supaya halaman tidak macet saat dimuat.
- Loader (`src/shared/layout/Loader.tsx`) tampil saat situs dibuka dan saat pindah ke Home atau halaman menu. Section
  teratas memakai `{ immediate: true }` dan menunggu loader terangkat.
- `MotionFlag` memasang kelas `motion` di `<html>` sebelum halaman digambar. Pengunjung dengan *reduce motion* tidak
  mendapat kelas itu, sehingga melihat halaman biasa tanpa animasi.
- Adegan yang tertahan saat scroll memakai CSS `position: sticky`, bukan `pin` dari ScrollTrigger.
- Hal yang membuat scroll tersendat dan perlu dihindari: gradien CSS besar, `clip-path` membulat selebar layar, dan foto
  bergerak di bingkai bulat tanpa `will-change: transform`.

## Request a Quote dan keranjang

1. Di halaman produk, pengunjung memilih jumlah dan satuan lalu menambahkannya ke keranjang. Isinya disimpan di
   `localStorage` (kunci `bsl-cart`), tanpa akun, harga, atau pembayaran.
2. Form memakai isi keranjang itu, baik di modal (semua halaman, juga lewat alamat berakhiran `#inquiry`) maupun di
   Contact. Logika keduanya sama: `src/features/inquiry/components/useInquiry.ts`.
3. Isian divalidasi di `lib/schema.ts`, lalu WhatsApp terbuka dengan pesan dari `lib/whatsapp-message.ts`.

Keranjang tidak dikosongkan otomatis, karena pengunjung masih harus menekan kirim di WhatsApp.

## CMS

Dashboard ada di `admin/` ([admin/README.md](admin/README.md)), dengan database dan pustaka foto di Cloudflare D1 dan R2.
Yang dikelola di sana: produk, teks dan foto semua halaman, sertifikat, serta kontak & footer. Artikel menyusul. Animasi,
video, dan susunan section tetap di kode.

- Website membaca CMS kalau `wrangler.jsonc` punya database `CONTENT_DB`. Database Cloudflare belum dibuat, jadi `CONTENT_DB`
  baru ada di blok `env.local`. Staging masih memakai isi bawaan di kode dan halamannya statis.
- `npm run dev` memakai database lokal yang sama dengan dashboard. Bagian yang belum di-publish memakai isi bawaan.
- Dengan CMS, halaman dirender tiap kunjungan, tetapi database hanya dibaca penuh setelah ada Publish. Kalau database
  bermasalah, website menampilkan isi terakhir.
- Pembacanya `src/shared/cms/`, pengubah produk ke bentuk website `src/features/products/lib/content.ts`.
- Isian tiap halaman (label, batas huruf, foto, sertifikat, negara) didaftarkan di `cms/pages.ts`; form dashboard dan syarat
  Publish mengikuti daftar itu. Isi bawaannya disusun `src/features/cms/builtin-pages.ts` dari berkas di bawah ini.

## Mengubah konten

Setelah CMS tersambung, ubah semuanya di dashboard. Berkas berikut adalah isi bawaannya: yang tampil tanpa CMS, dan yang
dipindahkan `npm run seed`.

| Konten | Lokasi |
| --- | --- |
| Teks antarmuka | `src/shared/i18n/dictionaries/{en,id}.json`. Kunci dan `{template}` harus sama di kedua bahasa (dicek test) |
| Kontak, domain, titik peta, PDF katalog | `src/shared/config/site.ts` |
| Foto halaman | `src/shared/config/photos.ts` |
| Produk | `src/features/products/data/products.ts` |
| Artikel contoh | `src/features/news/data/news.ts` |
| Tahun berdiri, angka perusahaan, prinsip | `src/features/about/data/` |
| Tahap How We Work | `src/features/export-process/data/stages.ts` |
| Sertifikat, angka mutu | `src/features/quality/data/` |
| Pasar ekspor | `src/features/markets/data/markets.ts` |

### Menambah produk tanpa CMS

1. Simpan foto di `public/img/products/<slug>.jpg`. Kalau ada, simpan juga foto tanpa latar di
   `public/img/cutouts/products/<slug>.png`.
2. Jalankan `npm run images`.
3. Tambahkan entri di `PRODUCTS`. Arti setiap kolom ada di `src/features/products/types.ts`. `slug` menjadi alamat
   halaman, jadi jangan diubah setelah situs tayang.

Kolom opsional: `image` (tanpa ini tampil gambar pengganti), `cutout`, `price` (tanpa ini tampil "Price on request"),
dan `grossWeightKg`. Contoh harga: `{ currency: "USD", incoterm: "FOB", min: 1.2, max: 1.5, unit: "kg" }`.

### Memasang katalog PDF tanpa CMS

Simpan di `public/docs/`, lalu isi `CATALOGUE_PDF`, misalnya `"/docs/bsl-catalogue.pdf"`. Selama nilainya `null`, tombol
Download Catalogue membuka WhatsApp dengan pesan minta katalog.

## Berita dari Artikel Flow

Home, `/news`, dan halaman artikel membaca artikel terbit dari Artikel Flow (Custompedia Tech) lewat Content API v2, di
server saja (`src/features/news/lib/artikel-flow.ts`). Tanpa ketiga variabel `CMS_ARTICLES_*`, yang tampil artikel contoh.

1. Di Tech: daftarkan situs BSL, verifikasi domain, lalu atur folder artikel `/id/news` dan `/en/news`.
2. Buat **Kunci akses website** (Pengaturan > Website & Google).
3. Isi ketiga variabel di `.env.local` dan di server.

Artikel baru muncul sekitar satu menit setelah terbit, saat halaman dibuka. Sebelum dihubungkan,
Cloudflare perlu penyimpanan cache untuk ISR (lihat "Deploy").

## Foto dan video

- Foto dipanggil lewat komponen `Img` (`src/shared/ui/Img.tsx`), yang membuat `srcset` dari varian statis. Tidak ada
  layanan optimasi gambar.
- Setelah menambah atau mengganti foto di `public/img`, jalankan `npm run images`. Skrip ini membuat WebP selebar 640,
  1080, 1600, dan 2400 px serta memperbarui `src/shared/ui/image-manifest.json`. Commit semua hasilnya.
- Warna semua foto disamakan dengan `python scripts/photo-look.py` (butuh numpy dan Pillow). Foto asli disimpan di
  `docs/foto-asli/` (tidak ikut git), hasilnya ditulis ke `public/img`. Foto baru: taruh di `docs/foto-asli/`, tambahkan
  satu baris di `PHOTOS` dalam skrip itu, jalankan skripnya, lalu `npm run images`. Foto yang diunggah lewat admin tidak
  melewati skrip ini.
- Isi `sizes` sesuai lebar foto yang benar-benar terlihat, supaya tidak buram dan tidak berlebihan.
- Video pendek ada di `public/video`, masing-masing dengan gambar poster bernama sama. Simpan video baru di
  folder itu juga: hanya `/video/*.mp4` yang dijawab per bagian (206), syarat Safari dan iPhone untuk memutarnya.

## Pengujian

```bash
npm run lint
npm run typecheck
npm test
npm run check:routes   # server harus sudah berjalan; butuh Google Chrome
```

`check:routes` membuka 14 halaman di lebar 375, 768, 1440, dan 1920 px, lalu gagal kalau ada error HTTP atau konsol,
halaman melebar ke samping, gambar rusak, atau `id` ganda. Screenshot disimpan di `output/screens`. Alamat, halaman, dan
lebarnya bisa diatur:

```bash
BASE_URL=http://localhost:3200 ROUTES=/en,/id/contact WIDTHS=375,1440 npm run check:routes
```

## Git

Remote `origin`: `https://github.com/Custompedia/BumiSariLestari.git`, branch `main`.

Yang sengaja tidak ikut (`.gitignore`):

- `docs/` dan `design/`: bahan mentah serta dokumen klien, spec, dan plan. Hanya ada di komputer, jadi simpan cadangannya.
- `node_modules/`, `.next*/`, `output/`: dibuat ulang otomatis.
- `.env*` selain `.env.example`: tempat kunci rahasia.

## Deploy

Staging berjalan di Cloudflare Workers dengan [OpenNext](https://opennext.js.org/cloudflare), sama seperti Sajiwa. Nama
Worker-nya `bsl-web`, alamatnya `https://bsl-web.hello-aaf.workers.dev`. Setelah repo dihubungkan, setiap push ke `main`
dibangun dan ditayangkan otomatis (Workers Builds). Setelannya di dasbor, Workers & Pages > `bsl-web` > Settings > Build:

| Setelan | Nilai |
|---|---|
| Git repository | `Custompedia/BumiSariLestari`, branch `main` |
| Build command | `npx opennextjs-cloudflare build` |
| Deploy command | `npx opennextjs-cloudflare deploy` |
| Non-production branch deploy command | `npx opennextjs-cloudflare upload` |
| Root directory | `/` |
| Build variables | Tidak wajib. Nomor WhatsApp dan email BSL sudah ada di `src/shared/config/site.ts` |

- Berkasnya: `wrangler.jsonc`, `open-next.config.ts`, `worker.mjs` (jawaban 206 untuk video), dan `public/_headers`
  (header keamanan dan cache file statis). Versi Node dikunci di `.node-version`.
- Nama Worker di dasbor harus sama dengan `name` di `wrangler.jsonc`.
- Variabel `NEXT_PUBLIC_*` dibaca saat build, jadi isi di **Build variables**, bukan di variabel Worker.
- Selama alamatnya `*.workers.dev`, semua halaman memakai `noindex`. Setelah domain asli dipasang, isi
  `NEXT_PUBLIC_SITE_URL` dengan domain itu lalu build ulang: `noindex` hilang dengan sendirinya.
- Jangan isi `NEXT_DIST_DIR` di Cloudflare: OpenNext membaca `.next`.
- Cache halaman saat ini hanya bisa dibaca. Sebelum Artikel Flow dihubungkan, ganti dengan cache R2 dan queue supaya
  berita baru bisa muncul ([panduan](https://opennext.js.org/cloudflare/caching)).
- Build menampilkan peringatan bahwa `proxy.ts` masih eksperimental di Cloudflare. Redirect bahasa sudah diuji di Worker;
  cek lagi saat menaikkan versi Next.js atau OpenNext.
- Rollback: Workers & Pages > `bsl-web` > Deployments, pilih versi sebelumnya > Rollback.

Isi yang masih menunggu konfirmasi client bisa dicari dengan:

```bash
git grep -nE "(placeholder|example): true" src
```
