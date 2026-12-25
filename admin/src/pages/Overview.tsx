import { useNavigate } from 'react-router'
import { Button, LayerCard } from '@cloudflare/kumo'
import { CaretRight, CheckCircle, ImagesSquare, Package, Plus } from '@phosphor-icons/react'
import { PAGE_KEYS, PAGES } from '../../../cms/pages'
import { StateBadge } from '../components/StateBadge'
import { Thumb } from '../components/Thumb'
import { Page } from '../layout/Page'
import { ago, bytes } from '../lib/format'
import { pageRoute } from '../lib/labels'
import { PAGE_ICON } from '../lib/pageIcons'
import { useSession } from '../lib/session'
import type { Counts, ListItem, PageRow, Storage } from '../lib/types'
import { useFetch } from '../lib/useFetch'

/** "2 draft · 1 ada perubahan · 1 diturunkan", leaving out what is zero. */
const breakdown = (c: Counts | undefined) =>
  c ? [c.draft && `${c.draft} draft`, c.changed && `${c.changed} ada perubahan`, c.taken_down && `${c.taken_down} diturunkan`].filter(Boolean).join(' · ') || 'tidak ada draft' : ''

/** What is still open on a product, as the line under its name. */
const todo = (p: ListItem) => [p.state === 'published' && p.dirty && 'ada perubahan yang belum di-publish', !p.poster && !p.cutout && 'belum ada foto', p.unconfirmed && 'menunggu konfirmasi data'].filter(Boolean).join(' · ')

/** The first page after sign-in: what is live, and which products still need something. */
export function Overview() {
  const { user } = useSession()
  const navigate = useNavigate()
  const { data: s } = useFetch<Storage>('/storage')
  const { data: products } = useFetch<{ items: ListItem[] }>('/products')
  const { data: pages } = useFetch<{ items: PageRow[] }>('/pages')
  const used = s ? s.buckets.reduce((n, b) => n + b.bytes, 0) : undefined
  const open = (products?.items ?? []).filter((p) => p.state !== 'trashed' && p.state !== 'taken_down' && todo(p))

  const tiles = [
    { label: 'Produk tayang', value: s?.products.published, sub: breakdown(s?.products), icon: Package, to: '/products' },
    { label: 'Foto di Media', value: s?.photos, sub: s && used !== undefined ? `${bytes(used)} dari ${bytes(s.quota)} gratis per bulan` : '', icon: ImagesSquare, to: '/media' },
  ]

  return (
    <Page
      title={`Halo, ${user?.name.split(' ')[0]}`}
      description="Ringkasan konten website Bumi Sari Lestari."
      actions={
        <Button icon={Plus} onClick={() => navigate('/products/new')}>
          Produk baru
        </Button>
      }
    >
      <LayerCard className="mb-6 grid gap-px overflow-hidden bg-kumo-hairline p-0 sm:grid-cols-2">
        {tiles.map((t) => (
          <button key={t.label} onClick={() => navigate(t.to)} className="group flex flex-col items-start justify-start bg-kumo-base p-5 text-left transition hover:bg-kumo-tint">
            <span className="flex items-center gap-2 text-sm text-kumo-subtle">
              <t.icon size={16} /> {t.label}
            </span>
            <span className="mt-2 block text-[28px] font-semibold tabular-nums text-kumo-strong">{t.value ?? '-'}</span>
            <span className="text-xs text-kumo-subtle">{t.sub}</span>
          </button>
        ))}
      </LayerCard>

      <LayerCard className="p-0">
        <LayerCard.Secondary className="flex items-center justify-between">
          <span>Perlu dilengkapi</span>
          <span className="text-xs font-normal text-kumo-subtle">{products && open.length ? `${open.length} produk` : ''}</span>
        </LayerCard.Secondary>
        <LayerCard.Primary className="p-0">
          {products && !open.length ? (
            <p className="flex items-center gap-2 px-5 py-6 text-sm text-kumo-default">
              <CheckCircle size={16} weight="fill" className="text-kumo-success" /> Semua produk sudah lengkap.
            </p>
          ) : (
            <ul className="divide-y divide-kumo-hairline">
              {open.map((p) => (
                <li key={p.id}>
                  <button onClick={() => navigate(`/products/${p.id}`)} className="flex w-full items-center gap-3 px-5 py-3 text-left transition hover:bg-kumo-tint">
                    <Thumb id={p.poster || p.cutout} className="size-10 rounded-md" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-kumo-strong">{p.title}</span>
                      <span className="block truncate text-xs text-kumo-subtle">{todo(p)}</span>
                    </span>
                    <StateBadge state={p.state} />
                    <CaretRight size={14} className="shrink-0 text-kumo-subtle" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </LayerCard.Primary>
      </LayerCard>

      <LayerCard className="mt-6 p-0">
        <LayerCard.Secondary>Halaman</LayerCard.Secondary>
        <LayerCard.Primary className="p-0">
          <ul className="divide-y divide-kumo-hairline">
            {PAGE_KEYS.map((key) => {
              const row = pages?.items.find((p) => p.key === key)
              const Icon = PAGE_ICON[key]
              return (
                <li key={key}>
                  <button onClick={() => navigate(pageRoute(key))} className="flex w-full items-center gap-3 px-5 py-3 text-left transition hover:bg-kumo-tint">
                    <Icon size={18} className="shrink-0 text-kumo-subtle" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-kumo-strong">{PAGES[key].title}</span>
                      <span className="block truncate text-xs text-kumo-subtle">{row ? `Diubah ${ago(row.updated_at)}` : pages ? 'Belum pernah disimpan, website memakai isi bawaan' : ''}</span>
                    </span>
                    {pages && <StateBadge state={row?.ever_published ? 'published' : 'draft'} dirty={!!row?.dirty} />}
                    <CaretRight size={14} className="shrink-0 text-kumo-subtle" />
                  </button>
                </li>
              )
            })}
          </ul>
        </LayerCard.Primary>
      </LayerCard>
    </Page>
  )
}
