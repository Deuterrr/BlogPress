/** Shared editorial shell and container classes for the Swiss Gallery Index system. */

export const baseLayout = 'flex flex-col min-h-screen w-full bg-(--surface) text-(--ink)'

// Centered Swiss architectural grid container used across every primary reader view.
export const pageContainer = 'w-full max-w-[1280px] mx-auto px-5 sm:px-8 lg:px-12'

// Narrower optimal reading column for long-form dispatches and editorial manifestos.
export const readingContainer = 'w-full max-w-[780px] mx-auto px-5 sm:px-8'

// Legacy alias kept so any older routes importing mainContentLayout remain type-safe.
export const mainContentLayout = pageContainer
