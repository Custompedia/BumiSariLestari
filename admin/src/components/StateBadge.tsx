import { Badge } from '@cloudflare/kumo'
import type { RecordState } from '../../../cms/content'

export const stateLabel: Record<RecordState, string> = {
  published: 'Tayang',
  draft: 'Belum tayang',
  taken_down: 'Disembunyikan',
  trashed: 'Di tempat sampah',
}

/** Where a record stands; "Ada perubahan" when it is live and the draft has edits not yet published. */
export function StateBadge({ state, dirty }: { state: RecordState; dirty?: boolean }) {
  const changed = state === 'published' && dirty
  const variant = ({ published: 'success', draft: 'neutral', taken_down: 'warning', trashed: 'error' } as const)[state]
  return (
    <Badge variant={changed ? 'warning' : variant} appearance="dot">
      {changed ? 'Ada perubahan' : stateLabel[state]}
    </Badge>
  )
}
