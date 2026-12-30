import { useState } from 'react'
import { Badge, Button, Dialog, Loader } from '@cloudflare/kumo'
import { ClockCounterClockwise, X } from '@phosphor-icons/react'
import type { Lang } from '../../../cms/content'
import { useAside } from '../layout/Page'
import { PUBLIC_SITE } from '../layout/Shell'
import { api, type ApiError } from '../lib/api'
import { dateTime } from '../lib/format'
import type { Version } from '../lib/types'
import { PreviewDialog } from './PreviewDialog'
import { useToasts } from './Toaster'

const NAMED = 4
const whatChanged = (v: Version, oldest: boolean) =>
  v.changes.length ? `Mengubah ${v.changes.slice(0, NAMED).join(', ')}${v.changes.length > NAMED ? `, dan ${v.changes.length - NAMED} lainnya` : ''}` : oldest ? 'Versi paling lama yang tersimpan' : ''

/** "Versi sebelumnya": what was on the website before. Using one fills the form; the website changes only after it is put live again. */
export function VersionsButton<T>({ base, lang, unsaved, onUse }: { base: string; lang: Lang; unsaved: boolean; onUse: (content: T) => void }) {
  const toasts = useToasts()
  const { closeAside } = useAside()
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState<Version[] | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  const attempt = async (key: string, fn: () => Promise<void>) => {
    if (busy) return
    setBusy(key)
    try {
      await fn()
    } catch (e) {
      toasts.add({ title: 'Gagal', description: (e as ApiError).message, variant: 'error' })
    } finally {
      setBusy(null)
    }
  }
  const show = () => {
    setOpen(true)
    setItems(null)
    void attempt('list', async () => {
      try {
        setItems((await api<{ items: Version[] }>(`${base}/versions`)).items)
      } catch (e) {
        setOpen(false)
        throw e
      }
    })
  }
  const look = (v: Version) => attempt(`look-${v.id}`, async () => setPreviewUrl(PUBLIC_SITE + (await api<{ path: string }>(`${base}/versions/${v.id}/preview`, { body: { lang } })).path))
  const use = (v: Version) =>
    attempt(`use-${v.id}`, async () => {
      onUse((await api<{ content: T }>(`${base}/versions/${v.id}`)).content)
      setOpen(false)
      closeAside()
      toasts.add({ title: `Versi ${dateTime(v.at)} sudah dipasang di form`, description: 'Website belum berubah. Periksa dulu, lalu tekan “Tayangkan ke website”.', variant: 'success' })
    })

  return (
    <>
      <Button className="w-full justify-center" icon={ClockCounterClockwise} onClick={show}>
        Versi sebelumnya
      </Button>
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog size="lg" className="flex max-h-[85dvh] w-[min(640px,94vw)] max-w-none flex-col overflow-hidden p-0">
          <div className="flex shrink-0 items-start gap-3 border-b border-kumo-line px-5 py-4">
            <div className="min-w-0 flex-1">
              <Dialog.Title className="text-lg font-semibold text-kumo-strong">Versi sebelumnya</Dialog.Title>
              <Dialog.Description className="mt-0.5 text-sm text-kumo-subtle">Salah ubah? Pilih isi yang pernah tayang untuk dipakai lagi.{unsaved && ' Perubahan yang belum disimpan akan diganti.'}</Dialog.Description>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Tutup" className="grid size-8 shrink-0 place-items-center rounded-lg text-kumo-subtle transition hover:bg-kumo-tint hover:text-kumo-strong">
              <X size={16} />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {!items ? (
              <div className="grid place-items-center py-14">
                <Loader />
              </div>
            ) : items.length < 2 ? (
              <p className="px-5 py-10 text-center text-sm text-kumo-subtle">Belum ada versi lain. Setiap kali kamu menekan “Tayangkan ke website”, isinya tersimpan di sini.</p>
            ) : (
              <ul className="divide-y divide-kumo-hairline">
                {items.map((v, i) => (
                  <li key={v.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4">
                    <div className="min-w-0 flex-1 basis-64">
                      <p className="flex flex-wrap items-center gap-2 text-[15px] font-medium text-kumo-strong">
                        {dateTime(v.at)}
                        {v.live && (
                          <Badge variant="success" appearance="dot">
                            Sedang tayang
                          </Badge>
                        )}
                      </p>
                      <p className="mt-0.5 text-sm text-kumo-subtle">{[v.by && `oleh ${v.by}`, whatChanged(v, i === items.length - 1)].filter(Boolean).join(' · ')}</p>
                    </div>
                    {!v.live && (
                      <div className="flex gap-2">
                        <Button size="sm" loading={busy === `look-${v.id}`} disabled={!!busy} onClick={() => void look(v)}>
                          Lihat dulu
                        </Button>
                        <Button size="sm" variant="primary" loading={busy === `use-${v.id}`} disabled={!!busy} onClick={() => void use(v)}>
                          Pakai versi ini
                        </Button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Dialog>
      </Dialog.Root>
      <PreviewDialog url={previewUrl} onClose={() => setPreviewUrl(null)} />
    </>
  )
}
