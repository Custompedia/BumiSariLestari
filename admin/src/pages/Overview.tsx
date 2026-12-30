import { Link, useNavigate } from 'react-router'
import { Badge, LayerCard } from '@cloudflare/kumo'
import type { ReactNode } from 'react'
import { Browser, Camera, CaretRight, CheckCircle, CurrencyDollar, FilePdf, Package, Plus, RocketLaunch, WarningCircle, WhatsappLogo, type Icon } from '@phosphor-icons/react'
import { PAGES, type PageKey } from '../../../cms/pages'
import { Page } from '../layout/Page'
import { KINDS, pageRoute } from '../lib/labels'
import { PAGE_ICON } from '../lib/pageIcons'
import { pageTodos, sectionRoute } from '../lib/sections'
import { useIsAdmin, useSession } from '../lib/session'
import { inUse, PRODUCT_TASKS } from '../lib/tasks'
import type { ListItem, PageRecord, PageRow } from '../lib/types'
import { useFetch } from '../lib/useFetch'

const WANTS: { icon: Icon; title: string; text: string; to: string }[] = [
  { icon: CurrencyDollar, title: 'Ubah harga', text: 'Harga tiap produk', to: '/products?tugas=harga' },
  { icon: Camera, title: 'Ganti foto produk', text: 'Foto di kartu dan halaman produk', to: '/products?tugas=foto' },
  { icon: Plus, title: 'Tambah produk', text: 'Produk yang belum ada di website', to: '/products/new' },
  { icon: Browser, title: 'Ubah halaman website', text: 'Teks dan foto di Beranda, Tentang Kami, dan lainnya', to: '/pages' },
  { icon: WhatsappLogo, title: 'Ubah nomor atau alamat', text: 'WhatsApp, email, Instagram, alamat', to: `${sectionRoute('site', 'kontak')}?isi=lines.contact.whatsapp` },
  { icon: FilePdf, title: 'Unggah katalog', text: 'PDF yang diunduh calon pembeli', to: `${sectionRoute('site', 'katalog')}?isi=files.catalogue` },
]

/** The first page after sign-in: what do you want to change, what waits to go live, and which data is still missing. */
export function Overview() {
  const { user } = useSession()
  const isAdmin = useIsAdmin()
  const { data: products } = useFetch<{ items: ListItem[] }>('/products')
  const { data: pages } = useFetch<{ items: PageRow[] }>('/pages')
  const about = useFetch<PageRecord>('/pages/about').data
  const home = useFetch<PageRecord>('/pages/home').data
  const site = useFetch<PageRecord>('/pages/site').data
  const certificates = useFetch<PageRecord>('/pages/certificates').data

  const shown = (products?.items ?? []).filter(inUse)
  const waiting = [
    ...(products?.items ?? []).filter((p) => p.state === 'draft' || (p.state === 'published' && p.dirty)).map((p) => ({ key: `product-${p.id}`, icon: Package, title: p.title || 'Tanpa nama', text: p.state === 'draft' ? 'Produk baru, belum tampil di website' : 'Ada perubahan yang belum tampil di website', to: `${KINDS.product.route}/${p.id}` })),
    ...(pages?.items ?? []).filter((p) => p.dirty).map((p) => ({ key: `page-${p.key}`, icon: PAGE_ICON[p.key], title: PAGES[p.key].title, text: 'Ada perubahan yang belum tampil di website', to: pageRoute(p.key) })),
  ]
  const records: [PageKey, PageRecord | undefined][] = [['site', site], ['about', about], ['home', home], ['certificates', certificates]]
  const ready = !!products && records.every(([, r]) => r)
  const todos = ready
    ? [
        ...PRODUCT_TASKS.map((t) => ({ t, n: shown.filter(t.missing).length }))
          .filter(({ n }) => n)
          .map(({ t, n }) => ({ key: t.key, icon: t.icon, title: t.todo, text: t.key === 'pastikan' ? 'Matikan labelnya kalau datanya sudah benar' : 'Belum diisi', count: `${n} produk`, to: `/products?tugas=${t.key}&kurang=1` })),
        ...records.flatMap(([key, r]) => pageTodos(key, r!.draft, isAdmin).map((x) => ({ ...x, icon: PAGE_ICON[key], count: '' }))),
      ]
    : []

  return (
    <Page title={`Halo, ${user?.name.split(' ')[0]}`} description="Mau mengubah apa hari ini?">
      <ul className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {WANTS.map((w) => (
          <li key={w.title}>
            <Link to={w.to} className="flex h-full items-center gap-4 rounded-xl bg-kumo-base p-4 ring-1 ring-kumo-line transition hover:shadow-md hover:ring-kumo-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kumo-focus sm:p-5">
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-kumo-brand/10 text-kumo-brand">
                <w.icon size={24} />
              </span>
              <span className="min-w-0">
                <span className="block text-base font-semibold text-kumo-strong">{w.title}</span>
                <span className="mt-0.5 block text-sm text-kumo-subtle">{w.text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {waiting.length > 0 && (
        <Rows title="Belum ditayangkan" icon={<RocketLaunch size={16} />} rows={waiting.slice(0, 6)} more={waiting.length > 6 ? `dan ${waiting.length - 6} lainnya` : ''} />
      )}

      {ready && !todos.length ? (
        <p className="flex items-center gap-2 rounded-xl bg-kumo-base px-5 py-5 text-sm text-kumo-default ring-1 ring-kumo-line">
          <CheckCircle size={18} weight="fill" className="text-kumo-success" /> Semua data sudah lengkap.
        </p>
      ) : (
        <Rows title="Data yang belum diisi" icon={<WarningCircle size={16} />} rows={todos} loading={!ready} />
      )}
    </Page>
  )
}

function Rows({ title, icon, rows, more, loading }: { title: string; icon: ReactNode; rows: { key: string; icon: Icon; title: string; text: string; to: string; count?: string }[]; more?: string; loading?: boolean }) {
  const navigate = useNavigate()
  return (
    <LayerCard className="mb-6 p-0">
      <LayerCard.Secondary className="flex items-center gap-2">
        {icon} {title}
      </LayerCard.Secondary>
      <LayerCard.Primary className="p-0">
        <ul className="divide-y divide-kumo-hairline">
          {loading && (
            <li className="px-5 py-3">
              <div className="h-10 animate-pulse rounded-md bg-kumo-recessed" />
            </li>
          )}
          {rows.map((r) => (
            <li key={r.key}>
              <button onClick={() => navigate(r.to)} className="flex w-full items-center gap-3.5 px-5 py-3.5 text-left transition hover:bg-kumo-tint">
                <r.icon size={20} className="shrink-0 text-kumo-subtle" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-medium text-kumo-strong">{r.title}</span>
                  <span className="block text-sm text-kumo-subtle">{r.text}</span>
                </span>
                {r.count && <Badge variant="outline">{r.count}</Badge>}
                <CaretRight size={14} className="shrink-0 text-kumo-subtle" />
              </button>
            </li>
          ))}
          {more && <li className="px-5 py-3 text-sm text-kumo-subtle">{more}</li>}
        </ul>
      </LayerCard.Primary>
    </LayerCard>
  )
}
