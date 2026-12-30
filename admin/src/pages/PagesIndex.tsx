import { PAGES } from '../../../cms/pages'
import { CardGrid, SectionCard } from '../components/SectionCard'
import { StateBadge } from '../components/StateBadge'
import { Page } from '../layout/Page'
import { pageRoute } from '../lib/labels'
import { SITE_PAGES } from '../lib/pageIcons'
import { sectionShot } from '../lib/sections'
import type { PageRow } from '../lib/types'
import { useFetch } from '../lib/useFetch'

/** The pages of the website, each by the picture of its first screen. */
export default function PagesIndex() {
  const { data } = useFetch<{ items: PageRow[] }>('/pages')
  return (
    <Page wide title="Halaman website" description="Pilih halaman yang mau diubah teks atau fotonya.">
      <CardGrid>
        {SITE_PAGES.map((key) => {
          const row = data?.items.find((p) => p.key === key)
          return (
            <SectionCard
              key={key}
              to={pageRoute(key)}
              shot={sectionShot(key, PAGES[key].sections[0].id)}
              title={PAGES[key].title}
              text={PAGES[key].description}
              badge={row?.dirty ? <StateBadge state={row.ever_published ? 'published' : 'draft'} dirty /> : undefined}
            />
          )
        })}
      </CardGrid>
    </Page>
  )
}
