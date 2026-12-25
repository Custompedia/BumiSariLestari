import { memo, useCallback, useMemo, useState } from 'react'
import { Empty, LinkButton, Loader } from '@cloudflare/kumo'
import { ArrowLeft } from '@phosphor-icons/react'
import type { FramedPhoto, Lang, Tx } from '../../../cms/content'
import { COUNTRIES, countryOf } from '../../../cms/countries'
import { PAGES, blankCertificate, fieldPath, type CertificateEntry, type Field, type FileRef, type MarketEntry, type PageDoc, type PageKey } from '../../../cms/pages'
import { Chip } from '../components/Chip'
import { EditLangProvider, FieldShell, LangTabs, Section, TextField, TxField } from '../components/Fields'
import { FileSlot } from '../components/FileSlot'
import { FramedPhotoField } from '../components/FocusField'
import { ImageSlot } from '../components/ImageSlot'
import { LeaveDialog } from '../components/LeaveDialog'
import { SuggestContext } from '../components/MediaPicker'
import { PreviewDialog } from '../components/PreviewDialog'
import { PagePublishPanel } from '../components/PublishPanel'
import { Repeater } from '../components/Repeater'
import { SaveBar } from '../components/SaveBar'
import { StateBadge } from '../components/StateBadge'
import { Toggle } from '../components/Toggle'
import { ASIDE_CLOSE_MS, AsideSection, Page, useAside } from '../layout/Page'
import { PUBLIC_SITE } from '../layout/Shell'
import { ago } from '../lib/format'
import { sitePath } from '../lib/labels'
import { usePageEditor } from '../lib/usePageEditor'

/*
 * The form of any page: its sections and fields come from cms/pages.ts, so a new field there needs nothing here. The
 * lists (markets, certificates) have a form of their own below.
 */

const PART = { text: 'text', photo: 'photos', line: 'lines', flag: 'flags', file: 'files' } as const
const valueOf = (d: PageDoc, f: Field): unknown => (f.kind === 'list' ? d[f.key] : d[PART[f.kind]][f.key])
type Change = (f: Field, value: unknown) => void

/** A short text or value shares its row with the next one; everything else takes the full width. */
const isShort = (f: Field) => (f.kind === 'text' && !f.multiline && f.max <= 60) || (f.kind === 'line' && f.max <= 120)

/** Drawn again only when its own value changes: the longest page has more than a hundred fields. */
const FieldView = memo(function FieldView({ f, value, change }: { f: Field; value: unknown; change: Change }) {
  const at = fieldPath(f)
  const set = (v: unknown) => change(f, v)
  switch (f.kind) {
    case 'text':
      return <TxField field={at} label={f.label} required multiline={f.multiline} max={f.max} hint={f.hint} value={value as Tx} onChange={set} />
    case 'line':
      return <TextField field={at} label={f.label} required hint={f.hint} prefix={f.prefix} placeholder={f.placeholder} value={value as string} onChange={set} />
    case 'flag':
      return <Toggle field={at} label={f.label} hint={f.hint} checked={value as boolean} onChange={set} />
    case 'file':
      return (
        <FieldShell label={f.label} hint={f.hint}>
          <FileSlot field={at} value={value as FileRef} onChange={set} />
        </FieldShell>
      )
    case 'photo': {
      const photo = value as FramedPhoto
      if (f.crop)
        return (
          <div className="grid gap-2">
            <FramedPhotoField field={at} label={f.label} crop={f.crop} value={photo} onChange={set} />
            {f.hint && <p className="text-xs text-kumo-subtle">{f.hint}</p>}
          </div>
        )
      return (
        <div className="grid gap-5 md:grid-cols-[minmax(0,260px)_minmax(0,1fr)]">
          <ImageSlot field={at} label={f.label} contain value={photo.id} onChange={(id) => set({ ...photo, id })} />
          {f.hint && <p className="self-center text-sm text-kumo-subtle">{f.hint}</p>}
        </div>
      )
    }
    case 'list':
      return f.key === 'markets' ? <Markets items={value as MarketEntry[]} max={f.max} onChange={set} /> : <Certificates items={value as CertificateEntry[]} max={f.max} onChange={set} />
  }
})

function Fields({ fields, draft, change }: { fields: Field[]; draft: PageDoc; change: Change }) {
  return (
    <div className="grid min-w-0 gap-5 sm:grid-cols-2">
      {fields.map((f) => (
        <div key={fieldPath(f)} className={`min-w-0 ${isShort(f) ? '' : 'sm:col-span-2'}`}>
          <FieldView f={f} value={valueOf(draft, f)} change={change} />
        </div>
      ))}
    </div>
  )
}

const BY_NAME = [...COUNTRIES].sort((a, b) => a.name.id.localeCompare(b.name.id, 'id'))

function Markets({ items, max, onChange }: { items: MarketEntry[]; max: number; onChange: (v: MarketEntry[]) => void }) {
  return (
    <Repeater
      field="markets"
      items={items}
      onChange={onChange}
      max={max}
      add="Tambah negara"
      blank={(): MarketEntry => ({ code: '', status: 'target', side: 'right' })}
      title={(m) => countryOf(m.code)?.name.id ?? 'Pilih negara'}
      render={(m, set) => (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <FieldShell label="Negara" required>
            <select
              aria-label="Negara"
              className="h-10 w-full rounded-lg bg-kumo-base px-3 text-[15px] text-kumo-default outline-none ring-1 ring-kumo-line focus:ring-[1.5px] focus:ring-kumo-focus/60"
              value={m.code}
              onChange={(e) => set({ ...m, code: e.target.value, side: countryOf(e.target.value)?.side ?? m.side })}
            >
              <option value="">Pilih negara</option>
              {BY_NAME.map((c) => (
                <option key={c.code} value={c.code} disabled={c.code !== m.code && items.some((x) => x.code === c.code)}>
                  {c.name.id}
                </option>
              ))}
            </select>
          </FieldShell>
          <FieldShell label="Status">
            <div className="flex flex-wrap gap-2">
              <Chip on={m.status === 'active'} onClick={() => set({ ...m, status: 'active' })}>
                Aktif
              </Chip>
              <Chip on={m.status === 'target'} onClick={() => set({ ...m, status: 'target' })}>
                Berikutnya
              </Chip>
            </div>
          </FieldShell>
          <FieldShell label="Nama di peta">
            <div className="flex flex-wrap gap-2">
              <Chip on={m.side === 'left'} onClick={() => set({ ...m, side: 'left' })}>
                Kiri pin
              </Chip>
              <Chip on={m.side === 'right'} onClick={() => set({ ...m, side: 'right' })}>
                Kanan pin
              </Chip>
            </div>
          </FieldShell>
        </div>
      )}
    />
  )
}

function Certificates({ items, max, onChange }: { items: CertificateEntry[]; max: number; onChange: (v: CertificateEntry[]) => void }) {
  return (
    <Repeater
      field="certificates"
      items={items}
      onChange={onChange}
      max={max}
      add="Tambah sertifikat"
      blank={blankCertificate}
      title={(c) => c.name.id || c.name.en || 'Sertifikat baru'}
      render={(c, set, i) => (
        <>
          <TxField field={`certificates.${i}.name`} label="Nama" required max={100} value={c.name} onChange={(name) => set({ ...c, name })} />
          <FieldShell label="PDF" hint="Boleh kosong: namanya tetap tampil, tanpa tautan unduh.">
            <FileSlot field={`certificates.${i}.file`} value={c.file} onChange={(file) => set({ ...c, file })} />
          </FieldShell>
          <Toggle field={`certificates.${i}.unconfirmed`} label="Tampilkan label “Menunggu konfirmasi”" hint="Matikan setelah sertifikatnya benar-benar ada." checked={c.unconfirmed} onChange={(unconfirmed) => set({ ...c, unconfirmed })} />
        </>
      )}
    />
  )
}

/** The sections of a long page, to jump to. */
function Contents({ titles }: { titles: string[] }) {
  const { closeAside } = useAside()
  const go = (i: number) => {
    // below the desktop breakpoint this list is in a dialog that closes first
    const wait = closeAside() ? ASIDE_CLOSE_MS : 0
    window.setTimeout(() => document.getElementById(`bagian-${i + 1}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), wait)
  }
  return (
    <AsideSection title="Bagian">
      <ol className="-mx-2 grid">
        {titles.map((title, i) => (
          <li key={title}>
            <button type="button" onClick={() => go(i)} className="flex w-full gap-2.5 rounded-md px-2 py-1.5 text-left text-sm text-kumo-default transition hover:bg-kumo-tint">
              <span className="w-5 shrink-0 text-right tabular-nums text-kumo-subtle">{i + 1}</span>
              {title}
            </button>
          </li>
        ))}
      </ol>
    </AsideSection>
  )
}

export default function PageEditor({ pageKey }: { pageKey: PageKey }) {
  const page = PAGES[pageKey]
  const e = usePageEditor(pageKey)
  const [lang, setLang] = useState<Lang>('id')
  const { update } = e
  const change = useCallback<Change>((f, value) => update((d) => (f.kind === 'list' ? { ...d, [f.key]: value } : { ...d, [PART[f.kind]]: { ...d[PART[f.kind]], [f.key]: value } })), [update])
  const language = useMemo(() => ({ lang, setLang }), [lang])
  const suggest = useMemo(() => ({ owner: page.title, group: 'Halaman' }), [page.title])

  // a failed reload must not take the form (and what was typed) away; the error screen is for a page that never opened
  if (e.error && !e.record)
    return (
      <Page title={page.title} aside={false}>
        <Empty title="Halaman tidak bisa dibuka" description={e.error.message} contents={<LinkButton href="/" icon={ArrowLeft}>Kembali ke Ringkasan</LinkButton>} />
      </Page>
    )
  const d = e.draft
  if (!d || !e.record)
    return (
      <div className="grid place-items-center py-32">
        <Loader size="lg" />
      </div>
    )

  const site = PUBLIC_SITE + sitePath(pageKey)
  const long = page.sections.length > 3
  return (
    <EditLangProvider value={language}>
      <SuggestContext.Provider value={suggest}>
        <Page
          wide
          responsiveAside
          sticky
          title={page.title}
          description={page.description}
          pill={<StateBadge state={e.record.published ? 'published' : 'draft'} dirty={e.record.dirty || e.unsaved} />}
          back={{ label: 'Ringkasan', href: '/' }}
          tabs={<LangTabs lang={lang} setLang={setLang} />}
          aside={
            <>
              <PagePublishPanel
                pageKey={pageKey}
                record={e.record}
                unsaved={e.unsaved}
                saving={e.saving}
                publishing={e.publishing}
                issues={e.issues}
                onSave={e.save}
                onPublish={e.publish}
                onPreview={() => void e.preview(lang)}
              />
              {long && <Contents titles={page.sections.map((s) => s.title)} />}
            </>
          }
        >
          <div className="grid gap-6">
            {page.sections.map((s, i) => {
              // fields without a group of their own share one grid with their neighbours
              const runs: { title?: string; fields: Field[] }[] = []
              for (const f of s.fields) {
                const last = runs[runs.length - 1]
                if ('fields' in f) runs.push({ title: f.title, fields: f.fields })
                else if (last && !last.title) last.fields.push(f)
                else runs.push({ fields: [f] })
              }
              return (
                <Section key={s.title} id={`bagian-${i + 1}`} n={long ? i + 1 : undefined} title={s.title} description={s.description} where={s.where} href={s.where && site}>
                  {runs.map((r, j) =>
                    r.title ? (
                      <div key={j} role="group" aria-label={r.title} className="grid min-w-0 gap-4 rounded-lg p-4 ring-1 ring-kumo-hairline">
                        <h3 className="text-sm font-semibold text-kumo-strong">{r.title}</h3>
                        <Fields fields={r.fields} draft={d} change={change} />
                      </div>
                    ) : (
                      <Fields key={j} fields={r.fields} draft={d} change={change} />
                    ),
                  )}
                </Section>
              )
            })}
          </div>
          <SaveBar dirty={e.unsaved} saving={e.saving} onSave={() => void e.save()} onUndo={e.undo} saved={e.record.saved ? `Tersimpan ${ago(e.record.updated_at)}` : 'Belum pernah disimpan'} />
          <LeaveDialog editor={e.leave} />
          <PreviewDialog url={e.previewUrl} onClose={e.closePreview} />
        </Page>
      </SuggestContext.Provider>
    </EditLangProvider>
  )
}
