import { AddressBook, Browser, Certificate, ChatCircleText, HouseLine, Leaf, Newspaper, type Icon } from '@phosphor-icons/react'
import type { PageKey } from '../../../cms/pages'

export const PAGE_ICON: Record<PageKey, Icon> = {
  home: HouseLine,
  about: Leaf,
  products: Browser,
  news: Newspaper,
  contact: ChatCircleText,
  site: AddressBook,
  certificates: Certificate,
}

/** The pages with an address of their own, in the order of the website's menu. */
export const SITE_PAGES = ['home', 'about', 'products', 'news', 'contact'] as const satisfies readonly PageKey[]
