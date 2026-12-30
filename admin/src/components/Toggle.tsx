import { Switch } from '@cloudflare/kumo'

/** A yes/no setting: its name and what it does on the left, the switch on the right. */
export function Toggle({ field, label, hint, checked, onChange }: { field: string; label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div data-field={field} className="flex items-start justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-kumo-default">{label}</p>
        {hint && <p className="mt-0.5 text-xs text-kumo-subtle">{hint}</p>}
      </div>
      <span className="shrink-0">
        <Switch aria-label={label} checked={checked} onCheckedChange={onChange} />
      </span>
    </div>
  )
}
