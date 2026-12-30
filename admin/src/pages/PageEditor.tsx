import { memo, useCallback, useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { Badge, Empty, LinkButton, Loader } from '@cloudflare/kumo'
import { ArrowLeft } from '@phosphor-icons/react'
import type { FramedPhoto, Lang, Tx } from '../../../cms/content'
import { COUNTRIES, countryOf } from '../../../cms/countries'
import { pageTextMax } from '../../../cms/translation'
import { PAGES, blankCertificate, fieldPath, keepAdminFields, type CertificateEntry, type Field, type FileRef, type MarketEntry, type PageDoc, type PageKey, type PageSection } from '../../../cms/pages'
import { Chip } from '../components/Chip'
import { EditLangProvider, FieldShell, Folded, LangTabs, Section, TextField, TxField } from '../components/Fields'
import { FileSlot } from '../components/FileSlot'
import { FramedPhotoField } from '../components/FocusField'
import { ImageSlot } from '../components/ImageSlot'
import { LeaveDialog } from '../components/LeaveDialog'
import { SuggestContext } from '../components/MediaPicker'
import { PreviewDialog } from '../components/PreviewDialog'
import { PagePublishPanel } from '../components/PublishPanel'
import { Repeater } from '../components/Repeater'
import { SaveBar } from '../components/SaveBar'
import { CardGrid, SectionCard } from '../components/SectionCard'
import { StateBadge } from '../components/StateBadge'
import { Toggle } from '../components/Toggle'
import { AsideSection, Page } from '../layout/Page'
import { ago } from '../lib/format'
import { pageRoute } from '../lib/labels'
import { isSingle, issuesIn, sectionOf, sectionRoute, sectionsFor, sectionShot } from '../lib/sections'
import { useOpenField } from '../lib/useOpenField'
import { useIsAdmin } from '../lib/session'
import { usePageEditor } from '../lib/usePageEditor'
import { useTranslate } from '../lib/useTranslate'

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
        <div className="grid items-start gap-4 sm:grid-cols-2">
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
                Sudah kirim
              </Chip>
              <Chip on={m.status === 'target'} onClick={() => set({ ...m, status: 'target' })}>
                Tujuan berikutnya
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

type Run = { title?: string; fields: Field[] }
/** The fields of a section in the blocks they are drawn in: a group on its own, loose neighbours together. */
function runsOf(section: PageSection, rare: boolean): Run[] {
  const runs: Run[] = []
  const keep = (f: Field) => !!(f.kind === 'text' && f.rare) === rare
  for (const f of section.fields) {
    const last = runs[runs.length - 1]
    if ('fields' in f) runs.push({ title: f.title, fields: f.fields.filter(keep) })
    else if (!keep(f)) continue
    else if (last && !last.title) last.fields.push(f)
    else runs.push({ fields: [f] })
  }
  return runs.filter((r) => r.fields.length)
}

const Runs = ({ runs, draft, change }: { runs: Run[]; draft: PageDoc; change: Change }) =>
  runs.map((r, j) =>
    r.title ? (
      <div key={j} role="group" aria-label={r.title} className="grid min-w-0 gap-4 rounded-lg p-4 ring-1 ring-kumo-hairline">
        <h3 className="text-sm font-semibold text-kumo-strong">{r.title}</h3>
        <Fields fields={r.fields} draft={draft} change={change} />
      </div>
    ) : (
      <Fields key={j} fields={r.fields} draft={draft} change={change} />
    ),
  )

/** The other sections of the page, one press away. */
function OtherSections({ pageKey, sections, now }: { pageKey: PageKey; sections: PageSection[]; now: string }) {
  return (
    <AsideSection title="Bagian lain">
      <ul className="-mx-2 grid">
        {sections
          .filter((s) => s.id !== now)
          .map((s) => (
            <li key={s.id}>
              <Link to={sectionRoute(pageKey, s.id)} className="block rounded-md px-2 py-1.5 text-sm text-kumo-default transition hover:bg-kumo-tint">
                {s.title}
              </Link>
            </li>
          ))}
      </ul>
    </AsideSection>
  )
}

/*
 * A page opens as the pictures of its sections; one pressed opens the form of that section alone
 * (/pages/about/peta). What was typed in one section is kept while going to another: it is one document.
 */
export default function PageEditor({ pageKey }: { pageKey: PageKey }) {
  const page = PAGES[pageKey]
  const e = usePageEditor(pageKey)
  const navigate = useNavigate()
  const { section: sid } = useParams()
  const single = isSingle(pageKey)
  const isAdmin = useIsAdmin()
  const sections = sectionsFor(pageKey, isAdmin)
  const section = single ? page.sections[0] : sections.find((s) => s.id === sid)
  const [lang, setLang] = useState<Lang>('id')
  const { update } = e
  const change = useCallback<Change>((f, value) => update((d) => (f.kind === 'list' ? { ...d, [f.key]: value } : { ...d, [PART[f.kind]]: { ...d[PART[f.kind]], [f.key]: value } })), [update])
  const openField = useCallback(
    (field: string) => {
      const to = sectionOf(pageKey, field)
      if (!to || single || to.id === sid || (to.adminOnly && !isAdmin)) return false
      navigate(sectionRoute(pageKey, to.id))
      return true
    },
    [navigate, pageKey, sid, single, isAdmin],
  )
  const maxOf = useMemo(() => pageTextMax(pageKey, isAdmin), [pageKey, isAdmin])
  const translate = useTranslate({ doc: e.draft, live: e.record?.live, maxOf, update, setLang })
  const language = useMemo(() => ({ lang, setLang, openField, translate }), [lang, openField, translate])
  const suggest = useMemo(() => ({ owner: page.title, group: 'Halaman' }), [page.title])
  useOpenField(!!e.draft && !!section, lang, setLang)
  // (a block: scrollTo returns a promise in newer browsers, and an effect may only return a cleanup)
  useEffect(() => {
    document.querySelector('.admin-scroll')?.scrollTo(0, 0)
  }, [sid])

  if (sid && !section) return <Navigate to={pageRoute(pageKey)} replace />
  // a failed reload must not take the form (and what was typed) away; the error screen is for a page that never opened
  if (e.error && !e.record)
    return (
      <Page title={page.title} aside={false}>
        <Empty title="Halaman tidak bisa dibuka" description={e.error.message} contents={<LinkButton href="/" icon={ArrowLeft}>Kembali ke Mulai</LinkButton>} />
      </Page>
    )
  const d = e.draft
  if (!d || !e.record)
    return (
      <div className="grid place-items-center py-32">
        <Loader size="lg" />
      </div>
    )

  const shot = section && sectionShot(pageKey, section.id)
  const rare = section ? runsOf(section, true) : []
  const back = section && !single ? { label: page.title, href: pageRoute(pageKey) } : pageRoute(pageKey).startsWith('/pages/') ? { label: 'Halaman website', href: '/pages' } : undefined
  return (
    <EditLangProvider value={language}>
      <SuggestContext.Provider value={suggest}>
        <Page
          wide
          responsiveAside
          sticky
          title={section && !single ? section.title : page.title}
          description={section && !single ? section.description : `${page.description}${section ? '' : ' Pilih bagian yang mau diubah.'}`}
          pill={<StateBadge state={e.record.published ? 'published' : 'draft'} dirty={e.record.dirty || e.unsaved} />}
          back={back}
          tabs={section && <LangTabs lang={lang} setLang={setLang} translate={translate} />}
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
                onUseVersion={(old) => update((now) => (isAdmin ? old : keepAdminFields(pageKey, now, old)))}
              />
              {section && !single && <OtherSections pageKey={pageKey} sections={sections} now={section.id} />}
            </>
          }
        >
          {section ? (
            <div key={section.id} className="grid gap-6">
              {shot && (
                <figure className="flex flex-col gap-3 rounded-xl bg-kumo-recessed p-3 ring-1 ring-kumo-hairline sm:flex-row sm:items-center sm:gap-5">
                  <img src={shot} alt="" width={800} height={500} className="aspect-[16/10] w-full rounded-lg object-cover ring-1 ring-kumo-line sm:w-72" />
                  <figcaption className="text-sm text-kumo-subtle">
                    <span className="block font-medium text-kumo-strong">Bagian ini di website</span>
                    Gambar contoh supaya mudah dikenali. Untuk melihat hasil perubahanmu, tekan “Lihat dulu”.
                    {section.where && <span className="mt-1 block">Dipakai di: {section.where}</span>}
                  </figcaption>
                </figure>
              )}
              <Section title="Yang bisa diubah">
                <Runs runs={runsOf(section, false)} draft={d} change={change} />
              </Section>
              {rare.length > 0 && (
                <Folded title="Jarang diubah" hint="Teks kecil, tombol, dan keterangan foto">
                  <Runs runs={rare} draft={d} change={change} />
                </Folded>
              )}
            </div>
          ) : (
            <CardGrid>
              {sections.map((s) => {
                const missing = issuesIn(pageKey, s, e.issues).length
                return (
                  <SectionCard
                    key={s.id}
                    to={sectionRoute(pageKey, s.id)}
                    shot={sectionShot(pageKey, s.id)}
                    title={s.title}
                    badge={missing ? <Badge variant="warning">{missing} belum diisi</Badge> : undefined}
                  />
                )
              })}
            </CardGrid>
          )}
          {(section || e.unsaved) && <SaveBar dirty={e.unsaved} saving={e.saving} onSave={() => void e.save()} onUndo={e.undo} saved={e.record.saved ? `Tersimpan ${ago(e.record.updated_at)}` : 'Belum pernah disimpan'} />}
          <LeaveDialog editor={e.leave} />
          <PreviewDialog url={e.previewUrl} onClose={e.closePreview} />
        </Page>
      </SuggestContext.Provider>
    </EditLangProvider>
  )
}
