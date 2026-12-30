import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { GoogleLogo } from '@phosphor-icons/react'

/** A picture of a place on the website, to press: the whole card is the link. */
export function SectionCard({ to, shot, title, text, badge }: { to: string; shot: string | null; title: string; text?: ReactNode; badge?: ReactNode }) {
  return (
    <Link to={to} className="group flex min-w-0 flex-col overflow-hidden rounded-xl bg-kumo-base ring-1 ring-kumo-line transition hover:shadow-md hover:ring-kumo-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kumo-focus">
      <span className="relative block aspect-[16/10] overflow-hidden bg-kumo-recessed">
        {shot ? (
          <img src={shot} alt="" loading="lazy" width={800} height={500} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
        ) : (
          <span className="grid h-full place-items-center text-kumo-subtle">
            <GoogleLogo size={44} />
          </span>
        )}
      </span>
      <span className="flex flex-1 flex-col gap-1 px-4 py-3.5">
        <span className="text-[15px] font-semibold text-kumo-strong">{title}</span>
        {text && <span className="text-sm text-kumo-subtle">{text}</span>}
        {badge && <span className="mt-1.5">{badge}</span>}
      </span>
    </Link>
  )
}

export const CardGrid = ({ children }: { children: ReactNode }) => <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 min-[1900px]:grid-cols-4">{children}</div>
