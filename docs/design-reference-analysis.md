# Design Reference Analysis: Remote Control Records

- **Reference URL:** https://remotecontrolrecords.com.au/
- **Platform / Theme Observed:** WordPress (`6.8.13` block library + custom theme `remotecontrol` v1.3.6 by Residency Studios + Gravity Forms Orbital theme + WP Store Locator + Slick Carousel)
- **Viewports Inspected:** Desktop (`1440×900`) and Mobile (`390×844`, touch)
- **Methodology Note:** CSS tokens, typography, breakpoints, and transition timings are **directly observed** from the rendered DOM and `wp-content/themes/remotecontrol/style.css`. Visual proportions not explicitly declared as fixed pixel rules (e.g., max line measure in characters or visual spacing relationships in dynamic templates) are marked as **[Estimated]** or **[Observed in viewport]**.

---

## 1. Website Structure and Page Inventory

| Route / Section | Page Title Suffix | Access Status | Primary Role / Template |
| :--- | :--- | :--- | :--- |
| `/` | *(Home)* | Accessible | Fixed `100vh` hero carousel + asymmetric 75/25 Featured News & sticky Latest Releases |
| `/about/` | `About` | Accessible | Editorial label story, 4-up gallery strip, alternating prose + photography rows |
| `/artists/` | `Artists` | Accessible | Full roster directory with inline header `Current / Alumni` filter, sticky A–Z jump index, hover image preview |
| `/artists/<slug>/` | `<Artist Name>` | Accessible (tested `/artists/fontaines-d-c/`) | Artist hero split + 3-column Releases, Artist News, and Tours hub |
| `/news/` | `News` | Accessible | Editorial news archive (2-col grid) + sticky Announcements sidebar |
| `/<article-slug>/` | `<Article Title>` | Accessible (tested `/watch-perfectworld-real-love-feat-cat-calmell/`) | 50/50 article copy + media/embed layout + Related Articles grid |
| `/tours/` | `Tours` | Accessible | 6-column tour poster archive grid + `Next Page »` pagination |
| `/indie-record-stores/` | `Indie Record Stores` | Accessible | Monochrome Google Map store locator + filter bar + 5-column borderless store table |
| Footer & Newsletter | *(Global)* | Accessible | 25/25/50 top columns (`Contact`, `Socials`, `Subscribe` Gravity Form) + full-width bottom logo |
| `/privacy-policy/` | `Page not found` | **Inaccessible (HTTP 404)** | Renders WordPress 404 fallback (`Not Found — Sorry, but you are looking for something that isn't here.`) |

**Additional Broken / Notable Link Observed:**
- The global footer `Spotify` link points to `#https://open.spotify.com/user/remotecontrolrecords?...` (malformed hash prefix `#https://` relative to the current page URL).

---

## 2. Detailed Page-by-Page Analysis

### 2.1 Global Header & Navigation
- **Desktop (`>= 768px`):** Fixed top bar (`#site-header`, height ~`95px`, `padding: 20px 0`, `z-index: 99`). Left-aligned `250px`-wide logo (`RemoteControl` wordmark + head-with-soundwaves emblem), followed horizontally by 5 text links (`About`, `Artists`, `Latest News`, `Tours`, `Record Stores`) in `13px` muted grey (`#7D7D7D`), darkening to `#242620` with an animated hairline underline on hover.
- **Scroll Behavior:** On homepage initial load (`y = 0`), header background is `transparent`; once scrolled (`nav-up` / `nav-down`), background becomes `#FFFFFF`. In `nav-up` state, CSS applies `opacity: 0.5 !important`, making scrolled content faintly bleed through the header text—an aesthetic choice that reduces contrast over dark photos/headlines.
- **Mobile (`<= 767px`):** Logo shrinks to `200px` (`width: 200px`), horizontal `#main-menu` hides, and a right-aligned 3-bar hamburger (`#menu-button`, `30px` wide) toggles a full-width slide-in drawer (`#menu`, `left: -100% → 0`) with `24px` stacked links and a translucent white backdrop (`rgba(255, 255, 255, 0.75)`). *Accessibility note:* `#menu-button` is a `<div>` of `<span>` bars without `role="button"` or `aria-label`.

### 2.2 Homepage (`/`)
- **Above-the-Fold Fixed Hero (`#home-feature`):** `position: fixed; height: 100vh; width: 100%` layered behind `#home-content` (`margin-top: 100vh; background: #fff`). As the user scrolls, the white content sheet slides up over the hero like a curtain reveal.
  - **Carousel (`Slick`):** 5 featured items (`1 of 5` – `5 of 5`).
  - **Slide Anatomy:** Top metadata row (`.slider-header`) displays Artist Name and Category (`Releases` / `Music News`) aligned above/near the right third (`33.33%` on desktop; split 50/50 left/right on mobile). Centerpiece image sits at `max-height: 70vh` centered vertically/horizontally (`width: 100%` on mobile). Bottom-left shows the headline (`Announced: ...` / `Out now: ...`), and bottom-right holds 5 `10px` circular outline dots (`#7D7D7D` border, filled `#7D7D7D` when active).
- **Main Content Split (`#home-content`):** Asymmetric **75% / 25%** (`col-lg-9` / `col-lg-3`) layout:
  - **Left 75% — `Featured News` (`<h3>`, `26px`):** Lead story spans full width of `col-lg-9` with a `1200×801` (`3:2`) hero image, uppercase `11px` date (`26 NOVEMBER 2026`), `48px` (`h1` scale) or prominent headline, and ~3-line excerpt. Subsequent ~28 articles flow in a **2-column grid** (`nth-child(2n+2) { clear: both }`) with `50px` bottom spacing, `30px` `h2` headlines, and mixed natural image ratios (`16:9` landscape beside `4:5` portrait).
  - **Right 25% — `Latest Releases` (`<h3>`, `26px`):** Sticky vertical column (`position: sticky; top: 0; height: 100vh` on desktop) showcasing square (`1:1`) album covers, `Artist – Release Title` (`13px`), and uppercase `LEARN MORE` links with permanently visible or animated underlines.
  - **Mobile (`<= 767px`):** `Featured News` stacks to 1 column; `Latest Releases` transforms into a **2-column square-cover grid** (`width: 50%; padding: 5px`).

### 2.3 About (`/about/`)
- **Header:** Breadcrumb (`Home / About`, `12px`, muted `#7D7D7D` parent link) + `<h1>About</h1>` (`48px`).
- **Editorial Rhythm:** Generous `120px` vertical spacing between bands (`60px` mobile).
  - Band 1: Left narrow narrative column (~25–33% width **[Estimated]**) paired with a large right-aligned studio/event photograph (`col-lg-6` **[Estimated]**).
  - Band 2: Full-width **4-column uncropped gallery strip** with `16px` gutters; ragged bottom edges preserve each photo's original orientation.
  - Bands 3–5: Alternating asymmetric blocks (*International, Australia & New Zealand* offset right; *Dot Dash Recordings* left + landscape photo right; *Remote Control Music* + captioned artist imagery with `11px` uppercase `#7D7D7D` captions).

### 2.4 Artists Directory (`/artists/`) & Current / Alumni Filter
- **Contextual Sub-Navigation:** Visiting `/artists` activates `.artist-filter` inside `#main-menu` (`Current / Alumni`), styled inline next to `Artists` on desktop. *Mobile limitation:* Because `#main-menu` is hidden below `767px`, `Current / Alumni` is inaccessible from the mobile header.
- **Sticky Alphabetical Index (`.artist-alpha`):** Narrow left column (`position: sticky; top: 150px` desktop) with centered uppercase characters (`@`, `1`, `3`, `A`–`Z`). Maintains side-by-side 2-column layout on mobile.
- **Filterable Roster List (`.artist-list`):** Single vertical column of all artists (`Current` + `Alumni` together). Clicking `Current` or `Alumni` toggles `.active` (`opacity: 1`) vs `.hidden` (`opacity: 0.2`)—keeping the complete catalog visible as ghosted context rather than collapsing rows.
- **Hover Reveal:** Hovering an artist link fades in an off-axis `600px`-wide portrait behind the text (`z-index: -16; opacity: 0.9; transform: translate(-20%, 0%)`), while `mix-blend-mode: color-burn` keeps the artist name legible across the photo.

### 2.5 Single Artist Page (`/artists/fontaines-d-c/`)
- **Hero Split (`.artist-row`, `display: flex`):** Left column uses `flex-direction: column` with breadcrumb + uppercase `ARTIST WEBSITE` link at top and `<h1>` anchored to the bottom (`margin-top: auto`). Right column shows a tall vertical artist portrait. On mobile, `flex-wrap: wrap-reverse` puts the photo above the heading/link.
- **3-Column Content Hub (`.artist-content`, `padding-top: 70px`):**
  1. `Releases` (`<h2>`, `30px`): Latest release features a `50%`-width square cover (`first-child img`); older releases drop to compact `100px` thumbnails paired side-by-side with `MONTH YEAR` (`11px` uppercase `#7D7D7D`) and `Artist – Title`.
  2. `Artist News` (`<h2>`): Chronological cards with `60%`-width thumbnails, uppercase date, title, and `LEARN MORE`.
  3. `Tours` (`<h2>`): Tour poster thumbnail + external ticket/promoter link.

### 2.6 Latest News Archive (`/news/`)
- **Header:** Breadcrumb (`Home / Latest News`) + `<h1>Latest News</h1>` (`48px`).
- **75% / 25% Split:** Unlike the Homepage's full-width lead article, `/news/` places all posts in an **equal 2-column grid** (`col-lg-9`, `.row-news`, `nth-child(2n+3) { clear: both }`) with `30px` `<h2>` titles, paired with a sticky `25%` **Announcements** sidebar (`col-lg-3`) showing compact thumbnail + title + `LEARN MORE` cards.

### 2.7 Individual News / Article Page (`/watch-perfectworld-real-love-feat-cat-calmell/`)
- **Header:** Full-width breadcrumb (`Home / News / <Title>`) + `<h1>` (`48px` desktop, `42px` mobile).
- **50/50 Editorial + Media Split:**
  - **Left 50% (`.post-copy`):** Single-column `13px` (`1.3` line-height) editorial prose, inline italicized titles/quotes, underlined inline CTA link (`here`), `50%`-width `.feature-image` tucked at bottom-left (`100%` on mobile), and artist tag link (`Perfectworld`). WordPress `<figure>` tags inside `.post-copy` are hidden (`display: none`) so media renders cleanly in the right column.
  - **Right 50% (`.post-images`):** Dedicated media rail housing `16:9` responsive YouTube embeds (`.wp-embed-aspect-16-9`, `padding-bottom: 56.25%`) and supplementary images with `16px` vertical gaps.
- **Related Articles (`.related-content`, `padding-top: 70px`):** `<h2>Related Articles</h2>` followed by compact date + thumbnail + title + `LEARN MORE` cards.

### 2.8 Tours (`/tours/`)
- **Header:** Breadcrumb (`Home / Tours`) + `<h1>Tours</h1>`.
- **6-Column Poster Grid:** Uses `.col-lg-2` (`16.66667%` width, `.article:nth-child(7) { clear: both }`), `30px` row margin. Each item renders the tour flyer/poster at its natural aspect ratio (square or vertical) with an underlined/clean title link below. Stacks to 1 full-width poster card per row on mobile (`390px`), with WordPress `Next Page »` pagination at bottom.

### 2.9 Record Stores (`/indie-record-stores/`)
- **Search Bar (`#wpsl-wrap`):** Horizontal inline form with `11px` uppercase `#7D7D7D` labels (`YOUR LOCATION`, `SEARCH RADIUS`), underline-only text input (`border-bottom: 1px solid #242620`, `0px` radius), sharp-cornered `<select>` (`25–500 km`), and rectangular `#242620` `Search` button (`border-radius: 0px`, `#7D7D7D` hover).
- **Map:** Custom desaturated/monochrome Google Map style with solid black map pins and sharp-cornered info windows (`border-radius: 0px; box-shadow: none`).
- **Store Directory List (`#wpsl-result-list`):** Borderless 5-column horizontal rows (`Store Name` | `Street` | `Suburb/State/Postcode` | `More info` | `Directions`) on desktop; subtle `#EDEBE7` row hover highlight; `1px solid #7D7D7D` bottom borders between stacked rows on mobile.

### 2.10 Footer & Newsletter (`#footer`)
- **Surface:** Full-width `#EDEBE7` warm stone block (`padding: 50px 0 0`).
- **Top Grid (`.footer-top`):** `25%` (**Contact**: email + Privacy Policy) | `25%` (**Socials**: Facebook, Instagram, YouTube, Spotify) | `50%` (**Subscribe**: Gravity Forms email signup). Stacks to `100%` width per widget on mobile (`<= 767px`) with `30px` bottom margin.
- **Newsletter Form:** Uppercase `11px` label (`EMAIL (REQUIRED)`), borderless solid `#FFFFFF` input field, and `Submit` button. *(Observed discrepancy: Gravity Forms Orbital theme stylesheet overrides the theme's `#242620` submit button rule with Orbital's default blue `#204ce5` **[Estimated hex]** button fill.)*
- **Bottom Band (`.footer-bottom`):** `60px` top padding, `10px` uppercase `#7D7D7D` copyright/meta styling, and a `100%`-width (`30px` bottom padding) oversized `RemoteControl` wordmark + emblem SVG/PNG.

---

## 3. Extracted Design Tokens

### 3.1 Color Palette (Directly Observed)
| Token Name (Proposed) | Hex / Value | Usage |
| :--- | :--- | :--- |
| `--color-bg-primary` | `#FFFFFF` (`#fff`) | Page canvas, header background (scrolled), news/form input on footer |
| `--color-bg-surface` | `#EDEBE7` | Global footer background, store locator list item hover |
| `--color-ink-primary` | `#242620` | Primary text, headings, link underlines, button borders/hover fills, input underlines |
| `--color-ink-muted` | `#7D7D7D` | Inactive nav items, dates, breadcrumbs, captions, form helper labels, carousel dot borders, `no-line` hover text |
| `--color-overlay-dark` | `rgba(0, 0, 0, 0.3)` | Modal / menu backdrop overlay |
| `--color-overlay-light` | `rgba(255, 255, 255, 0.75)` | Mobile drawer backdrop (`#menu.active:before`) |
| `--color-accent-discrepancy` | Gravity Forms Orbital blue *(unintended override)* | Observed on footer `Submit` button due to plugin CSS specificity |

### 3.2 Border Radii & Shadows (Directly Observed)
- **Default Container / Card / Input / Button Radius:** `0px` (sharp editorial corners across cards, images, inputs, dropdowns, map popups, store search button, footer submit).
- **Pill Button (`.btn`):** `18px` (`border: 1px solid #242620`, `padding: 5px 24px 6px`, prefixed with `→`).
- **Carousel Pagination Dots:** `100%` (`10px × 10px` circle).
- **Elevation / Box Shadows:** `none` across all custom UI components (flat paper layering via background contrast and `z-index` stacking instead of drop shadows).

---

## 4. Typography Specifications (Directly Observed)

- **Font Stack:** `"oracle"` (`@font-face` loading `ABCOracle-Regular.woff2` / `.woff`, weight `normal` / `400`, style `normal`), `-webkit-font-smoothing: antialiased`. *(Fallback `"Arial"` used only on `.btn:before` arrow `→`; unused `"futura_stdbook"` reference remains in legacy Gravity Forms label selector.)*

| Element / Role | Desktop Size | Mobile (`<= 767px`) | Line Height | Weight | Transform / Color |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `h1`, `.h1` | `48px` | `42px` | `1.0` | `400` | Normal / `#242620` |
| `.quote h5` | `40px` | `30px` | `1.25` | `400` | Normal / `#242620` |
| `blockquote p` | `32px` | `32px` | `1.4` | `400` | Normal / `#242620` |
| `h2`, `.h2` | `30px` | `28px` | `1.3` | `400` | Normal / `#242620` |
| `h3`, `.h3` | `26px` | `24px` | `1.3` | `400` | Normal / `#242620` |
| `h4`, `.h4` | `24px` | `20px` | `1.3` | `400` | Normal / `#242620` |
| `.text-larger p` | `20px` | `20px` | `1.2` | `400` | Normal / `#242620` |
| `h5` | `16px` | `14px` | `1.3` | `400` | Normal / `#242620` |
| `a.text-link` | `16px` | `16px` | `1.3` | `400` | Underlined `#242620` |
| `body` (base) | `14px` | `14px` | `1.6` | `400` | `#242620` |
| `p`, `li`, `nav`, `input`, `btn` | `13px` | `13px` | `1.3` | `400` | `#242620` (nav `#7D7D7D`) |
| `p.breadcrumb`, `input` text | `12px` | `12px` | `1.3` | `400` | Parent links `#7D7D7D` |
| Dates, captions, form labels | `11px` | `11px` | `1.3` | `400` | `uppercase` / `#7D7D7D` (labels `#242620`) |
| Footer bottom legal | `10px` | `10px` | `1.3` | `400` | `uppercase` / `#7D7D7D` |

---

## 5. Layout and Spacing Specifications

- **Container Width:** Full-fluid `width: 100%; box-sizing: border-box` with horizontal padding `0 40px` on desktop (`0 15px` below `767px`). No fixed `max-width` cap (scales fluidly across ultrawide/desktop screens, e.g., `1360px` inner content width at `1440px` viewport). `.container.narrow` uses `padding: 0 200px` (desktop).
- **Grid System:** Classic float-based 12-column + 5-column utilities inside `.row { margin: 0 -8px }` with `padding: 0 8px` per column (`16px` total column gutter):
  - Standard 12-col: `col-lg-12` (`100%`), `col-lg-9` (`75%`), `col-lg-8` (`66.667%`), `col-lg-6` (`50%`), `col-lg-4` (`33.333%`), `col-lg-3` (`25%`), `col-lg-2` (`16.667%`).
  - Asymmetric 5-col: `col-lg-two-fifths` (`40%`), `col-lg-fifth` (`20%`).
- **Vertical Rhythm Tokens (Observed):**
  - `#wrapper` top/bottom padding: `150px 0 70px` desktop (`80px` top mobile; `0` on Homepage).
  - Section spacing helpers: `.padding-150` (`75px 0` / `40px 0 35px` mobile), `.padding-100` (`50px 0` / `25px 0` mobile), `.padding-50` (`25px 0` / `15px 0 10px` mobile).
  - News card bottom spacing: `50px` (main grid), `30px` (sidebar cards).
  - About row bottom spacing: `120px` desktop (`60px` mobile).
  - Element bottom spacing: `15px` headings/paragraphs, `16px` media gutters, `70px` `.full-width` / `.related-content` / `.artist-content` top/bottom spacing.

---

## 6. Reusable Component Inventory

1. **Sticky / Fade Top Navigation Bar (`#site-header`):** Logo + horizontal links (`.active` `#242620`, inactive `#7D7D7D`) + optional inline sub-filter slot (`.artist-filter`) + mobile hamburger drawer (`#menu`).
2. **Full-Viewport Curtain Hero Carousel (`#home-feature`):** Fixed `100vh` image-centric showcase with top metadata split, bottom caption, and dot indicators, overlaid by scrolling main content.
3. **Editorial News Card (`.news-post`):** Full-bleed natural-ratio image (`width: 100%`), `11px` uppercase `#7D7D7D` date, `h1`/`h2` title, optional plain-text excerpt, and optional `LEARN MORE` animated-underline CTA.
4. **Compact Sidebar Card (`.col-lg-3 .news-post`):** Used for *Latest Releases* (square `1:1` art + `Artist – Title` + `LEARN MORE`) and *Announcements* / *Related Articles* (date + thumbnail + title + `LEARN MORE`).
5. **Breadcrumb Header (`#page-header`):** `12px` `Home / Section / Page` trail (`#7D7D7D` links, `#242620` current) paired with `48px` `<h1>`.
6. **Poster / Archive Tile (`.article` in `.col-lg-2`):** Uncropped poster/flyer image + concise 13px caption link in a 6-up desktop / 1-up mobile grid.
7. **Index-Filtered Directory (`.artist-alpha` + `.artist-list`):** Sticky alphabetical jump rail + full-list opacity filter (`1.0` vs `0.2`) + hover-revealed background image (`color-burn`).
8. **Minimalist Underline Form Field & CTA:** Borderless bottom-ruled inputs (`1px solid #242620`), `11px` uppercase labels, custom `22×22` square checkboxes (`✕` indicator), and either pill `.btn` (`→` arrow) or sharp rectangular submit buttons.
9. **Warm-Stone Editorial Footer (`#footer`):** `25/25/50` top metadata + newsletter split above a `100%`-width brand wordmark.

---

## 7. Interaction and Navigation Behavior

- **Animated Link Underlines:** Every standard `<a>` (except `.btn` and `.no-line`) uses an `::after` pseudo-element (`height: 1px; background: #242620`) transitioning `width: 0 → 100%` over `0.4s ease-in-out`. Action links inside news cards (`LEARN MORE`) invert this: `width: 100%` at rest, collapsing to `0%` and shifting to `#7D7D7D` on hover.
- **Image Hover Treatment:** Linked images wrapped in `a.no-line` transition `filter: grayscale(0) → grayscale(1)` and `opacity: 1 → 0.7` over `0.4s ease-in-out`. Hero slides override this (`grayscale(0); opacity: 1`) so featured photography stays vivid.
- **Arrow Pill Button (`.btn`):** On hover, background and border invert to `#242620`, text turns `#FFFFFF`, and the `→` pseudo-element shifts right (`margin: 0 10px 0 -5px → 0 5px 0 0`).
- **Scroll-Aware Sticky Regions:** Sticky sidebars (`Latest Releases`, `Announcements`, `Artist Alpha`, `Related Articles`) use `position: sticky` (`top: 0` or `top: 90px`–`150px` below header) so long main feeds scroll alongside persistent discovery lists.

---

## 8. Responsive Design Observations

- **Primary Breakpoint:** Single hard breakpoint at `767px` / `768px` (`@media (max-width: 767px)` and `@media (min-width: 768px)`), plus minor WordPress block defaults (`600px`, `781px`/`782px`).
- **Grid Collapsing:** Multi-column desktop grids (`.col-lg-*`) collapse cleanly to full-width stacked blocks below `768px`, except:
  - Homepage *Latest Releases* (`2` columns side-by-side on mobile).
  - Artists page (`A–Z` rail + artist list remain side-by-side on mobile).
  - Artist Detail hero (`.artist-row` uses `flex-wrap: wrap-reverse` so the artist portrait sits above the title/website link on mobile).
- **Responsive Gaps Identified in Reference Site:**
  1. No tablet-specific breakpoint (`768px–1024px`)—the 6-column `/tours/` grid and 25% sidebars can feel tight around `768px–950px`.
  2. Artists `Current / Alumni` filter disappears on mobile (`< 768px`) because it lives inside desktop `#main-menu`.
  3. Header `nav-up` `opacity: 0.5` reduces navigation legibility when scrolling over dark imagery or headlines.

---

## 9. Implementation Recommendations (Translating into a Clean Blog System)

1. **Preserve the Editorial DNA, Fix the Rough Edges:**
   - Adopt the `#FFFFFF` / `#EDEBE7` / `#242620` / `#7D7D7D` palette, sharp `0px` radii, single geometric grotesk typeface (e.g., Inter, Plus Jakarta Sans, or ABC Oracle-style grotesque if licensed, with `400`/`500` weights), and `48px → 13px/14px` typographic hierarchy.
   - **Improve body readability for a blog:** Increase long-form article body font size from `13px` (`line-height: 1.3`) to `16px`–`18px` (`line-height: 1.6`) with a comfortable max line measure (`60–72ch`) while keeping `13px`/`11px` for dense metadata, dates, and cards.
2. **Modernize the Layout Engine:** Replace legacy `float: left` column rules with **CSS Grid & Flexbox** (`grid-template-columns: repeat(12, minmax(0, 1fr))`, `gap: 16px`, `max-width: 1440px` or fluid `px-10` / `px-4` mobile). Add a tablet breakpoint (`768px–1023px`, e.g., 3 columns for poster/archive grids instead of jumping straight from 6 to 1).
3. **Fix Header Contrast & Mobile Accessibility:**
   - Replace `opacity: 0.5` on scrolled headers with a crisp solid `#FFFFFF` (or `rgba(255,255,255,0.92)` with `backdrop-filter: blur(8px)`) and subtle `1px solid #EDEBE7` bottom border so nav links always meet WCAG AA contrast.
   - Use a semantic `<button aria-expanded aria-controls>` for the mobile drawer toggle, and render contextual page filters (like category/status tabs) inside the page body on mobile rather than burying them in desktop-only header nav.
4. **Standardize Image Containers Carefully:** Keep natural-ratio rendering for editorial galleries/articles where variety adds rhythm, and use explicit `aspect-ratio` (`1 / 1` for square releases/albums, `3 / 2` or `16 / 10` for uniform archive cards) with `loading="lazy"` to prevent layout shift (CLS).
5. **Unify Form Styling:** Ensure newsletter/subscribe buttons match the monochrome `#242620` token system rather than inheriting third-party plugin accent colors.


---

## 10. Detailed Animation & Interaction Specifications

> **Methodology & Verification Legend:** Findings below were captured on Desktop (`1440×900`) and Mobile (`390×844`) via live `get_css_styles`, `style.css`, `scripts.js`, `slick.js`, DOM snapshots, and interaction tests.
> - **Directly observed:** Verified in live computed styles, loaded CSS/JS source, DOM class mutations, or viewport behavior.
> - **Estimated:** Inferred from observed rules/behavior where exact runtime intermediate frames were not separately sampled.
> - **Not verified:** Rules/markup exist in source or on other templates, but live rendered/triggered state could not be executed or observed on the inspected pages.

### 10.1 Animation Timing, Triggers, & States Matrix

| Animation / Component | Trigger Event | Initial State → Final State | Animated CSS Properties | Duration / Easing / Delay | Transform & Opacity | Driver (CSS vs JS) | Mobile Differences (`<= 767px`) | Verification |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Hero Carousel Fade** (`#home-feature ul li.slick-slide`) | Autoplay (`2500ms`), dot `<button>` click, or `ArrowLeft`/`ArrowRight` on focused dot | Inactive `li.slick-slide`: `opacity: 0; z-index: 998;` → `.slick-active` / `.slick-current`: `opacity: 1; z-index: 999;` | `opacity` | `750ms` (`0.75s`) / `linear` / `0s` delay (`2500ms` autoplay interval) | `transform: none`; `opacity: 0 ↔ 1` | **JS-driven** (Slick `fade: true`) + CSS opacity transition | Same `750ms linear` fade; slide image shifts `left: 50%; transform: translate(-50%, -50%); max-height: 70vh; width: auto` → `left: 0%; transform: translate(0%, -50%); width: 100%; height: auto` | **Directly observed** |
| **Hero Slider Initial Reveal** (`.slick-slider`) | `$(window).on('load')` adding `.active` | `overflow: hidden; opacity: 0; visibility: hidden;` → `opacity: 1; visibility: visible;` | None (instant swap; no `transition` declared on `.slick-slider`) | Instant (`0s`) | `transform: none`; `opacity: 0 → 1` | **JS-driven** (`scripts.js` `.addClass('active')`) + CSS | Identical | **Directly observed** |
| **Homepage Curtain Reveal** (`#home-feature` / `#home-content`) | Vertical scroll from `scrollY = 0` past `100vh` | `#home-feature` fixed (`100vh`); `#home-content` (`margin-top: 100vh; background: #fff;`) slides up over hero | None (native scroll positioning; no `transition`) | 1:1 with scroll | `transform: none`; `opacity: 1` | **Pure CSS** (`position: fixed` + `z-index: 2` stacking) | Identical `100vh` fixed hero + `margin-top: 100vh` sheet | **Directly observed** |
| **Header Scroll-Direction Transition** (`#site-header`) | Scroll down/up (`250ms` poll, `delta > 5px`, `scrollTop > 204px`) | Top (`<= 204px`): no `.nav-up`/`.nav-down` (transparent on `.home`, `#fff` elsewhere) → Down (`.nav-up`): `opacity: 0.5 !important; background: #fff;` → Up (`.nav-down` + `body.fixed`): `opacity: 1; background: #fff;` | `opacity`, `background-color`, `top`, `padding` (`transition: all 0.4s ease-in-out`) | `0.4s` / `ease-in-out` / `0s` delay (+ up to `250ms` JS poll) | `transform: none`; `opacity: 1 ↔ 0.5` | **JS-driven** (`scripts.js` `hasScrolled()`) + CSS transition | Header padding shrinks `20px 0px` → `0px 0px 10px` (also in `.nav-down`); `.nav-up` `0.5` opacity persists | **Directly observed** |
| **Nav & Standard Link Underline** (`a:not(.btn)::after`, `#main-menu li a`) | Pointer `:hover` or `.active` class | Rest: `color: #7D7D7D` (nav) / `#242620` (body), `::after` `width: 0px; height: 1px; background: #242620` → Hover/Active: `color: #242620`, `::after` `width: 100%` | `width`, `color` (`all 0.4s ease-in-out`) | `0.4s` / `ease-in-out` / `0s` delay | `transform: none`; `opacity: 1` | **Pure CSS** | `#main-menu` hidden; `#mobile-menu li a` is `24px`, `display: block`, inherits `0.4s ease-in-out` | **Directly observed** |
| **Card CTA Inverted Underline** (`.news-post p a` / `LEARN MORE`, `.post-copy p a`) | Pointer `:hover` | Rest: `color: #242620`, `::after` `width: 100%; background: #242620;` → Hover: `color: #7D7D7D`, `::after` `width: 0%; background: #7D7D7D;` | `width`, `color`, `background-color` (`all 0.4s ease-in-out`) | `0.4s` / `ease-in-out` / `0s` delay | `transform: none`; `opacity: 1` | **Pure CSS** | Same CSS; tap-only on touch | **Directly observed** |
| **Image Hover Grayscale & Opacity** (`a.no-line img`) | Pointer `:hover` on `a.no-line` (overridden on `#home-feature` slides) | Rest: `filter: grayscale(0); opacity: 1;` → Hover: `filter: grayscale(1); opacity: 0.7;` (hero stays `grayscale(0); opacity: 1`) | `filter`, `opacity` (`all 0.4s ease-in-out`) | `0.4s` / `ease-in-out` / `0s` delay | `transform: none`; `opacity: 1 → 0.7` | **Pure CSS** | Same CSS; tap-only on touch | **Directly observed** |
| **Lazy-Load Image Reveal** (`img[data-src]`) | W3TC `lazyload.min.js` adds `.loaded` | `opacity: 0` → `.loaded`: `opacity: 1` | `opacity` (`all 0.2s ease-in`) | `0.2s` / `ease-in` / `0s` delay | `transform: none`; `opacity: 0 → 1` | **JS-driven** (W3TC LazyLoad) + CSS | Identical | **Directly observed** |
| **Artist Hover Image Reveal** (`.artist-list li:hover img`) | Pointer `:hover` on `.artist-list li` (`/artists/`) | Rest: `opacity: 0; visibility: hidden; z-index: -16; width: 600px;` → Hover: `opacity: 0.9; visibility: visible;` (`mix-blend-mode: color-burn` on text) | `opacity`, `visibility` (`all 0.4s ease-in-out`) | `0.4s` / `ease-in-out` / `0s` delay | `transform: translate(-20%, 0%)` (desktop); `opacity: 0 → 0.9` | **Pure CSS** | Switches to `position: fixed; width: 80%; left: 50%; top: 50%; transform: translate(-50%, -50%)` | **Directly observed** (CSS + desktop hover); mobile tap **Not verified** |
| **Artist `Current / Alumni` Filter** (`.artist-list li a`) | Click `#current` or `#featured` in `.artist-filter` | Matching `.active`: `opacity: 1` ↔ Non-matching `.hidden`: `opacity: 0.2` (re-clicking active filter clears both, all `1`) | `opacity` (`all 0.4s ease-in-out`) | `0.4s` / `ease-in-out` / `0s` delay | `transform: none`; `opacity: 1 ↔ 0.2` | **JS-driven** (`scripts.js`) + CSS transition | `.artist-filter` is inside `#main-menu` (`display: none` below `767px`), so filter is **inaccessible on mobile** | **Directly observed** |
| **Artist A–Z Jump Scroll** (`.artist-alpha a`) | Click letter/symbol in `.artist-alpha` | Current `scrollTop` → `$(target).offset().top - 150` | Scroll position (`html, body`) | `2000ms` / `easeOutQuint` / `0s` delay | N/A (scroll offset) | **JS-driven** (jQuery + `jquery.easing.min.js`) | Works in side-by-side 2-col layout; same `2000ms easeOutQuint` JS scroll | **Directly observed** |
| **Mobile Drawer & Hamburger** (`#menu`, `#menu:before`, `#menu-button`) | Click `#menu-button` (toggles `.active` on `body, #site-header, #menu`) | `#menu`: `left: -100%` → `0px`; `#menu:before`: `opacity: 0; visibility: hidden;` → `1; visible`; `body.active`: `overflow: hidden !important`; bars: `0deg` → `±45deg`, middle `display: none`, `top: 25px → 50px` | `left`, `opacity`, `visibility`, `transform`, `margin`, `top` (`all 0.4s ease-in-out`; note `#mobile-menu` has typo `0.4sease-in-out`) | `0.4s` / `ease-in-out` / `0s` delay | `#menu-button` bar 1 `rotate(45deg)`, bar 3 `rotate(-45deg)`; backdrop `opacity: 0 → 1` | **JS-driven** (`scripts.js` toggle) + CSS transition | Mobile-only (`<= 767px`); desktop hides `#menu-button` | **Directly observed** in CSS/JS; live open state **Not verified** |
| **Pill Button (`.btn` + `::before` Arrow)** | Pointer `:hover` | Rest: `transparent` bg, `#242620` border/text, `→` `margin: 0 10px 0 -5px` → Hover: `#242620` bg/border, `#fff` text, `→` `margin: 0 5px 0 0` | `background-color`, `border-color`, `color`, `margin` (`all 0.4s ease-in-out`) | `0.4s` / `ease-in-out` / `0s` delay | `transform: none`; `opacity: 1` | **Pure CSS** | Identical CSS (`outline: none !important`) | **Directly observed** in CSS; live render **Not verified** |
| **Store Search Button (`#wpsl-search-btn`)** | Pointer `:hover` (`/indie-record-stores/`) | Rest: `#242620` bg/border, `#fff` text, `0px` radius → Hover: `#7D7D7D` bg/border, `#fff` text | `background-color`, `border-color`, `color` (`all 0.4s ease-in-out`) | `0.4s` / `ease-in-out` / `0s` delay | `transform: none`; `opacity: 1` | **Pure CSS** | Identical | **Directly observed** |
| **Footer Submit Button (`#gform_submit_button_1`)** | Pointer `:hover` (Gravity Forms Orbital override) | Rest: `#204ce5` bg, `3px` radius, `0 1px 4px rgba(18,25,97,0.08)` shadow → Hover: `#001ab3` bg | `all` (Gravity Forms framework) | `0.15s` / `ease` / `0s` delay | `transform: none`; `opacity: 1` | **Pure CSS** (Gravity Forms plugin CSS) | Identical | **Directly observed** |
| **Homepage Sticky Sidebar Parallax** (`.news-sticky` / `.news-sticky-int`) | Vertical scroll within `#home-content` (`>= 768px`) | `.news-sticky` pinned (`position: sticky; top: 0; height: 100vh`); `.news-sticky-int` `translate3d(0, 0, 0)` → `translate3d(0, -<now>px, 0)` | `transform` (`translate3d` Y-offset proportional to scroll progress) | 1:1 with scroll | `translate3d(0px, -<now>px, 0px)`; `opacity: 1` | **Hybrid** (CSS `position: sticky` + JS `$(window).scroll`) | Disabled below `768px`: `.news-sticky-int` resets `transform: none !important` and renders as 2-col grid | **Directly observed** |
| **Sticky Index & Content Columns** (`.artist-alpha`, `.related-content .sticky`, `.artist-content .sticky`) | Scroll reaches `150px` (`/artists/`) or `90px` (article/artist pages) above `.sticky` | Normal flow → pinned (`position: sticky`) for parent height | None (native browser sticky positioning) | Instant on scroll threshold | `transform: none` | **Pure CSS** (`@media (min-width: 768px)`) | Disabled below `768px` (base `.sticky` defines `top: 80px`, `.artist-alpha` remains side-by-side) | **Directly observed** on `/artists/`; **Not verified** live on `/news/` |
| **Preloader Entrance/Exit** (`#svgloader` / `@keyframes faders`) | Page load → `$(window).on('load')` adds `body.loaded` | `@keyframes faders`: `opacity: 1 ↔ 0.25` infinite → `body.loaded`: `animation: none; opacity: 0; visibility: hidden;` | `opacity`, `visibility` (`transition: opacity 0.75s ease-in-out`) | Pulse: `1.25s linear infinite`; Exit: `0.75s ease-in-out` | `transform: none`; `opacity: 1 ↔ 0.25` → `0` | **Hybrid** (CSS keyframes/transition + JS `.loaded`) | Identical | **Directly observed** |
| **Scroll-Reveal / `IntersectionObserver` Animations** | Scroll into viewport | N/A — **none implemented** (`@keyframes pulse-animation` in `style.css:407–414` is unused; no scroll-reveal JS libraries or observers in `scripts.js`) | None | N/A | N/A | None | None | **Directly observed** |

---

### 10.2 Detailed Technical Breakdown by Component

1. **Homepage Hero Carousel (`/`):**
   - **Slick Init (`scripts.js`):** `fade: true`, `infinite: true`, `arrows: false`, `dots: true`, `lazyLoad: 'ondemand'`, `centermode: true` *(lowercase typo vs Slick's `centerMode`)*, `autoplay: true`, `autoplaySpeed: 2500`, `speed: 750`, `cssEase: 'linear'`. Inherited `slick.js` defaults: `accessibility: true`, `draggable: true`, `swipe: true`, `touchMove: true`, `touchThreshold: 5`, `pauseOnHover: true`, `pauseOnFocus: true`, `pauseOnDotsHover: false`, `useCSS: true`, `useTransform: true`.
   - **Secondary Carousel (`#artist-gallery` in `scripts.js`):** Configured with `infinite: true, arrows: false, dots: false, lazyLoad: 'ondemand', centermode: false, autoplay: true, autoplaySpeed: 2000, variableWidth: true` (Slick default `speed: 500`, `cssEase: 'ease'`); not rendered on `/artists/fontaines-d-c/` (**Directly observed** in `scripts.js`; live instance **Not verified**).
   - **Slide & Dot Mechanics:** Fade mode stacks `li.slick-slide` via negative inline `left` offsets (e.g., `left: -4275px` on `li#slick-slide03` at `1425px` width) and crossfades `opacity: 0 ↔ 1` (`z-index: 998 ↔ 999`). Pagination dots (`10px × 10px`, `1px solid #7D7D7D`) swap background instantaneously (`transparent` → `#7D7D7D`) without a CSS transition (**Directly observed**).

2. **Scroll-Direction Header (`scripts.js` + `style.css:916–984`):**
   - **Polling Loop:** `$(window).scroll` sets `didScroll = true`; `setInterval` runs `hasScrolled()` every `250ms` with `delta = 5` (`Math.abs(lastScrollTop - st) <= 5` exits early) and top threshold `st <= 204 || st == 0`.
   - **State Classes:** Scrolling down past `204px` applies `.nav-up` (`opacity: 0.5 !important; background: #fff;`); scrolling up before the bottom applies `.nav-down` to `#site-header` and `.fixed` to `body` (`opacity: 1; background: #fff;`). Transition `all 0.4s ease-in-out` animates `opacity`, `background-color`, `top`, and `padding` (**Directly observed**).

3. **Links, Underlines, & Focus Accessibility (`style.css:73–80, 159–188, 949–954, 1481–1492, 1538–1543, 1656–1668`):**
   - **Standard & Nav Links:** `a:not(.btn)::after` renders a `1px`-tall `#242620` bar (`margin: -3px 0px 3px 1px;`) expanding `width: 0px → 100%` over `0.4s ease-in-out`. Nav links start at `#7D7D7D` and darken to `#242620` on `:hover`/`.active`.
   - **Inverted CTA Links (`LEARN MORE`):** `.news-post p a`, `.single-post .post-copy p a`, and `.artist-news li p a` start with `::after` at `width: 100%` (`#242620`) and collapse to `width: 0%` (`#7D7D7D`) on `:hover`.
   - **Static Border Links (`.text-link` / `a.text-link`):** Transition `border-bottom-color` (`1px` or `2px solid #242620` → `transparent`) over `0.4s ease-in-out` (**Directly observed** in `style.css`; live element **Not verified**).
   - **Focus Ring Gap:** No custom `:focus`/`:focus-visible` theme rules exist on links; keyboard `Tab` falls back to the browser UA `:focus-visible` (`outline-style: auto; outline-width: 1px; outline-color: rgb(16, 16, 16); outline-offset: 1px;`) without triggering `::after` underlines (**Directly observed**).

4. **Button Specificity & Focus Suppression:**
   - Theme `.btn, ..., #wpsl-search-btn` rules explicitly set `outline: none !important;`, removing keyboard focus indicators (**Directly observed**).
   - Footer `#footer form input[type=submit]` (`#242620`, `0px` radius, `0.4s ease-in-out`) fails to match Gravity Forms' `<button id="gform_submit_button_1">`, so `gravity-forms-theme-framework.min.css` wins (`#204ce5` → `#001ab3` over `0.15s ease`, `3px` radius, `0 1px 4px rgba(18,25,97,0.08)` shadow; `#footer *` forces text `#242620`; plugin `:focus-visible` rule not separately captured) (**Directly observed**).

5. **Sticky Parallax Formula (`/` Latest Releases — `scripts.js`):**
   - On desktop (`>= 768px`), `.news-sticky` uses `position: sticky; top: 0px; height: 100vh;`.
   - On scroll, `percentage = clamp((scrollY - windowHeight) / (homeContentHeight - windowHeight), 0, 1)` drives `.news-sticky-int` `transform: translate3d(0px, -<now>px, 0px)` where `now = ($('.news-sticky-int').height() + 100 - windowHeight) * percentage`. Below `768px`, `.news-sticky-int` forces `transform: none !important` (**Directly observed**).

---

### 10.3 Interaction Behavior Specifications

| Interaction Area | Observed Behavior & Controls | Verification |
| :--- | :--- | :--- |
| **Hover & Focus States** | Links animate `0.4s ease-in-out` `::after` underlines and `#7D7D7D ↔ #242620` colors; `a.no-line img` desaturates (`grayscale(1)`, `opacity: 0.7`). Links rely on UA `:focus-visible` (`1px auto`), while `.btn` and `#wpsl-search-btn` strip outlines via `outline: none !important`. | **Directly observed** (live focus on `#gform_submit_button_1` **Incomplete**) |
| **Click Behavior** | `.artist-filter` links toggle `.active`/`.hidden` in-place (`opacity: 1` vs `0.2`, re-click restores all); `.artist-alpha a` triggers `2000ms easeOutQuint` scroll (`target - 150px`); `.news-post` images/titles navigate to articles. | **Directly observed** |
| **Carousel Controls** | Autoplay (`2500ms`), clickable `10px` dot buttons, `ArrowLeft`/`ArrowRight` keyboard switching when dot is focused (`accessibility: true`), and `swipe: true` / `draggable: true` (`arrows: false`). | **Directly observed** (physical touch drag not simulated) |
| **Mobile Drawer Open/Close** | Clicking `#menu-button` toggles `.active` on `body, #site-header, #menu` (`left: -100% → 0px`, `body { overflow: hidden !important }`, bars rotate `±45deg`); submenu parents toggle `.sub-open` on click with `preventDefault()`. **A11y gap:** `#menu-button` is an unlabelled `<div>` without `role="button"` or keyboard trigger. | **Directly observed** in CSS/JS; live open state **Not verified** |
| **Sticky Element Activation** | Desktop-only (`>= 768px`): `top: 0px` (`/` `.news-sticky` + JS `translate3d`), `top: 90px` (article/artist sticky columns), `top: 150px` (`/artists/` `.artist-alpha`). | **Directly observed** (`/` & `/artists/`); `/news/` live parallax **Not verified** |
| **Scroll Direction Detection** | `250ms` interval polling `$(window).scrollTop()` with `5px` delta and `204px` top threshold swaps `.nav-up` (`opacity: 0.5`) vs `.nav-down` (`opacity: 1; background: #fff`). | **Directly observed** |
| **Responsive Interaction Changes** | Below `768px`: hover transforms become tap-only; `Current / Alumni` filter disappears (inside hidden `#main-menu`); artist hover portrait switches to `fixed` centered `80%` width; `.news-sticky-int` parallax resets (`transform: none !important`) into a 2-col grid; header switches to slide-in `#menu` drawer. | **Directly observed** |

---

### 10.4 Audit Completion Summary

1. **Animations Successfully Verified:**
   - Homepage hero Slick carousel (`fade: true`, `750ms linear`, `2500ms` autoplay, dot click & `ArrowRight` keyboard controls, mobile `100%` image layout).
   - Homepage scroll-based curtain reveal (`#home-feature` `fixed 100vh` + `#home-content` `margin-top: 100vh`).
   - Header scroll-direction detection (`250ms` poll, `5px` delta, `204px` threshold) and `.nav-up` (`0.5` opacity) / `.nav-down` (`#fff`, `0.4s ease-in-out`) transitions.
   - Navigation & CTA `::after` underline animations (`0 → 100%` and inverted `100% → 0%` on `LEARN MORE`, `0.4s ease-in-out`) and UA `:focus-visible` outline behavior.
   - Image hover grayscale/opacity (`a.no-line:hover img`, `0.4s ease-in-out`), hero slide override (`grayscale(0); opacity: 1`), and lazy-load reveal (`0.2s ease-in`).
   - Artist directory hover portrait (`600px`, `opacity: 0 → 0.9`, `mix-blend-mode: color-burn`), `Current / Alumni` opacity filter (`1 ↔ 0.2`), and A–Z `2000ms easeOutQuint` jump scroll.
   - Store locator `#wpsl-search-btn` (`#242620 → #7D7D7D`, `0.4s ease-in-out`) and Footer Gravity Forms `#gform_submit_button_1` (`#204ce5 → #001ab3`, `0.15s ease`) rest/hover states.
   - Sticky sidebar CSS + JS `translate3d` scroll-linked parallax on `/` (and `transform: none !important` on mobile) and sticky `.artist-alpha` on `/artists/`.
   - `@keyframes faders` (`#svgloader`, `1.25s linear infinite` → `0.75s ease-in-out` exit) and confirmed absence of any scroll-reveal / `IntersectionObserver` animations.
2. **Animations with Incomplete Information:**
   - **`.btn` pill button (`→` `::before` shift):** Full CSS rules (`0.4s ease-in-out`) were **Directly observed** in `style.css`, but no `.btn` element rendered on the inspected pages, so live `:hover`/`:focus` could not be inspected.
   - **Mobile drawer (`#menu` / `#menu-button`):** Exact JS toggle logic and CSS transitions (`0.4s ease-in-out`, `left: -100% → 0`, `body.active` scroll lock, `±45deg` bar rotation, and `#mobile-menu` typo `0.4sease-in-out`) were **Directly observed** in `scripts.js`/`style.css`, but live open state was **Not verified** because `#menu-button` is an unlabelled `<div>` without an interactive a11y UID.
   - **Footer `#gform_submit_button_1` `:focus-visible` state:** Rest and `:hover` computed styles were verified; live `:focus-visible` outline was not separately captured.
3. **Technical Details That Could Not Be Observed:**
   - Physical touch-swipe drag physics on `#home-feature` (Slick `swipe: true` confirmed in `slick.js`, touch drag gesture not simulated).
   - Live `#artist-gallery` Slick ticker (`variableWidth: true`, `autoplaySpeed: 2000`, present in `scripts.js` but absent on `/artists/fontaines-d-c/`).
   - Live parallax behavior on `/news/` vs `/` (only `/` confirmed live; `/news/` uses archive template).
   - `evaluate_script` was unavailable after a permission prompt timeout; JS details were verified directly from loaded `scripts.js` and `slick.js` source responses instead.
