import { useCallback, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Empty, LinkButton, Loader } from '@cloudflare/kumo'
import { ArrowLeft } from '@phosphor-icons/react'
import { blankPacking, blankProduct, CATEGORIES, INCOTERMS, PRICE_UNITS, slugify, type Lang, type ProductContent, type Tx } from '../../../cms/content'
import { productIssues } from '../../../cms/checklist'
import { productTextMax } from '../../../cms/translation'
import { Chip } from '../components/Chip'
import { EditLangProvider, FieldShell, Folded, LangTabs, NumberField, RangeField, Section, SlugField, TxField } from '../components/Fields'
import { FramedPhotoField } from '../components/FocusField'
import { ImageSlot } from '../components/ImageSlot'
import { LeaveDialog } from '../components/LeaveDialog'
import { SuggestContext } from '../components/MediaPicker'
import { PublishPanel } from '../components/PublishPanel'
import { Repeater } from '../components/Repeater'
import { StateBadge } from '../components/StateBadge'
import { Toggle } from '../components/Toggle'
import { Page } from '../layout/Page'
import { CATEGORY_LABEL } from '../lib/labels'
import { mutate } from '../lib/useFetch'
import { useOpenField } from '../lib/useOpenField'
import { useRecordEditor } from '../lib/useRecordEditor'
import { useTranslate } from '../lib/useTranslate'

/* One product: what changes often in front, the rest under "Pengaturan lanjutan". /products/new opens a blank one. */
export default function ProductEditorPage() {
  const { id } = useParams()
  return <ProductEditor key={id} id={id} />
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
const ALL_YEAR = MONTHS.map((_, i) => i + 1)
/** the required fields under "Pengaturan lanjutan": it stands open while one is missing */
const ADVANCED = new Set(['storageC', 'shelfLifeDays', 'slug'])
const UNIT_LABEL = { kg: 'per kg', box: 'per boks' }

function ProductEditor({ id }: { id: string | undefined }) {
  const navigate = useNavigate()
  const e = useRecordEditor<ProductContent>('product', id, blankProduct, productIssues)
  const [lang, setLang] = useState<Lang>('id')
  const [slugTouched, setSlugTouched] = useState(!e.isNew)
  const d = e.draft
  const trashed = e.meta?.state === 'trashed'
  useOpenField(!!d, lang, setLang)
  const locked = !!e.meta?.published
  const { update } = e
  // the address follows the English name until it is set by hand, also when that name comes from the translation
  const fill = useCallback((fn: (x: ProductContent) => ProductContent) => update((x) => ((y) => (y.name.en === x.name.en || slugTouched || locked ? y : { ...y, slug: slugify(y.name.en) }))(fn(x))), [update, slugTouched, locked])
  const translate = useTranslate({ doc: trashed ? null : d, live: e.meta?.published, maxOf: productTextMax, update: fill, setLang })

  if (e.error)
    return (
      <Page title="Produk" aside={false}>
        <Empty title="Produk tidak bisa dibuka" description={e.error.message} contents={<LinkButton href="/products" icon={ArrowLeft}>Kembali ke daftar</LinkButton>} />
      </Page>
    )
  if (!d)
    return (
      <div className="grid place-items-center py-32">
        <Loader size="lg" />
      </div>
    )

  const set = <K extends keyof ProductContent>(k: K, v: ProductContent[K]) => e.update((x) => ({ ...x, [k]: v }))
  const name = d.name.id || d.name.en
  // the address follows the English name (both languages share one address) until it is set by hand, and never once published
  const setName = (t: Tx) => e.update((x) => ({ ...x, name: t, ...(slugTouched || locked ? {} : { slug: slugify(t.en || t.id) }) }))
  const toggleMonth = (m: number) => set('harvestMonths', d.harvestMonths.includes(m) ? d.harvestMonths.filter((x) => x !== m) : [...d.harvestMonths, m].sort((a, b) => a - b))

  return (
    <EditLangProvider value={{ lang, setLang, translate }}>
      <SuggestContext.Provider value={{ owner: name, group: 'Produk' }}>
        <Page
          wide
          responsiveAside
          sticky
          title={name || 'Tambah produk'}
          pill={e.meta && <StateBadge state={e.meta.state} dirty={!!e.meta.dirty || e.unsaved} />}
          back={{ label: 'Produk', href: '/products' }}
          tabs={<LangTabs lang={lang} setLang={setLang} translate={translate} />}
          aside={
            <PublishPanel
              kind="product"
              id={e.meta?.id ?? null}
              title={name || 'Tanpa nama'}
              slug={e.meta?.slug ?? d.slug}
              state={e.meta?.state ?? 'draft'}
              dirty={!!e.meta?.dirty}
              isNew={e.isNew}
              unsaved={e.unsaved}
              saving={e.saving}
              savedAt={e.savedAt}
              saveError={e.saveError}
              issues={e.issues}
              publishedAt={e.meta?.published_at ?? null}
              onSave={() => e.save()}
              onStateChange={(s, at) => (e.setState(s, at ? { published_at: at, dirty: 0, published: d } : {}), mutate('/products'))}
              onRemoved={() => navigate('/products')}
              onUseVersion={(old) => e.update((x) => ({ ...old, slug: x.slug }))}
            />
          }
        >
          {trashed && <p className="mb-6 rounded-lg bg-kumo-recessed px-4 py-3 text-sm text-kumo-default ring-1 ring-kumo-line">Ada di tempat sampah. Kembalikan dulu kalau mau diubah.</p>}
          <div className={`grid gap-6 ${trashed ? 'opacity-60' : ''}`} inert={trashed}>
            <Section title="Nama dan foto">
              <TxField field="name" label="Nama produk" required max={80} value={d.name} onChange={setName} />
              <FieldShell field="category" label="Kategori" required>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((c) => (
                    <Chip key={c} on={d.category === c} onClick={() => set('category', c)}>
                      {CATEGORY_LABEL[c]}
                    </Chip>
                  ))}
                </div>
              </FieldShell>
              <FramedPhotoField field="photo" label="Foto utama" crop="4 / 5" value={d.photo} onChange={(v) => set('photo', v)} />
              <TxField field="summary" label="Ringkasan" required multiline max={400} hint="Satu atau dua kalimat. Juga tampil saat link dibagikan dan di hasil pencarian." value={d.summary} onChange={(v) => set('summary', v)} />
            </Section>

            <Section title="Harga" description="Dalam dolar (USD). Kosongkan kalau mau tertulis “harga sesuai permintaan”.">
              <RangeField field="price" label="Harga" unit="USD" value={d.price} onChange={(v) => set('price', { ...d.price, ...v })} />
              {d.price.min !== null && (
                <div className="grid gap-5 sm:grid-cols-2">
                  <FieldShell label="Syarat pengiriman">
                    <div className="flex gap-2">
                      {INCOTERMS.map((t) => (
                        <Chip key={t} on={d.price.incoterm === t} onClick={() => set('price', { ...d.price, incoterm: t })}>
                          {t}
                        </Chip>
                      ))}
                    </div>
                  </FieldShell>
                  <FieldShell label="Satuan">
                    <div className="flex gap-2">
                      {PRICE_UNITS.map((u) => (
                        <Chip key={u} on={d.price.unit === u} onClick={() => set('price', { ...d.price, unit: u })}>
                          {UNIT_LABEL[u]}
                        </Chip>
                      ))}
                    </div>
                  </FieldShell>
                </div>
              )}
            </Section>

            <Section title="Ukuran dan kemasan" description="Minimal satu kemasan.">
              <TxField field="size" label="Ukuran" required max={120} placeholder={{ id: '3–7 buah per kg', en: '3–7 pcs per kg' }} value={d.size} onChange={(v) => set('size', v)} />
              <Repeater
                field="packing"
                items={d.packing}
                onChange={(v) => set('packing', v)}
                blank={blankPacking}
                add="Tambah kemasan"
                max={10}
                title={(k) => k.label[lang] || k.label.id || 'Kemasan baru'}
                render={(k, setPacking, i) => (
                  <>
                    <TxField field={`packing.${i}.label`} label="Nama kemasan" required max={80} placeholder={{ id: 'Boks 10 kg', en: '10 kg box' }} value={k.label} onChange={(label) => setPacking({ ...k, label })} />
                    <div className="grid items-start gap-4 sm:grid-cols-2">
                      <RangeField field={`packing.${i}.netWeightKg`} label="Berat bersih" unit="kg" required value={k.netWeightKg} onChange={(netWeightKg) => setPacking({ ...k, netWeightKg })} />
                      <NumberField field={`packing.${i}.grossWeightKg`} label="Berat kotor" unit="kg" hint="Kosong = tampil “Menunggu konfirmasi”." value={k.grossWeightKg} onChange={(grossWeightKg) => setPacking({ ...k, grossWeightKg })} />
                    </div>
                    <TxField field={`packing.${i}.unitsPerBox`} label="Isi per boks" max={80} hint="Opsional." placeholder={{ id: '6–9 buah', en: '6–9 pcs' }} value={k.unitsPerBox} onChange={(unitsPerBox) => setPacking({ ...k, unitsPerBox })} />
                  </>
                )}
              />
            </Section>

            <Folded title="Pengaturan lanjutan" hint="Suhu simpan, bulan panen, foto tambahan, dan tampilan di website" open={e.issues.some((i) => ADVANCED.has(i.field))}>
              <Section title="Penyimpanan">
                <div className="grid items-start gap-5 sm:grid-cols-2">
                  <RangeField field="storageC" label="Suhu simpan" unit="°C" required value={d.storageC} onChange={(v) => set('storageC', v)} />
                  <NumberField field="shelfLifeDays" label="Daya simpan" unit="hari" required value={d.shelfLifeDays} onChange={(v) => set('shelfLifeDays', v)} />
                </div>
                <TxField field="storageNote" label="Catatan suhu" max={120} hint="Opsional." placeholder={{ id: '9°C di kontainer', en: '9°C in the container' }} value={d.storageNote} onChange={(v) => set('storageNote', v)} />
              </Section>
              <Section title="Bulan panen" description="Kalau kosong, kalender panen tidak ditampilkan.">
                <FieldShell
                  field="harvestMonths"
                  label="Tersedia di bulan"
                  right={
                    <button type="button" className="text-xs font-medium text-kumo-link hover:underline" onClick={() => set('harvestMonths', d.harvestMonths.length === 12 ? [] : ALL_YEAR)}>
                      {d.harvestMonths.length === 12 ? 'Kosongkan' : 'Sepanjang tahun'}
                    </button>
                  }
                >
                  <div className="flex flex-wrap gap-2">
                    {MONTHS.map((m, i) => (
                      <Chip key={m} on={d.harvestMonths.includes(i + 1)} onClick={() => toggleMonth(i + 1)}>
                        {m}
                      </Chip>
                    ))}
                  </div>
                </FieldShell>
              </Section>
              <Section title="Foto tambahan" description="Boleh kosong.">
                <div className="grid gap-5 md:grid-cols-[minmax(0,260px)_minmax(0,1fr)]">
                  <ImageSlot field="cutout" label="Foto tanpa latar" contain value={d.cutout.id} onChange={(photo) => set('cutout', { id: photo })} />
                  <div className="grid content-center gap-2 text-sm text-kumo-subtle">
                    <p>PNG atau WebP dengan latar transparan. Dipakai di kartu halaman Produk dan gambar truk di halaman Kontak.</p>
                    <p>Produk unggulan yang punya foto ini tampil di roda paling atas halaman Produk.</p>
                  </div>
                </div>
                <div className="border-t border-kumo-hairline pt-5">
                  <FramedPhotoField field="wide" label="Foto besar" hint="Layar penuh" crop="16 / 9" value={d.wide} onChange={(v) => set('wide', v)} />
                  <p className="mt-3 text-xs text-kumo-subtle">Untuk Beranda dan halaman detail. Pakai foto selebar 2400 px atau lebih supaya tetap tajam. Kosong = foto utama yang dipakai.</p>
                </div>
              </Section>
              <Section title="Tampilan di website">
                <Toggle field="featured" label="Tampil di Beranda" hint="Satu layar penuh di bagian Hasil panen. Butuh foto utama." checked={d.featured} onChange={(v) => set('featured', v)} />
                <Toggle field="priority" label="Produk unggulan" hint="Tampil lebih dulu di kategorinya. Kalau punya foto tanpa latar, ikut berputar di roda paling atas halaman Produk." checked={d.priority === 1} onChange={(v) => set('priority', v ? 1 : 2)} />
                <Toggle field="unconfirmed" label="Label “Menunggu konfirmasi”" hint="Nyalakan selama ada data yang belum pasti. Matikan setelah semuanya benar." checked={d.unconfirmed} onChange={(v) => set('unconfirmed', v)} />
                <SlugField field="slug" label="Alamat halaman" prefix="/products/" value={d.slug} locked={locked} hint="Terisi sendiri dari nama produk. Dikunci setelah tayang." onChange={(v) => (setSlugTouched(true), set('slug', v))} />
              </Section>
            </Folded>
          </div>
          <LeaveDialog editor={e} />
        </Page>
      </SuggestContext.Provider>
    </EditLangProvider>
  )
}
