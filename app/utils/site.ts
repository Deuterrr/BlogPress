/**
 * Shared site-wide copy, navigation items, and media links so the masthead,
 * homepage hero, and editorial footer remain a single source of truth.
 */

export interface NavItem {
  label: string
  to: string
}

export interface MediaLink {
  label: string
  href: string
  display: string
  icon: 'email' | 'instagram' | 'x'
}

export const SITE_DESCRIPTION =
  'Authoritative updates from faculty, student leadership, and campus editors—structured for clarity and built to last.'

export const SITE_NAV_ITEMS: readonly NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Search', to: '/search' },
  { label: 'Archive', to: '/blogs' },
  { label: 'Submit', to: '/submit' },
  { label: 'About', to: '/about' },
]

export const SITE_MEDIA_LINKS: readonly MediaLink[] = [
  {
    label: 'Email',
    href: 'mailto:contact@blogpress.com',
    display: 'contact@blogpress.com',
    icon: 'email',
  },
  {
    label: 'Instagram',
    href: '#',
    display: 'blogpress_',
    icon: 'instagram',
  },
  {
    label: 'X / Twitter',
    href: '#',
    display: 'blogpress_',
    icon: 'x',
  },
]
