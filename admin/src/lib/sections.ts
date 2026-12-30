import { fieldPath, PAGES, type Field, type FieldGroup, type PageDoc, type PageKey, type PageSection } from '../../../cms/pages'
import type { Issue } from '../../../cms/checklist'
import { pageRoute } from './labels'

/* A page is edited one section at a time (cms/pages.ts): each has its own address and a picture of where it is. */

/** The sections someone may change: the ones that show on every page or in Google are for an admin. */
export const sectionsFor = (key: PageKey, isAdmin: boolean) => PAGES[key].sections.filter((s) => isAdmin || !s.adminOnly)

/** A page with one section opens straight at its form. */
export const isSingle = (key: PageKey) => PAGES[key].sections.length === 1
export const sectionRoute = (key: PageKey, id: string) => (isSingle(key) ? pageRoute(key) : `${pageRoute(key)}/${id}`)
/** The picture of a section (scripts/section-shots.mjs); none for how the page looks on Google. */
export const sectionShot = (key: PageKey, id: string) => (id === 'google' ? null : `/sections/${key}-${id}.webp`)

const flat = (fields: (Field | FieldGroup)[]) => fields.flatMap((f) => ('fields' in f ? f.fields : [f]))
/** The section a checklist path is in ("text.home.land.title", "certificates.0.name"). */
export const sectionOf = (key: PageKey, field: string): PageSection | undefined =>
  PAGES[key].sections.find((s) => flat(s.fields).some((f) => fieldPath(f) === field || (f.kind === 'list' && field.startsWith(`${f.key}.`))))

export const issuesIn = (key: PageKey, section: PageSection, issues: Issue[]) => issues.filter((i) => sectionOf(key, i.field) === section)

export interface PageTodo {
  key: string
  title: string
  text: string
  to: string
}
/** What a page still shows as a stand-in: values marked "Menunggu konfirmasi", a missing catalogue, certificates without a PDF. */
export function pageTodos(key: PageKey, d: PageDoc, isAdmin: boolean): PageTodo[] {
  const out: PageTodo[] = []
  for (const s of sectionsFor(key, isAdmin)) {
    const open = flat(s.fields).filter((f) => f.kind === 'flag' && d.flags[f.key])
    if (open.length) out.push({ key: `${key}-${s.id}`, title: s.title, text: `${PAGES[key].title} · masih tertulis “Menunggu konfirmasi” di website`, to: `${sectionRoute(key, s.id)}?isi=${encodeURIComponent(fieldPath(open[0]))}` })
  }
  if (key === 'site' && !d.files.catalogue?.file) out.push({ key: 'catalogue', title: 'Katalog PDF', text: 'Belum diunggah, tombolnya sekarang membuka WhatsApp', to: `${sectionRoute('site', 'katalog')}?isi=files.catalogue` })
  if (key === 'certificates') {
    const bare = d.certificates.filter((c) => c.unconfirmed || !c.file.file).length
    if (bare) out.push({ key: 'certificates', title: 'Sertifikat', text: `${bare} sertifikat belum ada PDF atau belum dipastikan`, to: pageRoute('certificates') })
  }
  return out
}
