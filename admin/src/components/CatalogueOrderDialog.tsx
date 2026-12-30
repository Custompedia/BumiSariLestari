import { useEffect, useState } from 'react'
import { CATEGORIES, inOrder, type Category } from '../../../cms/content'
import { api } from '../lib/api'
import { CATEGORY_LABEL } from '../lib/labels'
import type { ListItem } from '../lib/types'
import { mutate } from '../lib/useFetch'
import { ReorderDialog } from './ReorderDialog'

const ALL = 'all'
const PATH = '/products/order'

/** The one order of the products (`items` come in it), as a whole or category by category. */
export function CatalogueOrderDialog({ open, onOpenChange, items }: { open: boolean; onOpenChange: (o: boolean) => void; items: ListItem[] }) {
  const [tab, setTab] = useState<string>(ALL)
  const [moved, setMoved] = useState<number[] | null>(null)
  useEffect(() => {
    if (open) (setMoved(null), setTab(ALL))
  }, [open])
  const all = moved ? inOrder(items, moved, (i) => i.id) : items
  const shown = tab === ALL ? all : all.filter((i) => i.category === (tab as Category))

  return (
    <ReorderDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Urutan produk"
      description="Seret untuk mengubah urutan di Beranda, halaman Produk, dan form penawaran. Di halaman Produk, produk unggulan selalu lebih dulu. Langsung tayang setelah disimpan."
      tabs={[{ key: ALL, label: 'Semua' }, ...CATEGORIES.map((c) => ({ key: c, label: CATEGORY_LABEL[c] }))]}
      tab={tab}
      onTab={setTab}
      list={shown}
      empty="Belum ada yang bisa diurutkan."
      changed={!!moved}
      onMove={(ids) => {
        // the ones on show trade places among themselves; the others stay where they are
        const next = [...ids]
        setMoved(all.map((i) => (ids.includes(i.id) ? next.shift()! : i.id)))
      }}
      onSave={async () => {
        await api(PATH, { method: 'PUT', body: { ids: moved } })
        mutate(PATH)
      }}
    />
  )
}
