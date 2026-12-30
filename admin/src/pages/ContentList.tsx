import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { Badge, Button, DropdownMenu, Empty, InputGroup, LayerCard, Pagination, Select } from '@cloudflare/kumo'
import {
  ArrowClockwise,
  ArrowCounterClockwise,
  ArrowSquareOut,
  DotsThree,
  Eye,
  EyeSlash,
  MagnifyingGlass,
  Package,
  PencilSimple,
  ArrowsDownUp,
  Plus,
  RocketLaunch,
  Trash,
} from '@phosphor-icons/react'
import { CATEGORIES, inOrder } from '../../../cms/content'
import { Chip } from '../components/Chip'
import { CatalogueOrderDialog } from '../components/CatalogueOrderDialog'
import { StateBadge } from '../components/StateBadge'
import { Thumb } from '../components/Thumb'
import { Page } from '../layout/Page'
import { PUBLIC_SITE } from '../layout/Shell'
import { useContentActions } from '../lib/actions'
import { ago, matches } from '../lib/format'
import { CATEGORY_LABEL, KINDS } from '../lib/labels'
import { useIsAdmin } from '../lib/session'
import { inUse, productTask } from '../lib/tasks'
import type { Kind, ListItem } from '../lib/types'
import { useFetch } from '../lib/useFetch'

const PER_PAGE = 15
const TABS = [
  ['active', 'Semua'],
  ['published', 'Tayang'],
  ['changed', 'Ada perubahan'],
  ['draft', 'Belum tayang'],
  ['taken_down', 'Disembunyikan'],
  ['trashed', 'Tempat sampah'],
] as const

/** Which status tab a row belongs to; "Ada perubahan" = live, with edits not yet on the website. */
const inTab = (i: ListItem, tab: string) => (tab === 'active' ? i.state !== 'trashed' : tab === 'changed' ? i.state === 'published' && !!i.dirty : i.state === tab)

/** The words and the page on the website of each list. */
const LISTS = {
  product: {
    title: 'Produk',
    page: 'Halaman Produk',
    path: 'products',
    noun: 'produk',
    icon: Package,
    description: 'Pilih produk yang mau diubah, atau tambah yang baru.',
    search: 'Cari nama produk',
  },
} as const

/* One kind of record: status tabs, a search card, then the list. */
export function ContentList({ kind }: { kind: Kind }) {
  const list = LISTS[kind]
  const k = KINDS[kind]
  const navigate = useNavigate()
  const { data, loading, reload } = useFetch<{ items: ListItem[] }>(k.api)
  const order = useFetch<{ ids: number[] }>(`${k.api}/order`)
  const actions = useContentActions(kind)
  // opened from "Mau mengubah apa?": the same list with a question on top, and a product opens at that field (lib/tasks.ts)
  const [params, setParams] = useSearchParams()
  const task = productTask(params.get('tugas'))
  const onlyMissing = !!task && params.get('kurang') === '1'
  const [q, setQ] = useState('')
  const [tab, setTab] = useState('active')
  const [sort, setSort] = useState('order')
  const [category, setCategory] = useState('all')
  const [ordering, setOrdering] = useState(false)
  const [page, setPage] = useState(1)

  // in the order of the website (by id first: ones without a place in it then stand as on the website)
  const inPlace = useMemo(() => inOrder([...(data?.items ?? [])].sort((a, b) => a.id - b.id), order.data?.ids ?? [], (i) => i.id), [data, order.data])
  const items = category === 'all' ? inPlace : inPlace.filter((i) => i.category === category)
  /** what stands under the name, and is searched */
  const about = (i: ListItem) => (task ? [CATEGORY_LABEL[i.category], task.now(i)] : [CATEGORY_LABEL[i.category], i.priority === 1 ? 'Produk unggulan' : '']).filter(Boolean)
  const open = (i: ListItem) => `${k.route}/${i.id}${task ? `?isi=${encodeURIComponent(task.field)}` : ''}`

  const rows = (() => {
    let r = items.filter((i) => (task ? inUse(i) && (!onlyMissing || task.missing(i)) : inTab(i, tab)))
    if (q.trim()) r = r.filter((i) => matches(`${i.title} ${i.slug} ${about(i).join(' ')}`, q))
    if (sort === 'updated') return [...r].sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    if (sort === 'title') return [...r].sort((a, b) => a.title.localeCompare(b.title, 'id'))
    return r
  })()

  const pageRows = rows.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  const all = items
  const count = (t: string) => all.filter((i) => inTab(i, t)).length
  const tabs = TABS.filter(([t]) => t === 'active' || t === tab || count(t) > 0)
  // the last item left this tab (restored, published, removed): back to the full list rather than an empty tab
  const emptied = !!data && tab !== 'active' && count(tab) === 0
  useEffect(() => {
    if (emptied) setTab('active')
  }, [emptied])
  const reset = () => setPage(1)
  const filtered = !!q.trim() || onlyMissing || tab !== 'active' || category !== 'all'
  const Icon = list.icon
  const site = `${PUBLIC_SITE}/id/${list.path}`

  return (
    <Page
      title={task ? task.ask : list.title}
      back={task && { label: 'Mulai', href: '/' }}
      pill={task ? undefined : (
        <a href={site} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[13px] font-medium ring-1 ring-kumo-line transition hover:bg-kumo-tint">
          {list.page} <ArrowSquareOut size={12} />
        </a>
      )}
      description={task ? 'Pilih produknya, nanti langsung dibuka di isiannya.' : list.description}
      actions={task ? undefined : (
        <>
          <Button icon={ArrowsDownUp} disabled={!data || !order.data} onClick={() => setOrdering(true)}>
            Atur urutan
          </Button>
          <Button variant="primary" icon={Plus} onClick={() => navigate(`${k.route}/new`)}>
            {k.newLabel}
          </Button>
        </>
      )}
    >
      {/* status tabs, underlined like Cloudflare's page tabs */}
      {task ? (
        <div className="mb-5 flex flex-wrap gap-2">
          <Chip on={!onlyMissing} onClick={() => (setParams({ tugas: task.key }, { replace: true }), reset())}>
            Semua produk
          </Chip>
          <Chip on={onlyMissing} onClick={() => (setParams({ tugas: task.key, kurang: '1' }, { replace: true }), reset())}>
            {task.key === 'pastikan' ? 'Belum pasti' : 'Belum diisi'} ({items.filter((i) => inUse(i) && task.missing(i)).length})
          </Chip>
        </div>
      ) : (
      <nav className="mb-5 flex flex-wrap gap-x-6 border-b border-kumo-line" aria-label="Status">
        {tabs.map(([t, label]) => (
          <button
            key={t}
            onClick={() => (setTab(t), reset())}
            aria-current={tab === t ? 'page' : undefined}
            className={`-mb-px flex shrink-0 items-center gap-2 border-b-2 pb-2.5 text-sm transition ${tab === t ? 'border-kumo-brand font-medium text-kumo-strong' : 'border-transparent text-kumo-subtle hover:text-kumo-strong'}`}
          >
            {label}
            <span className={`rounded-full px-1.5 py-px text-xs tabular-nums ${tab === t ? 'bg-kumo-tint text-kumo-strong' : 'bg-kumo-recessed text-kumo-subtle'}`}>{data ? count(t) : '-'}</span>
          </button>
        ))}
      </nav>
      )}

      <div className="mb-5 rounded-xl bg-kumo-recessed p-1.5 ring-1 ring-kumo-hairline">
        <div className="admin-filterbar flex flex-wrap items-stretch gap-0 overflow-hidden rounded-lg bg-kumo-base ring-1 ring-kumo-line sm:flex-nowrap">
          <InputGroup className="min-w-0 flex-1 rounded-none border-0 shadow-none ring-0 focus-within:ring-0">
            <InputGroup.Addon>
              <MagnifyingGlass size={16} />
            </InputGroup.Addon>
            <InputGroup.Input placeholder={list.search} aria-label="Cari" value={q} onChange={(e) => (setQ(e.target.value), reset())} />
          </InputGroup>
          <Divider />
          <Select
            aria-label="Kategori"
            className="w-auto min-w-40 rounded-none border-0 shadow-none ring-0"
            value={category}
            onValueChange={(v) => (setCategory(String(v)), reset())}
            items={{ all: 'Semua kategori', ...Object.fromEntries(CATEGORIES.map((c) => [c, CATEGORY_LABEL[c]])) }}
          />
          <Divider />
          <Select
            aria-label="Urutkan"
            className="w-auto min-w-44 rounded-none border-0 shadow-none ring-0"
            value={sort}
            onValueChange={(v) => setSort(String(v))}
            items={{ order: 'Urutan di website', updated: 'Terakhir diubah', title: 'Nama A-Z' }}
          />
          <Divider />
          <button onClick={() => (void reload(), void order.reload())} className="grid w-11 shrink-0 place-items-center text-kumo-subtle transition hover:bg-kumo-tint" aria-label="Muat ulang">
            <ArrowClockwise size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {data && rows.length === 0 ? (
        <Empty
          className="border-kumo-line bg-kumo-base"
          icon={<Icon size={44} />}
          title={onlyMissing && !q.trim() && category === 'all' ? 'Semua produk sudah diisi' : filtered ? 'Tidak ada yang cocok' : `Belum ada ${list.noun}`}
          description={filtered ? 'Coba kata kunci atau pilihan lain.' : 'Mulai dengan membuat yang pertama.'}
          contents={
            filtered ? undefined : (
              <Button variant="primary" icon={Plus} onClick={() => navigate(`${k.route}/new`)}>
                {k.newLabel}
              </Button>
            )
          }
        />
      ) : (
        <LayerCard className="p-0">
          <LayerCard.Secondary className="flex items-center justify-between">
            <span>{tab === 'active' ? `Semua ${list.noun}` : TABS.find(([t]) => t === tab)?.[1]}</span>
            <span className="text-xs font-normal text-kumo-subtle">{data ? `${rows.length} ${list.noun}` : ''}</span>
          </LayerCard.Secondary>
          <LayerCard.Primary className="p-0">
            <ul className="divide-y divide-kumo-hairline">
              {!data &&
                Array.from({ length: 6 }, (_, i) => (
                  <li key={i} className="px-5 py-3">
                    <div className="h-10 animate-pulse rounded-md bg-kumo-recessed" />
                  </li>
                ))}
              {pageRows.map((r) => (
                <li key={r.id} className="admin-content-row flex cursor-pointer items-center gap-3 px-5 py-3 transition hover:bg-kumo-tint" onClick={() => navigate(open(r))}>
                  <Thumb id={r.poster || r.cutout} className="size-12 rounded-md" />
                  <span className="min-w-0 flex-1">
                    <span className="flex min-w-0 items-center gap-2">
                      <Link to={open(r)} className="truncate text-sm font-medium text-kumo-strong hover:underline" onClick={(event) => event.stopPropagation()}>
                        {r.title || 'Tanpa nama'}
                      </Link>
                      {!!r.featured && <Badge variant="outline">Beranda</Badge>}
                      {!!r.unconfirmed && <Badge variant="outline">Menunggu konfirmasi</Badge>}
                    </span>
                    <span className="block truncate text-xs text-kumo-subtle">
                      {about(r).join(' · ')}
                      {!r.poster && !r.cutout && r.state !== 'trashed' && <span className="text-kumo-warning"> · belum ada foto</span>}
                    </span>
                  </span>
                  <span className="hidden w-36 shrink-0 text-right text-xs text-kumo-subtle md:block">
                    Diubah {ago(r.updated_at)}
                    {r.updated_by && <span className="block text-kumo-inactive">oleh {r.updated_by}</span>}
                  </span>
                  <span className="admin-content-status flex w-40 shrink-0 justify-end">
                    <StateBadge state={r.state} dirty={!!r.dirty} />
                  </span>
                  <span onClick={(e) => e.stopPropagation()}>
                    <RowMenu kind={kind} row={r} actions={actions} onEdit={() => navigate(`${k.route}/${r.id}`)} />
                  </span>
                </li>
              ))}
            </ul>
          </LayerCard.Primary>
        </LayerCard>
      )}

      {rows.length > PER_PAGE && (
        <div className="mt-5 flex justify-end">
          <Pagination page={page} setPage={setPage} perPage={PER_PAGE} totalCount={rows.length} />
        </div>
      )}
      {actions.dialog}
      <CatalogueOrderDialog open={ordering} onOpenChange={setOrdering} items={inPlace.filter((i) => i.state !== 'trashed')} />
    </Page>
  )
}

const Divider = () => <span className="hidden w-px shrink-0 bg-kumo-line sm:block" />

function RowMenu({ kind, row, actions, onEdit }: { kind: Kind; row: ListItem; actions: ReturnType<typeof useContentActions>; onEdit: () => void }) {
  const live = row.state === 'published'
  const isAdmin = useIsAdmin()
  return (
    <DropdownMenu>
      <DropdownMenu.Trigger render={<Button variant="ghost" size="sm" shape="square" aria-label={`Pilihan untuk ${row.title}`} icon={<DotsThree weight="bold" size={18} />} />} />
      <DropdownMenu.Content align="end" className="min-w-52">
        {row.state === 'trashed' ? (
          <>
            <DropdownMenu.Item icon={ArrowCounterClockwise} onClick={() => void actions.restore(row.id, row.title)}>
              Kembalikan
            </DropdownMenu.Item>
            {isAdmin && (
              <DropdownMenu.Item icon={Trash} variant="danger" onClick={() => void actions.remove(row.id, row.title)}>
                Hapus permanen
              </DropdownMenu.Item>
            )}
          </>
        ) : (
          <>
            <DropdownMenu.Item icon={PencilSimple} onClick={onEdit}>
              Ubah
            </DropdownMenu.Item>
            <DropdownMenu.Item icon={Eye} onClick={() => void actions.preview(row.id)}>
              Lihat dulu hasilnya
            </DropdownMenu.Item>
            {live && (
              <DropdownMenu.LinkItem href={`${PUBLIC_SITE}${KINDS[kind].site(row.slug)}`} target="_blank" icon={ArrowSquareOut}>
                Lihat di website
              </DropdownMenu.LinkItem>
            )}
            <DropdownMenu.Separator />
            {(!live || !!row.dirty) && (
              <DropdownMenu.Item icon={RocketLaunch} onClick={() => void actions.publish(row.id, row.title)}>
                Tayangkan ke website
              </DropdownMenu.Item>
            )}
            {live && (
              <DropdownMenu.Item icon={EyeSlash} onClick={() => void actions.takedown(row.id, row.title)}>
                Sembunyikan dari website
              </DropdownMenu.Item>
            )}
            <DropdownMenu.Separator />
            <DropdownMenu.Item icon={Trash} variant="danger" onClick={() => void actions.trash(row.id, row.title, live)}>
              Pindahkan ke tempat sampah
            </DropdownMenu.Item>
          </>
        )}
      </DropdownMenu.Content>
    </DropdownMenu>
  )
}
