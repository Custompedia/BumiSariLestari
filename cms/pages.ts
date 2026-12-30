import { collect, type Issue } from './checklist'
import { CENTER, tx, type FramedPhoto, type Tx } from './content'
import { COUNTRIES } from './countries'

/*
 * What an editor can change on each page, in one list: the dashboard draws its forms from it, the admin Worker checks
 * what is saved against it, and the website reads the values by the same names. To make another text editable, add it
 * here and to the built-in content (website: src/features/cms/builtin-pages.ts; a test compares the two).
 *
 * A text's path is its place in the website's dictionaries ("home.land.title") or, for texts kept with the website's
 * data, a name of its own ("stages.sorting.text"). Every path and key is used once across all pages, except inside
 * the same page's lists.
 */

export const PAGE_KEYS = ['home', 'about', 'products', 'news', 'contact', 'site', 'certificates'] as const
export type PageKey = (typeof PAGE_KEYS)[number]

/** An uploaded PDF: its media id ('' = none) and the name it was uploaded with. */
export interface FileRef {
  file: string
  name: string
}
export interface MarketEntry {
  /** a code from cms/countries.ts */
  code: string
  status: 'active' | 'target'
  /** the side of the pin its name is on */
  side: 'left' | 'right'
}
export interface CertificateEntry {
  name: Tx
  file: FileRef
  /** shows the "to be confirmed" label */
  unconfirmed: boolean
}

/** One page as it is saved: flat, the same shape for every page. */
export interface PageDoc {
  text: Record<string, Tx>
  photos: Record<string, FramedPhoto>
  /** values that are the same in both languages: numbers, phone, email */
  lines: Record<string, string>
  flags: Record<string, boolean>
  files: Record<string, FileRef>
  markets: MarketEntry[]
  certificates: CertificateEntry[]
}

// --- the fields ---------------------------------------------------------------------------------------------------

/** `rare`: seldom changed, so the dashboard keeps it folded away under the section's other fields. */
export interface TextField {
  rare?: boolean
  kind: 'text'
  key: string
  label: string
  max: number
  multiline?: boolean
  hint?: string
}
export interface PhotoField {
  kind: 'photo'
  key: string
  label: string
  /** the crop on the website, as a CSS aspect-ratio; '' = shown whole (a cut-out on a transparent background) */
  crop: string
  hint?: string
}
export type LineFormat = 'phone' | 'email' | 'account'
export interface LineField {
  kind: 'line'
  key: string
  label: string
  max: number
  format?: LineFormat
  prefix?: string
  placeholder?: string
  hint?: string
}
export interface FlagField {
  kind: 'flag'
  key: string
  label: string
  hint?: string
}
export interface FileField {
  kind: 'file'
  key: string
  label: string
  hint?: string
}
/** A list with a form of its own; its `key` is the list's name in PageDoc. */
export interface ListField {
  kind: 'list'
  key: 'markets' | 'certificates'
  label: string
  max: number
}
export type Field = TextField | PhotoField | LineField | FlagField | FileField | ListField
export interface FieldGroup {
  title: string
  fields: Field[]
}
export interface PageSection {
  /** its address in the dashboard, and the name of its picture there (admin/public/sections/<page>-<id>.webp, scripts/section-shots.mjs) */
  id: string
  title: string
  description?: string
  /** only an admin may change it: a mistake here shows on every page, or in Google */
  adminOnly?: boolean
  /** where on the website it shows */
  where?: string
  fields: (Field | FieldGroup)[]
}
export interface PageSpec {
  title: string
  description: string
  /** the page a preview opens, after /<lang>/ */
  path: string
  sections: PageSection[]
}

type TextOptions = Pick<TextField, 'multiline' | 'hint'>
const text = (key: string, label: string, max: number, o: TextOptions = {}): TextField => ({ kind: 'text', key, label, max, ...o })
const area = (key: string, label: string, max: number, hint?: string): TextField => ({ kind: 'text', key, label, max, multiline: true, ...(hint ? { hint } : {}) })
const photo = (key: string, label: string, crop: string, hint?: string): PhotoField => ({ kind: 'photo', key, label, crop, ...(hint ? { hint } : {}) })
const line = (key: string, label: string, max: number, o: Omit<LineField, 'kind' | 'key' | 'label' | 'max'> = {}): LineField => ({ kind: 'line', key, label, max, ...o })
const flag = (key: string, label = 'Tampilkan label “Menunggu konfirmasi”', hint?: string): FlagField => ({ kind: 'flag', key, label, ...(hint ? { hint } : {}) })
const group = (title: string, ...fields: Field[]): FieldGroup => ({ title, fields })

const rare = (f: TextField): TextField => ({ ...f, rare: true })

const LINES = 'Tekan Enter untuk pindah baris.'
const SMALL = 'Enter = baris baru. Kata di antara tanda ~ tampil kecil, contoh: ~dari~ petani.'
const ALT = 'Keterangan foto'
const ALT_HINT = 'Dibacakan untuk pengunjung tunanetra dan dibaca Google.'
const alt = (key: string, label = ALT) => rare(text(key, label, 200, { hint: ALT_HINT }))
const FULL = '16 / 9'
const SEO_TEXT = 'Tampil di hasil pencarian Google dan saat tautan dibagikan. Paling pas 120–155 karakter.'

const seo = (page: string, ...fields: Field[]): PageSection => ({
  id: 'google',
  adminOnly: true,
  title: 'Tampilan di Google',
  description: `Judul dan ringkasan halaman ${page} di hasil pencarian Google dan saat linknya dibagikan di WhatsApp.`,
  fields,
})

const principle = (id: string, name: string) => group(name, text(`principles.${id}.title`, 'Judul', 40), area(`principles.${id}.text`, 'Teks', 220), photo(`principles.${id}`, 'Foto', '4 / 3'))
const stage = (id: string, name: string) =>
  group(name, text(`stages.${id}.title`, 'Judul', 40), text(`home.journey.points.${id}`, 'Manfaat untuk buyer', 40, { hint: 'Tulisan besar di foto yang terbuka. Hanya di Beranda.' }), area(`stages.${id}.text`, 'Teks', 260), photo(`stages.${id}`, 'Foto', '16 / 10'), flag(`stages.${id}.unconfirmed`))
const step = (id: string, name: string) => group(name, text(`steps.${id}.title`, 'Judul', 60), area(`steps.${id}.text`, 'Teks', 240), photo(`steps.${id}`, 'Foto', '4 / 3'))
const figure = (id: string, name: string, note = true) =>
  group(name, line(`figures.${id}.value`, 'Angka', 12, { hint: 'Ditulis persis seperti ini, contoh: 120 t atau 250+.' }), text(`figures.${id}.label`, 'Label', 50), ...(note ? [text(`figures.${id}.note`, 'Catatan', 80)] : []), flag(`figures.${id}.unconfirmed`))
const category = (id: string, name: string, photos: string[], crop: string): PageSection => ({
  id,
  title: `Kategori ${name}`,
  fields: [
    text(`categories.${id}`, 'Nama kategori', 30, { hint: 'Dipakai juga di Beranda, di halaman detail produk, dan di form penawaran.' }),
    area(`categoryText.${id}`, 'Teks', 220),
    photo(`categories.${id}.cutout`, 'Foto tanpa latar', '', 'Tampil di samping nama kategori. PNG atau WebP transparan.'),
    ...photos.map((label, i) => group(label, photo(`categories.${id}.${i}`, 'Foto', crop), alt(`productsPage.photos.${id}.${i}`))),
  ],
})

// --- the pages ----------------------------------------------------------------------------------------------------

export const PAGES: Record<PageKey, PageSpec> = {
  home: {
    title: 'Beranda',
    description: 'Halaman pertama yang dibuka pengunjung.',
    path: '',
    sections: [
      {
        id: 'pembuka', title: 'Layar pembuka',
        description: 'Layar pertama yang dilihat pengunjung.',
        fields: [
          rare(text('home.land.kicker', 'Teks kecil di atas judul', 100)),
          text('home.land.title', 'Judul', 120),
          area('home.land.lede', 'Kalimat pembuka', 300),
          photo('home.hero', 'Foto', FULL, 'Satu layar penuh. Pakai foto selebar 2400 px atau lebih.'),
          alt('home.land.imageAlt'),
        ],
      },
      {
        id: 'siapa-kami', title: 'Siapa kami dan 4 prinsip',
        description: 'Buah dan foto kecil yang melayang di sekitar judul tidak bisa diubah dari sini.',
        fields: [
          rare(text('home.whoWeAre.kicker', 'Nomor dan nama bagian', 60)),
          area('home.whoWeAre.title', 'Judul', 120, SMALL),
          area('home.whoWeAre.body', 'Teks', 400),
          rare(text('home.whoWeAre.link', 'Tautan ke Tentang Kami', 40)),
          area('home.whoWeAre.principlesTitle', 'Judul empat prinsip', 80, LINES),
          area('home.whoWeAre.principlesLede', 'Teks empat prinsip', 200),
          principle('farmers', 'Prinsip 1'),
          principle('care', 'Prinsip 2'),
          principle('standards', 'Prinsip 3'),
          principle('reach', 'Prinsip 4'),
        ],
      },
      {
        id: 'hasil-panen', title: 'Hasil panen',
        description: 'Produk yang tampil di sini dipilih di menu Produk (“Tampil di Beranda”).',
        fields: [
          rare(text('home.harvest.kicker', 'Nomor dan nama bagian', 60)),
          area('home.harvest.title', 'Judul', 100, LINES),
          area('home.harvest.lede', 'Teks', 260),
          text('home.harvest.catalogueTitle', 'Judul kartu katalog', 50),
        ],
      },
      {
        id: 'mutu', title: 'Mutu dan pemeriksaan',
        fields: [
          rare(text('home.quality.kicker', 'Nomor dan nama bagian', 60)),
          area('home.quality.title', 'Judul besar', 40, LINES),
          group(
            'Foto pembuka 1',
            text('home.quality.checks.field.label', 'Label', 40),
            text('home.quality.checks.field.place', 'Tempat', 50),
            photo('home.quality.field', 'Foto', FULL),
            alt('home.quality.checks.field.alt'),
          ),
          group(
            'Foto pembuka 2',
            text('home.quality.checks.table.label', 'Label', 40),
            text('home.quality.checks.table.place', 'Tempat', 50),
            photo('home.quality.table', 'Foto', FULL),
            alt('home.quality.checks.table.alt'),
          ),
          group('Ringkasan', text('home.quality.overview.label', 'Label', 40), area('home.quality.overview.text', 'Teks', 320)),
          group('Panel 1', text('home.quality.panels.field.title', 'Judul', 50), area('home.quality.panels.field.text', 'Teks', 300), photo('home.quality.panel.field', 'Foto', '4 / 5')),
          group('Panel 2', text('home.quality.panels.table.title', 'Judul', 50), area('home.quality.panels.table.text', 'Teks', 300), photo('home.quality.panel.table', 'Foto', '4 / 5')),
          group(
            'Panel 3 — sertifikat',
            text('home.quality.panels.proof.title', 'Judul', 50),
            area('home.quality.panels.proof.text', 'Teks', 300),
            photo('home.quality.panel.proof', 'Foto', '4 / 5'),
            rare(text('home.quality.link', 'Tautan ke Mutu & sertifikat', 50)),
          ),
        ],
      },
      {
        id: 'angka-mutu', title: '3 angka mutu',
        description: 'Tiga angka yang bisa dicek buyer.',
        where: 'Beranda, bagian Mutu',
        fields: [
          figure('stages', 'Angka 1'),
          figure('storage', 'Angka 2'),
          group(
            'Angka 3',
            text('figures.shelf-life.value', 'Angka', 16, { hint: 'Ditulis persis seperti ini, contoh: 7 hari.' }),
            text('figures.shelf-life.label', 'Label', 50),
            text('figures.shelf-life.note', 'Catatan', 80),
            flag('figures.shelf-life.unconfirmed'),
          ),
        ],
      },
      {
        id: 'cara-kerja', title: 'Cara kerja (4 tahap)',
        description: 'Judul dan teks tiap tahap dipakai juga di halaman Tentang Kami.',
        where: 'Beranda dan Tentang Kami',
        fields: [
          rare(text('home.journey.kicker', 'Nomor dan nama bagian', 60)),
          area('home.journey.title', 'Judul', 100, LINES),
          area('home.journey.lede', 'Teks', 260),
          rare(text('home.journey.link', 'Tautan ke Tentang Kami', 40)),
          stage('sorting', 'Tahap 1'),
          stage('quality-control', 'Tahap 2'),
          stage('packing', 'Tahap 3'),
          stage('shipping', 'Tahap 4'),
        ],
      },
      {
        id: 'berita', title: 'Berita terbaru',
        description: 'Tiga berita teratas tampil otomatis.',
        fields: [
          rare(text('home.latestNews.kicker', 'Nomor dan nama bagian', 60)),
          area('home.latestNews.title', 'Judul', 100, 'Dibacakan untuk pengunjung tunanetra; di layar, foto berita yang tampil.'),
          rare(text('home.latestNews.link', 'Tautan ke semua berita', 40)),
          rare(text('home.latestNews.read', 'Tombol baca', 40)),
        ],
      },
      seo('Beranda', text('meta.title', 'Judul', 120), area('meta.description', 'Ringkasan', 300, SEO_TEXT)),
    ],
  },

  about: {
    title: 'Tentang Kami',
    description: 'Cerita perusahaan, cara kerja, mutu, dan negara tujuan.',
    path: 'about',
    sections: [
      {
        id: 'pembuka', title: 'Layar pembuka',
        fields: [
          rare(text('about.opening.kicker', 'Teks kecil di atas judul', 40)),
          text('about.opening.lines.0', 'Judul, baris 1', 30),
          text('about.opening.lines.1', 'Judul, baris 2', 30),
          text('about.opening.lines.2', 'Judul, baris 3', 30),
          text('about.opening.lines.3', 'Judul, baris 4', 30),
          area('about.opening.lede', 'Kalimat pembuka', 300),
          photo('about.opening', 'Foto', FULL, 'Satu layar penuh. Pakai foto selebar 2400 px atau lebih.'),
          alt('about.opening.imageAlt'),
        ],
      },
      {
        id: 'tim', title: 'Foto tim dan tahun berdiri',
        fields: [
          area('about.crew.statement', 'Pernyataan', 200, SMALL),
          text('about.crew.since', 'Teks sebelum tahun', 40),
          line('founded.value', 'Tahun berdiri', 8, { placeholder: '2015' }),
          flag('founded.unconfirmed'),
          photo('about.crew', 'Foto', FULL),
          alt('about.crew.imageAlt'),
          text('about.crew.captions.0', 'Teks di atas foto, 1', 60),
          text('about.crew.captions.1', 'Teks di atas foto, 2', 60),
          text('about.crew.captions.2', 'Teks di atas foto, 3', 60),
        ],
      },
      {
        id: 'petani', title: 'Petani dan hasil panen',
        fields: [
          rare(text('about.chapter', 'Kata “Bab”', 20, { hint: 'Dipakai di keempat bab.' })),
          rare(text('about.farmers.from', 'Dari', 20)),
          rare(text('about.farmers.to', 'Ke', 20)),
          area('about.farmers.title', 'Judul', 100, LINES),
          text('about.farmers.label', 'Judul kecil', 40),
          area('about.farmers.text', 'Teks 1', 320),
          area('about.farmers.more', 'Teks 2', 320),
          group('Foto lahan', photo('about.farmers.field', 'Foto', '4 / 5'), text('about.farmers.fieldAlt', 'Keterangan foto', 100, { hint: 'Tampil juga sebagai teks kecil di bawah foto.' })),
          group('Foto petani', photo('about.farmers.farmers', 'Foto', '4 / 3'), alt('about.farmers.farmersAlt')),
          group('Foto panen 1', photo('about.farmers.watermelon', 'Foto', '3 / 2'), alt('about.farmers.watermelonAlt')),
          group('Foto panen 2', photo('about.farmers.salak', 'Foto', '4 / 5'), alt('about.farmers.salakAlt')),
          group('Foto panen 3', photo('about.farmers.pineapple', 'Foto', '1 / 1'), alt('about.farmers.pineappleAlt')),
          group(
            'Mural di gudang',
            text('about.farmers.mural', 'Kutipan', 120),
            area('about.farmers.muralNote', 'Penjelasan', 220),
            photo('about.farmers.mural', 'Foto', FULL),
            alt('about.farmers.muralAlt'),
          ),
        ],
      },
      {
        id: 'angka', title: 'Jumlah petani, kapasitas, dan negara',
        description: 'Dipakai juga di Beranda, di empat prinsip.',
        where: 'Tentang Kami dan Beranda',
        fields: [figure('farmers', 'Petani mitra', false), figure('capacity', 'Kapasitas', false), figure('markets', 'Negara tujuan')],
      },
      {
        id: 'cara-kerja', title: 'Foto cara kerja',
        description: 'Judul dan teks tahapnya diubah di Beranda, bagian Cara kerja. Tahap terakhir memakai video.',
        fields: [
          rare(text('about.work.from', 'Dari', 20)),
          rare(text('about.work.to', 'Ke', 20)),
          area('about.work.title', 'Judul', 100, LINES),
          photo('about.work.sorting', 'Foto tahap 1', FULL),
          photo('about.work.quality-control', 'Foto tahap 2', FULL),
          photo('about.work.packing', 'Foto tahap 3', FULL),
        ],
      },
      {
        id: 'langkah', title: '6 langkah pemesanan',
        where: 'Tentang Kami, bagian Cara kerja',
        fields: [
          text('about.work.stepsTitle', 'Judul', 80),
          flag('steps.unconfirmed'),
          step('quote', 'Langkah 1'),
          step('order', 'Langkah 2'),
          step('harvest', 'Langkah 3'),
          step('control', 'Langkah 4'),
          step('documents', 'Langkah 5'),
          step('shipping', 'Langkah 6'),
        ],
      },
      {
        id: 'mutu', title: 'Mutu dan suhu simpan',
        description: 'Daftar sertifikat diisi di menu Sertifikat.',
        fields: [
          line('cold.from', 'Suhu, dari', 8, { placeholder: '8°C' }),
          line('cold.to', 'Suhu, sampai', 8, { placeholder: '10°C' }),
          area('about.certificates.title', 'Judul', 100, LINES),
          text('about.certificates.note', 'Catatan suhu', 100),
          photo('about.quality', 'Foto ruang pendingin', FULL),
          alt('about.certificates.imageAlt'),
          area('about.certificates.lede', 'Teks', 220),
          group('Pemeriksaan 1', text('about.certificates.checks.0', 'Teks', 100), photo('about.quality.checks.0', 'Foto', '4 / 5')),
          group('Pemeriksaan 2', text('about.certificates.checks.1', 'Teks', 100), photo('about.quality.checks.1', 'Foto', '4 / 5')),
          group('Pemeriksaan 3', text('about.certificates.checks.2', 'Teks', 100), photo('about.quality.checks.2', 'Foto', '4 / 5')),
          group('Pemeriksaan 4 (video)', text('about.certificates.checks.3', 'Teks', 100), alt('about.certificates.clipAlt', 'Keterangan video')),
          rare(text('about.certificates.download', 'Tombol unduh sertifikat', 40)),
        ],
      },
      {
        id: 'peta', title: 'Peta negara tujuan',
        fields: [
          rare(text('about.markets.from', 'Dari', 20)),
          rare(text('about.markets.to', 'Ke', 20)),
          area('about.markets.title', 'Judul', 100, LINES),
          area('about.markets.text', 'Teks', 260),
          rare(text('worldMap.active', 'Label negara aktif', 40)),
          rare(text('worldMap.target', 'Label negara berikutnya', 40)),
          { kind: 'list', key: 'markets', label: 'Negara di peta', max: 30 },
          flag('markets.unconfirmed', 'Tampilkan “Menunggu konfirmasi” di negara berikutnya'),
        ],
      },
      {
        id: 'tujuan', title: 'Tujuan perusahaan',
        fields: [
          rare(text('about.goals.kicker', 'Teks kecil', 40)),
          area('about.goals.body', 'Teks', 320),
          rare(text('about.goals.products', 'Tautan ke Produk', 40)),
          photo('about.goals.0', 'Foto 1', '4 / 5'),
          alt('about.goals.imageAlt', 'Keterangan foto 1'),
          photo('about.goals.1', 'Foto 2', '4 / 5'),
          photo('about.goals.2', 'Foto 3', '4 / 3'),
          photo('about.goals.3', 'Foto 4', '4 / 5'),
        ],
      },
      seo('Tentang Kami', area('about.metaDescription', 'Ringkasan', 300, SEO_TEXT)),
    ],
  },

  products: {
    title: 'Halaman Produk',
    description: 'Teks dan foto di sekitar daftar produk. Untuk mengubah produknya, buka menu Produk.',
    path: 'products',
    sections: [
      {
        id: 'unggulan', title: 'Roda produk unggulan',
        description: 'Isi rodanya: produk unggulan yang punya foto tanpa latar.',
        fields: [text('productsPage.title', 'Judul', 60), text('productsPage.ring', 'Teks melingkar', 60), rare(text('productsPage.open', 'Tautan ke produk', 40))],
      },
      category('fruits', 'Buah', ['Foto kategori'], '21 / 9'),
      category('tubers', 'Umbi', ['Foto 1 (besar)', 'Foto 2', 'Foto 3'], '4 / 3'),
      category('vegetables', 'Sayur', ['Foto kategori'], '21 / 9'),
      {
        id: 'tabel', title: 'Judul tabel dan berat boks',
        fields: [
          rare(text('productsPage.boxes', 'Judul berat boks', 60)),
          rare(text('productsPage.boxesMixed', 'Judul berat boks atau waring', 60)),
          text('productsPage.table.product', 'Kolom produk', 30),
          text('productsPage.table.box', 'Kolom kemasan', 30),
          text('productsPage.table.storage', 'Kolom suhu simpan', 30),
          text('productsPage.table.shelfLife', 'Kolom masa simpan', 30),
        ],
      },
      seo('Produk', area('productsPage.metaDescription', 'Ringkasan', 300, SEO_TEXT)),
    ],
  },

  news: {
    title: 'Halaman Berita',
    description: 'Teks di sekitar daftar berita.',
    path: 'news',
    sections: [
      {
        id: 'daftar', title: 'Daftar berita',
        fields: [
          text('newsPage.title', 'Judul', 40),
          text('newsPage.flagship', 'Judul berita produk unggulan', 60),
          area('newsPage.latest', 'Judul berita terbaru', 100, LINES),
          rare(text('newsPage.read', 'Tautan baca', 40)),
          text('newsPage.empty', 'Teks saat belum ada berita', 100),
        ],
      },
      { id: 'artikel', title: 'Halaman artikel', fields: [rare(text('newsPage.back', 'Tautan kembali', 40)), text('newsPage.more', 'Judul berita lain', 40), text('newsPage.sources', 'Judul daftar sumber', 40)] },
      seo('Berita', area('newsPage.metaDescription', 'Ringkasan', 300, SEO_TEXT)),
    ],
  },

  contact: {
    title: 'Halaman Kontak',
    description: 'Teks dan foto halaman Kontak. Untuk mengubah nomor atau alamat, buka menu Kontak & katalog.',
    path: 'contact',
    sections: [
      { id: 'pembuka', title: 'Judul halaman', fields: [area('contactPage.title', 'Judul', 80, LINES), text('contactPage.email', 'Label email', 30), text('contactPage.address', 'Label alamat', 30)] },
      {
        id: 'form', title: 'Form permintaan harga',
        description: 'Tiga langkah di halaman Kontak.',
        fields: [
          group('Langkah 1', text('contactPage.steps.products.name', 'Nama', 30), text('contactPage.steps.products.title', 'Pertanyaan', 60)),
          group('Langkah 2', text('contactPage.steps.shipping.name', 'Nama', 30), text('contactPage.steps.shipping.title', 'Pertanyaan', 60)),
          group('Langkah 3', text('contactPage.steps.details.name', 'Nama', 30), text('contactPage.steps.details.title', 'Pertanyaan', 60)),
        ],
      },
      {
        id: 'lokasi', title: 'Lokasi dan foto gudang',
        fields: [area('contactPage.whereTitle', 'Judul', 80, LINES), rare(text('contactPage.openMap', 'Tombol peta', 40)), photo('contact.place', 'Foto', FULL), alt('contactPage.photoAlt')],
      },
      seo('Kontak', area('contactPage.metaDescription', 'Ringkasan', 300, SEO_TEXT)),
    ],
  },

  site: {
    title: 'Kontak & katalog',
    description: 'Nomor WhatsApp, email, alamat, dan katalog PDF. Tampil di semua halaman.',
    path: '',
    sections: [
      {
        id: 'kontak', title: 'WhatsApp, email, dan alamat',
        description: 'Semua tombol WhatsApp dan form penawaran memakai nomor ini.',
        fields: [
          line('contact.whatsapp', 'WhatsApp', 20, { format: 'phone', prefix: '+', placeholder: '6281234567890', hint: 'Dengan kode negara. Awalan 0 diubah menjadi 62.' }),
          line('contact.email', 'Email', 120, { format: 'email', placeholder: 'export@perusahaan.com' }),
          line('contact.instagram', 'Instagram', 60, { format: 'account', prefix: 'instagram.com/', placeholder: 'bumisarilestari.id' }),
          area('contact.address', 'Alamat', 260, LINES),
          line('contact.maps', 'Lokasi di Google Maps', 260, { hint: 'Yang dicari di Google Maps: nama tempat atau alamat lengkap.' }),
          flag('contact.unconfirmed', 'Tampilkan label “Menunggu konfirmasi” di kontak'),
        ],
      },
      {
        id: 'katalog', title: 'Katalog PDF',
        fields: [
          { kind: 'file', key: 'catalogue', label: 'PDF katalog', hint: 'Boleh kosong: tombol katalog lalu membuka WhatsApp dengan pesan minta katalog.' },
          rare(text('actions.catalogue', 'Tombol', 40)),
          rare(text('actions.catalogueShort', 'Tombol di HP', 24)),
          area('actions.catalogueMessage', 'Pesan WhatsApp minta katalog', 240),
        ],
      },
      {
        id: 'tombol', adminOnly: true, title: 'Tombol dan form permintaan harga',
        fields: [
          text('actions.quote', 'Tombol', 40),
          text('actions.quoteShort', 'Tombol di HP', 24),
          area('actions.whatsappMessage', 'Pesan pertama di tombol WhatsApp', 240),
          text('inquiry.kicker', 'Teks kecil di form', 40),
          text('inquiry.title', 'Judul form', 60),
          area('inquiry.lede', 'Teks form', 260),
          photo('inquiry.photo', 'Foto di form', '3 / 4', 'Tampil di layar besar.'),
        ],
      },
      { id: 'menu', adminOnly: true, title: 'Nama menu website', fields: [text('nav.about', 'Tentang Kami', 24), text('nav.products', 'Produk', 24), text('nav.news', 'Berita', 24), text('nav.contact', 'Kontak', 24)] },
      {
        id: 'footer', adminOnly: true, title: 'Bagian paling bawah website',
        fields: [
          text('footer.title', 'Judul', 60),
          area('footer.lede', 'Teks', 220),
          text('footer.talk', 'Judul kontak', 40),
          text('footer.explore', 'Judul menu', 40),
          text('footer.find', 'Judul lokasi', 40),
          text('footer.tagline', 'Keterangan perusahaan', 60),
          text('footer.rights', 'Hak cipta', 60),
          photo('footer.photo', 'Foto', FULL),
          alt('footer.imageAlt'),
        ],
      },
    ],
  },

  certificates: {
    title: 'Sertifikat',
    description: 'Sertifikat dan hasil uji lab yang bisa diunduh buyer.',
    path: 'about',
    sections: [
      {
        id: 'daftar', title: 'Daftar sertifikat',
        description: 'Yang punya PDF bisa langsung diunduh pengunjung. Kosongkan daftar untuk menyembunyikannya.',
        where: 'Tentang Kami dan Beranda, bagian Mutu',
        fields: [{ kind: 'list', key: 'certificates', label: 'Sertifikat', max: 12 }],
      },
    ],
  },
}

export const isPageKey = (v: unknown): v is PageKey => PAGE_KEYS.includes(v as PageKey)

/** Every field of a page with the names above it: "The Quality, Panel 1". */
export const fieldsOf = (key: PageKey): { field: Field; under: string; section: string; adminOnly: boolean }[] =>
  PAGES[key].sections.flatMap((s) => {
    const of = { section: s.title, adminOnly: !!s.adminOnly }
    return s.fields.flatMap((f) => ('fields' in f ? f.fields.map((field) => ({ field, under: `${s.title}, ${f.title}`, ...of })) : [{ field: f, under: s.title, ...of }]))
  })

/** "Pembuka: Foto", for "Dipakai di" in the media library. */
export function photoLabel(page: PageKey, key: string): string {
  const hit = fieldsOf(page).find(({ field }) => field.kind === 'photo' && field.key === key)
  return hit ? `${hit.under}: ${hit.field.label}` : 'Foto'
}

/** The checklist path of a field (data-field in the dashboard). */
export function fieldPath(f: Field): string {
  if (f.kind === 'list') return f.key
  const part = { text: 'text', photo: 'photos', line: 'lines', flag: 'flags', file: 'files' }[f.kind]
  return `${part}.${f.key}`
}

// --- documents ----------------------------------------------------------------------------------------------------

export const blankFile = (): FileRef => ({ file: '', name: '' })
export const blankCertificate = (): CertificateEntry => ({ name: tx(), file: blankFile(), unconfirmed: false })

export function blankPage(key: PageKey): PageDoc {
  const doc: PageDoc = { text: {}, photos: {}, lines: {}, flags: {}, files: {}, markets: [], certificates: [] }
  for (const { field: f } of fieldsOf(key)) {
    if (f.kind === 'text') doc.text[f.key] = tx()
    else if (f.kind === 'photo') doc.photos[f.key] = { id: '', focus: { ...CENTER } }
    else if (f.kind === 'line') doc.lines[f.key] = ''
    else if (f.kind === 'flag') doc.flags[f.key] = false
    else if (f.kind === 'file') doc.files[f.key] = blankFile()
  }
  return doc
}

/** A saved draft with every field the page has now: one added by a later release starts empty, a removed one is dropped. */
export function completePage(key: PageKey, saved: Partial<PageDoc> | null | undefined): PageDoc {
  const blank = blankPage(key)
  const part = <T>(fields: Record<string, T>, given: Record<string, T> | undefined) => Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, given?.[k] ?? v]))
  return {
    text: part(blank.text, saved?.text),
    photos: part(blank.photos, saved?.photos),
    lines: part(blank.lines, saved?.lines),
    flags: part(blank.flags, saved?.flags),
    files: part(blank.files, saved?.files),
    markets: saved?.markets ?? [],
    certificates: saved?.certificates ?? [],
  }
}

/** What someone who is not an admin saves: the admin-only sections stay as they are in `now`. */
export function keepAdminFields(key: PageKey, now: PageDoc, next: PageDoc): PageDoc {
  const doc: PageDoc = { ...next, text: { ...next.text }, photos: { ...next.photos }, lines: { ...next.lines }, flags: { ...next.flags }, files: { ...next.files } }
  for (const { field: f, adminOnly } of fieldsOf(key)) {
    if (!adminOnly) continue
    if (f.kind === 'text') doc.text[f.key] = now.text[f.key]
    else if (f.kind === 'photo') doc.photos[f.key] = now.photos[f.key]
    else if (f.kind === 'line') doc.lines[f.key] = now.lines[f.key]
    else if (f.kind === 'flag') doc.flags[f.key] = now.flags[f.key]
    else if (f.kind === 'file') doc.files[f.key] = now.files[f.key]
    else if (f.key === 'markets') doc.markets = now.markets
    else doc.certificates = now.certificates
  }
  return doc
}

/** What an editor types or pastes, as it is kept: "0812-3456" -> "628123456", an Instagram link -> the account. */
export function cleanLine(format: LineFormat | undefined, value: string): string {
  const v = value.trim()
  if (format === 'phone') {
    const digits = v.replace(/\D/g, '')
    return digits.startsWith('00') ? digits.slice(2) : digits.startsWith('0') ? `62${digits.slice(1)}` : digits
  }
  if (format === 'account') {
    return v
      .replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, '')
      .replace(/^@/, '')
      .replace(/[/?#].*$/, '')
  }
  return v
}

/** What still stops Publish (see cms/checklist.ts). */
export function pageIssues(key: PageKey, d: PageDoc): Issue[] {
  const c = collect()
  for (const { field: f, under } of fieldsOf(key)) {
    const at = fieldPath(f)
    const name = `${under}: ${f.label}`
    if (f.kind === 'text') c.text(at, name, d.text[f.key] ?? tx())
    else if (f.kind === 'photo') c.need(at, `${name} belum dipilih`, d.photos[f.key]?.id)
    else if (f.kind === 'line') {
      const v = cleanLine(f.format, d.lines[f.key] ?? '') // as it will be saved
      c.need(at, `${name} belum diisi`, v)
      if (v && f.format === 'phone') c.need(at, `${name}: tulis 10–15 angka dengan kode negara, contoh 6281234567890`, /^[1-9]\d{9,14}$/.test(v))
      if (v && f.format === 'email') c.need(at, `${name}: alamat email belum benar`, /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v))
      if (v && f.format === 'account') c.need(at, `${name}: tulis nama akunnya saja`, /^[\w.]+$/.test(v))
    } else if (f.kind === 'list' && f.key === 'markets') {
      c.need(at, `${name}: isi minimal satu negara`, d.markets.length)
      const seen = new Set<string>()
      d.markets.forEach((m, i) => {
        const country = COUNTRIES.find((k) => k.code === m.code)
        c.need(`${at}.${i}`, `${name}: negara ${i + 1} belum dipilih`, country)
        c.need(`${at}.${i}`, `${name}: ${country?.name.id} ada dua kali`, !country || !seen.has(m.code))
        seen.add(m.code)
      })
    } else if (f.kind === 'list') d.certificates.forEach((k, i) => c.text(`${at}.${i}.name`, `Sertifikat ${i + 1}: Nama`, k.name))
  }
  return c.out
}
