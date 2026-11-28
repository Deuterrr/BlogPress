/**
 * Typography utility presets for the Swiss Gallery Index editorial design system.
 * Pairs Instrument Serif (display), Inter (UI/body), and IBM Plex Mono (tabular metadata).
 */

export const displayHero =
  'font-editorial-serif text-[2.75rem] sm:text-[3.75rem] lg:text-[4.5rem] leading-[0.98] tracking-[-0.02em] text-(--ink)'

export const editorialHeading =
  'font-editorial-serif text-[1.85rem] sm:text-[2.25rem] leading-[1.08] tracking-[-0.015em] text-(--ink)'

export const rowTitle =
  'font-editorial-serif text-[1.6rem] sm:text-[1.9rem] leading-[1.12] tracking-[-0.01em] text-(--ink)'

export const monoEyebrow =
  'font-editorial-mono text-[0.72rem] uppercase tracking-[0.14em] leading-none text-(--ink-subtle)'

export const monoMeta =
  'font-editorial-mono text-[0.75rem] uppercase tracking-[0.06em] leading-snug text-(--ink-subtle)'

export const bodyProse =
  'font-editorial-sans text-[1rem] sm:text-[1.05rem] leading-[1.75] text-(--ink)'

export const excerptText =
  'font-editorial-sans text-[0.95rem] leading-[1.6] text-(--ink-muted)'

// Legacy preset aliases mapped to the Swiss editorial system so secondary routes stay styled.
export const pageTitle = displayHero
export const sectionTitle = monoEyebrow
export const sectionHeader = monoEyebrow
export const cardTitle = rowTitle
export const cardHeader = editorialHeading
export const cardBody = excerptText
export const bodyTitle = editorialHeading
export const bodyHeader = monoEyebrow
export const bodyText = bodyProse
export const bodyTextBold = 'font-editorial-sans font-medium text-[0.95rem] leading-[1.6] text-(--ink)'
export const footerHeader = monoEyebrow
export const navText = 'font-editorial-sans text-[0.875rem] tracking-[0.01em]'
export const bodyCard = excerptText
export const caption = monoMeta
