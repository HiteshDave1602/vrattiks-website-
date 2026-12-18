# Vrattiks Website — Project Memory

Running log of decisions, progress, and open questions for the vrattiks.io redesign. Update this as work happens; see [CLAUDE.md](CLAUDE.md) for stack/conventions.

## Status: Home page built

Home page (`/`) is implemented end-to-end: Header/Footer (new, minimal — flat
nav, no dropdown submenus yet since only Home exists) plus all 12 required
sections (Hero → KPI/Results → Why Businesses Need AI → Why Vrattiks →
Services → Use Cases → Industries → Case Studies → Process → Testimonials →
FAQ → Final CTA) in `app/components/`, composed in `app/page.tsx`. Shared
data lives in `app/lib/content.ts` (services/industries/use-cases) for reuse
by future detail pages.

## Setup done

- Next.js 15 + TypeScript + Tailwind v4 + Framer Motion installed.
- Design tokens (colors, radii) ported from `docs/index.html` into Tailwind's `@theme` in `app/globals.css`.
- Brand fonts (Urbanist, IBM Plex Sans, IBM Plex Mono) wired via `next/font/google` in `app/layout.tsx`.
- `docs/index.html` brand & design system doc in place (v1.0) — colors, type scale, voice/tone, component reference.

## Decisions

- Tagline in `docs/index.html` cover is still a placeholder ("AI automation, built for how Indian SMEs actually work.") — needs final copy approval before use anywhere else.
- Page sections live as individual components in `app/components/`, composed in `app/page.tsx` (see CLAUDE.md folder structure).

## Claude Code Skills system

- Built `.claude/skills/` from scratch (2026-09-12) — none existed before this session despite earlier phrasing implying otherwise. Nine skills: `vrattiks-architecture` (SSOT for page list/routes/sections/nav/CTA/linking, sourced from the "VRATTIKS — Task 3 | Final Pages List" PDF), `vrattiks-standards` (safety/content-integrity/verification/anti-overengineering, referenced by all others), `vrattiks-design-system`, `vrattiks-responsive`, `vrattiks-accessibility`, `vrattiks-seo`, `vrattiks-performance` (each a focused checklist), and two orchestrators `vrattiks-page-builder` / `vrattiks-page-review`. Shared validation checklist lives in `vrattiks-page-review/references/checklist.md`. Index/routing overview in `.claude/skills/README.md`.
- Added four design-quality skills (2026-09-18), hand-written to match the existing `vrattiks-*` format (nothing installed via npx/marketplace): `ui-ux-pro-max` (pre-build pattern lookup — layouts per content shape, colour/type pairing, spacing rhythm, Indian mid-market/enterprise anti-patterns), `taste-skill` (post-build critique — seven AI-slop patterns, reference-site *reasoning* extraction, slop audit), `awesome-design` (named technique library from Stripe/Linear/Vercel-tier sites, structure and interaction only), `kylezantos-design` (purposeful motion + when NOT to animate, plus a 375/768/1024/1440 responsive audit method in three modes). `README.md` index and routing table updated to thirteen skills.
- `docs/reference-sites.md` — referenced by `taste-skill` §2 as the reference-site list, but **does not exist yet**. The 2026-09-18 design pass therefore derived CLAUDE.md's "Design Taste" section from `awesome-design`'s technique library (the documented fallback) and marked its provenance in the file. `docs/copywriting` does not exist either — that pass reused the in-repo copy rather than inventing new claims. The skill tells the agent to say so and ask rather than invent sites, falling back to `awesome-design`'s technique library. Create it when reference sites are chosen.
- Routes/slugs in `vrattiks-architecture` are a proposed convention (not yet confirmed by the client) — update that file first if a different URL structure is decided.
- Brand story quote and co-founder names (Hitesh Dave, Arpit Patel) the user gave in that session are recorded in `vrattiks-standards` §3 as user-provided draft content for the Company/About page — not yet independently confirmed, don't embellish further.

## Home page design pass (2026-09-18)

Ran all thirteen skills over `/` in sequence. Structural outcomes worth keeping:

- **Every section now renders through `ui/Section`** (two rhythms: `md` = 56/64/96px matching the design-doc band, `lg` for anchor moments). Do not hand-roll a `<section>` with its own padding.
- `ui/Section` clips with **`overflow-x-clip`, not `overflow-hidden`** — hidden makes it a scroll container and silently kills the `md:sticky` columns in `WhyVrattiks`/`Industries`. The two dark bands re-add `overflow-hidden` locally because their washes bleed vertically and neither uses sticky.
- **A real type scale lives in `@theme`** (`--text-micro`…`--text-h1`, `--leading-*`), ported from `docs/index.html` §4. 13 ad-hoc `text-[Npx]` values were consolidated into it — use `text-caption`/`text-ui`/`text-body`, not arbitrary px.
- **Zero hex literals remain in `app/components/`** — the five inline radial gradients became `.wash-primary` / `.wash-secondary` in globals.css.
- **Section structures are deliberately all different** (ledger / split / card-grid / dark matrix / index / stepper / accordion / band) and tones alternate `paper→dark→paper→white→paper→dark→white→tint→paper→dark`. There is exactly **one** icon-card grid (Services) and **one** gradient surface budgeted per viewport. Re-read the "Design Taste" section in CLAUDE.md before restyling any of it.
- **Base element styles in `globals.css` must stay inside `@layer base`.** They were unlayered, which beats Tailwind v4's `@layer utilities` — so `h1,h2,h3,h4 { color: var(--color-n-900) }` overrode `text-n-0` and rendered the headings in `KpiResults`, `FinalCTA` and `UseCases` as #16161d on #16161d (invisible). Any new element selector goes in that layer.
- `.focus-glow` now draws a real 2px `outline` (brand-secondary on light, brand-primary inside `.bg-brand-graphite`) because `--shadow-glow`'s 25%-alpha ring was invisible on the dark bands.
- `metadataBase` reads **`NEXT_PUBLIC_SITE_URL`**, falling back to `localhost:3000`. **Must be set before the first production deploy.**

Decisions made in that pass that are content, not code:

- **Case Studies and Testimonials are commented out of `app/page.tsx`** at the user's request — empty placeholders hurt credibility. The components still exist; re-enable when real content lands. This is a deliberate deviation from the required Home section list in `vrattiks-architecture` §2.
- **The KPI figures (60% / 3x / 0 / 24-7) were removed.** They were never measured, and rendering invented numbers at 76px is a stronger false claim than a grey placeholder. The section now states outcomes in words. Restore instructions and the original numbers are in the header comment of `KpiResults.tsx`; `ui/CountUp.tsx` is parked unused for that restore.
- Added **E-commerce** to `app/lib/content.ts` — `vrattiks-architecture` §1 requires 6 industries and only 5 existed.

## Hero H1 resize + font-variable scope fix (2026-09-18)

- **Hero H1 dropped from `clamp(40px,7.2vw,72px)` to `clamp(32px,4.7vw,48px)`.** At the old cap the 72px type sat in a 470px grid column at 1024px and wrapped to **6 lines / 454px tall**; it is now 4 lines / 202px. Weight (700), `leading-display` (1.05), `tracking-[-0.03em]` and the `.text-brand-gradient` span were deliberately left alone — size only. The `4.7vw` middle term is chosen so the cap is reached exactly at 1024px, and the 32px floor keeps the H1 above the 28px mobile H2 floor.
- **`--font-display` / `--font-body` / `--font-mono` were silently broken site-wide.** `@theme` declares them on `:root` (`<html>`) as `var(--font-urbanist), sans-serif`, but `next/font`'s `.variable` classes were on `<body>` — so at `:root` the `var()` was undefined, the custom property became guaranteed-invalid, and **every heading rendered in the system stack, never Urbanist**. Fixed by moving the three font `.variable` classes from `<body>` to `<html>` in `app/layout.tsx`. Verified via CDP that `h1` now computes `font-family: Urbanist`.
- Verified with headless Chrome over CDP at 1440/1280/1024/900/768/600/430/390/375 — zero horizontal overflow at every width, `lhRatio` 1.05 and weight 700 unchanged throughout, gradient clip intact.

## Elevated visual pass — phase 1 (2026-09-21)

Reference was **onbbits.io**, studied by rendering it in headless Chrome over
CDP and reading computed styles (the site is client-rendered; a plain fetch
returns only the `<title>`). Structure and interaction only — no copy, colour,
type or asset was taken. What the probe actually showed, and what was adopted:

- **H1 64px vs H2 36px — a 1.78x display-scale jump.** Ours was 48 vs 46
  (1.04x), which is the single biggest reason the page read as flat. This
  closes the "Open questions" item below: it was resolved by *raising the H1*
  (to 68px) AND bringing `KpiResults` down to the standard 40px step, so every
  section H2 on the page is now exactly 40px. Measured ratio is now 1.62-1.69
  at >=768px.
- **Hero is now centred**, not a 50/50 split. The split was *why* the H1 had to
  be small — at 1024px it sat in a ~470px column. Centred across the container
  it gets a ~30ch measure and runs to 68px in 3 lines. Centring is used on the
  hero ONLY; every other section stays asymmetric.
- Hero H1 weight is **600, not the base 700** — 700 at 68px reads as shouting.
- **One radius**, tightened: HeroVisual went `xl` (32px) -> `lg` (22px), cards
  are `md` (14px). The reference reuses a single tight radius everywhere.
- New wide/low-alpha elevation tokens `--shadow-soft` / `--shadow-float` /
  `--shadow-brand`, plus a `.card-lift` hover (translate + border shift + glow,
  never a scale-up) and a `.marquee-track` ticker for the hero capability strip.
- `Section` padding was increased (md 64/80/112, lg 96/112/144). **This is a
  deliberate deviation from docs/index.html §6.4** (56/64/96) — recorded in
  Section.tsx. The whole page is now tuned to it; don't re-tighten piecemeal.
- **`WhyBusinessesNeedAI` became a card grid with one promoted graphite card.**
  It had been a two-column hairline ledger sitting directly below `KpiResults`,
  which is *also* a two-column hairline ledger — the page ran the same shape
  twice in a row, breaking CLAUDE.md's "no two consecutive sections share a
  layout structure" rule. The single inverted card is the reference's strongest
  device and costs no gradient budget.
- `WhyVrattiks` kept its asymmetric sticky split; its six per-row gradient bars
  became **one continuous gradient spine** for the whole list.

### Contrast: the brand gradient fails WCAG at its light end

Measured with a scripted audit over the rendered page (12 failures found and
fixed; script pattern worth reusing):

- `#b79af3` (the gradient's light end) on `--color-n-25` is **2.26:1**, so the
  first word of any gradient headline failed even the 3:1 large-text bar.
  Fixed by adding **`--brand-gradient-ink`** (light end stopped at 55% primary
  via `color-mix`, = `#9472f2`, **3.40:1**) and pointing `.text-brand-gradient`
  at it. `--brand-gradient` itself is unchanged and still used for decorative
  surfaces carrying no text. **Small gradient text still fails** (4.5:1 bar) —
  use solid `brand-secondary` (5.54:1) below ~24px; the footer credit does.
- Several `text-n-400` micro labels were 2.78:1 and `text-n-300` numerals
  1.81:1 — all moved to `n-500`.

**ACCEPTED EXCEPTION — the primary button.** White text on `--brand-gradient`
is **2.35:1** at the light end (needs 4.5:1). Passing would require stopping
the light end at ~22% primary (`#7d58f2`), which makes the gradient nearly flat
violet — a real change to the brand's signature CTA, specified in
docs/index.html §6 as `.btn-primary { background: var(--brand-gradient) }`.
**The user was shown the measurement and the two passing alternatives on
2026-09-21 and chose to keep the gradient unchanged.** Do not "fix" this in a
later pass without asking again — it is a known, accepted exception, not an
oversight. Pre-existing, not introduced by the redesign.

Also still failing, pre-existing and untouched: the `Process` section intro
(`n-500` on `n-50`, 4.32:1 vs 4.5). `FinalCTA`'s H2 is 42px while every other
section H2 is 40px — normalise in phase 2.

Verified: build clean, `tsc --noEmit` clean, **zero horizontal overflow at
1440/1280/1024/901/768/601/430/375/320**.

Phase 2 (not started): ServicesOverview, UseCases, Industries, CaseStudies,
Process, Testimonials, FAQ, FinalCTA.

## Elevated visual pass — phase 2 (2026-09-21)

User reviewed phase 1 and approved continuing. Remaining active sections
brought onto the same system: ServicesOverview, UseCases, Industries, Process,
FAQ, FinalCTA. `CaseStudies` and `Testimonials` stay commented out of
`app/page.tsx` — still no verified content, unchanged from the earlier decision.

- **`FinalCTA`'s H2 was 42px while every other section H2 was 40px.** Normalised.
  The page now has exactly two type ranks: the 68px Hero H1 and a 40px section
  H2 — verified across all ten H2s. FinalCTA also gained the chip eyebrow and
  the same lit top hairline as `KpiResults`, so the two dark bands read as one
  material.
- **`SectionHeading`'s description went `n-500` -> `n-600`.** `n-500` on the
  `tint` tone measured 4.32:1 (needs 4.5) in `Process`. `n-600` passes on every
  tone in use. Same move applied to body copy in Services/Industries/FAQ.
- Cards standardised on `rounded-md` (14px) + `--shadow-soft` + the shared
  `.card-lift` hover, replacing three different per-section hover recipes.
- **`ServicesOverview`'s featured card had ~200px of dead space** — it used
  `justify-between` inside a cell spanning two grid rows, which pinned the icon
  to the top and the copy to the bottom. Copy is now one block below the icon
  with the "Learn more" affordance pinned via `mt-auto`.

### Bug found and fixed: Icon.tsx had no type safety

`paths` was annotated `Record<string, React.ReactNode>`, which widens
`keyof typeof paths` to `string` — so **every** `<Icon name="..." />` typechecked
regardless of whether the glyph existed. Two names in use did not exist:

- `chevronDown` (FAQ) — accordions rendered with no chevron.
- `menu` (Header) — **the mobile hamburger button was an empty `<svg>`, i.e.
  invisible to sighted users on every page.** It had a correct `aria-label`, so
  screen readers were fine and nothing failed loudly.

Both glyphs added; the annotation replaced with `satisfies Record<...>` so the
key union stays exact and a typo is now a compile error. **Do not re-add the
`Record<string, …>` annotation.** Verified by asserting zero empty `<svg>` on
the rendered page (35 total).

### Verification tooling

There is no Puppeteer/Playwright in this repo, but Node 24 has a global
`WebSocket`, so headless Chrome can be driven over CDP directly. That is how
both the reference site and this page were measured. Two traps worth knowing:

1. **`next start` serves stale chunk hashes after a rebuild.** Restarting the
   server is mandatory after `npm run build`, or the page loads with *no CSS*
   and every audit silently returns garbage (a contrast run "passed" with zero
   failures purely because the stylesheet 404'd).
2. Escaping: a `<<'EOF'` heredoc still ate backslashes here, which silently
   broke a regex (`/[\d.]+/` became `/[d.]+/`) and made the same audit report
   zero failures. Patch code files with Python or the Write tool, not heredocs.

Final state: build clean, `tsc --noEmit` clean, `npm run lint` clean, zero
empty icons, **zero horizontal overflow at 1440/1280/1024/901/768/601/430/375/320**,
and two contrast findings — the gradient headline at 3.40:1 (passes the 3:1
large-text bar) and the accepted primary-button exception.

## kylezantos-design §1b motion fixes + skill-citation pass (2026-09-22)

Triggered by an audit question: "which of the 13 skills were *actually* applied
to Home?" The answer was 8 provable by in-code citation, 3 by implemented
prescription, 2 unprovable. That audit surfaced two live §1b violations, both
now fixed, and the uncited skills now cite themselves.

- **The hero `<h1>` was wrapped in `<Reveal delay={0.06}>`.** kylezantos-design
  §1b's first bullet forbids exactly this: "the hero headline should be readable
  the instant it paints; don't fade in the value proposition." The page's single
  most important line was held at opacity 0 for ~560ms on every load. Wrapper
  removed; a comment at the element says why, so it doesn't get re-wrapped to
  "match" the eyebrow and subhead around it.
- **The hero capability strip was a 46s infinite marquee.** §1b: "Things that
  repeat on a loop… nothing on this site should be moving when the user isn't
  acting." **Removed, not slowed** — a slower loop is the same violation at a
  lower frequency. It is now a static wrapped `<ul>` of the six service names,
  built from Tailwind utilities only. `@keyframes marquee-x`, `.marquee-track`
  and `.marquee-mask` are all deleted from globals.css.
  - The old reduced-motion fallback for the marquee was *already* wrap+centre,
    so this layout has been shipping to reduced-motion users all along.
  - The strip also stopped being decorative: `aria-hidden` and the `sr-only`
    paragraph that duplicated the names for screen readers are both gone. One
    copy of the content, announced as a real list.
- **There is now ZERO looping motion on Home** — verified by computed style, not
  by grep: no element reports `animation-iteration-count: infinite` at any of
  the ten test widths. A note in globals.css says any future `infinite` needs an
  explicit §1b justification at the point of use.

**Open, deliberately not changed:** the hero subhead and eyebrow still use
`<Reveal>` (delays 0.14 / 0). A strict §1b reading ("anything above the fold
that delays first read") arguably catches those too. The instruction was
specific to the `<h1>`; flagging rather than widening the change unasked.

## vrattiks-page-review — full audit of Home (2026-09-22)

Run explicitly as a review pass (workflow steps 1–8) against
`references/checklist.md` and all 12 other skills, so it is distinguishable in
this log from ordinary debugging. Findings first, then fixes.

**Findings — clean (verified, not assumed):**

| Checklist area | Result | How verified |
|---|---|---|
| Architecture §1 route | Pass | Home at `/` |
| Architecture §2 sections | Pass w/ known deviation | 10 of 12 render; CaseStudies + Testimonials stay commented out per standards §3 |
| Design tokens | Pass | zero hex literals in `app/components/` (only match is inside a comment) |
| Button hierarchy | Pass | one primary per section; Header/Hero/FinalCTA checked individually |
| Responsive | Pass | CDP run at 1440/1280/1024/901/768/601/430/390/375/320 — **0px overflow at every width** |
| A11y — one h1 | Pass | exactly 1 `<h1>` at all ten widths |
| A11y — reduced motion | Pass | `useReducedMotion` in all 3 motion components + CSS block |
| A11y — icons | Pass | 0 empty `<svg>` |
| SEO | Pass | title/description/canonical/OG/Twitter + grounded Organization JSON-LD |
| Performance | Pass | `next/image` only, no bare `<img>`; `"use client"` on 4 leaf components, page stays server |
| Content integrity | Pass | no invented stats/testimonials/clients |
| Code quality | Pass | `npm run build`, `npm run lint`, `tsc --noEmit` all clean |

**Finding 1 — `/use-cases` overview was unreachable from its own section.**
`vrattiks-architecture` §5 requires Home to link out to the Services,
Industries, Use Cases and Case Studies overviews. `UseCases.tsx` linked only to
the three *detail* pages (`/use-cases/{slug}`); it was the one catalogue section
of three with no overview affordance (ServicesOverview → `/services` and
Industries → `/industries` both have one). Site-level the link did exist in
Header and Footer, so this was a section-level inconsistency rather than an
orphan. **Fixed:** added an "All use cases" `Button` with `variant="onDark"` —
`onDark` and not `outline` because brand-secondary fails contrast on graphite.

**Finding 2 — contrast sweep: 1 failure, and it is the known accepted one.**
Scripted sweep over every text-bearing element at 1440px (resolves effective
background through ancestors, applies the correct 3:1 / 4.5:1 bar by size and
weight). Single hit: white on the primary button. This is the **accepted
exception the user signed off on 2026-09-21** — do not "fix" it without asking
again. Note the script *under-reports* it (1.04:1) because it resolves
background-*color* and the button's fill is a gradient background-image; the
real figure is 2.35:1 at the gradient's light end. Everything else on the page
passes, including the reworked capability strip (`n-500` on `n-25`).

No other findings. Scripts for both sweeps are in the session scratchpad; the
CDP technique and its two traps are documented in the phase-2 entry above.

## vrattiks-page-builder — 13-step workflow re-run against Home (2026-09-22)

Re-run explicitly so the orchestrator's use is verifiable rather than merely
"consistent with the outcome". Each step now points at where its output lives.

| # | Step | Where the output is, and what cites it |
|---|---|---|
| 1 | Identify page | Home = `/`, main page, `vrattiks-architecture` §1 row 01 |
| 2 | Pull required sections | §2 Home list, composed in `app/page.tsx`; the two omissions are commented inline with their reason |
| 3 | Inspect before writing | no new components this pass; every section reuses `ui/` primitives (`Section`, `Container`, `SectionHeading`, `Eyebrow`, `Button`, `Icon`, `Reveal`) |
| 4 | Style with design-system | cited at `globals.css` (§1 tokens) and `FinalCTA.tsx` (§3 one gradient surface) |
| 5 | Wire content honestly | cited at `page.tsx`, `KpiResults.tsx`, `HeroVisual.tsx`, `CaseStudies.tsx`, `Testimonials.tsx` — all `vrattiks-standards` §3 |
| 6 | Link it in | §3 nav = `Header.tsx` nav array; §5 = the gap found and fixed in `UseCases.tsx` this pass |
| 7 | Metadata | **now cited** in the comment above the `metadata` block in `app/page.tsx` |
| 8 | Accessibility | **now cited** in `ui/Section.tsx` (landmark + `aria-labelledby`) and `ui/Reveal.tsx` (reduced motion) |
| 9 | Performance | **now cited** at the `next/image` call in `Header.tsx`, incl. why `priority` sits there and nowhere else |
| 10 | Verify responsive | CDP sweep, ten widths, 0 overflow |
| 11 | Run verification | `npm run build` / `npm run lint` / `tsc --noEmit` — all clean |
| 12 | Validate checklist | table in the review entry above |
| 13 | Report | this entry + the review entry |

Steps 1–6 were satisfied by work already in the tree and are recorded here with
their existing citations; steps 7–9 previously had **no** citation and now do.

## App icons — replaced the create-next-app default (2026-09-22)

**The site was still shipping Vercel's Next.js logo as its browser-tab icon.**
`app/favicon.ico` had only ever been touched by commit `9823d5c "Initial commit
from Create Next App"` — it was the untouched CNA default, 25,931 bytes.
Meanwhile `public/brand/vrattiks-icon.png` (the lilac pinwheel mark, 126x126
RGBA) existed in the repo and was referenced by nothing.

Built the icon set per the **Next 16 `app/` file convention**, confirmed against
`node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/01-metadata/app-icons.md`
(per AGENTS.md — do not write these from memory of older Next versions):

| File | What | Why |
|---|---|---|
| `app/favicon.ico` | 16/32/48, PNG-compressed entries | replaces the CNA default; multi-size so Windows/legacy surfaces don't downscale one big bitmap |
| `app/icon.png` | 126x126, transparent, native size | browser tab; edge-to-edge because at 16px every pixel counts, transparent so it works on light *and* dark browser chrome |
| `app/apple-icon.png` | 180x180, opaque `--color-brand-graphite` | iOS home screen |

Two non-obvious constraints that drove the apple-icon:

- **iOS renders alpha as black**, so that one is flattened onto a solid
  background. Graphite `#16161d` was chosen because the mark is lilac
  `#b79af3` — on white it washes out. **`docs/index.html` gives no app-icon
  rule**, so this is a judgement call, not a documented brand decision; revisit
  if the brand doc ever specifies one.
- **iOS masks the icon to a rounded rect**, which would clip an edge-to-edge
  mark's corners. The source mark has zero built-in padding (verified: its
  trimmed content box is the full 126x126), so it sits at native 126px on a
  180px canvas — 70% content, inside Apple's safe area, and with **no upscaling
  blur**, since the source is only 126px to begin with.

Generated with **sharp**, which is already present as a transitive dependency of
`next` — used as a one-off build tool and deliberately **not** added to
`package.json` (`vrattiks-performance`: "no duplicate dependencies"). The
generator script is in the session scratchpad, not the repo; re-run it from
`public/brand/vrattiks-icon.png` if the mark ever changes. sharp cannot write
ICO, so the container is hand-packed (header + 16-byte directory entries + PNG
payloads) — validated by parsing it back: type 1, 3 entries, all PNG signatures
intact, declared byte ranges ending exactly at file size.

Verified on the built site: Next emits all three `<link>` tags and all three
assets serve 200 with correct content types.

**Left alone deliberately:** `public/` still contains `next.svg`, `vercel.svg`,
`file.svg`, `globe.svg`, `window.svg` — unused create-next-app boilerplate, and
the first two are Vercel/Next *branding* sitting in a client marketing site.
Out of scope for an icon fix; delete them in a cleanup pass.

## Social / OG card (2026-09-22)

Closes the gap flagged in `page.tsx` and in Pending below: the OG image was the
413x126 logo, so every link preview letterboxed it, and the Twitter card was
stuck on `summary` for want of a 1200x630 asset.

**`app/opengraph-image.png`** — 1200x630, built from brand assets only:

- Ground is `--color-brand-graphite`; the **white wordmark sits at its NATIVE
  413x126**, not upscaled. That is 34% of the card width and renders ~172px in a
  typical feed — readable, and crisp, which a 1.5x upscale would not be.
- A soft brand-mark wash bleeds off the right edge, and a `--brand-gradient` bar
  runs along the bottom edge only (CLAUDE.md Design Taste, Stripe read: accent
  confined to an edge, never a whole surface).
- **No text is baked into the card.** `og:title` / `og:description` already
  supply the words, so baking them in would duplicate them in the preview — and
  the brand faces exist locally only as hashed `.woff2` in the Next build cache,
  which neither satori nor librsvg can consume. Do not "fix" this by fetching a
  TTF at build time; the card does not need text.

**Two traps found while wiring it, both verified rather than assumed:**

1. **Blur cannot fall off past its own layer boundary.** The first build blurred
   an edge-to-edge 620px mark, which left a hard vertical seam where the layer
   met the background. The mark is now resized to 460px and padded 80px with
   transparency *before* blurring, so the fade reaches nothing on the three
   edges that sit inside the card.
2. **`app/opengraph-image.alt.txt` is silently ignored when the page also
   exports its own `openGraph` object.** Verified on **Next 16.3.4 with a clean
   `.next`**: og:image, :type, :width and :height were all emitted, og:image:alt
   never was. The docs say it should work, so this is version-specific
   behaviour. The alt is therefore declared explicitly in `page.tsx` — which
   emits exactly **one** og:image tag (no duplicate with the file convention)
   and carries the alt. The `.alt.txt` file was deleted as dead weight.

**Trade-off accepted:** declaring `images` explicitly loses the convention's
content-hash query string, so `/opengraph-image.png` is a stable URL. **If the
card art changes, social platforms must be asked to re-scrape or the filename
bumped**, or they will keep serving the cached old card.

`twitter.card` is now `summary_large_image`, and `twitter.images` was removed —
X falls back to og:image, so the card and its alt are shared rather than
duplicated as a second file. This resolves the documented `vrattiks-seo`
deviation ("summary_large_image where an OG image exists").

Generator script is in the session scratchpad, not the repo. Re-run from
`public/brand/vrattiks-logo-white.png` + `vrattiks-icon.png` if the brand
changes.

**Superseded 2026-09-29 — see "Stock photography added to Home" below.** ~~Still true: there is no photography or product imagery anywhere in this repo.~~
Every image asset is a logo variant or the brand mark, and the hero "visual" is
a coded sketch (`HeroVisual.tsx`), deliberately so. Any request to put a real
photo or product screenshot on a page needs the asset supplied first —
`vrattiks-standards` §3 rules out inventing one.

## WhatsApp glyph redrawn (2026-09-22)

The `whatsapp` entry in `ui/Icon.tsx` drew its handset as a single bare curve
(`M8.5 10.5c0 3 2 5 5 5`). Rendered, that reads as a meaningless hook rather
than a receiver — so the glyph was effectively "a speech bubble", visually
interchangeable with the `chat` icon sitting near it in the same service grid.

Redrawn as the real receiver abstraction: two rounded pads joined by an L-bend,
which is the part that survives at small sizes. Bubble radius is **8.7, chosen
to sit with `globe` (r=9)** rather than introducing a third circle size into a
24-box set that otherwise reuses two.

**Method worth reusing:** candidates were rasterised through the *project's own*
Icon settings (24 viewBox, `stroke-width` 1.75, round caps/joins) at display
size and compared side by side, rather than judged from path data. Four bubble
/ handset pairings were rendered, then four tail-weight variants of the winner.
The script is in the session scratchpad.

**Sizes actually in use are smaller than assumed** — the glyph renders at 20px
(ServicesOverview card), 16px (HeroVisual event row) and **14px** (HeroVisual
channel list). All three were screenshotted in context on the running page and
verified legible; 14px is the real constraint, so **do not add detail to this
glyph** — anything finer than the current two paths will fill in.

## E-commerce removed from Industries (2026-09-22)

Removed from `industries` in `app/lib/content.ts` at the user's request. Home's
Industries section now lists five: Real Estate, Healthcare, Finance,
Manufacturing, Hospitality.

**⚠ This contradicts `vrattiks-architecture`, which was NOT changed.** §1 lists
E-commerce as industry 04.2 (`/industries/e-commerce`) and §2 requires six
industry cards; that file is the SSOT sourced from the client's "Task 3 | Final
Pages List" PDF. Note the irony recorded earlier in this log: E-commerce was
*added* in the first place precisely because §1 required six and only five
existed. **Open question for the user: should the architecture skill be updated
to drop 04.2, or is this a Home-page-only trim?** Until that is answered the
code and the SSOT disagree — a comment at the removal site in `content.ts` says
so, so it can't be mistaken for an oversight.

No layout risk: the section is a `flex flex-col` index list, not a grid, so an
odd count leaves no orphaned cell. The `bag` glyph in `ui/Icon.tsx` is now
unreferenced — deliberately kept, since Icon is a library and the glyph is
correct; it costs nothing and is what E-commerce would use if restored.

Verified: build/lint/tsc clean, zero "e-commerce" in the rendered HTML, five
`/industries/*` links, page audit still passes at all ten widths.

## UI/UX defect pass on Home (2026-09-22)

A `vrattiks-page-review` inspect-first pass. Everything here was a **defect**,
not a taste change — no section was restructured and no copy was touched.

1. **Anchor targets sat under the sticky header.** `[id] { scroll-margin-top }`
   added in `globals.css` `@layer base` — 88px mobile, 104px from `md` (header
   height plus a gap; flush against the bar reads as clipped). This affected
   the skip link's `#main` and every `#services` / `#faq` / `#get-started`
   style link. Set on `[id]` deliberately so a new anchor can't forget it.
2. **Header had no active state.** `usePathname` + `aria-current="page"`;
   desktop gets an underline, mobile a leading dash. The underline is SOLID
   `brand-secondary`, not `--brand-gradient` — the hero viewport already spends
   its one gradient budget on the H1 span and the primary button.
3. **`aria-controls="mobile-nav"` pointed at nothing while closed** — i.e.
   exactly when a screen reader reads it. The mobile nav is now always rendered
   and toggled with `hidden`; `display:none` keeps it out of the tab order, so
   unmounting bought nothing. Escape now closes it and returns focus to the
   toggle. Its landmark was also renamed "Menu" so two navs can't both be
   "Primary".
4. **Industries arrows were `opacity-0` until hover** — on touch they never
   appeared, so eight real links read as static text. Now rest at `n-400` and
   brighten on hover; the movement is the reward, not the appearance.
5. **Invalid nesting** — `<span>` wrapping `<h3>` in ServicesOverview and
   UseCases. `<span>` takes phrasing content only; browsers were silently
   re-parenting it, which is why it looked fine.
6. **Process rail ran past the last dot.** It was one `md:w-full` span on the
   `<ol>`, leaving ~185px of gradient trailing after step 5 — a sixth step that
   doesn't exist. Now one connector per step, rendered for all but the last.
   ⚠ The desktop `md:-right-11` (44px) is derived from the 24px dot plus the
   32px `md:gap-8`. **Change it if that gap ever changes.**
7. **Arrow icons at `text-n-300`** = 1.81:1 on white, under the 3:1 non-text
   bar. Moved to `n-400`.
8. **Footer link tap targets were ~23px.** `gap-3` on the list swapped for
   `gap-1` + `py-1.5` on the links: same visual rhythm, ~35px of hit area.

`npm run lint` and `npm run build` both clean. Verified against the built HTML
rather than by eye — note the static HTML duplicates all markup x2 for the RSC
flight payload, so counts there must be halved (5 process dots read as 10).

**Not fixed, deliberately:** the UseCases row link now carries an `aria-label`
of just the use-case name. The three-sentence row text stays in the a11y tree
and is still read in browse mode; only the link's NAME is shortened. If that
turns out to be the wrong call, remove the `aria-label` rather than rewriting
the row.

## Problem grid de-promoted — client request (2026-09-22)

Card 03 ("Leads that never get followed up") in `WhyBusinessesNeedAI` was the
section's single inverted `bg-brand-graphite` card. The client asked for it to
be white like the other five, so the `PROMOTED` constant and all four
conditional class branches are gone — the grid is now uniform.

**Concern was raised before making the change and the request was repeated, so
it stands.** Recorded here and in the component's doc comment so a later design
pass does not silently "fix" it back: the grid is now CLAUDE.md slop tell #4
(everything on white, n-500 text, n-200 border, no value contrast, nowhere for
the eye to land). If the section is ever asked to feel stronger again,
restoring one promoted card is the cheapest fix — not a gradient (budget
claimed by Services) and not an icon set (same).

Verified in the built HTML: zero graphite cards in the grid, six white ones.
`npm run lint` and `npm run build` clean.

## Home redesign — "premium product" pass (2026-09-23)

User brief: the page felt generic/templated; rebuild it to read as a premium
agency/product homepage. All eleven listed skills were loaded and applied in
the order given. Three conflicts were surfaced BEFORE any code was written and
the user chose the resolution for each:

1. **Section count** — `vrattiks-architecture` §2 mandates 12 Home sections;
   the brief listed 7. Chosen: build the 7 as the spine and FOLD the remaining
   required topics in as compressed treatments, so nothing required is dropped.
2. **Positioning** — the brief described Vrattiks as n8n / lead-generation &
   outreach automation; the repo's confirmed content is 6 broader services.
   Chosen: the lead-gen pipeline is now Home's hero story, and the 6 services
   remain the catalogue. No repo content was deleted or rewritten.
3. **Stat numbers** — the brief asked for editable placeholder figures;
   `vrattiks-standards` §3 bans invented stats and a previous pass had removed
   exactly these. Chosen: visibly-marked placeholders in ONE block plus a
   written honest qualifier rendered on the page.

### New page composition (`app/page.tsx`)

Nine sections, down from eleven, with no two consecutive sections sharing a
structure and surface value alternating down the page:

| Section | Surface | Structure |
|---|---|---|
| Hero | n-25 | centred anchor + product visual |
| TrustStrip | n-0 | thin band, deliberately breaks the vertical rhythm |
| WhatWeDo | n-25 | icon card grid — the page's ONLY one |
| Pipeline | n-50 | horizontal rail (lg+) / vertical timeline |
| KpiResults | graphite | stat tiles |
| WhyVrattiks | n-0 | single-column narrative, no cards |
| CatalogueIndex | n-25 | typographic link index |
| FAQ | n-0 | accordion |
| FinalCTA | graphite | centred band, bookends the Hero |

### Files

- **New**: `TrustStrip.tsx`, `WhatWeDo.tsx`, `Pipeline.tsx`, `CatalogueIndex.tsx`.
- **Rewritten**: `Hero.tsx` (new headline/copy, capability strip moved out),
  `HeroVisual.tsx` (retargeted to the outreach run), `KpiResults.tsx` (stat
  numerals + qualifier), `WhyVrattiks.tsx` (now the merged narrative),
  `page.tsx` (composition + metadata).
- **Edited**: `FAQ.tsx` (2 answers + surface tone), `FinalCTA.tsx` (copy, CTA
  label case), `ui/Icon.tsx` (+4 glyphs: sparkle, image, database, mail),
  `lib/content.ts` (+PLACEHOLDER_STATS, statsQualifier, pipelineStages,
  capabilities, integrations).
- **Off Home but INTACT on disk** — do not delete, they are the right
  components for their own routes: `ServicesOverview` (/services),
  `UseCases` (/use-cases), `Industries` (/industries), `WhyBusinessesNeedAI`
  (/company), `Process` (/services — the Discover→Support engagement steps,
  which is a different thing from the new product Pipeline).

### ⚠ Carry-forward warnings

- **PLACEHOLDER_STATS in `app/lib/content.ts` are invented figures.** They
  ship with two guardrails that must not be removed while the numbers are
  fake: one edit location, and `statsQualifier` rendered on the page. Never
  lift these into JSON-LD.
- **`integrations` in content.ts is unconfirmed.** n8n / email / data logging
  are user-stated; WhatsApp and CRM are grounded in the services list;
  "Google Sheets" and "Web forms" are INFERRED and need confirmation.
- **n-400 is NOT 4.1:1 on white.** It measures 2.88:1 and fails the 3:1
  non-text bar. An older comment in `Industries.tsx` claims 4.1:1 and is
  wrong — `Industries.tsx` still uses n-400 for its row arrows and should be
  fixed to n-500 when that component is next touched. All new Home components
  use n-500/n-600.
- **Contrast must be checked on HOVER surfaces, not just resting ones.** The
  CatalogueIndex context line is n-600 rather than n-500 purely because the
  row tints to n-100 on hover, where n-500 drops to 3.95:1.
- **Deviation from `vrattiks-architecture` §2 is recorded in `page.tsx`'s top
  comment**, approved by the user on 2026-09-23. Reconcile there if the
  client's Task 3 pages list is re-issued.

### Verified / not verified

- Verified: `npm run lint` and `npm run build` clean; heading structure from
  the prerendered HTML (exactly one h1, h2 per section, no skipped levels, no
  invalid `<dl>`); every `lg:` utility Pipeline depends on is emitted and
  `lg` = 1024px; 24 foreground/background pairs contrast-checked by script.
- **NOT verified: rendered layout at any viewport width.** No browser
  automation was available in that session, so the responsive pass was
  class-level reasoning only. `vrattiks-responsive`'s 1440/1280/1024/768/430/
  390/375 matrix still needs a real visual check — Pipeline at 1024 (5 columns
  at ~176px each) and the WhatWeDo featured card at 901–1024 are the two most
  likely places to find a problem.

## Home services → slider (2026-10-01)

- Client asked for the Home services section as a slide. `ServicesOverview` now takes `layout?: "grid" | "slider"` (default `grid`); only `app/page.tsx` passes `layout="slider"`. `/services` still renders the full grid.
- Card markup extracted to `app/components/ServiceCard.tsx` (shared by both layouts). Slider is `app/components/ServicesSlider.tsx` (client): native CSS scroll-snap track (swipe/trackpad/keyboard focus work natively), prev/next round buttons, and a hairline progress bar whose brand-primary thumb is the section's one accent. 3 cards visible ≥md, 2 at sm, 85% width on mobile so the next card peeks.
- Added `arrowLeft` / `arrowRight` to `ui/Icon.tsx`. Smooth scroll is disabled under reduced motion.
- Verified: tsc, lint, `npm run build` pass.
- **Follow-up (same day): autoplay + centre zoom.** Client asked for the slider to auto-advance and for the centred card to be zoomed. Now: `snap-center`, the active (centred) card gets `scale-105` (an active-slide state, deliberately *not* a hover scale — the no-hover-scale rule still holds). Autoplay every 3.5s via one timeout per active slide (any manual swipe/click restarts the countdown). Infinite loop: the list renders 3× and silently jumps by one copy width when a scroll settles in an outer copy; outer copies are `inert` + `aria-hidden`. Pauses on mouse hover, keyboard focus (`:focus-visible` only — mouse clicks on arrows must not pause it), off-screen, hidden tab; reduced-motion users start paused. Controls: 6 segment buttons (active = brand-primary), prev / pause-play / next. Added `pause`/`play` icons.
- Verified headless (CDP, `next start`) at 1440/768/375: autoplay advances one card per tick, active card exactly centred (0px off), scale 1.05 not clipped, zero page overflow-x, and next-past-last loops back to service #1 in the middle copy.

## Pending / not started

- No content/copy finalized beyond the design doc's placeholder examples.
- ~~Logo image assets don't exist in the repo; Header/Footer use a text wordmark.~~ **RESOLVED** — `public/brand/` now holds `vrattiks-logo.png`, `vrattiks-logo-white.png` and `vrattiks-icon.png`, and Header/Footer both render the real asset through `next/image`. The six `Vrattiks - Logo*.png` files still sitting at the **repo root** are the unprocessed originals; `public/brand/` is what the app uses.
- All brand art is small — the wordmark is 413x126 and the mark 126x126. Anything needing a larger rendition (a big hero lockup, print) needs a new export from the source file, not an upscale. `Vrattiks Logo - Final.pdf` at the repo root is the likely source.
- `public/` still contains `next.svg`, `vercel.svg`, `file.svg`, `globe.svg`, `window.svg` — unused create-next-app boilerplate, and the first two are Vercel/Next *branding* in a client marketing site. Delete in a cleanup pass.
- KPI/Results, Case Studies, and Testimonials sections on Home use honest non-numeric/pending placeholders (no verified stats, case studies, or testimonials exist yet per `vrattiks-standards` §3) — replace with real content once available.
- ~~Only Home exists as a route~~ (outdated: Company, Services + details, Industries, Use Cases overview and Contact now exist) — all other pages in `vrattiks-architecture` §1 (Company, Services + 6 detail pages, Industries + 6, Use Cases + 3, Case Studies, Products, Blog, Contact) are linked to from Home/nav/footer but not yet built, so those links currently 404.
- Header nav is a flat link list (~~no dropdown submenus~~ Services and Industries now have dropdowns, see the 2026-10-03 entries) and only shows the full desktop nav at Tailwind's default `lg` (1024px) breakpoint — cramming all 9 top-level items + logo + CTA overflowed right at the 1024px test width when tried at the custom 901px `md` breakpoint, so it was deferred to 1024px where there's enough room. Revisit if nav items are ever trimmed.
- Added `--breakpoint-sm: 601px` / `--breakpoint-md: 901px` to `app/globals.css` `@theme` to match the design system's tablet/desktop bands (previously undefined in Tailwind config, only present in `docs/index.html`'s own stylesheet) — applies project-wide now, not just Home.

## Open questions

- **The Hero H1 (48px) is now only 1.04x the largest section H2** — `KpiResults` uses `clamp(30px,4.4vw,46px)`. The two are never on screen together and the H1 still beats its own subtext 2.8:1, but at page scale the "display-scale jump" that CLAUDE.md's Design Taste section calls for is effectively gone. Fix is to bring `KpiResults` down (e.g. to the standard `clamp(28px,3.4vw,40px)` the other sections use) rather than to re-inflate the H1 — awaiting user call.

## Headings switched to monospace — client request (2026-09-28)

- Client asked for "headings in mono". `--font-display` in `app/globals.css` now points at IBM Plex Mono (was Urbanist), so every `font-display` heading changed in one place; body stays IBM Plex Sans. This **departs from docs/index.html §4** (Urbanist headings) — a client decision, not a brand-doc update.
- Urbanist no longer loaded; Plex Mono now loads 400/500/600/700 (headings use 600/700). Logo is an image, so unaffected.
- Hero H1 mobile size 36px → 32px (mono is wider; keeps line count reasonable at 375px).
- Added type-scale tokens to `@theme` (`text-h1/h2/h3/body/body-lg/label`) — `text-label` and `text-body-lg` were used by components but previously undefined.
- **Regression re-fixed:** font `.variable` classes had drifted back onto `<body>`; moved to `<html>` again (see 2026-09-18 entry).
- To revert to Urbanist: restore `Urbanist` import in `layout.tsx` and set `--font-display: var(--font-urbanist), sans-serif`.

## KpiResults copy rewritten with numbers — client request (2026-09-28)

- "What automation changes for your business" got a section description and sharper card copy that uses numbers.
- The numbers are **illustrative scenarios** (an 11 PM enquiry, day 1/3/7 follow-ups, 24 hours a day, 7 days a week, 10 vs 500 leads). They are not measured results, so they stay within vrattiks-standards §3. Swap in real metrics only once case-study data exists.
- **Redesigned as a dark band (2026-10-01, user request):** a bento layout (one large graphite tile plus mixed white tiles) was tried first and the user rejected it the same day as unbalanced. Now the whole section is a `bg-brand-graphite` band: left-aligned `SectionHeading tone="dark"` with eyebrow "The difference", then four EQUAL tiles (`n-0/[0.04]` fill, `n-0/10` hairline). Each tile has an icon ring, a 56px numeral, the metric line (`sm:min-h-[4.2em]` so the dividers line up across the row), a divider, then the label and description on n-300. 4 columns at lg, 2 at sm, stacked on phones. Copy unchanged. Don't bring the bento back. Verified at 1440/1024/768/375: no overflow; lint and tsc are clean.
- **KPI numerals added (2026-10-01, user request):** each column now leads with a display-scale value (`<60s` / `3` / `24/7` / `100%`) plus an uppercase metric line saying what it measures. Every value restates a *capability* already in that card's copy (reply in seconds, 3 follow-ups, always-on, every lead tracked). None is an outcome claim like "60% more leads". Replace with measured figures once case-study data exists.

## Industries expanded to eleven (2026-09-28)

At the user's request, `industries` in `app/lib/content.ts` now also lists EdTech
& Coaching, Higher Education, Restaurants & Food, Salons, Spas & Wellness,
Automobile Sales & Service, and Construction & Infrastructure. "Finance" was
renamed "Finance & Insurance" and kept slug `finance`, so it still matches
`vrattiks-architecture` 04.4. New glyphs added to `ui/Icon.tsx`: `book`,
`graduationCap`, `utensils`, `scissors`, `car`, `hardHat`.

**⚠ `vrattiks-architecture` §1 was NOT updated.** It is sourced from the client's
PDF and still lists six industries. The new slugs (`edtech-coaching`,
`higher-education`, `restaurants-food`, `salons-spas-wellness`, `automobile`,
`construction`) are not in the SSOT yet, and no `/industries/*` routes exist.

Verification was blocked. `tsc` and `next build` fail on the untracked
`CatalogueIndex`, `Pipeline`, `TrustStrip`, and `WhatWeDo` components, which
import `pipelineStages`/`integrations`/`capabilities` (not in `content.ts`) and
pass `id` to `SectionHeading`. The changed files themselves have no type errors.

## Per-section card redesign — tried and REVERTED (2026-09-28)

A pass gave every Home section its own card treatment (stat ledger, dark
Use Cases matrix, Industries mosaic, timeline Process, etc.). **The user asked
for it to be removed**, so all ten section components, the `plus` glyph and the
`.bg-hatch` utility were restored to their prior state. Don't redo it unasked.

Kept from that pass: the **`ui/Reveal.tsx` reduced-motion fix**. Under OS
reduced motion every Reveal stayed at opacity 0 forever (SSR rendered the
hidden `initial`; the client then set `initial`/`whileInView` to undefined, so
nothing animated) — a blank page plus a hydration mismatch. Props are now the
same on server and client, and reduced motion uses `duration: 0`.
`HeroVisual.tsx` still has the same bug (the three hero chips).

`ui/Container.tsx` (2026-10-03, user asked for small, consistent side gaps,
never full-width): `mx-auto max-w-[1440px]` centred, padding 16px mobile /
20px sm / 24px tablet (md) / 40px desktop (lg) / 48px xl — lg/xl bumped from
32px on 2026-10-03 for "slightly more" side space. Section backgrounds stay
full-bleed; only content is capped. History of user feedback: `max-w-[1180px]`
(too narrow) → no max-width, 16/20px (too close to edges) → current. A wider
pass (20/24/32/48/64px) was tried and the user asked to revert it — keep the
current values unless asked.

## Per-section card redesign — done at user request (2026-09-28)

The user explicitly asked again for every Home card section to get its own
treatment, with **no copy changes**. This supersedes the "don't redo it
unasked" note above. Pre-change copies of all ten components +
`ui/SectionHeading.tsx` were saved to the session scratchpad
(`backup-before-cards/`) — if the user asks to revert again, `git diff` is not
enough (the working tree was already uncommitted), restore from there or ask.

| Section | Treatment |
|---|---|
| KpiResults | open stat ledger — hairline column rules, label at display scale, no boxes/hover (gradient icon squares removed) |
| WhyBusinessesNeedAI | one joined panel, cells share 1px dividers, text bottom-pinned |
| WhyVrattiks | n-50 tray of white pill rows with graphite icon discs (gradient panel removed) |
| ServicesOverview | outlined-circle icon, ruled footer + arrow disc; hover = border shift + glow |
| UseCases | **full-bleed graphite band**, Problem/Solution/Benefit matrix, Benefit = primary left edge; stretched row link |
| Industries | ruled directory — top hairline per entry, no box; icon square fills on hover |
| CaseStudies | editorial split card, hatched cover panel |
| Process | numbered ringed nodes on one 2px gradient rail (md+), vertical timeline below md; heading now left-aligned |
| Testimonials | speech-bubble card with tail + placeholder avatar/bars (plain divs, not blockquote — it's a notice) |
| FAQ | sticky-heading split + divider accordion with CSS +/− toggle (Icon import dropped) |

`SectionHeading` gained optional `tone="dark"`. Verified with Playwright
(playwright-core in scratchpad, cached chromium-1234) at 1440/1024/768/375:
no horizontal overflow, layouts checked visually. Lint clean; tsc adds no new
errors (the 13 remaining are the four known untracked off-page files).

## Mono removed, back to the design-system fonts (2026-09-29)

- User asked for the design-system font everywhere. This **reverses the 2026-09-28 "headings in mono" client request.** `vrattiks-design-system.pdf` §4 allows exactly two faces, Urbanist (H1–H3, 600/700) and IBM Plex Sans (body, buttons, forms, labels, 400/500/600), and says "never mix in a third typeface".
- `layout.tsx` loads Urbanist + IBM Plex Sans. IBM Plex Mono is no longer loaded, and `--font-mono` is gone from `@theme`. All 8 `font-mono` usages (eyebrow-style labels, table headers, the Process step numbers, HeroVisual chip subtext) are now `font-body`. They keep their uppercase and tracking.
- Hero H1 mobile size is back to 36px. The 32px size was only there because mono runs wider.
- CLAUDE.md and the `vrattiks-design-system`, `ui-ux-pro-max`, and `awesome-design` skills used to recommend mono for labels and eyebrows. They now say Plex Sans, uppercase and tracked, so mono doesn't come back through later work.
- Verified on the running dev server: `<html>` carries both font variables, the served CSS has `--font-display: var(--font-urbanist)`, and there are zero Plex Mono or `.font-mono` references. `tsc` still reports the same 13 pre-existing errors in the unused `Pipeline`/`TrustStrip`/`WhatWeDo`/`CatalogueIndex` components, with or without this change.

## Stock photography added to Home (2026-09-29)

User asked to "add images in home page according to content". No client-supplied
photos exist, so these are **Unsplash License stock photos** (free for commercial
use, no attribution required). They show generic industry scenes only: no photo
stands in for a client, a team member, a founder or a result. Posed office
portraits were deliberately rejected because they would read as "the Vrattiks
team". **Replace any of them with client-supplied or approved photography when
available.** Files live in `public/images/`; each is ~80–200 KB, and `next/image`
serves resized WebP.

- **Hero**: a stock photo (shop owner on a call) was added, then **removed at the
  user's request the same day**. `HeroVisual.tsx` is back to the coded gradient
  panel + status chips. Don't re-add a hero photo without asking.
- **Industries** (`Industries.tsx`): each of the 11 entries leads with a photo.
  Phones show a 96px thumbnail beside the text; `sm` and up show a full-width photo
  above it (3:2, then 16:9 from `md`). The icon square was dropped from this
  section, but the `icon` field stays in `content.ts`. The photos are decorative
  (`alt=""`) because the link text names the industry. The path is on the new
  `Industry.image` field in `content.ts`.

Sources (Unsplash photo ID → photographer):
real-estate hmlP-v0vJ5o (Elite Prop) ·
healthcare-consultation BUNNEclz-yQ (Vitaly Gariev) · finance hdfPDesgEw8 (NinthGrid) ·
manufacturing HNLlzPGbTBM (MGR P) · hospitality kfnWOD1Tbp8 (Neon Wang) ·
edtech-coaching 6MePtA9EVDA (Thomas Park) · higher-education LCwo5opgr9M (Sanket Mishra) ·
restaurants-food ZEfHrVDF3NM (Mustafa Fatemi) · salons-spas-wellness FkAZqQJTbXM (Adam Winger) ·
automobile bC5NNbwuoB0 (Crosby Hinze) · construction 2wqCQc9WpIw (Saumya Jain).
Rejected: a hard-hat crew photo whose vests carry a real company's logo.

Verified: lint clean; no type errors in changed files; rendered in headless Chrome
at 1440/1024/768/390 with no horizontal overflow, and the chips clear the subject
at every width (hero check now moot). `npm run build` still fails, but only on the four pre-existing
untracked-component errors noted above.

## Company page built — `/company` (2026-09-29)

Built via `vrattiks-page-builder`, sections in `vrattiks-architecture` §2 order:
`CompanyIntro` (H1 + story image; facts `<dl>` removed 2026-10-03) → `OurStory` (sticky split) →
`MissionVision` (graphite band, the page's one dark reset) → `CompanyValues`
(five-element ruled strip, 5 columns at lg, rows below) → `Founders` (two
monogram cards) → `WhyVrattiks` (reused) → `FinalCTA` (reused, the page's only
gradient surface).

- **Content status:** brand story and co-founder names (Hitesh Dave, Arpit
  Patel) are the user-provided copy from 2026-09-12, used verbatim — still
  pending client sign-off. **Mission & Vision are drafted placeholder copy**
  (commented in `MissionVision.tsx`) — replace with approved wording. Founders
  show names + user-provided titles (2026-10-03: Arpit Patel "Co-Founder & CEO",
  Hitesh Dave "Co-Founder & CTO"), with initials monograms instead of photos; no
  bios invented. Founder names and titles also appear in the page's AboutPage
  JSON-LD (`jobTitle`) — keep the two in step.
- `WhyVrattiks` gained an optional `cta` prop (defaults to the Home link to
  `/company`); the Company page passes `/services` so it doesn't self-link.
- `ui/SectionHeading` gained an optional `id` (on the h2) for `Section`'s
  `labelledBy`. This also cleared 3 of the 13 pre-existing tsc errors
  (Pipeline/WhatWeDo passed `id`); 10 remain, all in the unused
  Pipeline/TrustStrip/WhatWeDo files, so `npm run build` still fails on those.
- Verified on the running dev server over CDP at 1440/1024/768/375: zero
  horizontal overflow, one h1, h2 per section, title "Company | Vrattiks
  Intelligence", canonical `/company`. Lint clean on all touched files.

## Services page built — `/services` (2026-09-29)

Built via `vrattiks-page-builder`, sections in `vrattiks-architecture` §2 order:
`ServicesIntro` (new: H1 + a graphite "How they fit together" panel grouping
the six services into three jobs: answer / keep track / follow through) →
`ServicesOverview` (reused, the 6 cards) → `Process` (reused) → `FinalCTA`
(reused, the page's only gradient surface).

- `ServicesOverview` gained optional `showAllLink` (default true; /services
  passes false so it doesn't link to itself) and `headingId`. `Process` gained
  `headingId`. Home passes neither, so Home is unchanged.
- The three-job grouping in `ServicesIntro` is our framing, not client copy.
  Its service names come from `content.ts`.
- JSON-LD is an `ItemList` of `Service` built from `content.ts` only. It has
  no pricing, ratings or results.
- The six `/services/*` detail routes still don't exist, so every card link 404s
  (same as Home).
- Verified in headless Chrome against the running dev server at
  1440/1280/1024/768/430/390/375: zero horizontal overflow, one h1, h2 per
  section, no self-link, title "Services | Vrattiks Intelligence", canonical
  `/services`. Lint is clean. tsc shows only the 10 known errors in the unused
  Pipeline/TrustStrip/WhatWeDo files, so `npm run build` still fails on those.
- **Update (same day):** "Learn more" briefly expanded cards in place
  (`ServiceCard.tsx`). The user then asked for a real page per service, so that
  card and the `expandable` prop were removed. See the next entry.

## Service detail pages built — `/services/[slug]` (2026-09-29)

One dynamic route, `app/services/[slug]/page.tsx`, prerenders all six via
`generateStaticParams`. `dynamicParams = false`, so an unknown slug returns 404
(verified). `params` is a Promise in Next 16 and is awaited in both the page
and `generateMetadata`. The section order follows the `vrattiks-architecture`
§2 service-detail template:

`ServiceHero` (breadcrumb back to /services, 60px name, headline, primary CTA
+ ghost "See how it works" → `#how-it-works`) → `ServiceProblems` (sticky
split, numbered ruled list) → `ServiceSteps` (graphite band, 4 steps) →
`ServiceFeatures` (2-col ruled checklist, deliberately not a 3-up card grid)
→ `ServiceBenefits` (display-scale `<dl>` ledger) → `ServiceFit` (industry +
use-case link lists) → `RelatedServices` (3 link cards, no icon) → `FinalCTA`.

- **Copy lives in `app/lib/service-details.ts`**, keyed by slug. It is drafted
  descriptive copy with no figures, client names or promised results. It is
  pending client approval. Tool names are kept generic because the integrations
  list is unconfirmed. `content.ts` `Service.details` is the hero paragraph.
  The earlier `points` field was removed.
- `FinalCTA` gained optional `title` / `description` / `buttonLabel`. The
  defaults are the old copy, so Home, Company and /services are unchanged.
  Detail pages use "Talk to us about {name}".
- JSON-LD per page: `Service` + `BreadcrumbList`, from the page's own copy only.
- Industry and use-case links still 404 (those routes aren't built). The
  industry slugs include the seven added 2026-09-28 that aren't in the
  architecture SSOT yet.
- Verified over CDP: all 6 pages at 1440 and 375, plus two pages at
  1024/768/430/390. Zero overflow, one h1, 7 h2s, no empty icons. Clicking a
  card on /services lands on the right page. Lint is clean. tsc shows only the
  10 known errors.

## Industries overview page built — `/industries` (2026-09-29)

Built via `vrattiks-page-builder`. Order: `IndustriesIntro` (new: H1 + a
desktop-only "Jump to your industry" nav linking to `#{slug}` anchors in the
directory) → `Industries` (reused, 11 photo entries) → `UseCases` (reused,
retitled "The same three problems, in every industry") → `FinalCTA` ("Don't see
your industry here?" / "Talk to us about your industry").

- **UseCases is an addition to §2's Industries list** (overview → cards → CTA),
  kept because it's the page's only non-white band and its links into
  `/use-cases`. Reason is commented at the top of `app/industries/page.tsx`.
- **Lists 11 industries from content.ts, not the 6 in `vrattiks-architecture`
  §1.** The SSOT is still not updated. Same open question as the 09-22/09-28 entries.
- `Industries` gained optional `eyebrow`/`title`/`description`/`headingId`; each
  entry's `<Link>` now carries `id={slug}` (the jump target, on Home too; harmless).
  `UseCases` gained optional `title`/`description`/`headingId`. Home passes none,
  so Home is unchanged.
- JSON-LD: `ItemList` of industry names + URLs from content.ts only.
- All `/industries/*` detail routes still 404. Build them next with an
  `industry-details.ts` + `[slug]` route, mirroring `/services/[slug]`.
- Verified with playwright-core + local Chrome against the dev server at
  1440/1280/1024/768/430/390/375: zero overflow, one h1, 3 h2s, 0 empty svgs,
  all 11 jump anchors resolve. Lint clean. tsc shows only the 10 known errors.

## Production build fixed — unused components removed (2026-09-29)

Vercel deploys were failing at `npm run build` (TypeScript step) because the
unused `Pipeline.tsx`, `TrustStrip.tsx` and `WhatWeDo.tsx` imported
`pipelineStages` / `integrations` / `capabilities`, which were never committed
to `content.ts`. At the user's request the three files were deleted (they
belonged to a dropped Home layout; recoverable from git history). The earlier
notes above saying "`npm run build` still fails on those" are now resolved:
`npm run build` passes locally and prerenders all 16 routes.

## Industries photos — graded, four replaced (2026-09-29)

The 11 stock photos didn't read as one set (heavy amber, saturated blue, blown
whites), and four of them didn't look like India at all.

- **Every file in `public/images/industries/` carries one grade**, applied with
  sharp: 40% of the way to gray-world white balance, luminance pulled halfway
  toward a common mean (128), saturation x0.85, mozjpeg. The script
  (`grade.cjs` / `prep.cjs`) is in the session scratchpad. **Re-apply the same
  grade to any photo added later** so the set stays uniform. Originals are in git.
- **Four photos replaced with India-context Unsplash License photos, approved by
  the user from a before/after preview:** EdTech `rwmYLRgkjsE` (Faisal Qureshi,
  coaching classroom, Mumbai) · Healthcare `etw3NOpgKDI` (drtondons dentalclinic,
  dentist with child, Lucknow; cropped from portrait, now `healthcare.jpg`, the old
  `healthcare-consultation.jpg` was deleted) · Finance `JhevWHCbVyw` (Towfiqu
  barbhuiya, hands on calculator) · Salons/Spas `g2u8gq5XcwE` (Tile Merchant
  Ireland, empty modern salon interior, Dublin; no readable branding). New ones are
  1200x800 (3:2), crops baked into the file.
  The first salon pick, `kvf5kfVMqng` (shirodhara, bare-shouldered client), was
  **rejected by the user the same day** and replaced by the interior. For this
  industry, prefer the business space over a close-up of a client's body.
- **Automobile replaced** with `XP8o9_Arwqg` (Dextar Studio, mechanic at a car
  in a bright service bay, Erbil, Iraq). User chose it over a garlanded Indian
  new-car delivery whose Mahindra logo was prominent. At full size it has a small
  "AMG Performance Center" sign and a Mercedes wheel-hub star; neither is legible
  at card size. Car photos almost always carry a maker's badge, so judge
  legibility at card size (~440px desktop, 96px mobile), not full size.
- **EdTech and Higher Education replaced (user's picks from a shortlist):**
  EdTech `6RTM8EsD1T8` (Kyle Gregory Devaras, young woman studying at a bright
  table) replaces the coaching-classroom photo above. Higher Education
  `ZsVCAQCXDFM` (Abhishek Choudhary, two students with backpacks on campus, Navi
  Mumbai), cropped from portrait with the window at y=450 so the 16:9 card crop
  keeps both heads. Rejected for this pair: a domed building that looks like a
  real IIT (implies an affiliation), a laptop shot with a prominent Apple logo, and
  a "MITTAL SCHOOL" building sign.
- **Higher Education replaced again the same day** — the user rejected the
  two-students photo. Now `k-fBdU_TdSo` (Muhammad Shakir, four students in college
  blazers walking on a campus path), cropped from portrait with the window at
  y=850 of 2700. Blazer/tie crests are unreadable; background flags are generic.
  Note: Unsplash IDs can contain hyphens, so take the ID from the full slug, not
  `split('-').pop()`.
  Known and accepted: the students' shirts carry a tiny institute badge that can't
  be read; the dental photo came from a real clinic's account but shows no branding.
- Still the old photos: real estate, hospitality, restaurants, manufacturing,
  construction. Replace the same way if asked.
- `Industries.tsx` adds an inset `ring-n-900/10` hairline over each photo so the
  bright ones keep an edge on the n-25 page.
- **Finding photos:** Unsplash blocks plain curl/API requests without a key.
  playwright-core driving local Chrome over `unsplash.com/s/photos/<q>?license=free`
  works; filter to `images.unsplash.com` srcs (plus.unsplash.com = paid Unsplash+).
  Bank searches return real bank logos, and office searches return posed portraits
  that read as "the team". Skip both.
- **Trap:** after replacing an image file, the dev server keeps serving the old
  optimised copy. Delete `.next/dev/cache/images` (and `.next/cache/images`).
- Verified in Chrome at 1440 and 390; eslint and `tsc --noEmit` are clean.

## Home Industries trimmed to six (2026-10-01)

At the user's request, Home now shows only the first 6 of the 11 industries
(Real Estate, Healthcare, Finance, Manufacturing, Hospitality, EdTech & Coaching)
via a new `limit` prop on `Industries.tsx` (`<Industries showImages={false} limit={6} />`).
When `limit` is set, an outline "View all industries" button links to
`/industries`, using the same pattern as ServicesOverview. `/industries` passes no
limit and still lists all 11. The data in `content.ts` is unchanged.

## Home background design (2026-10-01)

Added a background layer to the page. It is decorative and kept quiet, so it
doesn't add a second gradient surface to the screen.

- New utilities in `globals.css`: `.bg-grid-fade` (48px hairline grid in
  `n-300` at 35%, masked to fade out from the top centre), `.bg-grid-fade-dark`
  (the same grid at 6% white for graphite) and `.wash-brand` (a blurred radial
  glow built from the brand tokens with `color-mix`, so there are no hex
  literals).
- **Hero:** grid plus one glow behind the headline column. On mobile the glow is
  smaller and at 50% opacity, so it doesn't sit behind the `n-500` subhead.
- **UseCases dark band:** the same grid motif plus a faint glow at 30%. The
  component is also used on `/industries`, which therefore gets it too.
- Every layer is `aria-hidden`, `pointer-events-none` and `-z-10` inside a
  `relative isolate overflow-hidden` section.
- **FAQ:** uses a *different* motif from the grid: a "plexus" network (nodes
  joined by hairlines, glowing hubs, blurred bokeh) in brand violet, in
  `ui/NetworkBackdrop.tsx` as a static server-rendered SVG from a **fixed seed**
  (deterministic, no hydration issues, nothing animates). To change the picture,
  change the seed or node counts there.

### FAQ background reworked (2026-10-01, later the same day)

The first version spread the network across the whole band, which cropped it
hard at the viewport edge, left a visible blurred "halo" rectangle behind the
heading, and on mobile ran lines through the question text. User asked for a
"proper background design". Now:

- Band is `bg-n-50` plus `.bg-dot-fade` (24px dot texture in `n-300`, masked to
  fade out from the top-left).
- The network is a **bounded square cluster** (600x600 viewBox, polar scatter)
  under the sticky heading, max 400px, faded out on every side with
  `.mask-fade-radial`, with a `.wash-brand` glow behind it. **Hidden below md**
  (901px). The halo div and `.mask-fade-left` are gone.
- The questions sit on **one white panel** (`rounded-lg`, `border-n-200`,
  `--shadow-md`) for value contrast against the band. The dividers are on the
  `Reveal` wrappers (`last:border-b-0`), not the `<details>`, because each
  `<details>` is an only child.
- The section still uses `overflow-clip` so the sticky column works.
- Verified in headless Chrome at 1440/768/375, closed and open: zero overflow.
  eslint and `tsc --noEmit` are clean.
- **Pre-existing, not fixed:** `ServicesSlider` has a hydration mismatch under
  reduced motion (the server renders "Pause" and the client renders "Start", and
  the slide styles differ too). The Next dev overlay shows it as "1 Issue".

### FAQ background removed (2026-10-01, later again)

At the user's request the FAQ's decorative layers are gone: the dot texture,
the network cluster and its glow. `ui/NetworkBackdrop.tsx` was deleted (it had
no other users; recoverable from git) along with `.bg-dot-fade` and
`.mask-fade-radial` in globals.css. `.wash-brand` stays because Hero and
UseCases use it. The section is now a plain `bg-n-50` band. The heading is
sticky on the left and the questions sit in the white panel. **Don't add a
background motif back unless asked.** That makes the bullets above about the
FAQ network historical. Verified at 1440/768/375 with zero overflow; eslint and
tsc are clean.

## Use Cases overview page — built, then removed (2026-10-01)

A `/use-cases` overview (UseCasesIntro + reused UseCases matrix +
UseCaseSolutions + FinalCTA) was built and then **removed at the user's request
the same day**. The three files were never committed. Rebuilt differently on
2026-10-02 at the user's request (see "Use Cases overview page — rebuilt" below).

## Contact page built — `/contact` (2026-10-01)

Built via `vrattiks-page-builder` against `vrattiks-architecture` §2 (Contact
details → inquiry form → consultation CTA → email/phone → business info):

- `ContactHero` (paper): H1, direct channels (email / phone / WhatsApp) and the
  inquiry form on a raised white panel (`#inquiry`), all above the fold.
- `ContactConsultation` (graphite band): 3 numbered steps for what happens after
  someone gets in touch, plus an `inverse` button back to `#inquiry`.
- `ContactBusinessInfo` (white): ruled `<dl>` with registered name, location,
  hours, audience, service links and an industries link.
- **No FinalCTA.** It would link the page to itself. The form's submit is the
  page's one gradient/primary CTA. The reason is commented in `app/contact/page.tsx`.

**Contact details are partly confirmed (2026-10-02).** `contactDetails` in
`app/lib/content.ts` now has email `vrattiks@gmail.com` and phone
`+91 9106836019`. They show on the Contact page, in its JSON-LD, and in the
footer's first column. WhatsApp, location and hours are still `null`. They
render as '+91 9106836019' on the Contact page and are left out of the
JSON-LD. Fill them in there before launch.

**Form delivery is a Server Action + Resend (user's choice).** The action is
`app/contact/actions.ts` and posts to Resend's REST API with `fetch`, so no SDK
is added. It needs these env vars on Vercel:
- `RESEND_API_KEY` (required)
- `CONTACT_TO_EMAIL` (required, comma-separated list allowed)
- `CONTACT_FROM_EMAIL` (optional; defaults to `onboarding@resend.dev`, which
  only delivers to the Resend account owner's own address. Verify a domain in
  Resend and set this for real use.)
Without the required vars the visitor sees "We couldn't send your message
just now", the server logs `[contact] … not set`, and nothing is silently
dropped. The form has server-side validation, a honeypot field (`website`),
inline errors, focus moved to the first invalid field or to the success
heading, and `inquiryTopics` (content.ts) for the select. There is no rate
limiting yet; add it if spam shows up.
- The form submits via `onSubmit` + `startTransition`, deliberately. React's
  automatic reset after an action wiped the `<select>` on a failed submit, even
  when it was a controlled select.
- `ui/Icon.tsx` gained `mail`, `phone` and `mapPin`.
- Verified with `next start` + headless Chrome at 1440/1280/1024/768/430/390/375:
  zero overflow, one h1, all fields labelled. Empty submit → 3 errors and focus
  on `#name`. Bad email → focus on `#email`, values kept. A valid submit without
  env vars → error banner, values kept (select too). Honeypot → success state
  with the heading focused. The dark-band CTA lands at `#inquiry`. Lint, tsc and
  `npm run build` are clean. The only console errors are 404 prefetches for the
  unbuilt `/use-cases`, `/case-studies`, `/products` and `/blog` routes, which
  every page shows.
- **Not verified:** an actual email delivery through Resend (no key available).

## CRM service image added (2026-10-01)

The user supplied an illustration: a CRM dashboard on a laptop, with "Track
leads / Manage contacts / Close deals / Get insights" around it. It was resized
from 3840x2560 to 1920x1280 (3:2, 337 KB) as
`public/images/services/crm.png` and set as `Service.image` for `crm` in
content.ts. It now shows in the `/services/crm` hero and on the CRM card
(/services grid + Home slider).
- The dashboard's figures (1,245 contacts, 342 deals, $86,420, +18.4%) and
  names (Kavya Iyer, etc.) are **mock UI inside an illustration**, not Vrattiks
  results. Never quote them as stats.
- Two things worth raising with the client: it uses **$**, not ₹, and a **blue**
  palette rather than the brand violet.
- Verified at 1440 and 375 with `next start`: the image loads, there's no
  overflow, and the 3:2 card crop shows the whole picture. Lint and build are clean.

## WhatsApp Automation service image added (2026-10-01)

The user supplied an illustration: a WhatsApp chat on a phone, with an
automation flow, "Campaign Performance" and "Engagement" cards. The 1216x1294
source was palette-quantised with sharp (1.5 MB → 579 KB, no visible banding)
to `public/images/services/whatsapp-automation.png`, with
`position: "50% 35%"` so the 3:2 card crop keeps the flow, the chat and the
campaign card. **All six services now have an image.**
- As with CRM, the figures (152,320 sent, 98.5% / 45.3% / 32.7%) are mock UI in
  an illustration. Never quote them. It also shows the real WhatsApp logo
  and a "secure service from Meta" notice. That's nominative use for a WhatsApp
  service, but it's the client's call if Meta brand rules matter to them.
- **Open:** `ServiceHero` bottom-aligns its columns (`md:items-end`), so
  near-square images push the H1 down. At 1440x900 the H1 top is at 893px for
  WhatsApp and 869px for AI Chatbot (it was already like this), against
  603–724px for the 3:2 images. Fix if asked: cap the hero image height or
  top-align the grid.
- Verified with `next start` at 1440 and 375: the image loads, there's no
  overflow, and the card crop looks right. Lint and build are clean.

## Process → scroll-driven stepper (2026-10-02)

- User asked for Process to advance one step at a time as you scroll. `Process.tsx` is now a client component: a tall track (`5 × 60 + 50` svh) holds a sticky panel (heading + 5-node rail + one detail card). `useScroll` progress over the track picks the active step (`floor(p × 5)`); the gradient rail fill grows node by node; the card swaps with a short fade (duration 0 under reduced motion). Nodes are buttons that scroll to their step's band. Used on Home and `/services`.
- A11y: every step's title + description lives in the `<ol>` (`aria-current="step"` on the active one); the visual card is `aria-hidden`.
- Panel sized to fit a 548px-tall phone viewport under the 64px header. **Never put `overflow-hidden` on an ancestor** — it kills the sticky.
- Verified 2026-10-02 in headless Chrome (see the Problem entry below). tsc and eslint are clean.

## Home "The Problem" → stacking cards (2026-10-02)

- User asked for scroll-sequenced problem cards. A horizontal pinned row was tried first, and **the user rejected it the same day**: they didn't want squarish cards. It is now **long full-width rectangular cards that stack**. Each `<li>` is `position: sticky` at `--stack-top + i × 14px` (`--stack-top` 5rem mobile / 7rem md, i.e. header + room), with `gap-[18svh]` between cards. Each new card slides up over the last and docks 14px lower, so the six pile into a stack, then release together at the end of the list. Desktop row = number | title | description; phones stack them.
- Pure CSS, so `WhyBusinessesNeedAI.tsx` is a **server component** again with no scroll JS and nothing to disable for reduced motion. It needs opaque card fills and **no `overflow-hidden` on any ancestor**.
- Verified in headless Chrome over CDP at 1440×900 and 375×667: the cards dock at 112/126/140/154/168/182 (desktop) and 80→150 (mobile); no horizontal overflow. The Process stepper was verified in the same run: steps advance 1→5 in order, and the pinned panel fits (card bottom 718/900, 569/667). tsc and eslint are clean.


## FAQ background — tried twice and REVERTED (2026-10-02)

At the user's request, a background was tried twice: first a violet gradient with outlined diamonds, then a blue one that matched their reference image. **Then the user asked to remove both.** `FAQ.tsx`, `ui/SectionHeading.tsx` and `globals.css` are back to their committed state. The FAQ is the plain `bg-n-50` band, with the sticky heading and the white question panel. **Don't add an FAQ background again unless asked.**

## Privacy Policy page (2026-10-02)

- Added `/privacy-policy` (`app/privacy-policy/page.tsx` → `app/components/PrivacyPolicy.tsx`), linked from its own "Legal" column in the footer, beside Explore. Not in the `vrattiks-architecture` page list.
- The policy text in `app/lib/privacyPolicy.ts` is **client-supplied and verbatim** (v1.0, effective April 23, 2026, last updated May 7, 2026). Don't reword it. When the client re-issues it, replace the data and bump the dates/version in `privacyPolicyMeta`.
- Open items in the supplied text, left as given: data-deletion requests go to `hitesh@vrattiks.io` (§9.1) while every other privacy contact is `vrattiks@gmail.com`; §10 promises a cookie consent banner, which the site doesn't have yet.

### Privacy Policy v2.0 (2026-10-07)

- At the user's request, the policy was rewritten to cover the whole business, not only WhatsApp/Meta. It is now v2.0, effective and last updated October 7, 2026, with 19 sections.
- New: §3 Our Role (Vrattiks is the Data Fiduciary for its own site and clients, and the Data Processor for clients' customers), §4.1 website enquiry form fields, §4.3 per-service data (voice calls and recordings, chatbot, WhatsApp, CRM, workflows, client websites), §7 AI processing, call recording and disclosure, and sensitive sectors. Opt-out now covers calls and email as well as WhatsApp.
- Both v1.0 open items are fixed: deletion requests now list vrattiks@gmail.com *and* hitesh@vrattiks.io, and §12 Cookies describes what the site actually does (only a theme preference in localStorage, no analytics or ad cookies, consent before any are added). The cookie-banner promise is gone.
- Unchanged: contact details, grievance officer, address, Meta §8 (permissions, deletion callback URL) and the v1.0 retention periods.
- **Needs client/legal sign-off.** These commitments are new and were not in v1.0: chatbot and call recordings and transcripts kept up to 1 year, website enquiries kept up to 2 years, client data never used to train models or to serve another client, clients must disclose AI and recording on calls, and the right to speak to a person.

## Use Cases overview page — rebuilt (2026-10-02)

Built via `vrattiks-page-builder` at the user's request. It does **not** reuse the
graphite `UseCases` matrix from Home, which the removed 10-01 version did. Order:
- `UseCasesIntro` (paper). H1 "Start with the problem, not the technology", a
  "Browse by industry" link, and the 3 use-case cards. Each card leads with
  the owner's symptom in quotes and jumps to `#{slug}` below.
- `UseCaseBreakdown` (white). One ruled `<article id={slug}>` per use case:
  Problem list → "What we automate" 4 steps → "What changes" benefits. Benefit
  carries the one accent, a brand-primary left edge. Each article has
  "Services that do this" chips that link to the live `/services/*` pages.
  The chips are derived from `service-details.ts` `useCases`, not stored twice.
- `UseCaseJourney` (graphite, the page's only dark band). An illustrative week:
  one customer across all three use cases, on a timeline. It's not a client story.
- `FinalCTA` "Not sure which one to start with?".

- **Copy is in `app/lib/use-case-details.ts`**, keyed by slug (symptom, problems,
  steps, benefits). It's drafted and pending client approval. There are no
  figures or results in it. Detail pages should reuse it.
- Cards link to in-page anchors because `/use-cases/{slug}` isn't built yet.
  Home's `UseCases`, `CatalogueIndex` and `ServiceFit` still link to those
  detail routes, which 404.
- JSON-LD is an `ItemList` of names, solutions and `#slug` URLs.
- Verified with `next start` and headless Chrome over CDP at
  1440/1280/1024/768/430/390/375. Zero overflow, one h1, 0 empty svgs, all 3
  anchors resolve, and the card jump lands 96px down (below the 81px header).
  eslint and tsc are clean.
- **Build note:** `npm run build` (Turbopack) failed locally on 2026-10-02 inside
  next/font/google ("queries have exactly one entry"). The error is in the
  font loader, not in page code. `npx next build --webpack` passes, with all 19
  routes. Check whether Vercel hits the same error.

## Hero visual → typing code window (2026-10-03)

User asked for the hero visual to look like a dark code-editor window (a
screenshot of a generic `api-example.js` window) with live typing. `HeroVisual.tsx`
was rewritten in place; the status-chip panel is gone.

- The snippet is an **illustrative lead-follow-up flow** (reply → qualify → book
  → sync), not a real SDK, and none of the reference's code/names were copied.
  Lines are kept <= 40 chars so it never scrolls at 375px.
- **Types once, then stops** (kylezantos §1b). The caret blinks 4 times when done,
  then rests. The header status goes "Writing…" → "Live". SSR, no-JS and
  reduced-motion all get the finished code. Untyped text is rendered `invisible`,
  so the window never changes size, which means zero layout shift.
- **Deliberate typeface exception:** the code uses the *system* monospace stack
  (`ui-monospace, …`), nothing downloaded, and only inside this window. Code in a
  proportional face doesn't read as code. This is the one place a third face appears.
- Hero now goes side-by-side at `lg` instead of `md`. At 768px the old split left
  the visual too narrow for the code.
- Verified over CDP at 1440/1024/768/375: 0px page overflow, 0px code-pane scroll,
  typing mid-state and done-state screenshotted.

## Home Industries → scroll-linked timeline (2026-10-03)

User asked for the Industries section on Home to copy a vertical-timeline
screenshot: alternating entries, a line that fills as you scroll, and the
current industry glowing.

- New `IndustryTimeline.tsx` (client), rendered by `Industries` when
  `layout="timeline"`. Home passes it; `/industries` keeps the default
  `"grid"` photo directory, which is unchanged (verified: 11 images, no timeline).
- Rail runs from the first dot's centre to the last dot's centre. It's measured with
  a ResizeObserver, and `useScroll` targets the rail itself, so the fill tip and
  the dots stay on the same line. The tip sits at **55% of the viewport**
  (`TIP`). An industry counts as "reached" when its dot passes that line. The
  last one reached is "current": white card, `brand-primary/60` border,
  `--shadow-glow`. Upcoming entries have a hollow dot and an `n-500` title.
- **"Reached" is checked against the viewport line, not `scrollYProgress`.**
  Progress clamps to 0 before the section, which puts the tip exactly on dot 1
  and wrongly counts it as reached.
- The light background was kept on purpose, although the reference is dark.
  `UseCases` (graphite) sits directly above, and a second dark band would merge
  with it.
- **Taste flag, not yet resolved:** `Process` follows right after Industries
  and also uses a progress rail (horizontal, pinned). That puts two
  rail-progress devices back to back, against CLAUDE.md's "no two consecutive
  sections share a layout structure" rule.
- Verified over CDP at 1440 and 375 at four scroll positions: 0px overflow, and
  the right entry is current at each position.

## Hero animated particle background (2026-10-03)

User asked for the hero to get an animated background like a reference
screenshot (dark navy, glowing particle field plus a perspective dot "terrain").

- New `HeroParticles.tsx`: one `<canvas>` behind the hero content. It draws
  drifting, twinkling particles plus a perspective dot grid across the lower
  40%, displaced by two crossing sine waves. Colours come from
  `--color-brand-primary/secondary` at runtime, so there are no hex literals.
  Density scales down below 768px. DPR is capped at 2.
- It replaced the hero's static `.bg-grid-fade` hairline grid, because the grid
  lines and the dot terrain clashed. `.wash-brand` stays. The `.bg-grid-fade` CSS is
  still in globals.css.
- **This reverses the "ZERO looping motion on Home" state** recorded on
  2026-09-22 (kylezantos §1b), at the user's explicit request. Mitigations, as
  documented in the file header: low alpha and slow speed, a paused rAF loop when the hero is
  off screen (IntersectionObserver), and one static frame for
  `prefers-reduced-motion`.
- Kept on the **light** hero, adapted from the reference's dark navy. A dark
  hero would merge with the graphite `KpiResults` band directly below it.
- Verified at 1440/375: 0px overflow, canvas sized to the hero, and consecutive
  screenshots differ, so it is animating.

## Particle background on every page (2026-10-03)

User asked to "add effect in all pages". Read as: extend the Home hero's
`HeroParticles` backdrop to the first section of every route, because every
section already used `Reveal` for its fades.

- Added as the first child of `ServicesIntro`, `IndustriesIntro`, `CompanyIntro`,
  `ContactHero`, `UseCasesIntro`, `ServiceHero` (all six `/services/[slug]`
  pages) and `PrivacyPolicy`. `Section` is already `relative isolate`, so the
  `-z-10` canvas sits above the section tone and below the content.
- `HeroParticles` now takes an optional `className` (default
  `absolute inset-0 h-full w-full`). `PrivacyPolicy` is a single long section,
  so there the canvas is limited to the top 360/440px and fades out with a
  bottom mask before the policy text begins.
- The same looping-motion mitigations apply on every page: pause when off
  screen, one static frame for reduced motion.
- Verified on a `next build --webpack` + `next start` server over CDP at
  1440/375 on all 8 route types: 0px overflow, one canvas per page sized to its
  section, and every page animating.
- **Partly reverted the same day:** the user asked to remove the animation from
  the Services, Industries, Company, Use Cases and Contact pages, so
  `HeroParticles` is gone from those five intros. It is still on Home (`Hero`),
  the six service detail pages (`ServiceHero`) and `/privacy-policy`, because
  those weren't named.

## Use Cases: Problem/Solution/Benefit removed (2026-10-03)

User asked to remove the Problem / Solution / Benefits section from `/use-cases`.
`UseCaseBreakdown` is no longer rendered. The page is now Intro → Journey
(graphite) → FinalCTA.

- **Deviation from vrattiks-architecture §2**, which requires Problem → Solution
  → Benefit on this page. It's noted in the page's header comment.
- The intro cards' `#slug` anchors used to target the breakdown articles. They
  now target the `h3` of each entry in `UseCaseJourney` (`id={slug}`,
  `scroll-mt-28`), so the cards and the JSON-LD `/use-cases#slug` URLs still
  resolve.
- Lost with it: the breakdown's links from each use case to its related
  `/services/{slug}` pages. The page no longer links to individual services.
- `UseCaseBreakdown.tsx` is kept, unused (it was never committed, so deleting it
  would be permanent).
- **Later the same day:** the user also asked to remove the "Use Cases" intro
  (`UseCasesIntro`) and the "How they connect" band (`UseCaseJourney`).
  `/use-cases` is now **only the FinalCTA**, plus an `sr-only` H1 ("Use Cases")
  so the page keeps exactly one H1. The ItemList JSON-LD was removed because it
  described content no longer on the page. The metadata description still
  describes the three use cases and should be revisited if the page stays this
  way. All three component files are kept, unused.

## Use Cases and Products pages removed (2026-10-03)

User asked to remove the Use Cases and Products pages.

- `app/use-cases/` deleted (it was never committed, so this is permanent).
  There was never a `/products` route — only nav links to it.
- "Use Cases" and "Products" removed from the Header nav and Footer "Explore"
  list (Header now has 7 top-level items).
- Links into `/use-cases/{slug}` removed: the `UseCases` matrix (Home,
  /industries) no longer has a stretched row link or "See how it works", and
  `ServiceFit`'s use-case list on service pages is plain text now.
- The `UseCases` **section** stays on Home and /industries (it's a section, not
  the page). `useCases` data in `content.ts` stays (used by that section and
  `ServiceFit`).
- Still on disk, unused and uncommitted: `UseCasesIntro`, `UseCaseBreakdown`,
  `UseCaseJourney`, `app/lib/use-case-details.ts`, and `CatalogueIndex` (which
  still links to `/use-cases`). Delete them if the page isn't coming back.
- **Deviation from vrattiks-architecture §1/§2**, which still lists Use Cases
  (+3 detail pages) and Products.

## Services mega-menu in the Header (2026-10-03)

Desktop (`lg`+): hovering "Services" opens a dark (`bg-brand-graphite`) rounded
dropdown, 288px wide (`w-72`) and centred under the Services label. It is a
single column: a bold "All services →" row (links to `/services`), then the six
service names from `content.ts` as plain muted text (`n-300`, `n-0` on hover).
This matches a reference screenshot the user supplied. Earlier versions (an
820px two-column grid with icons and descriptions) were rejected by the user;
don't bring icons or descriptions back. Each item
links to the existing `/services/[slug]` route. No new data or routes were
added. Implemented as `ServicesMenu` inside `Header.tsx`, using CSS transitions
only (no Framer).

- "Services" itself still links to `/services`. A chevron button next to it is
  the keyboard/touch control (`aria-expanded`, Escape closes and refocuses it).
  On touch at desktop width, tapping outside closes the panel.
- The nav is `self-stretch` so the Services item fills the full header height,
  and the panel has a `pt-2` hover bridge plus a 150ms close delay. Without
  these, the gap between the label and the panel closes the menu.
- The panel stays mounted and toggles `invisible`, so `aria-controls` always
  resolves and a click is never cut off by an unmount. It is positioned against
  the sticky `<header>` (its nearest positioned ancestor) and centred on the page.
- Mobile/tablet (<`lg`): a chevron toggles an inline service list inside the
  hamburger menu. The mobile nav got `max-h` + `overflow-y-auto` because the
  expanded list is taller than a 375px-wide phone screen.
- Verified with headless Chrome over CDP: 36/36 checks passed (hover open, move
  into the panel, leave to close, each of the 6 links lands on the right H1,
  View All, keyboard, no overflow at 1440/1280/1024, tap flow at 375/768/1000).
- **`npm run build` could not be verified this session: the C: drive had 0 bytes
  free.** That caused the Turbopack Google Fonts "Can't resolve" error and Node
  OOM crashes. `next build --webpack` compiled and typechecked, then OOM'd during
  static generation. Rerun the build once disk space is freed.

## Industries dropdown + industry detail pages (2026-10-03)

The user asked for Industries to "work the same way as Services".

- **Header:** `ServicesMenu` became a generic `NavDropdown`, driven by a `menus`
  map in `Header.tsx` keyed by nav href. Services and Industries both use it:
  an "All industries →" row, then the 11 names from `content.ts`. The panel has
  `max-h` + `overflow-y-auto` so 12 rows stay on screen at short heights. On
  mobile, either list can be expanded, one at a time.
- **New route `app/industries/[slug]/page.tsx`** builds all 11 pages from
  `content.ts` + the new `app/lib/industry-details.ts`, with
  `dynamicParams = false`. This fixes the `/industries/{slug}` links on
  /industries, Home and the service pages, which had all been 404s.
- Section order follows the vrattiks-architecture §2 industry template:
  `IndustryHero` (new, mirrors ServiceHero, breadcrumb back to /industries) →
  `ServiceProblems` (challenges) → `ServiceSteps` (graphite band, "How we help",
  items labelled "Solution 01…") → `RelatedServices` ("Services that fit") →
  `ServiceFit` (use cases only) → `ServiceBenefits` → `FinalCTA`.
- **Shared components gained optional props, with defaults equal to the old
  hardcoded text, so the service pages render unchanged:**
  - `ServiceProblems`: `description`
  - `ServiceSteps`: `eyebrow` / `title` / `itemLabel`
  - `RelatedServices` and `ServiceFit`: `eyebrow` / `title`
  - `ServiceFit` also skips its Industries column when the list is empty.
- **Relevant services are derived, not stored:** they are the services whose
  `service-details.ts` `industries` array includes the slug. Each industry's
  drafted solutions mention only those services.
- **The copy in `industry-details.ts` is drafted (vrattiks-standards §3 bucket
  4) and pending client approval:** no figures, client names or promised
  results. There is still no Results/case-study section, since no real results
  exist. `ServiceBenefits` states outcomes in words only.
- Still a deviation from the architecture SSOT, which lists 6 industries
  (incl. e-commerce). The site has 11.

## Light/Dark theme toggle (2026-10-03)

- Toggle (`app/components/ThemeToggle.tsx`) sits in the header bar at every
  width: beside "Book a Consultation" on desktop, beside the hamburger below
  `lg`. The CTA itself is unchanged. Icon follows the client's reference
  screenshots: a moon is shown in light mode and a sun in dark mode.
- **Mechanism: token flip, not per-component `dark:` classes.** `data-theme` on
  `<html>` redefines the `--color-n-*` ramp (plus brand-secondary, graphite,
  sem-* and shadows) in `app/globals.css`. Inside `.bg-brand-graphite` and
  `.bg-brand-gradient`, the LIGHT ramp is restored, so dark bands and the
  primary button render exactly as in light mode. **New dark surfaces must use
  one of those two classes**, or their `text-n-0` will turn dark.
- No-flash: the inline `<head>` script from `app/lib/theme.ts` follows Next 16's
  `preventing-flash-before-hydration.md`. Saved choice (`localStorage.theme`)
  wins, otherwise the OS setting; it keeps following the OS until the user picks.
- A `dark:` custom variant exists (`@custom-variant dark` in globals.css) and
  is used only for the toggle's icon swap.
- Not verified at the time: `tsc`/`npm run build` (the C: drive was full, 0 GB
  free, causing OOM/os error 1450), plus first-visit OS detection and reload
  persistence in a real browser. Verified: lint, all routes 200 on dev, and
  visuals at 1440/1024/768/375 in both themes.

## Detail-page hero: content beside the image (2026-10-03)

- **ServiceHero and IndustryHero** (the only heroes for all 6 `/services/[slug]`
  and 11 `/industries/[slug]` pages) had the description + CTAs in the *right*
  column under the image, leaving the left column short and bottom-aligned
  (`md:items-end`). Now: left = icon, H1, headline, description, CTAs; right =
  image only; columns top-aligned (`items-start`). Copy, buttons, image ratio
  and radius unchanged; the image lost its `mb-8`.
- **Two columns start at 768px (`min-[768px]:grid-cols-2`), not `sm` (601px).**
  At 601px each column is ~264px and the longest unbreakable H1 words
  ("Manufacturing", "Infrastructure", 40px) would overflow; at 768px a column is
  ~348px. From `md` (901px) the original 1.3fr/1fr split + 64px gap applies.
  Below 768px everything stacks, content first, then image.
- **`npm run build` (Turbopack) currently fails in this environment** on
  `next/font/google` / reading `node_modules/postcss/...` via a `\?\` path —
  unrelated to code. `npx next build --webpack` builds all 29 routes cleanly.

## Company page — story image (2026-10-03)

- User-supplied image (AI brain over a city-night desk scene, 1178×1335) saved
  as `public/images/company/ai-business-intelligence.png` and shown in
  `OurStory`'s sticky left column under the heading (`rounded-xl`, `n-200`
  border, `next/image` with `fill` + aspect ratio). Lazy-loaded since it's
  below the fold. Source PNG is ~2.3 MB; `next/image` serves optimised sizes.
- **Moved later the same day at the user's request**: removed from `OurStory`
  (back to heading-only sticky column) and placed in `CompanyIntro`'s right
  column, **replacing the confirmed-facts `<dl>`** (Company / What we build /
  Who we build for). Above the fold, so it uses `preload` (Next 16 replacement
  for `priority`) and isn't wrapped in `Reveal`.

## Company page — Employees section (2026-10-03)

- New `app/components/Employees.tsx`, placed right after `Founders` in
  `app/company/page.tsx`. User-provided names/roles only (vrattiks-standards
  §3): Bhadiyadra Jay — Full Stack AI Engineer, Kamya Patel — Full Stack
  Developer. Initials monograms, no photos/bios.
- Card markup is a deliberate copy of `Founders.tsx` (user asked that Founders
  not be modified) — keep the two in step if either card changes.
- Same `tint` tone as Founders with its top padding removed
  (`pt-0 sm:pt-0 md:pt-0`) so the two read as one team band instead of a
  doubled 112px gap. Eyebrow "Our Team", H2 "The people who build your systems".
- Employees are NOT in the AboutPage JSON-LD (`founder` is only for founders).
- Verified in Chrome at 1440/1024/768/375: zero overflow, 2-up from `sm`,
  stacked on phones; lint + tsc clean on touched files.

## Use Cases overview page — rebuilt again (2026-10-05)

User asked to "create use case page". `/use-cases` is back, built via
`vrattiks-page-builder`. It reuses the committed components. Order:
`UseCasesIntro` (H1 + 3 symptom cards) → `UseCaseBreakdown` (Problem →
Solution → Benefit + "Services that do this" chips) → `UseCaseJourney`
(graphite band) → `FinalCTA` "Not sure which one to start with?". This
matches vrattiks-architecture §2 again, so the 10-03 deviation is gone.

- **Anchors moved back** onto the breakdown `<article id={slug}>`. The
  `id={slug}` that 10-03 put on `UseCaseJourney`'s h3s was removed to avoid
  duplicate ids.
- ItemList JSON-LD restored (names, solutions, `/use-cases#slug` URLs).
- Links in: "Use Cases" in the Header (after Industries, plain link with no
  dropdown, since detail pages don't exist) and in the Footer "Explore" list.
  Home/`/industries` `UseCases` matrix now ends with a "See how each one works →"
  link. `ServiceFit` use-case rows link to `/use-cases#slug` on service and
  industry detail pages.
- Still not built: `/use-cases/{slug}` detail pages and `/products`.
  `CatalogueIndex` (unused) still links to the detail routes.
- Verified: tsc and `npm run lint` are clean. `next build --webpack` passes
  (30 routes). Turbopack `npm run build` failed again with os error 1450 because
  the C: drive had 159 MB free. Headless Chrome on `next start` at
  1440/1280/1024/901/768/601/430/390/375/320 found zero overflow, 1 H1, no
  duplicate ids and all anchors resolving. The card jump lands 96px down at
  1440 (81px header) and 80px down at 375 (65px header). The 8-item nav fits
  at 1024.
- **Later the same day:** the user asked to remove the "Tuesday, 9:40 pm" label
  from the first `UseCaseJourney` moment. `when` is optional now and renders only
  if present. "Wednesday, 11 am" and "Friday evening" are still shown.
- Then the user asked to remove "Wednesday, 11 am" and "Friday evening" too.
  All the time labels are gone and the `when` field was deleted. Each moment
  is now the timeline dot, the use-case name and its text.

## Services overview — hero image (2026-10-07)

- User-supplied image (isometric laptop dashboard with connected app windows,
  1176×1338) saved as `public/images/services/connected-services-dashboard.png`
  and shown in `ServicesIntro`'s right column beside the H1 — same treatment as
  `CompanyIntro` (`rounded-xl`, `n-200` border, `next/image` `fill` + `preload`,
  no `Reveal`, since it's above the fold and the likely LCP).
- To make room, the graphite "How they fit together" panel moved from the right
  column to a **full-width strip below** the H1/image row. Its three stages sit
  side by side from `md` and stack below that. No copy was removed.
- Verified over CDP at 1440/1024/768/375: zero horizontal overflow, one H1,
  image loads. eslint and tsc are clean on the touched file.

## Use Cases overview page — removed again (2026-10-07)

User asked to "remove use case page". Reverted the 2026-10-05 link additions:

- "Use Cases" removed from the Header nav and Footer "Explore" list.
- `UseCases` matrix (Home, /industries) no longer ends with "See how each one
  works →"; `ServiceFit` use-case rows are plain text again. All four files
  are now identical to HEAD.
- **`app/use-cases/page.tsx` is still on disk**: deleting it (it's untracked,
  so deletion is permanent) was blocked by the permission classifier and left
  for the user. Until it's deleted the route still builds and is reachable by
  URL, just not linked from anywhere.
- `UseCasesIntro`, `UseCaseBreakdown`, `UseCaseJourney`, `use-case-details.ts`
  and `CatalogueIndex` stay on disk unused, as after 10-03.
- Deviation from vrattiks-architecture §1/§2 is back.
- tsc clean.

## Hero video replaces the code-window visual (2026-10-08)

> **Superseded 2026-10-09** — the video was removed and the hero reverted;
> see "Hero video removed — code-window visual restored (2026-10-09)".

- `Hero.tsx` now renders **`HeroVideo.tsx`** on the right instead of
  `HeroVisual.tsx` (the typing code window). `HeroVisual.tsx` is left in the
  repo, unused — delete it or restore it deliberately; don't let it rot.
- Asset lives at **`public/video/`** (singular), not `public/videos/`:
  `hero-animation.mp4` + `hero-animation-poster.jpg` (first frame, 61 KB,
  grabbed with headless Chrome — there is no ffmpeg on this machine).
- Second **looping-motion exception to kylezantos-design §1b** after
  HeroParticles, at the user's request. Same mitigations: reduced motion = the
  `<video>` is never mounted (poster only, subscribed live via
  `useSyncExternalStore`) and pauses off-screen. Video mounts only near the
  viewport and not under Save-Data.
- **Restyled same day: no box, no controls.** The user removed the pause
  button after being told about WCAG 2.2.2 — recorded as an **accepted
  exception** in HeroVideo's header; don't re-add without asking. Frame styling
  is `.media-blend` in globals.css and is **theme-dependent on purpose**:
  dark = radial mask feathering the footage into the page; light =
  `--radius-xl` + `--shadow-glow`, because a feathered dark frame on the light
  hero rendered as a hard dark oval. A static `.wash-brand` glow sits behind
  both. Side effect of the dark-mode mask: the generator watermark in the
  bottom-right corner is masked out in dark mode only (it still shows in light).
- **Open: the MP4 is 4.1 MB** (1280×720 H.264 at ~3.2 Mbps, with an unused
  128 kbps AAC track). Re-encode before launch: strip audio, ~1–1.5 Mbps.
- **Open: content in the video** — a generator sparkle watermark sits in the
  bottom-right corner, labels are AI-garbled ("Databapp", "Lead Generation"
  twice, WhatsApp on an envelope icon), and there's a bright full-frame flash
  around 7s. Needs a clean render before launch.
- **Found, not fixed (pre-existing):** `ServicesSlider` hydration mismatch under
  reduced motion — server renders "Pause automatic sliding", client renders
  "Start…". Also a "script tag while rendering" console error from `Home`.
- **Home hero: the video is now the only motion** (2026-10-08, user request).
  `HeroParticles` (dot terrain/particle canvas) and the `Reveal` fade-ins were
  removed from `Hero.tsx` only — headline now paints instantly like the other
  page heroes. `HeroParticles` is still used by ServiceHero, IndustryHero and
  PrivacyPolicy; the static `.wash-brand` glow behind the headline stays.
- **Home hero background: white in light theme, page tone (n-25) in dark**
  (2026-10-08, user request). A same-day all-dark `.bg-ink` version (to hide
  the video's dark box) was **reverted** — token, class and the `outlineDark`
  Button variant all removed. Consequence: in light theme the video is back in
  the rounded `--radius-xl` + `--shadow-glow` frame, because its near-black
  backdrop is baked into the footage. An invert + `mix-blend-mode: multiply`
  trick was previewed and rejected: it recolours the content (dark-blue orb on
  white) and leaves hard edges. The real fix for "no box on white" is a
  re-render of the video on a white/transparent background (WebM with alpha).

## Case Studies page built — `/case-studies` (2026-10-08)

Built via `vrattiks-page-builder` with every listed skill loaded; reviewed
with `vrattiks-page-review` afterwards. Header/Footer/Home already linked to
`/case-studies`, so no nav changes were needed and the page is not an orphan.

**Composition** (`app/case-studies/page.tsx`): `CaseStudiesIntro` (paper) →
`CaseStudiesNav` (sticky chapter bar) → `CustomProjects` (white) →
`IotProjects` (graphite) → `WebsiteProjects` (tint + one static glow) →
`FinalCTA` (custom title/description, the page's one gradient). The bar and
the three sections share ONE wrapper `<div>` — sticky is bounded by its
parent; don't split them up or add overflow clipping to an ancestor.

**Layouts chosen after auditing every existing section** (none repeats one):
- Intro: no image — display-scale H1 (72px) plus one line and an honest
  "results only once measured" qualifier, said once for the whole page.
- Chapter bar: horizontal second tier under the header (top-16/md:top-20,
  z-40), 3 segments with live counts from the data; IntersectionObserver
  marks the current one (`aria-current="location"`, brand-primary bottom
  edge). Short labels below 601px. Only client component on the page besides
  `Reveal`.
- Custom: editorial rows, oversized `01/02` numerals (aria-hidden, n-200),
  text/visual alternate sides each row.
- IoT: graphite "spec sheet" — sheet code, crop marks, tracked labels,
  hairlines; static isometric stack SVG + `.bg-grid-fade-dark`. Nothing loops.
- Website: browser-frame mockups in a two-column gallery, second column
  dropped 96px. Deliberately NOT scroll-snap (ServicesSlider owns that).

**Motion**: `ui/Reveal.tsx` gained an optional `from` prop
(`below` default = unchanged behaviour, `start`/`end` slide, `fade`, `rule`
scaleX draw, `settle`). Custom = slide from the visual's side; IoT = rule
draws + fade; Website = settle, 60ms stagger. `rule` uses a vertical-only
viewport inset — a zero-width element at the left edge never intersects a
`-80px` all-sides inset on phones (found in testing; it stayed invisible).

**Content** — all in `app/lib/case-studies.ts` (typed; components never hold
project data). USER-PROVIDED 2026-10-08, used verbatim-only:
- Custom: AI Sales Assistant on WhatsApp (n8n, Groq, LiveKit); AI
  Lead-to-Landing-Page Generator (n8n pipeline).
- Website: Auroma Holiday Villas (real estate website → links
  /industries/real-estate); Jewellery Virtual Try-On (client project, web
  app — placed under Website, not Custom; move via `category`).
- IoT: NONE. Section renders an "In development" sheet listing the six
  fields each write-up will cover. Do not invent entries.
- Empty fields (challenge, solution, client for try-on, results, url, image)
  don't render. **Service mappings are OURS, unconfirmed**: WhatsApp
  Automation, Workflow Automation, Website Development ×2 — flagged in code.
- Images: none supplied. Custom rows show a dot-field placeholder, website
  frames show an abstract page wireframe; both swap to `next/image` when
  `image` is set (files to go in `public/images/case-studies/`).
- ItemList JSON-LD = project names + `/case-studies#slug` anchors only.

**Deviation**: architecture §1 lists `/case-studies/[slug]` detail pages —
not built; each project is an anchor on the listing for now.

**SEO finding (site-wide, pre-existing, NOT fixed elsewhere)**: Next merges
metadata shallowly, so any page that sets `openGraph` loses the root
`app/opengraph-image.png`. `/services`, `/company` etc. render NO og:image.
Fixed on `/case-studies` only by passing `images` explicitly (+
`summary_large_image`). Apply the same to the other pages when next touched.

**Build blocker (pre-existing)**: untracked `app/components/Pipeline.tsx` has
reappeared (deleted in 9056cd4) and imports `pipelineStages`, which no
longer exists → `npm run build` / `tsc` fail on it. Nothing imports it. Left
in place (untracked = permanent if deleted); delete it or restore the
export. Verification here moved it aside temporarily and restored it.

**Verified**: lint clean; tsc clean outside Pipeline.tsx; `npm run build`
(Turbopack) passes with Pipeline set aside, 31 routes, `/case-studies`
static. Headless Chrome on `next start` at 1440/1280/1024/901/768/601/430/
375/320: 0px overflow, 1 H1, h1→h2→h3 order, no duplicate ids, all anchors
resolve, no tap target <40px, nothing left at opacity 0 (also under
emulated reduced motion), bar pins at 64/80px and marks the right section.
Light + dark both viewed. All new text pairs ≥4.75:1.

### Sample projects — added, then removed (2026-10-08, same day)

User asked to "add random projects and websites"; six labelled SAMPLE entries
(2 per section, with a visible "Sample" badge, kept out of JSON-LD) were
added, then the user asked to remove that change. Fully reverted: no
`sample` field, no `SampleBadge.tsx`, no intro sentence. The page is back to
the 4 user-provided projects, and IoT shows its "in development" sheet again.
If samples are ever requested again, the badge + JSON-LD exclusion approach
is the one that satisfies vrattiks-standards §3.

Kept from that change: a fix in `CustomProjects` so a linked industry isn't
listed twice (details list shows industry only when it has no page). It's
invisible with today's data — no Custom project has an industry yet.

## Hero video removed — code-window visual restored (2026-10-09)

User asked to remove the hero video entirely and put the right-side visual
back exactly as it was before the video, without touching anything else.
Why: the video was the only looping motion on Home (a §1b exception), its
content still had open problems (generator watermark, AI-garbled labels, a
7s flash, 4.1 MB file), and on the light theme it needed a boxed frame.

- **Restored from `5e3a84f`** (last commit before the video; the video came
  in `3f99b77`, a mixed commit with the Case Studies page, so only hero hunks
  were reverted, not the commit). `Hero.tsx` again renders `HeroVisual` (the
  typing code window) in `<Reveal delay={0.15}>` with the same container,
  gaps, `max-w-[560px]` and `py-10 md:py-16`. The `bg-n-0 dark:bg-n-25`
  added with the video is gone; the section shows the page tone again, as
  before. `HeroVisual.tsx` was never changed, so it is byte-identical to
  pre-video.
- **Two deliberate deviations from `5e3a84f`**, both required by standing
  rules: (1) the text column stays a plain `div`, NOT `<Reveal>`, so the h1
  paints instantly (the 2026-09-22 h1 reveal fix; kylezantos-design §1b,
  cited in a comment in Hero.tsx); (2) `HeroParticles` is NOT restored on
  the Home hero, because it loops and Home must have zero looping motion. It
  stays on ServiceHero, IndustryHero and PrivacyPolicy.
- **Removed:** `app/components/HeroVideo.tsx` (video, poster `next/image`,
  reduced-motion/IntersectionObserver/Save-Data logic) and the `.media-blend`
  block in globals.css. globals.css is byte-identical to `5e3a84f` again.
  `ui/Reveal.tsx` keeps its `from` prop (the Case Studies page uses it; default
  behaviour unchanged).
- **Assets left in place, unused:** `public/video/hero-animation.mp4` (as
  asked) and `public/video/hero-animation-poster.jpg`. Nothing in the source
  references either, so both are safe to delete (both are in git history
  from `3f99b77`).
- **Verified:** `npm run lint` clean; `tsc --noEmit` has only the 3 known
  `Pipeline.tsx` errors; `npm run build` passes (31 routes) with Pipeline set
  aside and restored, as before. Headless Chrome on `next start` at
  1440/1280/1024/901/768/601/430/375/320: 0px overflow, 1 H1 (opacity 1 at
  1.5s), 0 `<video>`, 0 canvas, 0 infinite animations; typing ends on "Live"
  and stops. Under emulated reduced motion all 9 widths show the finished
  code with no motion.

## Site-wide vertical spacing tightened (2026-10-09)

User brief: vertical spacing felt too loose on every page (example: Home "Why
Businesses Need AI" 01/02/03 cards). Spacing only — no copy, colour, type,
layout structure, Reveal or animation was touched. Audit was reported and
approved before editing. Values are mobile / sm / md+ in px.

**Why there are two rhythms:** Home's sections hand-roll their padding
(`<section className="py-…">`, not `ui/Section`), while every other page goes
through `ui/Section` `md`. Before this pass inner pages were ~1.75x Home.
Both were cut by the requested 25–35%, so they stay deliberately unequal —
the user chose that over converging (which would have been a 57% cut to
`Section`). This supersedes the 2026-09-21 "don't re-tighten" note.

Section-to-section padding:
- `ui/Section` `md` (all non-Home pages): 64/80/112 → **56/64/80**
  (`py-14 sm:py-16 md:py-20`). Mobile/tablet now equal docs/index.html §6.4.
  `lg` left at 96/112/144 — nothing renders it.
- Home's own sections (WhyBusinessesNeedAI, WhyVrattiks, ServicesOverview,
  UseCases, Industries, CaseStudies, Process, Testimonials — the last four
  also on /services and /industries): 40/64 → **32/48** (`py-8 md:py-12`).
- KpiResults, FAQ (anchor bands): 56/96 → **40/64** (`py-10 md:py-16`).
- CaseStudiesIntro bottom override: 48/48/64 → **40/40/48**.
- **Kept:** Hero 40/64, FinalCTA 40/64 (+ card 56/64), Footer 56/64.

Stacked cards / rows:
- WhyBusinessesNeedAI cards: `gap-[18svh]` (~120 phone / ~162 desktop) →
  64/96 (`gap-16 md:gap-24`) → **40/56** (`gap-10 md:gap-14`, follow-up
  below). Sticky docking (`--stack-top`, 14px step) unchanged.
- CustomProjects 80/128 → 48/64 · WebsiteProjects rows 56/64 → 32/32 ·
  IotProjects sheets 32 → 16.
- UseCaseBreakdown rows py 48/64 (first pt 40) → 28/36 (first pt 24); its
  problem→steps blocks 40 → 24.
- UseCases matrix rows py 32/40 → 20/24 · ServiceProblems py 28/32 → 16/20 ·
  ServiceBenefits py 28/36 → 16/20 · ServiceFeatures py 24 → 16.
- ServiceSteps / UseCaseJourney `gap-y` 40 → 24 (only below lg).
- MissionVision / ContactConsultation item py 32/40 → 20/32.
- PrivacyPolicy clause py 40 → 24.

Heading → content (outliers brought to the standard `mt-10 md:mt-12`):
`md:mt-14` in WhyBusinessesNeedAI, KpiResults, CompanyValues, MissionVision,
UseCaseBreakdown, UseCases; `mt-12 md:mt-16` in ServiceSteps, UseCaseJourney,
IndustryTimeline, WebsiteProjects, ServicesIntro card, WhyBusinessesNeedAI
closing line; `mt-14 md:mt-20/16` in CustomProjects, ContactConsultation.
Breadcrumb in ServiceHero/IndustryHero `mb-10 md:mb-14` → `mb-8 md:mb-10`.

Card padding: only IotProjects sheet body bottom `pb-8 sm:pb-10` → `pb-6
sm:pb-8` (it was 8px heavier than its top).

Anchor fix: ServiceSteps (`#how-it-works`, linked from Service/Industry
heroes) had no `scroll-mt` and relied on its own top padding to clear the
64/80px sticky header — at 56px the title would sit under the header on
mobile. Added `scroll-mt-16 md:scroll-mt-20`.

Deliberately NOT tightened: Process scroll runway + sticky panel (sets the
stepper's pacing), WebsiteProjects `md:mt-24` stagger and IndustryTimeline
`md:-mt-10` overlap (layout ideas), FAQ rows / Header / nav / buttons (tap
targets), the standard `mt-10 md:mt-12` heading margin, card grids already at
16–20px gaps, Industries tiles, unused CatalogueIndex / Pipeline.

Values between the doc's named steps (20, 28, 36, 40, 56, 80) are used — the
named steps alone allow only −14% or −43% on the desktop section padding.

Verified: `npm run lint` clean; `tsc --noEmit` only the 3 known `Pipeline.tsx`
errors; `npm run build` passes (31 routes) with Pipeline set aside and
restored. Headless Chrome over CDP on `next start`, all 24 routes × 9 widths
(1440/1280/1024/901/768/601/430/375/320) × light and dark, reduced motion:
0px horizontal overflow everywhere, no section or card overlaps, no touching
bordered cards, heading→content ≥ 24px (the only flags were Privacy Policy
clause rows, a checker false positive — adjacent divider rows). Measured
padding matches the values above. 135 anchor checks (`#how-it-works`,
`#inquiry`, Case Studies chapters + projects, Use Cases rows, Privacy
clauses) — every title lands below the sticky header (and the Case Studies
chapter bar). No Blog route or Use Case detail routes exist, so none were
checked.

Re-checked 2026-10-09 (after a VS Code restart): the sweep above had run to
completion. `app/lib/case-studies.ts` and `app/case-studies/page.tsx` were
saved again after it (sample-project removal only, no spacing change), so
`/case-studies` — the only route that reads them — was swept again: lint
clean, tsc only the 3 `Pipeline.tsx` errors, build 31/31 with Pipeline set
aside and restored byte-identical, then on `next start` 9 widths × light
and dark with reduced motion. Result: 0px overflow, 1 H1, no duplicate ids,
no section or card overlaps, no `sample-*` ids or "Sample" badges,
JSON-LD lists 4 items, and padding matches (Section 56/64/80, intro bottom
40/40/48, FinalCTA 40/64). All 126 anchor checks pass: 3 chapters + 4
projects × 18, each title 76px or more below the header and chapter bar.

**Follow-up, WhyBusinessesNeedAI card gap (2026-10-09).** User saw ~145px
between cards 01 and 02 at 1440 and thought the fix hadn't applied.
Measured: the code already rendered 96px (md) / 64px. 145px is exactly the
OLD `gap-[18svh]` in a 1440 window with ~806px of page area (18% × 806 =
145.08, reproduced) — stale CSS in their browser (tab open across the
restart, cache, or a deploy of the last commit, which still has `18svh`).
The only source of the gap is the `<ol>` `gap`: cards have no margins, no
min-height/svh/vh, no scroll spacer; sticky `top` only sets where a card
docks, and the gap can only shrink after docking. User's target was 48–64
desktop / 32–40 mobile, so `gap-16 md:gap-24` → **`gap-10 md:gap-14`
(40 / 56px)**. Stacking kept; cards just dock sooner. Text, colours, card
design and motion untouched; nothing loops.

Before → after gap 01→02 (max while both visible): 1440/1280/1024/901
96 → 56; 768/601/430/390/375/320 64 → 40. Verified on `next dev` over CDP,
light and dark, reduced motion: 0px overflow; in-flow cards never overlap
(min gap = the gap); docking still 112/126/…/182 (md) and 80/94/…/150.
Not a regression: as the stack scrolls away, every card's bottom is held
at the `<ol>` bottom, so the stack folds into one card (card 06 is 24px
taller on phones, so it reads −24px). Identical with the old 96/64 gaps —
it's how sticky-in-one-container works. Lint clean; tsc only the 3
`Pipeline.tsx` errors; build 31/31 with Pipeline set aside and restored.

Note: `.gap-\[18svh\]` still appears in built CSS because Tailwind v4 scans
memory.md (it names the class). Unused, harmless; it does not mean a
component still uses it.

Verification gotcha: globals.css's reduced-motion rule puts
`transition-duration: 0.01ms` on every element and `transition-property`
defaults to `all`, so a style changed from a script reads back as the OLD
value until the next tick. Await a tick before measuring under reduced
motion.

Open, pre-existing, NOT fixed (out of scope, reduced-motion visitors only,
seen via `/_next/mcp` `get_errors`): (1) hydration mismatch in
`ServicesSlider` — `useReducedMotion()` decides the play/pause button on
first render, so server HTML says "Pause" and client says "Start"; (2) React
dev warning "Encountered a script tag" for the theme init `<script>` at
app/layout.tsx:38.

## Blog removed from the site (2026-10-09)

User asked to remove the blog page. No `/blog` route was ever built — Blog
existed only as links to `/blog` (a 404) in `Header.tsx` `navLinks` (desktop
nav + mobile menu) and `Footer.tsx` `exploreLinks`. Both links removed;
nothing else referenced it (no sitemap entry, no page links). Top nav is now
Home · Company · Services · Industries · Case Studies · Contact.

**Still lists Blog, deliberately unchanged:** the `vrattiks-architecture`
skill (§1 page table, §3 top-level nav), `vrattiks-page-builder`, and the
client's `docs/VRATTIKS_Task_3_Pages_List (5).md`. Don't re-add a Blog link
or build `/blog` from those lists unless the user asks — this removal
overrides them until the skill/doc is updated.

Verified: lint clean; on `next dev`, no `/blog` link on any top-level route;
header at 1440/1024 lays out correctly with 0px overflow; mobile menu uses
the same `navLinks`.

## Footer: contact moved to Legal column, new description (2026-10-09)

Layout + copy only, in `app/components/Footer.tsx` (used on every page via
`app/layout.tsx`). Logo, Services/Explore columns, copyright, colours and
type untouched.

- **Email, Phone and the three social icons moved** from under the brand
  paragraph into the Legal column, below Privacy Policy, under a new
  "Contact" `<h3>` with the same classes as the SERVICES/EXPLORE/LEGAL
  headings (`mt-8` above it). Values come from `contactDetails` as before;
  mailto:/tel: links, social icons, URLs, aria-labels and hover unchanged.
- **Description (final, revised twice the same day at user's request):** the
  original line is kept verbatim, followed by generated copy drawn from the
  existing Hero/MissionVision wording: "AI automation and workflow tools built
  for growing businesses. We set up systems that fit how your team already
  works, so enquiries get answered, customers get supported and follow-up
  doesn't depend on someone remembering." **The user does not want services or
  industries named in the footer description.** Two earlier versions were
  rejected: one dropped the original line, and one listed services and
  industries. Still `max-w-xs`, `text-[14.5px]`, `text-n-500`; 5 lines at
  1440/1280, 7 at 1024 (within the shared row height).
- **Grid:** 1 col < 901px (remember `md` = 901 here) → **2×2 at 901–1023**
  (the 4-up at that width would have squeezed Legal to ~140px and wrapped
  the email) → 4-up from `lg` as `[1.4fr_1fr_0.8fr_1.1fr]` with
  `lg:gap-x-8`. The brand column was widened so the paragraph fits inside
  the row height at 1024 and every column shares the same row height.
- Verified via CDP at 1440/1280/1024/901/768/601/430/375/320, light + dark:
  0px overflow, no column overlap, email on one line everywhere (40px spare
  at 1024), paragraph 6 lines at 1440/1280.

**Open, pre-existing, not touched:** `npm run build` / `tsc` fail on
`app/components/Pipeline.tsx` — it imports `pipelineStages`, which
`app/lib/content.ts` doesn't export. Commit 9056cd4 had deleted this unused
file; 3f99b77 brought it back. Nothing imports it. Waiting on the user to
confirm deleting it again.

## Nav dropdowns follow the theme (2026-10-09)

The desktop `NavDropdown` panel (Services + Industries) was hardcoded
`bg-brand-graphite`, so it stayed dark in light mode. It is now white in light
mode (`bg-n-0`, `border-n-100`, heading `text-n-900`, items `text-n-600`, hover
`bg-n-50` / `text-n-900`, focus outline `brand-secondary`) and graphite in dark
mode through `dark:` classes. Those `dark:` classes are written against the
LIGHT ramp: the panel carries a `.nav-dropdown` class, which is added to the
light-ramp restore rule in `globals.css` next to `.bg-brand-graphite`. Net
effect: dark mode renders exactly as before (`#211e30`, white heading,
`#c3bce0` items, white/10 border). Verified with Playwright computed styles and
screenshots in both themes, including a live theme flip with a menu open.

⚠ `next build` currently fails at type-check on `app/components/Pipeline.tsx`
(imports a `pipelineStages` export that no longer exists in `app/lib/content`).
The file is unused and predates this change; delete it or restore the export.

## Home hero: HeroParticles restored (2026-10-09)

User asked for the Home hero to get the same animation as the Services and
Industries pages. That animation is `HeroParticles` (the canvas particle field
+ dot terrain used by `ServiceHero` / `IndustryHero`). It is now back in
`Hero.tsx` as the section's first child, the same placement as in `5e3a84f`.
The `HeroParticles` component itself was not changed. Nothing else in the hero
changed: copy, layout, `.wash-brand`, `HeroVisual` in its `Reveal`, and the
plain (non-Reveal) text column are all as they were.

- **This reverses "Home must have zero looping motion"** from the 2026-10-09
  video-removal entry, at the user's explicit request. The same mitigations
  apply as before: pauses off screen, one static frame under reduced motion,
  and it re-reads the brand tokens when `data-theme` changes.
- Verified against the running dev server at 1440 and 375 in light and dark:
  the canvas fills the hero, 0px overflow, h1 opacity is 1, and the canvas is
  animating. Under reduced motion the canvas pixels stay static. ESLint and
  `tsc` are clean apart from the known `Pipeline.tsx` errors.

## Build blocker fixed — `pipelineStages` restored (2026-10-09)

The `Pipeline.tsx` type errors (missing `pipelineStages` export, plus the two
knock-on implicit-`any` errors on `stage`/`i`) are resolved. The original data
was never committed, but it survived in `stash@{0}` ("backup before restoring
to home page 08e3242"). Restored verbatim from there: `PipelineStage` type +
`pipelineStages` (5 stages) at the end of `app/lib/content.ts`, and the three
glyphs it needs (`sparkle`, `image`, `database`) in `ui/Icon.tsx` (these had
never been committed either). `Pipeline.tsx` itself is unchanged: `stage`
and `i` now infer from `PipelineStage[]`. The earlier "Open / ⚠ build fails on
Pipeline.tsx" notes above are superseded. Note: `Pipeline` is still not
imported by any route. Verified: `tsc --noEmit` clean, lint clean,
`npm run build` passes (31 routes).

## Case study detail guides — Phase 1 (2026-10-10)

Docs only, no code. Three guides written in `docs/case-study-guides/`:
`website-development-case-study.md`, `iot-projects-case-study.md`,
`custom-development-case-study.md`. Each has purpose/audience, numbered page
structure (required/optional, length), category must-haves, two showcase
modes (real media vs. labelled illustrative recreation) and how the layout
shifts per mode, proof/metric rules + a collection checklist, a typed field
list (shared *base* fields + category fields), SEO/structured-data notes,
a11y/performance notes for visuals, an audit of layout patterns already on
the site (so detail pages differ), a competitor table and sources.

Research: ~30 competitor pages/listings (Zartek, Techpedia, Ramotion,
Netguru, Clay, Codewave, ColorWhistle, Very, Embitel, Datoms, Softeq,
Intellias, Simform, thoughtbot, …) plus NDA/case-study best-practice
articles, Google structured-data policies and the W3C complex-images
tutorial. Summarised in our own words; source URLs listed per guide. Some
sources were read via search summaries only (marked in each guide).

Key decisions recorded in the guides:
- `clientName` is the single source for the name everywhere (H1,
  breadcrumb, metadata, alt). Unknown → literal `"[Client Name]"` + TODO.
- Every recreated visual carries its own "Illustrative" chip plus one
  honest sentence per page.
- IoT: no confirmed project → only a `status: "draft"` template preview
  (noindex, unlinked, "Template preview" banner, bracketed field labels).
- Status (live / in progress / pilot) shown in the hero; in-progress work
  shows no results.
- No Review/AggregateRating markup ever; drafts get no JSON-LD.

USER-PROVIDED facts for Phase 2 (2026-10-10, not independently verified):
- Auroma Holiday Villas — real estate villa project near Auroville,
  Pondicherry; Next.js; two landing-page variants (second-home buyers,
  rental investors); brochure lead form with validation + downloadable
  brochure; lead notification emails to the client. Real name may be shown.
- AI Sales Assistant on WhatsApp — n8n workflow for a real estate client;
  Google Sheets, a Groq LLM, LiveKit. Final setup still in progress: never
  say live, no results. Client name not given → `"[Client Name]"`.

Open questions raised at the checkpoint (awaiting user/sir):
1. vrattiks-standards §3 forbids bracketed placeholder text on the live
   page; the user asked for a visible `"[Client Name]"`. Proposed: an entry
   with the placeholder is built and viewable but stays noindex + unlinked
   until the name arrives — which means the AI Sales Assistant card would
   NOT be linked from /case-studies yet. Needs confirmation.
2. Content file: extend the existing `app/lib/case-studies.ts` (proposed —
   the listing already reads it) vs. a new `app/content/caseStudies.ts`.
3. May the hero say "Final setup in progress" for the AI Sales Assistant?
4. Service mappings on the existing entries are still ours, unconfirmed.

Phase 2 done the same day — see the next entry. Answers: 1 accepted, 2 yes
(extend app/lib/case-studies.ts), 3 yes (user to confirm with their sir),
4 names not available, 5 no URL/screenshots/numbers yet, 6 no IoT project,
7 keep the service links for now.

## Case study detail pages — Phase 2 (2026-10-10)

Built `/case-studies/[slug]` per the three guides, via vrattiks-page-builder,
then audited with vrattiks-page-review.

**Route** `app/case-studies/[slug]/page.tsx`: `generateStaticParams` over
entries that have a `detail` object, `dynamicParams = false` (unknown slug →
404, verified), per-page title/description/canonical/OG/Twitter, OG image
re-attached explicitly. Same pattern as `services/[slug]`, checked against
the Next 16 docs.

**Publishing rule (user decision):** `isPublishable()` = not draft AND
`clientName` is not `"[Client Name]"`. Only publishable pages are indexed,
carry JSON-LD (BreadcrumbList + Article, visible facts only, no dates) and
get a "Read the case study" link on the listing. Everything else is
reachable by URL, `noindex, nofollow`, no JSON-LD, and shows a
`CaseStudyNotice` ("Template preview" for drafts, "Draft preview" while the
client name is the placeholder). The notice disappears by itself once the
data is fixed.

| Entry | State today |
|---|---|
| `auroma-holiday-villas` | Published, indexed, linked from the listing |
| `ai-sales-assistant-whatsapp` | `[Client Name]` → noindex, unlinked, Draft preview |
| `iot-case-study-template` | `status: "draft"` → noindex, unlinked, Template preview, NOT on the listing |

**User's Phase 2 answers used client names that don't match** ("arjun
patel", "priya shah", "rahul mehta") where the question said "[Client
Name]", while also saying no names are available. None of them was used;
the literal `"[Client Name]"` stays. Ask before using any of those names.

**Data** (`app/lib/case-studies.ts`): `client` renamed to `clientName` (the
one source for H1 area, breadcrumb, metadata, alt text; `{client}` tokens in
`lede`/`seo.description` are filled from it by `withClient()`).
`CaseStudy` is now a union by category with an optional typed `detail`
(`WebsiteDetail` / `CustomDetail` / `IotDetail`, fields from guide §6).
`Metric` now requires `period` + `source`. Detail-only fields (`detail.stack`,
`detail.industry`) exist so that existing listing cards don't change. Drafts
are filtered out by `caseStudiesIn()` / `listedCaseStudies`, so the IoT
section still shows its "in development" sheet.

**Layouts** (each its own component, none repeats a guide §9 pattern):
- `WebsiteCaseStudy` (+ `WebsiteScreens`): screen-led. A desktop + phone
  recreation pair in the hero, the audience split (two landing pages,
  comparison as layout), and an annotated landing page whose numbered markers
  match the lead-path list. Optional sections (quality-check `<table>`,
  pages/features, outcomes, before/after, quote) render only with data.
- `CustomCaseStudy`: "case file" hero (ruled fact panel, status chip), the
  page's one graphite band = map of parts (client's tools / under the hood /
  project in the middle; explicitly NOT a flow, since the step order wasn't
  given), a wordless chat recreation + sample code, and "Where it stands".
- `IotCaseStudy`: a vertical signal-path ladder (W3C complex-images: real
  list + written description), problem/objectives, the system layer by layer
  with layer tags linking back up to the diagram, and tables that stack on
  phones via `data-label`.
- Shared: `CaseStudyBreadcrumb`, `CaseStudyNotice`, `IllustrativeTag` (on
  every recreated visual + one honest sentence per page).

**Listing changes (links only):** a "Read the case study" link in
`CustomProjects` / `WebsiteProjects` when publishable (only Auroma today);
`[Client Name]` is never shown on the listing (`hasConfirmedClient`);
ItemList JSON-LD excludes drafts and points publishable entries at their
detail URL. No listing text or layout changed.

**Also:** `FinalCTA`'s `<section>` now has `aria-labelledby` (it had none,
on every page). Markup only.

**Verified:** `tsc` clean, lint clean, `npm run build` passes (34 routes).
Headless Chrome on `next start` (after killing the stale server: TaskStop
kills only the npx wrapper, the node child keeps port 3123 and serves old
chunks): 4 pages × 1440/1280/1024/901/768/601/430/375/320 × light/dark,
normal and reduced motion, gives 0 issues. That means 0px overflow, one H1, no
heading skips, every section labelled, no duplicate ids, nothing stuck at
opacity 0, no empty svgs, no tap target <24px (breadcrumb links were ~20px,
fixed with `min-h-6`), 0 infinite animations. Screenshots reviewed at 1440,
375 and 320, light and dark.

**Still needed before publishing** (also in the final report): client names
for the AI assistant and any IoT project; sir's OK on "Final setup in
progress" and on the service mappings; Auroma live URL + link permission,
approved screenshots (desktop + phone, both landing pages, form, email),
any measured numbers; all IoT facts (iot guide §5 checklist).

## /case-studies overview redesigned as rounded bentos (2026-10-10)

User supplied a reference image (8 slides, rounded bento cards) for LAYOUT
LANGUAGE only — no colours, text, icons, photos or numbers taken. Detail
pages, other pages and their copy untouched (verified: none of the new
overview copy appears in the detail HTML; the AI page is still noindex with
"[Client Name]").

**Page** (`app/case-studies/page.tsx`): `CaseStudiesIndex` (index opener:
big H1, category pills, numbered anchor rows with live counts, stat tiles)
→ `FeaturedCaseStudy` (first publishable entry = Auroma; fact rows + lead
form illustration + two floating stat tiles) → `WebsiteBento` ("tower +
ledge") → `CustomBento` ("mirrored slabs") → `IotBento` ("tall columns") →
`VisualsNote` → `FinalCTA` (the page's only gradient). Shared:
`CaseStudyChips` (Chips, StatusPill, SampleTag, ArrowCircle, CornerAccent),
`CaseStudyVisuals` (LeadForm, TryOn, ToolHub, StepChain, IotFlow — static,
drawn from each entry's facts, all labelled Illustrative).

**Tile tones, no new colour:** graphite, lavender (`bg-brand-primary` +
`text-brand-graphite` — never n-900, which goes light in dark mode), violet
(`bg-brand-secondary` + `text-n-0` — works in BOTH themes because both
tokens flip: white on #6942f1 5.75:1, #15141d on #9d85f6 6.2:1), tint
`n-100`, outlined `n-0`.

**Data** (`app/lib/case-studies.ts`, USER-PROVIDED 2026-10-10): new
fields `clientLabel`, `isSample`, `statusPill`, `overview {summary,
features, tech, steps, landingPages, formFields, visual}`; helpers
`showSamples`, `samplesIn`, `clientLabelOf`, `countByStatus`,
`overviewOrder`. **`clientLabel` exists because `clientName` gates the
detail pages** — putting "Real estate client" in it would have published
the AI detail page. Every number on the page is a count of data (4 real
projects, 2 client projects, 1 internal tool, 1 in final setup, 2 landing
page variants, 4 required form fields, 4 pipeline steps, 2 try-on steps).

**IoT SAMPLE** ("Smart Factory Monitoring System", `isSample: true`):
renders only when `NODE_ENV !== "production"` or
`NEXT_PUBLIC_SHOW_SAMPLES=true` (inlined at build time). Never counted,
never in JSON-LD, no detail page. Verified: normal production build has
zero occurrences in `.next/server/app`; JSON-LD ends at position 4. In
production the IoT section is one full-width "In development" card.
**Delete the entry when a real IoT project exists.**

**Verified:** tsc, lint, build clean (both with and without samples).
CDP sweep 9 widths × light/dark, normal + reduced motion: 0 issues.
Contrast sweep 0 failures all widths both themes (min 5.24 light / 5.83
dark). One fix found by it: SectionHeading's description is `n-500`,
4.32:1 on the tint band — the bentos render their own `n-600` description
instead (shared component untouched; its n-500 is still used elsewhere).

**Verification trap (again):** the CDP contrast probe sits inside a JS
template literal, where `\(` collapses to `(` — the colour regex captured
"(22", every ratio was NaN and the sweep reported 0 failures. Caught by
logging the minimum ratio (it stayed at the 99 sentinel). Always log
coverage + min ratio. After the fix, the Phase 2 detail pages were
re-swept: all pass (min 4.57).

**Now unused, left in place:** `CaseStudiesIntro`, `CaseStudiesNav`,
`CustomProjects`, `IotProjects`, `WebsiteProjects` and `countLabel` — the
overview no longer renders them. Delete on the user's OK. The new cards
also drop the old per-card Service/Industry links (not in the brief).

## Hero code card → one continuous "welcome to Vrattiks" script (2026-10-10)

Only the right-hand code card (`HeroVisual.tsx`) changed; the hero text,
layout, `Reveal` wrapper and HeroParticles are untouched. Filename is
"Vrattiks AI World.js" (user's request).

- **A four-step version (step rail, per-step result chips, "Step n of 4") was
  built and REJECTED by the user the same day. Don't bring back step UI.** *(Superseded later the same day: that four-step card was the version the client approved and is now restored. See "Hero code card → approved four-step card RESTORED" below.)* The
  card is the original single editor again, rebuilt from the `HEAD` version.
- One script typed in one pass: welcome → `nextStep` explore_services → `nextStep`
  discover_possibilities → `complete()` ("Welcome to the new world of Vrattiks
  AI."). The copy is the user's. Services follow `content.ts` (AI Voice Agent, AI Chatbot,
  Workflow Automation, WhatsApp Automation; the user's "Business Process
  Automation" isn't a site service). Long lines are wrapped to <= 40 chars
  (2-line comments, template literals). "Seamless workflows" is the user's own
  wording, a known slop-list #7 exception.
- **Original 14-line window kept; the editor auto-scrolls to follow the caret**
  (38 lines of script). The top edge fades once it scrolls. Card height is constant
  (473px at 1440, 387px at 375, 350px at 320).
- **It loops (supersedes "types once, then stops", 2026-10-03):** type → hold
  4.2s → fade → restart, ~18s typing. Only gaps are 110ms line-end pauses, with no
  pauses between sections. Mitigations as for HeroParticles: runs only on screen
  (`useInView`), **pause/play button** in the title bar (WCAG 2.2.2), reduced
  motion shows the static opening lines until play. Reduced motion is read via
  `useSyncExternalStore` (server snapshot = reduced) → no hydration mismatch.
- One status: "Writing…" → "AI system active" (plus "Paused"); the label shows
  from `sm`, dot-only below. Below 360px code is 10.5px and the header tightens.
- **One extra hue:** `--code-cyan` (#7fd6f2), scoped to the card (function
  names). Not added to `@theme`.
- Verified: tsc + ESLint clean, 0 page/line overflow 320–1440, constant height
  over a full cycle, light + dark, reduced motion.
- Seen, not fixed (out of scope): `ServicesSlider` hydration mismatch under
  reduced motion (pause button label/icon differ server vs client), and the
  Home page `<script>` tag logs a React dev warning.
- **Rewritten again the same day — short script, NO scrolling (supersedes
  every script/scroll/colour bullet above).** The user's brief: start with
  "Hi, welcome to Vrattiks.", then a function that explores the services, end
  with "Welcome to the new world of Vrattiks AI." Script is 11 lines, max 39
  chars: `const world = Vrattiks.open();` → `world.say("Hi, welcome to
  Vrattiks.")` → `world.explore([...])` with the three hero services (real
  `content.ts` names) and aligned inline comments "takes calls / chats back /
  runs itself" → `world.launch("Welcome to the new world of Vrattiks AI.")`
  **Scrolling is mandatory-off:** the scroll/caret-follow logic is deleted; the
  window is still the original 14 × 1.75em so the card height is unchanged
  (473/448/448/387/350px at 1440/1024/768/375/320), lines are now 1.9em.
  Palette: purple `Vrattiks`/`world`, cyan fns, mint strings, amber `/85`
  keywords; welcome = semibold mint + glow, closing line = semibold `n-50` +
  purple glow (the brightest thing in the card). Typing 15 → 26ms/char (short
  script read too fast), hold 3.2s. Verified in headless Chrome over a full
  cycle at all five widths: constant height, no vertical/horizontal overflow,
  last line ≥38px above the window's bottom edge. tsc + ESLint clean.
- **Pause/play button removed at the user's request (2026-10-10).** WCAG 2.2.2
  (pause for looping motion over 5s) is now knowingly unmet on this card;
  reduced motion still gets the static finished script. The status label got
  `h-6` so the header, and so the card, keeps its exact height.

## "Remove unnecessary space" pass (2026-10-10)

User asked to remove unnecessary space site-wide, after first cutting the
WhyBusinessesNeedAI card gap to **28 / 40px** (`gap-7 md:gap-10`, was 40/56).
Measured every route in headless Chrome (CDP, 1440) for section padding,
empty space inside boxed elements and sibling gaps before editing. Most large
classes in the code are `scroll-mt-*` (anchor offsets, no visible space).

Changed (spacing only, no copy/colour/type/layout):
- `ui/Section` `md`: 56/64/80 → **48/56/64** (`py-12 sm:py-14 md:py-16`).
  Inner pages only; Home's hand-rolled `py-8 md:py-12` unchanged.
- `FinalCTA` (every page): section 40/64 → **32/48**; gradient card py
  56/64 → **40/48**.
- `WhyBusinessesNeedAI` cards: dropped `md:min-h-[168px]`, `md:py-8` →
  `md:py-6` (cards now fit their one-line content, ~1650 → 1230px section).
- Home `CaseStudies` placeholder: cover `min-h` 180/280 → **140/220**,
  body `md:p-12` → `md:p-10`.
- `PrivacyPolicy` heading → contents `mt-12 lg:mt-16` → `mt-10 lg:mt-12`;
  `WebsiteCaseStudy` hero figure `md:mt-14` → `md:mt-12` (to the standard).

Left on purpose: Process scroll runway/panel min-h (stepper pacing),
Testimonials/FeaturedCaseStudy top padding (holds absolute icon/tag),
WebsiteProjects `md:mt-24` stagger, bento tiles that stretch to row height,
KpiResults label `min-h` (aligns rows), the IoT sample card (dev-only).

Verified on `next dev`: 0px horizontal overflow at 375/768/1440 on Home,
Company, a service page, Case Studies (+ Auroma), Contact, Privacy; screenshots
reviewed; eslint clean on touched files. Home 12093 → 11549px at 1440.

## Flowing-line background — built, then REMOVED (2026-10-10)

A static decorative "flowing ribbon" line-art background (original generated
SVG, violet/lavender tokens) was added to Home Why Vrattiks, Home FAQ and the
Contact hero, then **removed at the user's request before verification
finished**. All edits were reverted; no files remain. This is the third FAQ
background attempt to be removed — **don't add section background art again
unless asked.** One finding worth keeping if it is ever retried: FAQ, Our
Story and ServiceProblems have a `md:sticky` heading that slides down its whole
column on scroll, so their "empty" left column is the heading's travel path —
decoration there ends up behind text (and drops the n-500 description below
4.5:1 where a line crosses it).

## Hero code card → approved four-step card RESTORED (2026-10-10)

The user's sir approved the **four-step card** (Welcome / Services / Discover /
Future stepper, pause button, "System initialized" pill), so `HeroVisual.tsx`
is back to exactly that version. **This supersedes both "don't bring back step
UI" and the single-script card above.** Keep this card; don't redesign it.

- **Source: not git.** The four-step card was never committed. It lived for
  about 10 minutes in Claude Code session `59d66eeb` (07:04 to 07:13 UTC) and
  was replaced before commit `49d418b`. The file was rebuilt byte-for-byte by
  replaying that session's Write and four Edits. Copy, timings, colours and
  behaviour are unchanged.
- Only `HeroVisual.tsx` changed. No CSS change was needed: everything is inline
  Tailwind plus the existing `focus-glow` / `bg-grid-fade-dark`, and every Icon
  it uses still exists. Nothing else changed (Hero text, h1 without Reveal,
  spacing pass, case studies, footer, flow-line files). The lead-follow-up card
  was already gone, so there were no leftovers to delete.
- Behaviour as approved: types each step, shows its result (pill / outcomes /
  finale panel), fades and moves to the next step. After "AI experience
  activated" it holds 5.2s, then **loops** (~28s cycle). It only runs while on
  screen. The pause/play button (44x44, aria-label "Pause/Play the welcome
  animation") toggles with Enter and Space. Reduced motion, SSR and no-JS show
  the finished step 4, static, until the user presses play.
- **Rule conflicts, kept as approved (for the client to discuss):** loops
  (kylezantos-design §1b, exception like HeroParticles); the pulsing current-
  step ring, the caret blink and the finale shimmer are decorative motion; the
  card adds 4 icon outcomes in step 3; one off-token hue `--code-cyan`
  (#7fd6f2), scoped to the card; "Seamless workflows" (slop list #7);
  sub-12px labels (11/11.5px); card is ~514px tall at 1440 (taller than the
  single-script card's 473px).
- Verified on `next dev` with headless Chrome, light + dark: 0px horizontal
  overflow and no card/text overlap at 1440/1280/1024/901/768/601/430/375/320;
  height constant at 514px over a full cycle at 1440; stepper advances 1→4;
  pause works by keyboard with visible focus glow; reduced motion is static.
  tsc, `npm run lint` and `npm run build` clean.
- **Pause button replaced by a "Writing…" label (user's request, same day).** A purple dot plus "Writing…" now sits at the right of the title bar, decorative (`aria-hidden`), always shown. Pause/play state and the "Paused" status are deleted. WCAG 2.2.2 (pause for looping motion) is now knowingly unmet. Reduced motion still gets the static final step. Below 360px the header goes to px-4 / gap-3 and the filename to 13px + nowrap so it doesn't wrap at 320. Heights are unchanged (514px at 1440, 515px at 320).

## FAQ background — chat-exchange illustration (2026-10-10)

User asked for an FAQ background "according to website content" (fourth
attempt; earlier plexus / diamonds / flowing-line versions were all removed).

- New `app/components/FaqBackdrop.tsx`: a static, line-drawn chat exchange —
  question bubble with "?", typing dots, answer bubble with a check — tying the
  FAQ to what Vrattiks builds (chatbots, voice, WhatsApp agents). Skeleton
  lines only, no fake text. Colours are `n-*` / brand tokens via SVG fill/stroke
  classes, so it flips with the theme. `aria-hidden`, no animation.
- It renders **inside the sticky heading column, under the heading**, so it
  moves with the heading and never ends up behind text (the problem found in
  the flowing-line attempt). Hidden below md (901px), where the layout stacks.
- A `.wash-brand` glow (50%) sits behind the questions panel's top-right
  corner. The section gained `relative isolate overflow-x-clip` (not
  overflow-hidden, which would break the sticky column).
- Verified on `next dev` in headless Chrome: 1440 light + dark, 1024, 768, 375;
  0px horizontal overflow at each. tsc + eslint clean.
- **Band pattern added (same day, user: "add background design").** New
  `app/components/FaqPattern.tsx`: an inline-SVG `<pattern>` (168x132 tile) of
  small outline chat bubbles, "?" marks, typing dots and a check bubble,
  stroked `n-300` at 45% opacity, full-bleed behind the FAQ band, masked to fade
  out at the top and bottom 20%. Same motif as `FaqBackdrop`, whose bubble
  fills were made fully opaque (`fill-n-0`) so the pattern doesn't show
  through them. Shows at every width (incl. mobile). Verified 1440 light/dark,
  1024, 768, 375: 0px overflow; tsc + eslint clean.

## Contact hero background — clock dial (2026-10-10)

User asked for a contact-section background. An icon pattern (envelope /
phone / chat tile, `ContactPattern.tsx` + `.mask-contact-pattern`) was built
first; user asked for something "different and unique", so it was **deleted**
(file and CSS gone) and replaced with:

- `app/components/ContactDial.tsx`: one oversized, faint **clock dial** behind
  the `#inquiry` form panel — 60 minute ticks / 12 hour ticks (`n-200`/`n-300`),
  outer ring, dashed inner ring, and one solid `brand-primary` arc 7→11 o'clock
  with an end dot ("time won back"; answers the H1 "Tell us where your team
  loses time"). Solid, not gradient — the submit button stays the one gradient.
- Rendered as a `-z-10` child of the form panel (`relative`), so the panel
  covers the centre and only the ring shows around its edges. Arc is on the
  LEFT because the panel hugs the right edge (on the right it was clipped).
- **Sizing:** desktop `md:w-[calc(104%+116px)]` puts the ring ~56px outside
  the panel's side, inside the 64px column gap, so it never crosses the copy
  column (height-based sizing crossed the intro text at 1024). Mobile `w-[130%]`.
- Section got `overflow-y-clip` (with Section's `overflow-x-clip`) so the dial
  can't bleed under the header or into the dark band below. The `.wash-brand`
  glow behind the panel's top-right corner stays.
- Verified on `next dev` at 1440 light/dark, 1280, 1024, 920, 768, 375: 0px
  overflow; ring clear of all text. tsc + eslint clean.
- **Moved to the LEFT column (same day).** User: the background should be on
  the left side, "not behind the form". The dial is now a `-z-10` child of the
  copy column (`relative`), centred on it, `w-[105%] max-w-[640px]`; grey ring
  and ticks at `opacity-60` as a watermark under the copy; the arc runs
  **2→5 o'clock** on the ring's right side (starting at 2 keeps it below the
  intro paragraph at 1024). **Hidden below sm (601px)** — at phone width it sat
  on the copy. The form panel's `.wash-brand` glow was removed too, so nothing
  decorative is behind the form; the `md:w-[calc(104%+116px)]` sizing note
  above is obsolete. Verified 1440 light/dark, 1280, 1024, 920, 768, 375:
  0px overflow, arc clear of text; tsc + eslint clean.
- **Clock dial REMOVED, then glow+dot-grid tried and REMOVED (same day).**
  User disliked the dial; a left-side aurora glow + dot grid was built and
  dropped before sign-off. Its `.bg-dot-grid-left` / `.glow-*` CSS is gone.

## Contact hero background — string-art ribbons (2026-10-10, current)

User sent a reference image (cyan string-art ribbons on navy, mass on the
left) and asked for "this type design" on the contact section.

- Art: `public/decor/flow-lines-contact.svg` (31 KB, static vector), from a new
  portrait composition `"flow-lines-contact"` (900x1000) in
  `scripts/generate-flow-lines.mjs`. The generator gained optional per-
  composition `view` and asymmetric `fade` ({left,right,top,bottom}; 0 = no
  fade on that edge). `flow-lines-a/b.svg` regenerate byte-identical. Brand
  lavender→violet, not the reference's cyan. Edit anchors + re-run; don't
  hand-edit the SVG. (Supersedes the 2026-10-10 note that no flow-line files
  remain — the script and a/b SVGs were in the tree, untracked.)
- `app/components/ContactBackdrop.tsx`: CSS background div, left-pinned,
  `bg-[length:auto_100%]` (scales to section height), `w-full` mobile /
  `md:w-[60%]`, opacity 60% mobile / 80% md+. Nothing behind the form.
- **Ribbon 1's fold is at x≈50 (left page margin) on purpose.** At x≈170 the
  dense fold sat behind the intro copy and dropped n-600 text to ~3.8:1.
  Ribbon 2's fold sits below the contact list. Keep folds out of the copy.
- Section keeps `overflow-y-clip`. Verified 1440 light/dark, 1280, 1024, 920,
  768, 375: 0px overflow; tsc + eslint clean.

## Contact hero: second flow-lines ribbon removed (2026-10-12)

User asked to remove the "second" flow-lines decoration (the low one behind
the Phone/WhatsApp rows and the form) and keep the first.

- Finding: `/contact` has ONE flow-lines render, `<ContactBackdrop />` in
  `ContactHero`. The "two" were two ribbons inside
  `public/decor/flow-lines-contact.svg`. No `FlowLines` component exists;
  `flow-lines-a/b.svg` are not used by any route (only
  `docs/reference/flow-lines-preview.html`).
- Removed ribbon 2 from the `"flow-lines-contact"` composition in
  `scripts/generate-flow-lines.mjs` and regenerated. The new SVG is exactly
  the old one minus ribbon 2 (ribbon 1 paths/masks byte-identical; 31.1 →
  17.4 KB); `flow-lines-a/b.svg` byte-identical. `ContactBackdrop` markup
  (position, `auto 100%` size, 60%/80% opacity) unchanged; comment updated.
  Removed ribbon 2 for the record: lines 80, spread .6, depth [-.05,.05],
  rotate [-18,400,820], glow [440,.35], alpha .75, anchors
  [-320,640,360,170,0] [40,740,240,142,-30] [300,820,100,110,-85]
  [440,860,22,90,-14] [590,920,150,64,-75] [820,1080,320,30,10]
  [1150,1300,460,8,30].
- Ribbon 1's lower fan still passes faintly behind the left edge of the
  channel rows (and behind the copy on stacked ≤768 layouts), as before.
- Verified 1440/1280/1024/901/768/601/430/375/320, light + dark: one
  backdrop, 0px overflow. eslint, tsc, build clean.

## Case Studies content replaced: three projects, placeholder handling (2026-10-12)

User brief: show exactly THREE projects, each with a full detail page; keep
the /case-studies and detail-page designs. Pages are for the user's sir to
review on Vercel, so realistic placeholder copy is allowed where real
details are missing — and must render in production.

**Removed** (git keeps them): old Auroma data (replaced), AI Sales Assistant
on WhatsApp, Jewellery Virtual Try-On, IoT template (`iot-case-study-
template`), IoT SAMPLE (`sample-smart-factory-monitoring`); the
`showSamples` / `NODE_ENV` / `NEXT_PUBLIC_SHOW_SAMPLES` gating; helpers
`isPublishable`, `hasConfirmedClient`, `CLIENT_NAME_PLACEHOLDER`,
`withClient`, `samplesIn`, `countLabel`, `listedCaseStudies`,
`detailCaseStudies`; types `Metric`, `Testimonial`, quality checks,
before/after, the IoT hardware/firmware/etc. detail types. Components deleted:
`CaseStudyNotice` (replaced by the Draft chip), and the five unused old
listing components (`CaseStudiesIntro`, `CaseStudiesNav`, `CustomProjects`,
`IotProjects`, `WebsiteProjects`). `TryOnVisual` / `ToolHubVisual` /
`SampleTag` removed. Old slugs now 404 (verified).

**Entries** (USER-PROVIDED 2026-10-12, not independently verified):
- `auroma-holiday-villas` (website) — client **Trupti Doshi**. Verified:
  villa project near Auroville, Pondicherry; Next.js; LP-A second-home
  buyers / LP-B rental investors; form name + WhatsApp + city + investment
  range required, message optional; WhatsApp exactly 10 digits; Download
  Brochure downloads the PDF after a valid submit; lead emails via Resend.
  **Never print the client's email.**
- `ai-lead-to-landing-page-generator` (custom) — client label "Vrattiks
  (internal project)". Verified: n8n; CSV leads → AI page per lead (Groq,
  llama-3.3-70b) → Netlify → Gmail cold outreach; Supabase + Pexels used (roles
  NOT given); category 3D hero videos via Blender in Docker; Three.js, GSAP,
  category colour/geometry styles.
- `pizza-vending-machine` (IoT) — client **Ajay Gupta**. Only name, category
  and client are verified; the WHOLE entry is placeholder.

**Data model** (`app/lib/case-studies.ts`): uniform base (summary, tags,
keyFacts, overview, description[4–5], brief, problem, objectives, approach,
solution steps, features, stack, outcomes, visuals.media, aboutClient,
services, cta, seo) + category extras (website: audiences, leadPath,
landingPages, formFields, location; custom: sample, illustration; IoT:
architecture). Text blocks are `fact()` / `draft()`; items carry `...DRAFT`.
`outcomes` is `string[]` on purpose (real only; empty → section not rendered).
`seo` holds verified facts only.

**Safeguards are computed:** `pageDrafts` (detail), `cardDrafts` (overview
card), `featuredDrafts`, `overviewHasDrafts`. Any placeholder rendered →
one Draft chip near the title (`DraftTag` in CaseStudyChips, warning
tokens, 5.43/9.52:1), `robots: noindex, nofollow`, no JSON-LD. A module-load
check throws (fails `next build`) if `contentStatus` disagrees with the
blocks. **No sitemap exists in the repo** (and no metadataBase);
`indexableCaseStudyPaths()` is what a future sitemap must use. Today all
four pages are noindex: /case-studies (Pizza card) + all three details.
Card chips: only Pizza (Auroma and lead-gen cards are fully verified).

**Layouts** — section order per the brief: opener → overview → the full
story → brief → problem/objective → approach → solution → (website: lead
path) → features → stack → visuals → outcomes (if real) → about the client →
related → FinalCTA (copy from `cta`). Website = screen-led, light; Custom =
case file + the pipeline on the one dark band + a code-built "generated
page" illustration; IoT = layer-tagged features/stack table + the signal-
path ladder as the Illustrative system diagram. Overview: stat tiles now
projects / categories / client / internal (all counted); Website bento shows
the project itself in tower + content (ledge only when other website
projects exist); Custom side tile is the link; IoT bento = content card +
tall visual card. All cards link to their detail page. VisualsNote explains
"Draft" while drafts exist. Services mapping (workflow-automation +
website-development for lead-gen) and the Pizza industry (Restaurants &
Food) are OURS — confirm. Pizza has no service link (no IoT service page).

**Verified:** tsc, lint, `npm run build` clean (3 detail routes). `next
start` + headless Chrome: 4 pages × 1440/1280/1024/901/768/601/430/390/375/
320 × light/dark, reduced motion: 0px overflow, one H1, no heading skips, no
duplicate ids, all sections labelled, nothing left at opacity 0, no tap
target <24px, light min contrast 4.75. Known, not from this change: the
FinalCTA inverse button measures 2.95:1 in dark mode (shared component,
earlier accepted exception); the sample code scrolls inside its focusable
`<pre>` at ≤430px (page itself doesn't overflow). 90 placeholder blocks
audited: no digits except product names (n8n, llama-3.3-70b), no
live/launched/deployed, no hype words, no quotes. Home's `CaseStudies.tsx`
still says "Case studies coming soon" — untouched (other page).

**To publish an entry:** replace each `draft(...)` with `fact(...)` (or
remove `...DRAFT`) using the real detail, set `contentStatus: "verified"`,
rebuild. The chip, noindex and missing JSON-LD lift automatically.

- **Stat tiles removed (same day, user request).** The row of four tiles
  (projects / categories / client / internal) under the /case-studies opener
  is gone, with its now-unused `countByStatus` helper. The opener ends at the
  numbered section rows (their "1 project" counts stay). Re-verified: tsc,
  lint, build clean; overview at all widths x light/dark, 0px overflow, one
  H1, Draft chips unchanged (2).

## /case-studies: separate opener section folded into Website Projects (2026-10-12)

Layout only — no text, facts or placeholder markings changed. The large
Auroma opener tile (key-fact rows, chips, status + "Read the case study",
illustrative lead form with two floating stat tiles) no longer sits as its
own section between the intro and the bentos; it IS the Website Projects
bento now ("opener tile": one large outlined tile on the tint band, internal
two-column split). Auroma appears exactly once on the page (1 heading, 1
link to its detail page — verified).

- `FeaturedCaseStudy.tsx` deleted; its markup reused inside `WebsiteBento`
  (`OpenerTile`). The old tower (LP-A/LP-B phones) + content tile and the
  ledge are gone from the Website bento (they repeated the project).
- `case-studies.ts`: `featuredCaseStudy` / `featuredDrafts` removed. New
  `cardFacts()` (website card shows its key facts) feeds `cardDrafts`, so the
  website card's Draft chip and the overview noindex still follow every
  block it renders. `overviewHasDrafts` = any card has drafts.
- Page order: intro → Website (01) → Custom (02) → IoT (03) → VisualsNote →
  FinalCTA. The intro index already listed only the three sections; numbering
  unchanged. No "featured" string remains anywhere in `app/`.

Verified: tsc, lint, build clean. /case-studies at 1440/1280/1024/901/768/
601/430/375/320 × light/dark: 0px overflow, one H1, no heading skips, no
duplicate ids, light min contrast 5.24 (only the known dark-mode FinalCTA
button at 2.95). Intro → Website seam uses the standard section padding
(40/48/56 + 48/56/64), no leftover gap. All six index/pill anchors land the
section title 76–93px below the sticky header. Draft chips unchanged (2).

## Auroma case study updated from the client's brochure (2026-10-12)

Source: `Auroma_HV_Brochure_Wellness final.pdf`, attached by the user (copy on
disk at `D:\Auroma_HV_Brochure_Wellness final.pdf`, NOT in the repo; there is
no `docs/reference/auroma-brochure.pdf`). Only the Auroma entry, its detail
page and its /case-studies card changed. Custom and IoT untouched.

**Client-provided vs ours.** Brochure material lives in a new optional
`client` block on `WebsiteStudy` (`ClientBrochure` type in
`app/lib/case-studies.ts`): positioning, opener key facts, villa specs and
areas, ten wellness lines (reworded, no brochure sentences), four travel
times, architect profile, and the gallery. Every block that renders it shows
`BrochureNote` ("Details supplied by the client's brochure."); each architect
item carries "As stated by the client" on its own row; every image is captioned
"… · Render supplied by the client". `visuals.media` stays for OUR screens only
(empty) — renders must never go there, or the hero would show one as our screen.
Client text is plain `fact()`, so it doesn't count as placeholder.

**Detail page order** (WebsiteCaseStudy): opener (+ client key facts group) →
brief (+ positioning pills) → overview (pull paragraph + villa tile + area
ledger) → wellness bento (10 tiles, 4-col, 1st graphite and 6th lavender, both
wide) → location chips → "Our work: The full story" → problem/objective →
approach → solution → lead path → features → stack → about the client
(+ architect profile) → visuals (illustrative lead form + client renders and
plans) → related. Tones alternate; no neighbours match.

**Placeholder still on the page** (so Draft chip + noindex + no JSON-LD stay,
all computed): brief para 3 (how the positioning maps onto LP-A/LP-B — our
reading, user asked for it but it's unconfirmed), both audience `need` lines,
`problem`, approach ×4, solution steps 1, 2, 6, full-story paras 2 and 5,
feature "Built for phones and search". Card has no placeholders (no card chip).

**Excluded on purpose:** testimonials and all quotes (incl. the architect's),
price and payment plan, handover timeline, GWI/EPA market stats, AQI <50 and
"8°C cooler" figures, awards/UN/PM/Red Fort/GRIHA/World Youth Congress/TEDx
Europe, "200+ homes"/"30+ awards" totals, per-phase home counts, contact
details/QR/URL, all photos of people, third-party landmark and activity photos.

**Images** (`public/case-studies/auroma/`, WebP q80, extracted with PyMuPDF +
Pillow, already installed; dark page-layout edges trimmed): exterior 178.6 KB
(p2), living 48.5 (p11), kitchen 16.3 (p11), bedroom 36.8 (p12), bathroom 40.2
(p13), plunge-pool 77.4 (p14), games-room 107.9 (p14), plan-ground-floor 76.5
(p15), plan-first-floor 41.0 (p16), location-map 63.7 (p8). The p1/p30 front
exterior was skipped (Mercedes badge on the car). Plans and map use
`object-contain`, never cropped.

**Also:** lead-form caption "screens of the live pages" → "screens of the pages"
(no live/launched claims).

**Verified:** tsc, lint, build clean. `next start` + CDP sweep, 4 case-study
pages × 1440/1280/1024/901/768/601/430/375/320 × light/dark, reduced motion:
0px overflow, one H1, no heading skips, no duplicate ids, 10/10 images load
with alt, light min contrast 5.24. Only the two known pre-existing items
(dark-mode FinalCTA button 2.95; lead-gen `<pre>` scrolls at ≤430px).

**Needs sign-off before public:** architect profile claims, use of the client's
renders/plans/map, the client name "Trupti Doshi", the LP-A/LP-B messaging
split, and that Auroma Phase V is the project the website is for.

## Visible "Draft" chip removed from case studies (2026-10-12)

User request: remove the "Draft" chip. Removed everywhere it rendered: the
/case-studies H1, the three overview cards (Website/Custom/IoT bentos) and the
three detail-page heroes. `DraftTag` (CaseStudyChips) and the layouts' `isDraft`
prop are deleted; VisualsNote's "Projects marked Draft…" sentence is gone.

**Kept on purpose (invisible):** pages that still render placeholder text are
still `noindex, nofollow` with no JSON-LD (`pageDrafts` / `overviewHasDrafts`),
and the `contentStatus` build check still runs. So placeholder copy now shows
with NO visible marker. That is the user's choice; do not re-add the chip
without asking. To restore it, recover `DraftTag` from git.

Verified: tsc, lint, build clean; 0 chips on all 4 pages at all 9 widths in
light and dark; 0px overflow; noindex still on all 4 pages.

## Auroma detail page cut back to four sections (2026-10-12)

User request: remove these sections from /case-studies/auroma-holiday-villas:
client brief, overview, wellness design, location, our work (full story),
problem and objective, approach and strategy, solution and process, lead path,
key features, tech stack, visuals (including "The villa, from the client's
brochure" and "Floor plans and location"). Their components are deleted from
`WebsiteCaseStudy.tsx`; git keeps them.

**Page now:** opener (+ client key facts group) → outcomes (still empty, so not
rendered) → about the client (+ architect profile, tone changed paper → tint so
it doesn't match the paper hero) → related → FinalCTA.

**Kept on purpose:** all the Auroma data in `app/lib/case-studies.ts` (brief,
audiences, problem, approach, solution, leadPath, features, stack, client
wellness/distances/gallery, images in `public/case-studies/auroma/`).
`pageDrafts` still counts the unrendered `draft()` blocks, so the page stays
noindex with no JSON-LD even though nothing it shows is placeholder now. To
index it, remove or verify those drafts in the data. `AnnotatedLanding`
(WebsiteScreens) is now unused.

Verified: tsc and eslint clean.

## Auroma: live link + website layout added (2026-10-12)

User supplied the live URL https://www.auromaholidayvillas.com/ and asked for
it to be linked, plus a "website layout". That clears the old "Auroma live URL +
link permission" and "approved screenshots" to-dos.

- `WebsiteStudy` gained `website?: { url, label }` and
  `layout?: { section, media }[]`.
- Hero: an outline "Visit auromaholidayvillas.com" button (new tab, sr-only
  "(opens in a new tab)") under the summary. `visuals.media` now holds real
  desktop (1440×900) and phone (520×1125) screenshots, so the hero shows real
  screens and the Illustrative tag is gone.
- New `Layout` section ("Website layout / The homepage, top to bottom", white)
  between the hero and About the client: 6 numbered 1440×820 crops of the live
  homepage in scroll order (hosting, wellness features, the villa, location,
  the brochure form, plans). The pricing, payment plan, testimonial and
  contact sections are left out on purpose (no price, quotes or contact
  details on our pages). The hero screenshot does show the site's own price
  line.
- Images: `public/case-studies/auroma/site-*.webp`, all under 200 KB, captured
  with playwright-core + local Chrome. The script is in the session scratchpad.
  To refresh them, re-capture with the fixed nav and WhatsApp button hidden.

Verified: tsc + eslint clean; on the dev server at 1440/768/375/320 there was
0px overflow, no broken images and no console errors.

## Service illustrations replaced (2026-10-13)

- All six `public/images/services/*.png` service illustrations (not `connected-services-dashboard.png`) were replaced with a new, consistent 1536×1024 set: a purple-gradient backdrop, a photo on the right, and floating UI cards on the left. Filenames were kept, so `content.ts` only changed `width`/`height`, and the `position` crops were dropped. All six are now exactly 3:2, the same as the `ServiceCard` frame, so the cards show the full image with nothing cropped. The previous versions are in git history.

## Industry photos replaced (2026-10-13)

- All 11 `public/images/industries/*.jpg` were replaced with a new 1200×800 (3:2) set: a purple-tinted photo with example UI cards baked in (problem chip → automation → result). Filenames were kept. The previous Unsplash photos are in git history.
- Because the UI text is baked into the image, any crop would cut it off. The `Industries` list frame was changed from 4:3 on phones and 16:9 from md up to **3:2 at every width**, matching `IndustryHero`, which was already 3:2. Keep any future industry image 3:2.

## Drape Shoppe website case study added (2026-10-13)

User request: add https://www.drapeshoppe.co.in/ to the Website section of
/case-studies. New entry `drape-shoppe` in `app/lib/case-studies.ts`, page at
/case-studies/drape-shoppe (same layout as Auroma: hero with a "Visit
drapeshoppe.co.in" link and real desktop + phone screens → 5 numbered
homepage crops → about the client → related → FinalCTA).

- All content is read off the live site (Surat home furnishing showroom
  since 1990, WhatsApp/call/directions enquiries, trade section). No stack,
  no outcomes, no Vrattiks role stated as fact.
- **Open question:** the live site's footer says "Website by Two Rabbits
  Marketing LLP". Our role is the single `draft()` line in `description`, so
  the page stays noindex/no JSON-LD until the user confirms what Vrattiks did.
- Left out on purpose: reviews, the owner's Instagram video, the sale
  offer as a claim, phone, address, GSTN. The hero screenshot does show the
  site's own (expired, "ends 30 September") sale banner.
- Images: `public/case-studies/drape-shoppe/site-*.webp` (all < 75 KB),
  captured with playwright-core + local Chrome; crops are 1440×760.
- `WebsiteBento` tile: when an entry has no `formFields`, the right column
  now shows its real desktop screenshot instead of the illustrative form.

Verified: tsc + eslint clean; dev server at 1440/768/375/320 on both pages,
0px overflow, no broken images, no console errors.

## Peturn website case study added (2026-10-13)

User request: add https://www.peturn.in/ to the Website section of
/case-studies. New entry `peturn` in `app/lib/case-studies.ts`, page at
/case-studies/peturn, same layout as Drape Shoppe (hero + real screens →
6 numbered homepage crops → about the client → related → FinalCTA).

- The live site's footer reads "Designed and Developed by Vrattiks", so our
  role is stated as fact and the entry is `contentStatus: "verified"` — the
  detail page is indexable and carries JSON-LD (first case study that is).
  The /case-studies overview stays noindex because other cards still have
  drafts.
- Left out on purpose: the site's "backed by research" statistics
  (third-party claims), demo dashboard figures as numbers, all contact
  details. No tech stack or outcomes stated.
- Images: `public/case-studies/peturn/site-*.webp` (all < 65 KB), 1440×760
  crops; floating WhatsApp button and sticky nav hidden when captured.

Verified: tsc + eslint clean; dev server at 1440/768/375/320, 0px overflow,
no broken images, no console errors.

## Chandan Omlet website case study added (2026-10-13)

User request: add https://www.chandanomlet.com/ to the Website section of
/case-studies. New entry `chandan-omlet` in `app/lib/case-studies.ts`, page
at /case-studies/chandan-omlet (hero + real screens → 5 numbered homepage
crops → about the client → related, incl. the Restaurants & Food industry
page → FinalCTA).

- Footer reads "Website by Vrattiks", so our role is fact and the entry is
  `verified` (indexable, JSON-LD). Next.js is stated because the page
  source has `__NEXT_DATA__`, not because the user said so.
- Left out on purpose: the restaurant's "best" and "100+ dishes" claims as
  ours, the customer reviews, address and phone.
- Issues seen on the LIVE site (our build, not fixed here): the header's
  phone link is the placeholder `tel:123456789`; the nav reads
  "FRANCHICES"; the about heading "A Legacy of Flavor Since" has no year;
  menu prices show "--"; no meta description.
- Dev-server gotcha: after adding a new slug, /case-studies/[slug] 404s
  (dynamicParams = false) until the dev server recompiles; a second request
  a few seconds later returns 200.

Verified: tsc + eslint clean; dev server at 1440/768/375/320, 0px overflow,
no broken images, no console errors.

## Website Projects: one horizontal scroll row (2026-10-13)

User request: on /case-studies, change ONLY the Website Projects section,
from vertically stacked tiles to one side-scrolling row. Custom, IoT, the
data and every other page were left alone.

- **New reusable `app/components/ui/ScrollRow.tsx`** ("use client" leaf).
  It takes `label`, `itemLabel`, a server-rendered `header` and cards as
  children. Native CSS scroll-snap (x mandatory, snap-start, 4px
  scroll-padding), `overscroll-x-contain`, and a hidden native scrollbar.
  Previous/Next circle buttons sit in the header row, scroll by one
  card + gap with `scrollBy`, smooth unless reduced motion, and use
  `aria-disabled` at the ends. Buttons and the progress hairline are hidden
  when the cards fit. No autoplay, no looping, and the vertical wheel is
  not intercepted (kylezantos-design §1b). Card widths are
  85% / 46% (sm) / 31% (lg) of the row.
- **Edge fade** is `.scroll-row-track` in globals.css: a static mask whose
  start and end fades are switched by `data-fade-start` / `data-fade-end`.
  The mask clips anything the scroller paints, so its focus ring is drawn
  on the unmasked `.scroll-row` wrapper via `:has(:focus-visible)`.
- **No bleed:** the row stays inside `Container`, as `ServicesSlider` does.
  No section on the site bleeds a scroller to the viewport edge.
- **The card is now the standard card**, modelled on IoT's `ProjectCard`:
  homepage screenshot (16:10), kind label, title, client, summary, Industry
  + key-fact rows (minus "Project type", as before), chips, status pill and
  one "Read the case study: {title}" link. The old opener's illustrative
  Auroma lead form and its two count tiles (2 landing pages, required
  fields) were dropped. `LeadFormVisual` in CaseStudyVisuals.tsx is now
  unused (parked, not deleted). There is still no visible Draft chip
  (removed 2026-10-12), so none was added.
- With 1–3 cards on desktop, the row fits: cards stay 31% wide and
  left-aligned, with no buttons and no progress bar.

Verified with playwright-core + local Chrome at
1440/1280/1024/901/768/601/430/390/375/320 (light, dark spot-checks):
0px page overflow, one row, equal widths and heights, first card flush with
the heading, next card peeks in, snap settles, buttons/keyboard/shift-wheel
scroll the row, the vertical wheel scrolls the page, ends disable
correctly, and the title clears the sticky header on #website-projects.
Also tested with 1/2/3/4/6 cards using temporary in-component test data
(since removed). Lint, tsc and build are clean.

## Website cards cut to essentials; details live on the detail page (2026-10-13)

User request: Website Projects cards on /case-studies show only the
essentials. The scroll row, Custom, IoT and the data are unchanged.

- **Card now:** screenshot, kind label, title, client, full summary, and
  "Read the case study". Removed from the card: the Industry/key-fact rows,
  the feature chips and the status pill. The data fields stay in
  `case-studies.ts`.
- **Whole card is one link.** The "Read the case study: {title}" link
  stretches over the card with an `after:absolute after:inset-0` overlay.
  Hover is a border shift to brand-primary. Focus is a 2px inset
  brand-secondary outline on the article (`has-[a:focus-visible]`), because
  a --shadow-glow halo would be clipped by the scroller's overflow. Cards
  went from ~950–1170px tall to ~550–600px. Width, gap, snap and peek are
  unchanged, and no padding change was needed.
- **Detail hero** (`WebsiteCaseStudy` → `Hero`) already listed Client,
  Category, Status, Industry and every key fact. It now also shows the
  feature chips (shared `Chips`, label "Features") under the summary. A
  chip that equals a fact value word for word is skipped so nothing shows
  twice: "Next.js" (Auroma, Chandan Omlet) and "Surat" (Drape Shoppe,
  Chandan Omlet).
- **`pageDrafts` counts `tags` for website entries now**, since that detail
  layout renders them. Every website tag is a `fact()`, so no noindex or
  JSON-LD result changed. `cardDrafts` was deliberately left alone: the
  overview stays noindex on the same rule as before, even though the card no
  longer renders facts/tags. Narrowing it would change indexing, which the
  brief said not to touch.
- There is still no visible Draft chip anywhere (removed 2026-10-12 at the
  user's request); none was re-added.

Verified: row at 1440/1280/1024/901/768/601/430/375/320 (0px overflow,
equal heights, snap, buttons, keyboard, ends); one link per card, an image
click opens the detail page; all 4 detail pages at the same widths (200,
0px overflow, all items present); light and dark. Lint, tsc and build are
clean.

## Anjali Mobile QR Coupon & Customer Platform added to Custom Projects (2026-10-13)

Source: our own SOP, "Anjali Mobile — Standard Operating Procedure (SOP)"
v1.0, attached by the user (not in the repo; there is no
`docs/reference/anjali-mobile-sop.pdf`). The user stated that its facts are
verified. Everything is reworded, with no SOP sentences copied.

- **Entry** `anjali-mobile-qr-coupon-platform` (custom), placed FIRST in
  Custom Projects. clientName "Anjali Mobile", status "Client project" (the
  SOP doesn't confirm go-live). **Zero placeholder blocks**, so
  `contentStatus: "verified"`: the detail page is indexable and has
  BreadcrumbList + Article JSON-LD. The /case-studies overview stays noindex
  because other cards still have drafts. The Custom index row now reads
  "2 projects" (data-driven).
- **Used from the SOP:** overview/description, the three objectives ("100%
  accuracy" written as a plain goal, "a dependable record of every coupon"),
  the four components, the 8-step workflow plus "Resend coupon" and the
  live-connection rule, message-log delivery status, the stack, security (§8)
  and testing (§9). **Excluded:** login/access, credentials,
  troubleshooting, deployment, maintenance, FAQ (except the live-connection
  rule), version history, the roles/access table, customer data, the
  messaging vendor's name, the SOP date and the mock-redemption count.
- **Type additions (all optional, so the other entries are unchanged):**
  `Point.items`; on `CustomStudy`, `sample` is now optional, plus
  `sampleMessage`, `assurance`, and `illustration: "coupon-platform"`.
  `CustomCaseStudy` renders the extras only when the data has them: a feature
  bento (features with `items`), a "Security and quality" tile under the
  stack (paper, no top padding, label "As described in the project
  documentation"), and the coupon visuals. The Visuals intro says "Screens
  and code" only when a code sample exists. The lead-generator page renders
  as before (verified).
- **Visuals** (new `CouponPlatformVisuals.tsx`, static server component,
  each with an Illustrative chip): `FlowTrace` (8-step `<ol>`, 4/2/1-up),
  `PanelsOverview` (four outlined mini-screens), `MessageMock` (phone-style
  chat with sample text "Sample store" / "SAMPLE-COUPON", neutral tokens, no
  messaging-brand colours). There are no real screenshots and nothing is in
  `public/case-studies/anjali-mobile/`.
- **Overview card:** this is the existing CustomBento slab. Because the entry
  is first, the lead-generator slab is now mirrored (light main on the
  right, lavender side tile). That is the layout's own alternation, not a
  redesign. There is no scroll row in Custom.
- **Draft chip:** none was added, since there are no placeholder blocks and
  the chip was removed site-wide at the user's request on 2026-10-12. There
  is still no sitemap; `indexableCaseStudyPaths()` now includes this page.
- **Related services:** WhatsApp Automation and CRM (our mapping, confirm).
  There is no custom-development service page, and no retail industry page.

Verified: lint, tsc, build clean. `next start` + CDP sweep, 3 pages ×
1440/1280/1024/901/768/601/430/375/320 × light/dark (+ reduced motion at
1440/375): 0px overflow, one H1, no heading skips, no duplicate ids, all
sections labelled, nothing left at opacity 0, no tap target <24px, light
min contrast 4.75. The only failure is the known dark-mode FinalCTA button
(2.95). Fixed during review: the sample coupon code truncated at 320px; it
now wraps.

**Needs sign-off before public:** use of the Anjali Mobile name (and the
client's OK to be shown), the security and testing claims (confirm with our
developers that they match the build), the service mapping, and any future
screenshots.

## Five more website case studies added (2026-10-15)

User request: add https://www.tokicha.in/, https://www.cafebeats.in/,
https://www.tbsoni.com/, https://www.recorehardware.in/ and
https://amiras.in/ to Website Projects on /case-studies. Five new entries in
`app/lib/case-studies.ts`, after Chandan Omlet, same layout as the others
(hero with Visit link + real desktop/phone screens → numbered homepage
crops → about the client → related → FinalCTA). The scroll row now has 9
cards. Slugs: `tokicha`, `cafebeats`, `tbs-jewellers`, `recore-hardware`,
`amiras`; images in `public/case-studies/{slug}/` (all < 110 KB, WebP q80,
1440×900 / 520×1125 / 1440×760 crops; playwright-core + local Chrome).

- **Verified (footer credits Vrattiks), indexable with JSON-LD:** Tokicha
  ("Website by vrattiks.io"), CafeBeats and TB Soni ("Made by Vrattiks"),
  REcore ("Designed & Developed by Vrattiks"). React stated for Tokicha,
  CafeBeats and TBS Jewellers (React root read from the page); no stack
  for REcore (not identifiable).
- **Amiras is `placeholder`:** a Shopify store whose footer credits no one
  ("Copyright © 2026 by Amiras Foods"). Our role is the one `draft()` line,
  so the page is noindex/no JSON-LD until the user confirms what Vrattiks
  did. The live site also has no meta description.
- Crops left out on purpose: Amiras trending products (sale prices) and
  testimonials; Amiras "Perfect Taste" banner (its image is empty on the
  live site); Tokicha franchise band (investment/ROI figures); CafeBeats
  awards and reels (photos of people); TB Soni "Legacy" stats; REcore About
  (photo of people) and contact block. Text leaves out the sites' own
  counts and claims, prices, addresses, phones and emails.
- REcore's enquiry form fields are in `formFields` (data only; nothing
  renders it today).
- Capture gotchas: CafeBeats' hero is a crossfading slider (wait for the
  "Where Coffee Meets Rhythm" slide to settle); Amiras' banner is a Swiper
  (wait for the active slide at x=0); Tokicha's large menu photos paint
  blank if the page is scroll-walked first, so jump straight to each crop.

Verified: tsc + eslint clean; dev server, /case-studies + 5 detail pages at
1440/768/375/320 (light + dark at 1440/375, reduced motion): 200, 0px
overflow, one H1, no broken images, no console errors, no duplicate ids.

## First real testimonial on Home (2026-10-15)

- `Testimonials.tsx` placeholder replaced with a `testimonials` array. First
  entry, **user-provided, shown exactly as given**: Yogesh Shah, Anjli Mobile —
  "Increased footfall and repeat customers. Using a coupon/reward system."
- **User rule:** keep the user's wording and spelling exactly ("Anjli", not the
  case study's "Anjali"), add no extra details, no link to the case study, and
  show it **only** in the Home testimonial section — nowhere else on the site.
- **Redesigned same day** (user asked for a new design): editorial split — left-aligned
  heading in a 4/12 column, quote in Urbanist at 26/34px in the 8/12 column, a
  large typographic “ mark, a 2px gradient left edge (the section's only
  accent), name — company below. No card. Further entries stack under hairline
  dividers. Checked at 1440/375: 0px overflow.
- **Three more user-provided entries added** (same rules — verbatim, Home only):
  Snehal Modi / Grenee, Shaishan Patel / Peturn Website, Furqan Ansari /
  BTC/USD Trading Automation. The user's spellings "Profesional" and "attrect"
  are kept as given — flagged to the user, **only fix if they say so**.
- With four entries the layout became a stacked list: quotes 22/26px, one
  shared 2px gradient spine and a single “ mark for the whole list, heading
  pinned `md:sticky top-28`. Checked 1440/768/375: 0px overflow, no console errors.
- **Redesigned again as a card carousel** (user supplied a reference screenshot):
  centred eyebrow + "What our clients say" (gradient on "clients"), white quote
  cards with initials avatars, round Prev/Next arrows at the sides (md+) or under
  the row (phones), pill dots — one per scroll stop (2 on desktop with 3 cards in
  view, 4 on phones). Data stays in `Testimonials.tsx`; interactivity lives in the
  new client component `TestimonialsCarousel.tsx` (native scroll-snap, no
  autoplay/looping). The reference's subtitle and "View More Testimonials"
  button were left out — no approved copy and no testimonials page exists.
  Verified 1440/768/375: 0px overflow, arrows/dots/end states work, no errors.
- **Moved on Home** (user request): `<Testimonials />` now sits directly after
  `WhyBusinessesNeedAI` ("The Problem"), before `WhyVrattiks`.
- **Known pre-existing bug, not fixed (not asked):** `ServicesSlider` throws a
  hydration mismatch when the visitor has reduced motion on —
  `useReducedMotion()` is null on the server and true on the client, so the
  play/pause button label and icon differ. This is the dev overlay's "2 Issues".
- **Swipe removed** (user request): the testimonial row is now `overflow-hidden`
  with no scroll-snap or focusable scroll region — touch swipe, trackpad and
  shift+wheel no longer move it; only the Prev/Next arrows and dots do (verified
  at 1440 and 375 with a synthesized touch swipe).

## Testimonials redesign — featured quote + client tabs (2026-10-16)

The card carousel was rejected (user's manager): the next card was clipped
mid-sentence, the arrows sat on the cards, every card was an identical wall of
text, and reading all four needed arrow clicks.

- **Direction A (featured layout)**, chosen after auditing the neighbours:
  above is `WhyBusinessesNeedAI` (six white sticky cards), below is
  `WhyVrattiks` (light split with a pill tray on the right). A bento (B) would
  be more cards; a staggered two-column (C) would be another light split. A
  single **graphite stage** is the one idea: value contrast that neither
  neighbour has, and it costs no gradient (the heading's "clients" stays the
  only gradient). Matches `ui-ux-pro-max` ("1–2 quotes at generous scale")
  and `awesome-design` ("single large testimonial").
- Layout: heading now **left-aligned** (was centred). One `rounded-xl`
  graphite frame: client list (rail, 1/3) + quote stage (2/3) at ≥1024px; below
  that the list sits on top of the stage (2 columns 601–1023px, 1 column on
  phones). Rail caption "Select a client" names the tablist.
- **Hierarchy without changing words:** a new display-only `lead` field holds
  the exact opening words of each quote; `QuoteText` sets them as a 22/24/28px
  Urbanist first line in `n-0`, the rest at `text-body-lg` in `n-300`. The
  paragraph's textContent is unchanged (verified equal to the data). If `lead`
  stops matching the start of `quote`, the quote renders plain. Numeric claims
  ("20x", "24x7") were kept out of the leads until the client approves them.
- Data stays in the `testimonials` array in `Testimonials.tsx` (server).
  Selection lives in the new client leaf **`TestimonialTabs.tsx`** (WAI-ARIA
  tabs: roving tabindex, arrows on both axes, Home/End, selection follows
  focus). The server renders the tab labels and `figure/blockquote/figcaption`
  panels and passes them in. **All panels share one grid cell** and the closed
  ones are `invisible`, so the stage is as tall as the longest quote and
  switching never shifts the page. `TestimonialsCarousel.tsx` deleted
  (`ui/ScrollRow` untouched — `WebsiteBento` uses it).
- Focus ring is a Tailwind `outline-2 outline-brand-primary`, **not**
  `.focus-glow` — that class's unlayered `outline: none` would beat it, and its
  25% glow is invisible on graphite.
- Measure capped at `max-w-[52ch]` = 66–69 real characters per line (`ch` is
  the "0" width; 66ch measured ~79 characters).
- `scroll-mt-20` on the section: scrolled to its top at 1440, the 81px sticky
  header covered the title by 3px.
- Verified: 1440/1280/1024/901/768/601/430/375/320, light + dark: 0px
  overflow, nothing outside the viewport, no overlapping tabs, tabs ≥64px tall;
  contrast on graphite (light/dark) lead 18.0/16.2, body 9.9/9.0, company and
  caption 6.2/5.6. eslint, `tsc --noEmit`, `npm run build` clean.
- **Open:** Peturn's quote now reads "attract" though the 2026-10-15 entry above
  says "attrect" was kept — left as found. Pre-existing and not fixed: the
  `ServicesSlider` reduced-motion hydration error, and 10 of Home's 12
  `<section>`s have no `aria-labelledby`.

## Testimonials redesign — editorial stacked list (2026-10-16, later)

The client-tab selector above was rejected (user's manager): it read like a
settings screen with a lot of empty space. Replaced with an editorial layout
where **every testimonial is visible on first render** — no tabs, carousel,
arrows, rotation or controls.

- **Band: full-bleed graphite** (`ui/Section tone="dark"`). Audit: above is
  `WhyBusinessesNeedAI` (white sticky cards on paper `n-25`), below is
  `WhyVrattiks` (light split, `n-50` tray) — both light, so graphite is the
  contrast. In dark mode the band is the lifted `#211e30` against the
  `#0e0d14` page, still distinct.
- **≥1024px:** 12-col grid — heading column `lg:col-span-4`, `lg:sticky
  lg:top-28 lg:self-start` (112px, header is 81px), one empty column, list in
  `lg:col-span-7 lg:col-start-6`. The grid is the sticky column's containing
  block, so it releases exactly at the end of the list (measured: 0px past
  the list bottom, with 4 and with 10 cloned rows; no jump when the viewport
  is taller than the section). Heading 44/52px with `text-balance` (52px
  orphaned "say"); a 260px IBM Plex Sans “ in `text-brand-gradient` at 40%
  opacity under it (Urbanist's “ renders as two straight slashes).
- **<1024px:** heading on top (not sticky), quote mark hidden, rows single
  column with the index number above each quote.
- **Rows:** `<ol>` of `Reveal as="li"` (stagger `min(i,3)×0.08s`, once), each a
  `<figure>` → `<blockquote>` + `<figcaption>`, hairlines `divide-n-0/10`.
  Index "01…" generated from array order (IBM Plex Sans tabular-nums, not mono —
  the design system forbids a third face). Lead = data `lead` if it is the exact
  start of `quote`, else the first clear sentence (`. ! ?` + capital), else the
  whole quote is body. Lead 22/24/28px Urbanist semibold `n-0`; body 16/17px
  `n-300`, leading 1.7, `max-w-[52ch]`. Identity: `bg-brand-primary` monogram,
  name `n-100` semibold, company `n-400` (side by side from 601px).
- **globals.css:** `.bg-brand-graphite` now sets `--brand-gradient-text` to the
  lighter dark-theme stops (`#d3c2fa → #9d85f6`) — the light gradient's violet
  end is ~3.1:1 on graphite. Only Testimonials uses gradient text on graphite.
- `TestimonialTabs.tsx` deleted (no other users). Data untouched in
  `Testimonials.tsx`; rendered textContent verified identical to it.
- Verified: 1440/1280/1024/901/768/601/430/375/320 — 0px overflow, no element
  past the viewport edge. Contrast light/dark: lead 18.0/16.2, body 9.9/9.0,
  name 15.0/13.5, company 6.2/5.6, index 7.7/6.9. One h1, one section h2 via
  `aria-labelledby`, no duplicate ids. eslint, `tsc --noEmit`, `npm run build`
  clean. Still open (pre-existing): `ServicesSlider` reduced-motion hydration
  error — the dev overlay's "2 Issues".
- **Numeric claims awaiting client approval:** Furqan Ansari — "Saved 20x time"
  and "runs 24x7". (Snehal Modi's "cost saved in terms of labour cost" and
  Anjli's "in a few seconds" are measurable-sounding but unquantified.)
- **2026-10-16 (user request):** testimonial company label changed from
  "Anjli Mobile" to **"Anjali Mobile"** — the user's own correction, now
  matching the case study spelling. Earlier "keep Anjli" notes are superseded.

## Testimonials redesign — testimonial collage (2026-10-16, latest)

Replaces the editorial stacked list at the user's request ("my sir wants this
look"), from a reference image of a testimonial-card collage. Only the layout
language was taken: no text, photos, names, ratings or signatures. Home is the
only page that renders `Testimonials`.

- **Band:** new `Section` tone `stage`: `bg-n-100` in light mode, graphite in
  dark mode via `dark:bg-brand-graphite`. That is deliberately *not* the
  `.bg-brand-graphite` class, so the dark ramp stays in force and cards can sit
  one step lighter. Both neighbours (WhyBusinessesNeedAI above, WhyVrattiks
  below) are plain paper `n-25` sections. Rhythm stays `Section md`
  (48/56/64), not Home's hand-rolled 32/48, because a tinted band needs the
  extra air at its edges.
- **Cards:** one material for all six: `rounded-lg`, hairline `n-200` border
  (`n-300` dark), `--shadow-md`, `bg-n-0` (light) / `bg-n-200` (dark).
  Variants: overlap (80px monogram in a 6px card-coloured ring, half over the
  top edge, centred), quote-mark (120px IBM Plex “ in `text-brand-gradient` +
  graphite monogram), bubble (16px rotated-square tail; tail centre 44px =
  monogram centre 44px, so change both together), banner (full row; from
  1024px the lead gets its own 19rem column, from 1280px the identity sits
  behind a hairline), split (tinted `n-50`/`n-100` panel; a side panel from
  1024px, a footer strip below), feature (a `bg-brand-gradient-soft` frame
  holding a 112px gradient monogram disc in a card-coloured ring, with the
  name/company under it; the quote runs below; the frame grows to match its
  neighbours). The first version filled that frame with a solid gradient and
  only the initials. The user rejected it the same day ("not proper"): it
  read as an empty placeholder and was the loudest thing on the band. The
  disc's ring sits on a wrapper span, because inside `.bg-brand-gradient` the
  n-ramp resets to light values and would turn the ring white in dark mode.
- **Layout (`collage()`):** a 12-col grid (2-col from md 901px, 1-col below)
  built from row-filling chunks, so there are no holes at any count: head
  (feature 6 cols × 2 rows + overlap + bubble), then chunks 2 → 1 → 3
  (pair 5/7, banner, trio 4/4/4 from xl, 6/6/12 at lg), and a lone leftover
  after a banner widens it into a pair. 4 = head + banner; 6 = every variant
  once; 10 = head + pair + banner + trio + banner. Variants follow data
  position, so DOM order = data order. Tested with temporary data (removed)
  at 3/4/6/10 × 1440/1280/1024/901/768/601/430/375/320: 0px overflow, nothing
  past the viewport edge.
- **Content:** the data array is byte-identical to before. New optional
  `photo?: { src, alt }` field, filled for none; when set, it renders
  via `next/image` in place of the monogram/feature panel. The bold first line
  is only the data's own `lead` (exact prefix); the old "first sentence"
  regex fallback was removed so nothing is derived.
- **globals.css:** removed `.bg-brand-graphite { --brand-gradient-text }`
  (only the old graphite Testimonials used it). Added
  `:root:not([data-theme="dark"]) .tone-stage { --brand-gradient-text: … }`,
  a 35/65 lavender–violet mix → 3.5:1 on n-100 (the plain gradient's lavender
  end is 1.9:1 there).
- **Contrast (measured, both themes):** body 11.3/8.0, leads and names
  ≥11.8, company 6.3–7.6, split panel 6.9/7.2, eyebrow 4.8/5.5, monograms
  ≥5.75. All pass.
- **Deviations:** centred heading over a grid (requested; it's the only
  centred section header nearby); `Reveal` (existing client leaf) provides the
  once-only stagger, since a pure-CSS reveal can't do once-only; lead sizes
  are arbitrary px (19/22–24/24–28) like the previous version.
- Pre-existing, untouched: dev overlay "2 Issues" = `ServicesSlider`
  reduced-motion hydration mismatch + React's warning about the JSON-LD
  `<script>` in `app/page.tsx`. Home places Testimonials after
  WhyBusinessesNeedAI, not after Process as `vrattiks-architecture` §2 lists.
- **Still awaiting client approval:** Furqan Ansari "Saved 20x time" / "runs
  24x7"; Yogesh Shah "in a few seconds"; Snehal Modi "cost saved in terms of
  labour cost". Spelling to confirm: "Profesional" (Shaishan Patel's quote),
  "Grenee" (appears nowhere else on the site), "Peturn Website" (the case
  study's client is "Peturn").

### Same day, later: one card style for every testimonial (2026-10-16)

The user reviewed the six-variant collage and asked for **every card to be
the avatar-overlap card** (screenshot of the Snehal Modi card: 80px
lavender monogram in a 6px card-coloured ring half over the top edge,
centred lead + quote, name and company centred below). The other five
variants, `collage()` and the chunk tables were deleted from
`Testimonials.tsx`. The `stage` band, the `.tone-stage` gradient-ink rule and
the optional `photo` field stay.

- **Layout (`cellFor`):** from 1024px, rows of two on 7/5 spans, with the
  wider span going to the **longer quote** in each pair so both cards in a
  row match in height (strict 7/5 ↔ 5/7 alternation left a ~90px gap in the
  shorter card). Two equal columns from 901px, one column below; an odd last
  card spans the row. Tested with temporary data (removed) at 3/4/10 ×
  1440→320: 0px overflow, nothing clipped. Data verified byte-identical.
- The 2026-10-16 collage notes above (variants, chunk plan, feature card)
  describe the superseded version.
- **Later still (user request):** "all 4 cards in one line". `cellFor` and the
  7/5 spans were removed. From 1280px (`xl`) the grid has
  `min(count, 4)` equal columns (`xlCols`), so 4 cards share one row and
  more than four wrap in fours. 901–1279px is a 2×2 grid, one column below.
  Card side padding drops to 24px at `xl`. At 1440 each card is 321px wide
  and 538px tall; at 1280, 281×593. 0px overflow at 1440/1280/1024/390,
  light and dark.
- **Later still (user request: "only 4 to 5 lines"):** cards now show a
  **verbatim excerpt**: the data's `lead` in bold, then the quote's next
  whole sentences for as long as they fit in `BODY_BUDGET` = 160
  characters (the first is always kept; the cut always lands on a sentence
  end, so no ellipsis and no rewording). The full quotes are unchanged in
  the data. Shown at 1440: Yogesh 2 sentences, Snehal 1, Shaishan 1,
  Furqan 2 (still includes "Saved 20x time … 24x7"). The user delegated
  the choice ("do whatever you think is best"). Cards went from 538px to
  348px tall at 1440. Body has `text-pretty` to avoid one-word last lines.

## Testimonials copy update — four quotes rewritten (2026-10-17)

User-supplied headline + body for all four cards, used exactly as given
(third person on purpose — never convert to first person). In
`Testimonials.tsx`, `lead` = the headline and `quote` = headline + " " +
body. Names, companies, order, avatars and layout untouched; the old
"Profesional" spelling and the extra case-study sentences are gone. The
only number is Furqan's "20x" (plus "24x7"), still pending client approval.
No other file repeats this copy (no metadata, structured data or tests).

- **Visible vs stored:** the 160-character `BODY_BUDGET` excerpt rule was
  left alone, so each card now shows the headline + **only the first body
  sentence**; the rest stays in the data. Hidden on the cards: Yogesh's
  QR/WhatsApp and counter sentences, Snehal's "The result is less manual
  handling…", Shaishan's demo-dashboard sentence, and Furqan's "20x"
  sentence. Raising `BODY_BUDGET` would show them; flagged to the user
  rather than changed.
- Verified at 1440 and 390, light and dark: 0px overflow, nothing clipped;
  1440 cards all 321×319 (was 348 tall); 390 cards 266–293px tall.
  lint, tsc, build clean.

## Custom case studies — five sections collapsed into one tabbed "Project breakdown" (2026-10-17)

User brief + reference screenshot (layout language only: tab row, bold
active label with a thick underline, dot list, one primary button; its
orange/blue colours and text were not used). Applies to every
`category: "custom"` entry (Anjali Mobile, AI Lead-to-Landing-Page
Generator); Website/IoT layouts and `/case-studies` untouched.

- **Problem and objective · Approach and strategy · Solution and process ·
  Key features · Tech stack** are now ONE section (`Breakdown` in
  `CustomCaseStudy.tsx`), in the slot the first of them had. Each former
  section is a tab; its old h2 title (and the solution description) leads
  its panel as an h3. The security and quality tile lives in the Tech
  stack tab. The FlowTrace/PanelsOverview figures were never part of the
  five (they are in Visuals) and stay there.
- **Band:** the section is the page's one graphite band (`tone="dark"`), the
  band Solution used to have. Order is now white (Brief) → graphite
  (Breakdown) → white (Visuals) → paper (About) → white (Related).
- New visible h2 **"Project breakdown"** (structural label, no eyebrow).
  CTA under the panels = the existing primary ask, **"Book a Free
  Consultation" → /contact**, now exported as `primaryCta` from
  `FinalCTA.tsx` so both read one source.
- **`ui/Tabs.tsx`** (new, the only client code, reusable, no library):
  APG tabs with manual activation (arrows/Home/End move focus, Enter/Space
  activate), roving tabindex, all panels in the SSR HTML with `hidden`,
  hash deep links (`#problem #approach #solution #features #tech-stack`,
  on load + hashchange) and `replaceState` on change (no scroll). Mobile:
  the row scrolls in its own track (`.scroll-row-track` fades, snap,
  `scroll-px-10`). **Two traps fixed on the way:** revealing the tab on
  *pointer* focus scrolled the row between mousedown and mouseup and
  swallowed the click, so focus-reveal is keyboard-only (`:focus-visible`);
  and a reveal that doesn't land on a snap point is snapped back, so it
  always scrolls to the tab's own snap point.
- **Reserved height (globals.css):** from 901px `.tab-stack > [hidden]`
  panels are `display:block !important; visibility:hidden` in a shared
  grid cell. It must sit in `@layer base` — Preflight's `[hidden]{display:
  none !important}` is in that layer, and an unlayered `!important` loses
  to a layered one. Bold-width jitter is prevented by an invisible bold
  `::after` copy with `content: attr(data-label) / ""` (empty alt keeps the
  accessible name single — verified in the AX tree).
- Panel heading sits beside the content only from 1280px; below that a
  side column squeezed the content and pushed the reserved height to
  776px at 1024. Two-column step/feature grids from 901px; stack groups
  pair up when there are four. Shortest-vs-tallest gap left by the
  reservation: ≈180px at 1440, ≈250px at 901 (coupon).
- Dots are `brand-secondary` (violet, 3.1:1 on graphite — decorative);
  step numbers stay `brand-primary` as before. Old check icons became dots
  per the brief. Text and data unchanged: 100/100 and 91/91 source strings
  found verbatim in the section, none duplicated elsewhere.
- Verified: 1440/1280/1024/901/768/601/430/375/320 × light/dark × both
  pages × every tab (touch taps below 901) — 0px overflow, tabs ≥44px,
  active tab fully in its track, lowest text contrast 5.63:1 (inactive tab,
  dark theme); keyboard/hash/deep-link suite passes; CTA offset constant
  across tabs at every width ≥901; JSON-LD/noindex unchanged; lint, tsc,
  build clean.

## AI Lead-to-Landing-Page Generator removed from Case Studies (2026-10-17)

User request. The whole entry was deleted from `app/lib/case-studies.ts`
(it is in git at commit f07408c if it is ever wanted back), so it is gone
from `/case-studies`, from Home, and `/case-studies/ai-lead-to-landing-page-generator`
now 404s (`dynamicParams = false`). Anjali Mobile is the only Custom
project; the Custom section still renders well with one card. Entries
above that describe the lead generator are history only. Left in place,
now unused by any entry: the `illustration: "generated-page"` drawing and
the `sample` code block in `CustomCaseStudy.tsx` (both optional, data-driven).

## Two Rabbits Lead Generation added to Custom Projects (2026-10-17)

User request, from our own case study PDF ("Two Rabbits Lead Generation",
Vrattiks Intelligence LLP). New entry `two-rabbits-lead-generation` in
`app/lib/case-studies.ts`, after Anjali Mobile; `contentStatus: "verified"`
(every block restates the PDF). `solution` is the PDF's runtime lead flow
(6 steps, so the card reads "6 steps it runs"); the 8 delivery phases are
folded into the story, features and stack. `outcomes` empty — the PDF has
no results, only build facts. Service mapping (Lead Management, CRM) is
ours — confirm. New optional `illustration: "lead-flow"` draws the flow with
`FlowTrace` from CouponPlatformVisuals; without it the Visuals section
would have rendered empty. No client logo or screenshots added.

## Five more website case studies added (2026-10-17)

User request: add https://www.gurujitutorials.com/,
https://www.kalpatarucollection.com/, https://www.shukanvilla.com/,
https://www.bobacoffee.in/ and https://www.trinontechnology.com/ to Website
Projects. Five new entries in `app/lib/case-studies.ts`, after Amiras, same
layout and data shape as the 2026-10-15 batch. The website scroll row now
has 14 cards. Slugs: `guruji-tutorials`, `kalpataru-collection`,
`shukan-villa`, `boba-coffee`, `trinon-technology`; images in
`public/case-studies/{slug}/` (all < 101 KB, WebP q80, 1440×900 / 520×1125 /
1440×760 crops; playwright-core + local Chrome, crops located by heading
text rather than fixed offsets).

- **Verified (footer credits Vrattiks), indexable with JSON-LD:** Guruji
  ("Created by vrattiks.io"), Kalpataru ("Created by Vrattiks.io"), Shukan
  Villa ("Designed & Developed by Vrattiks"), Boba & Coffee ("Website by
  vrattiks.io"). React for all four (React fiber read from the page).
- **Trinon Technology is `placeholder`:** its footer credits no one. Our
  role is the one `draft()` line → noindex/no JSON-LD until the user
  confirms. Stack not stated (plain HTML/JS); location is "Gujarat" only.
- Shukan Villa's `clientName` is the developer, **SAI Developers**; the
  title is the project name (Auroma pattern).
- Industry links: Guruji → edtech-coaching, Shukan → real-estate, Boba →
  restaurants-food, Trinon → manufacturing; Kalpataru is "Fashion retail"
  (no page).
- Left out on purpose: every site's own counts/stats, ratings and
  testimonials (Kalpataru Google ratings and reels, Boba testimonials and
  happy-hour discounts, Trinon stats and client quote), Shukan master plan
  crop (render only), addresses, phones and emails in text. Guruji's hero
  screenshot does show its phone number on the Call button and a stock-style
  doctor photo, as on the live site.

## IoT detail page: Tech stack section removed (2026-10-17)

User request. The "Tech stack — Components, layer by layer" table is gone
from `IotCaseStudy.tsx` (the only IoT project is `/case-studies/pizza-vending-machine`).
Order is now … key features (white) → visuals (tint) …, tones still
alternate. The `stack` data stays in `case-studies.ts` (the type requires
it, and Custom pages still render theirs); the IoT bento on `/case-studies`
never showed a stack. Website and Custom layouts untouched.

## Website Projects: pinned scroll-driven row on desktop (2026-10-17)

> **Superseded** by "Website Projects pinned row v2" below (same day). Kept
> for history; the fit tiers, 1:1 speed and +16px pin offset no longer apply.

User brief. On `/case-studies` only the Website Projects section changed.
New client leaf `app/components/ui/PinnedRow.tsx` (reusable) wraps the
server-rendered cards; `WebsiteBento.tsx` now uses it instead of `ScrollRow`
(card markup, data and Draft logic untouched; `ScrollRow.tsx` untouched).

- **Pinned mode** needs all of: `(min-width:1024px) and (hover:hover) and
  (pointer:fine) and (prefers-reduced-motion:no-preference)`, cards wider than
  the content width, and the pinned block fitting under the header. Wrapper
  height = pinned block + travel; the sticky top is the real header height
  (81px) + 16px; scroll maps 1:1 to `translate3d` on the `<ul>` (passive
  listener + rAF, snapped to device pixels, `will-change` only while pinned).
  Progress hairline + "01 / 14" counter, both `aria-hidden`.
- **Fit tiers (decision made here, not in the brief):** heading + cards pin
  together when they fit (e.g. 1440×900, 1024×900, 1920×1080); when only the
  cards fit (e.g. 1280×800) the heading scrolls away normally and the cards
  pin alone, clipped at the header edge so it doesn't ghost through the
  translucent header; when not even the cards fit (e.g. 1280×720, typical
  1366×657 / 1536×730 laptop viewports, as the cards are ~600–620px tall) it
  stays the native row. Pinning a block taller than the viewport would hide
  card content.
- While pinned, the description sits beside the title (`in-data-pinned:`
  variants in WebsiteBento) to save ~45px of height. Note:
  `group-data-[pinned]/pin:` generated no CSS here; `in-data-pinned:` works.
- **Fallback** = the old ScrollRow (snap, buttons, peek) below 1024px, on
  touch, with reduced motion, without JS (server render), and when the cards
  fit (1–3 cards at desktop → static row). Modes re-evaluate on resize, media
  query change and font load.
- **Keyboard:** focusing an off-screen card scrolls the page to the matching
  position; `/case-studies#{slug}` hashes do the same.
- Verified: 1/2/3/4/6/10/14 cards (temporary `.slice()`, removed) at
  1440/1280/1024/901/768/601/430/375/320 in light + dark → 0px page overflow
  everywhere; Tab/Shift+Tab through every card with each fully visible; anchor
  `#website-projects` leaves the h2 at 173px under an 81px header; counter
  contrast 6.88:1 light / 8.00:1 dark. Lint, tsc, build clean.

## Website Projects pinned row v2: sized to fit, SCROLL_SPEED (2026-10-17, later)

User brief (replaces every earlier instruction about this section's
scrolling). Only `/case-studies` Website Projects changed. `ui/PinnedRow.tsx`
was rewritten in place (still the only implementation); `WebsiteBento.tsx`
got pinned-only classes. Card text/data, Custom/IoT, `ScrollRow.tsx`
untouched. There is still no visible Draft chip (removed 2026-10-12), so
nothing to fit for it.

- **Why v1 was replaced:** it mapped scroll 1:1 (14 cards ≈ 5.9 screens at
  800px), pinned 16px below the header, and when the block was too tall it
  pinned the cards without the heading (1280/1440×800) or not at all
  (1280×700).
- **Pin:** sticky top = real header height (81px from md up), frame has its
  own `pt-6`/`pb-6`; Section trims to `py-10` while pinned
  (`lg:has-[[data-pinned]]:py-10`) so the heading and the next section keep
  the 64px rhythm. Pin starts exactly when the frame reaches the header and
  releases the same pixel the last card's right edge reaches the content
  edge.
- **`SCROLL_SPEED = 1.4`** (top of PinnedRow; raise = shorter section).
  Wrapper height = frame height + travel / SCROLL_SPEED. 14 cards: travel
  4749px at ≥1440 wide (4214px at 1280) → 3393px of pinned scroll ≈ 4.24
  screens at 1440×800, 3.91 at 1918×868, 3.14 at 1920×1080 (3010px at 1280
  wide).
- **Fit by sizing, never cropping:** the frame is content height, capped at
  100svh − header (not a fixed 100svh: that left ~225px of empty band after
  the section at 1080). If too tall, every card's screenshot shrinks by the
  same amount (`--pin-media-h` on `[data-pin-media]`, so titles stay
  aligned); if it would keep < 60% of its height, PinnedRow sets
  `data-clamp` and the description clamps to 3 lines
  (`in-data-clamp:line-clamp-3`); under 96px of screenshot it stays native.
  Result: clamp only at 700px-tall viewports; screenshot 152px (700),
  178–202px (800), full 16:10 from 868 up. Card spacing tightened in pinned
  mode only (`py-5`, `mt-2`/`mt-3`, `pt-3`).
- **Counter** = cards fully seen ("03 / 14" at start, "14 / 14" at release);
  bar + counter `aria-hidden`.
- **Keyboard:** focusing a card always scrolls the page to the in-pin
  position that shows the whole card (also from above/below the pin, and
  rounded toward keeping it inside); `#slug` hashes do the same once on
  load.
- **Verified:** 4 widths × 5 heights (1280/1440/1918/1920 × 700/800/868/1000/
  1080), light + dark, at 0/25/50/75/100% → nothing cut, 0 overflow. 1/3/6/14
  cards (temporary `.slice()`, removed) at 1440…320, light + dark: pinned
  ≥1024 for 6/14, static/native otherwise, 0px overflow, Tab + Shift+Tab
  each card fully visible with ring. Reduced motion, touch (1366 coarse) and
  no-JS → native row. Lint, tsc, build clean.
- **Open (pre-existing, not touched per brief):** in the native ScrollRow
  (<1024px) Tab can land on a card that is mostly outside the snap scroller
  (e.g. card 3 at 768px; snap-mandatory doesn't follow focus). Dev also warns
  the first card's screenshot is the page's LCP at 1280/1440 and suggests
  `loading="eager"`.

## Website Projects pinned row: v2 brief re-checked, native-row focus fix (2026-10-20)

User re-sent the v2 brief ("replaces any earlier instruction"). Step 1
finding: `ui/PinnedRow.tsx` (v2, 2026-10-17) is the only implementation and
already meets it, so it was **not changed**. Only `ui/ScrollRow.tsx` changed.

- **Re-verified v2 against the brief:** 1280/1440/1918/1920 × 700/800/868/
  1000/1080 at 0/25/50/75/100% → heading, full cards and bar inside the
  viewport, nothing cut, 0 overflow. Pin locks at 81px (real header) and
  releases on the pixel where Trinon Technology's right edge = content edge
  (1392 at 1440, 1631 at 1918). Wheel-up tracks within 0.4px. Bar → next
  section eyebrow 138px (64 + Custom's own padding). `SCROLL_SPEED` still
  1.4 → 3393px pinned scroll for 14 cards = 4.24 screens at 1440×800, 3.91
  at 1918×868, 3.14 at 1080 tall, 4.85 at 700 tall. Description clamp is
  only used at 700px-tall viewports.
- **Fix (ScrollRow, fallback <1024px / touch / reduced motion):** with
  snap-mandatory, Chrome's own focus scroll snapped back, so every other Tab
  left the focused card outside the row (e.g. Drape Shoppe at 375, Peturn
  at 768). New `onFocus` on the scroller: one frame later, if the card isn't
  fully inside, `scrollTo` its own snap position (instant). No visual
  change; arrows, snap and peek untouched.
- **Verified:** 1/3/6/14 cards (temporary `.slice()`, removed) at 1440…320,
  light + dark → pinned ≥1024 for 6/14, static for 1/3, native below 1024;
  0px overflow; Tab + Shift+Tab: every card fully visible with ring in both
  modes. Reduced motion, touch (1366 coarse), no-JS → native row. Anchors
  `#website-projects` (h2 at 173px) and `#slug` (card fully in pin).
  Lint, tsc, build clean.
- **Still open (pre-existing, outside brief):** first card screenshot is the
  LCP at 1280/1440; dev suggests `loading="eager"` on it.

## Case Studies removed from the site (2026-10-20, later)

User request: "remove case studies page and also remove casestudies section
in home page". Confirmed via question: remove the detail pages too, and
delete all code/data/images only they used. Restore from git history
(last commit with them: 89d7608) if the section comes back.

- **Routes deleted:** `/case-studies` and `/case-studies/[slug]` (17 detail
  pages). Both now 404. Build lists 30 pages, none under /case-studies.
- **Home:** `<CaseStudies />` removed from `app/page.tsx`; Industries is now
  followed directly by Process. The empty band above "How we work" is
  Process's own sticky, vertically centred frame, not from this removal.
- **Links removed:** Header nav, Footer nav, and the "See our case studies"
  line in `CatalogueIndex` (itself unused on any page).
- **Deleted (only case studies used them):** CaseStudies, CaseStudiesIndex,
  CaseStudyBreadcrumb, CaseStudyChips, CaseStudyVisuals,
  CouponPlatformVisuals, CustomBento, CustomCaseStudy, IotBento,
  IotCaseStudy, VisualsNote, WebsiteBento, WebsiteCaseStudy, WebsiteScreens,
  IllustrativeTag, ui/PinnedRow, ui/ScrollRow (incl. today's focus fix),
  ui/Tabs; `app/lib/case-studies.ts`; `public/case-studies/` (85 files,
  4.8MB); `.scroll-row-track` and `ui/Tabs` CSS in globals.css.
- **Kept:** `docs/case-study-guides/` (writing guides), unused `ui/CountUp`.
- **Not updated (flag to user):** the `vrattiks-architecture` skill and
  `docs/VRATTIKS_Task_3_Pages_List` still list Case Studies as a required
  page and Home → Case Studies as a required link. KpiResults' comment still
  says real numbers wait for "case-study data".
- Lint, tsc, build clean; Home at 1440/768/375: 0 overflow, no
  "case stud" text or links, no console errors.

## Testimonials: designation line added (2026-10-21)

User request: add a role line to the testimonial identity block, and change
nothing else (quotes, headlines, layout, avatars, animations, other sections).

- **Data** (`app/components/Testimonials.tsx`, the only place these labels
  appear; no metadata, JSON-LD or tests repeat them): new optional
  `designation` field; `company` is unchanged. **User-provided, verbatim:**
  Yogesh Shah → "Owner"; Furqan Ansari → "Independent Trader".
  Later the same day the user supplied: Snehal Modi → "Owner"; Shaishan
  Patel → "Owner". All four cards now show three lines. Then the user
  asked to change every "Owner" to **"Owner of"** (their wording, so the
  designation and company lines read as one phrase); Furqan's "Independent
  Trader" is unchanged. The field stays
  optional, so a future entry without a role renders no empty line.
- **Caption** (inside `<figcaption>`, as separate spans): name 15px
  semibold n-900 → designation 14px n-600 (only when set) → company,
  **now 13px** n-600 (was 14px) so it is the smallest line, as the brief asked.
  No "of"/"at"/dashes/commas.
- **Alignment:** from md (901px, where cards share a row) the figcaption has
  `min-h-[84px]` (24px padding + three line boxes) with content stacked from
  the top, so names line up across cards with 2 or 3 lines. Below 901px
  the cards are single-column, so no space is reserved there.
- **Verified:** 1440/1280/1024/901/768/640/390/375/320: no line wraps or
  clips, 0px horizontal overflow, names share one y per row. Contrast of
  n-600 on the card: 7.56:1 light, 6.12:1 dark. Lint, tsc, build clean.
  The Next dev "2 Issues" badge was already there before the change, and a
  fresh load logs no console errors.

## Em dashes removed from site copy (2026-10-21)

User asked to remove "—" from the whole website. Every customer-visible em
dash in `app/` was rewritten (comma, colon, full stop, brackets); Home title
separator is now " | " to match the layout template. Privacy Policy `terms`
blocks now all use ":" (the `sep: "—"` variant is gone). Inquiry email shows
"Company: Not provided" for a blank field. Code comments and the static root
`index.html` (not part of the Next site) were left alone. **Don't write em
dashes in new copy.**

## Our Story background — built, then REMOVED (2026-10-21)

A five-elements (tattva shapes) illustration under the sticky heading plus a
faint tiled shape pattern was added to Our Story (/company), then removed at
the user's request. `OurStoryBackdrop.tsx` / `OurStoryPattern.tsx` are deleted
and `OurStory.tsx` is back to its previous state. **Don't add an Our Story
background again unless asked.**

## Images converted to AVIF (2026-10-22)

- **`next.config.ts`**: `images.formats = ["image/avif", "image/webp"]`. The
  optimizer now serves AVIF, falls back to WebP, and as a last resort JPEG
  (checked with `Accept` headers). **This is the change visitors feel:**
  served bytes went from ~6.4 MB (WebP from originals) to ~3.0 MB (AVIF), about
  53% less, summed over the variants a 1440px (1x/2x) and 390px (3x) screen request.
- **Source files**: the 20 rasters the site renders are now `.avif` in `public/`
  (same width/height, sharp `effort 7`, `chromaSubsampling 4:4:4`).
  19.22 MB → 1.48 MB on disk (−92%). Logo wordmark q65; every photo and
  illustration q70. At q65 the q90 hero renders (ServiceHero, IndustryHero) went
  slightly soft on fine texture (vest mesh, fabric print), so they were raised to q70.
  Because the optimizer re-encodes anyway, the source conversion barely changes
  what visitors download (0.8%). The gain is a smaller repo/deploy and faster first encodes.
- **Originals** backed up in `docs/image-originals/` (same subfolders) until the
  user confirms the site looks right. After that they can be deleted (they're also in git history).
- **Verified**: both versions went through the real `/_next/image` optimizer at the
  widths 1440@1x/2x and 390@3x request. Worst case (construction hero, 1200w q90):
  PSNR −0.77 dB, SSIM −0.004, mean colour shift < 0.2 ΔE. No banding in the
  service gradients even with a 2.2x contrast boost. Text on baked-in UI cards stays crisp.
- **Header logo**: deprecated `priority` (Next 16) replaced with `loading="eager"`.
  React still emits a preload link for it, so behaviour is unchanged. All other
  below-the-fold images rely on next/image's default `loading="lazy"` (confirmed in built HTML).
- **Not converted, on purpose**: `app/favicon.ico`, `app/icon.png`,
  `app/apple-icon.png`, `app/opengraph-image.png` (social platforms don't take
  AVIF), all SVGs, and the unreferenced masters `public/brand/vrattiks-icon.png`,
  `vrattiks-logo-white.png`, `vrattiks-logo.png` (the icon and OG generators
  are re-run from these), plus `public/video/hero-animation-poster.jpg` (unused).
- **Gotcha**: the dev optimizer caches by URL. After replacing an image file in
  place, delete `.next/dev/cache/images` or you'll be comparing the stale version.
- Lint clean, `tsc --noEmit` clean, `npm run build` passes (30 routes).

## Sitemap and robots.txt (2026-10-22)

- **`app/sitemap.ts`** → `/sitemap.xml`, **`app/robots.ts`** → `/robots.txt`, both
  prerendered at build. Origin comes from **`app/lib/site.ts`** (`SITE_URL` =
  `NEXT_PUBLIC_SITE_URL`, fallback `https://vrattiks.io`, trailing slash stripped).
  `.env.example` documents the variable; `.gitignore` now has `!.env.example` so
  it's tracked (the existing `.env*` rule was ignoring it).
- **24 URLs**: home (1.0, weekly), `/services` + `/industries` (0.9), `/use-cases`,
  `/company`, `/contact` (0.8), 6 service details (0.7), 11 industry details (0.6),
  `/privacy-policy` (0.3, yearly). Service/industry entries are generated from the
  `services`/`industries` arrays in `content.ts`, the same source as each route's
  `generateStaticParams`, so new slugs are listed automatically.
- `lastModified` = build time (the sitemap is static, so that's the deploy date).
- **Not listed**: case studies (removed in `073c9af`, there's no
  `app/lib/case-studies.ts`; add them back to the sitemap if the route returns),
  `/use-cases/{slug}` (not built), `_not-found`, icon/OG image routes. No page
  uses `noindex`. **When a new top-level page ships, add it to `sitemap.ts` by hand.**
- robots.txt: `Allow: /` for all agents, no disallows (`/_next/` stays crawlable
  so Google can render pages), plus the sitemap link.
- `NEXT_PUBLIC_*` is inlined at **build** time, so on Vercel it must be set before
  the build runs (changing it means redeploying).
- ~~Open: `layout.tsx` has no `metadataBase`~~ Resolved the same day, see below.
- Verified against `next start`: all 24 URLs 200, no duplicates, XML well-formed,
  correct content types; `/case-studies`, `/api`, `/use-cases/lead-management` 404.
  Lint, `tsc --noEmit`, `npm run build` clean.

## metadataBase (2026-10-22)

- `app/layout.tsx` root metadata now sets `metadataBase: new URL(SITE_URL)`
  (`SITE_URL` from `app/lib/site.ts`, same origin as the sitemap). The old comment
  saying it was intentionally omitted was replaced, since it no longer held.
- Effect: canonical, `og:url`, `og:image` and `twitter:image` render as absolute
  `https://vrattiks.io/...` URLs that match the sitemap entries exactly (home is
  `https://vrattiks.io`, no trailing slash). The build's "metadataBase is not set
  ... using http://localhost:3000" warning is gone; no built HTML contains localhost.
- Seen while checking, not changed: `og:image`/`twitter:image` only appear on the
  home page. Inner pages that define their own `openGraph`/`twitter` objects emit
  no image tag, so shared links to them have no preview image. Pre-existing, worth
  a separate fix.
- Lint, `tsc --noEmit`, `npm run build` clean.

## Social preview image on every page (2026-10-22)

- **Cause**: Next merges metadata shallowly, so a page that sets its own
  `openGraph`/`twitter` object replaces the root one, file-based
  `app/opengraph-image.png` included. Only home kept the image (same segment as the file).
- **Fix** (the shared-variable pattern from the Next docs, "Merging"):
  `ogImage` in `app/lib/site.ts` = `/opengraph-image.png`, 1200×630,
  `image/png`, alt "Vrattiks logo on a dark background". All nine page files
  (`/`, company, contact, services, industries, use-cases, privacy-policy, and the
  `services/[slug]` + `industries/[slug]` templates) add `images: [ogImage]` to
  both `openGraph` and `twitter`.
- **Twitter card** changed from `summary` to `summary_large_image` on all nine
  (it was `summary` everywhere, including home, despite the brief assuming otherwise).
- **Rule for new pages**: any page that defines `openGraph` or `twitter` must
  spread in `images: [ogImage]` too, or it loses the preview image again.
- Home's `og:image` is now the plain `https://vrattiks.io/opengraph-image.png`
  instead of the file convention's hashed `?opengraph-image.<hash>.png`. Side
  effect: if the image file is replaced, social platforms may keep the cached
  old one until re-scraped (Facebook Sharing Debugger / LinkedIn Post Inspector).
- Verified in built HTML for all 24 pages: one `og:image` + one `twitter:image`
  each, with width/height/alt/type, canonical + `og:url` absolute, no localhost.
  `/opengraph-image.png` serves 200 `image/png`, byte-identical to the source.
  Lint, `tsc --noEmit`, `npm run build` clean with zero warnings.

## Client logo wall under Testimonials — user request (2026-10-22)

- New `app/components/ClientLogos.tsx`, rendered on Home directly after
  `<Testimonials />`. Eight user-supplied logos: Peturn, Café Beats, Chandan,
  Grenee, Kevin's Kalpataru Collection, Tokicha, Shukran Villa, Bhatt Tech
  Innovations. Files in `public/images/clients/`, only trimmed and with their
  solid black/white ground keyed out. Brand colours are never changed.
- **No tiles** (user request, same day): logos sit straight on the paper
  section. Logos with black or white lettering have a second file
  (`*-on-dark.png` / `*-on-light.png`) where only that neutral ink is swapped
  (white / graphite); `src` shows in the light theme, `darkSrc` under `dark:`.
  Grenee keeps its white icon card, so one file works for both. Kevin's
  Kalpataru's small dark-red words are faint on dark; left as-is (brand colour).
- Three more added same day: Drape Shoppe (supplied white on navy `#003875`;
  its light-theme file turns the white lettering to that navy, not graphite),
  Exonic Salon, Auroma Holiday Villas, Anjali Mobile & Electronics, and a sun
  logo (`sun-logo.png`), Amiras Papad, Boba & Coffee, Trinon Technology. 16 logos.
- Boba & Coffee arrived on a black disc around a sticker-style logo whose
  letters are near-black too, so only the disc is removed (filled inward from
  one point inside it), never all black. Its white sticker outline keeps it
  readable on both themes.
- REcore Hardware logo: user sent it as a PDF that never landed on disk; a
  copy exists in the separate `D:\Recore Hardware Website` project, but
  reading outside this repo was blocked. Not added; awaiting a file here.
- **Pending:** the sun logo (yellow/orange rays, no wordmark) was supplied
  twice without a business name; the user asked to add it anyway. Its alt is
  the description "Rising sun logo". Swap in the business name when given.
- Layout: left heading beside the logos at `lg`, stacked above below. Logos
  are a wrapping flex row (4 per row from 768px, 2 below) so a short last row
  sits centred; 2 per row on mobile keeps wide logos (Bhatt Tech, Grenee) legible.
- Verified at 1440 light + dark and 390 light, no horizontal overflow; lint + tsc clean.

## Client logos become a scrolling marquee — user request (2026-10-22)

- `ClientLogos.tsx`: the visible "Our clients" eyebrow and "Businesses we've
  worked with" h2 are gone. The section is now one full-bleed row of all 16
  logos scrolling right to left, with no visible copy. The left-heading layout
  in the entry above is superseded. Nothing else on the page changed.
- An `sr-only` h2 "Our clients" stays, so the page outline and the section
  landmark keep a name. It is not visible.
- **Loop**: the list renders twice (second copy `aria-hidden`, empty alts) and
  `.marquee-track` animates `translate3d(0 → -50%)` over 70s linear (~47px/s
  at 1440). Each copy's `pr-*` equals its `gap-x-*`, so the join is seamless;
  the two copies measured equal width (3221px each at 1440).
- **CSS** lives in `globals.css` (`.marquee`, `.marquee-track`, `.marquee-list`,
  `@keyframes marquee`), unlayered on purpose so it overrides the Tailwind
  utilities on those elements. Edge fade is a `mask-image` (clamp 32–160px),
  so it works on both themes with no colour. `:hover` sets
  `animation-play-state: paused`.
- **Reduced motion**: no animation, no mask, duplicate copy hidden, single copy
  wraps as a centred static grid (max 1440, 16px gutter, 32px row gap).
- **Logo size**: every logo is exactly `h-10` (40px) below 768 and `h-12`
  (48px) from 768; width follows each file's aspect ratio. Each entry in
  `clients` now carries the file's pixel size (`w`, `h`); `<Image>` gets those
  as `width`/`height` plus a `sizes` of the rendered width. Passing the
  *display* size instead triggered Next's dev warning "width or height
  modified, but not the other" (the optimizer's rounding shifts `w-auto` by 1px).
- **Images are `loading="eager"` + `fetchPriority="low"`**: the marquee clips
  logos horizontally, so lazy ones never intersected and stayed blank until
  they scrolled in. Cost: both theme variants download (~11 extra small files).
- Verified over CDP at 1440/1280/1024/768/600/430/390/375/360/320, light + dark,
  motion on + reduced: 0px horizontal overflow everywhere, 16 logos visible,
  one uniform height, all loaded, every file served at ≥2x its rendered width,
  no visible text, hover pause measured at 0px movement. Lint, `tsc --noEmit`,
  `npm run build` clean.
- **Pre-existing, not touched**: with reduced motion on, `ServicesSlider`'s
  play/pause button throws a hydration mismatch (server renders "Pause", client
  "Start"); the JSON-LD `<script>` in `app/page.tsx` logs React's "script tag"
  dev warning. Worth a separate fix.
- **Accessibility note**: hover is the only pause control. WCAG 2.2.2 asks for
  a pause mechanism on auto-moving content over 5s that keyboard/touch users
  can reach too; reduced-motion users get the static grid. Add a pause button
  if full 2.2.2 conformance is required.

## Company hero image replaced (2026-10-22)

- `CompanyIntro` now uses `public/images/company/vrattiks-team.avif` (user-supplied
  1672x941 team photo with baked-in UI cards; sharp AVIF q70, effort 7, 4:4:4, 122 KB).
  Replaced a first 1600x900 version the same day.
- Layout: image sits beside the copy from `lg` up (grid 1fr / 1.25fr), stacked
  below it under `lg`. The box keeps the image's own 1672/941 ratio so the
  baked-in edge cards are never cropped; side-by-side waits for `lg` because at
  `md` the column is too narrow for that text to read.
- Baked-in image text includes an em dash ("new opportunities — always") and a
  "+32% Team Growth" figure; both are in the artwork, not site copy.
- Old `ai-business-intelligence.avif` is no longer referenced.
- **2026-10-23**: replaced again with a new user-supplied 1536x1024 illustration
  (renamed to `public/images/company/company-hero.avif` so Next's image cache
  can't serve the old file under the same URL; same sharp settings, 61 KB). Box ratio now 1536/1024; alt text
  updated to the new baked-in cards. The em dash / "+32%" notes above no longer apply.

## Site-wide responsive pass (2026-10-22)

Layout-only pass over every route (home, company, services + 6, industries + 11,
use-cases, contact, privacy-policy) at 1920/1440/1280/1024/901/768/601/430/390/375/320,
light + dark. No copy, colour, font face or design change. Full-page before/after
screenshots: `docs/audit/responsive/{before,after}/{page}__{width}__{theme}.jpg`
(528 each), plus viewport shots of menu/dropdown/process/slider/marquee/form in
`{before,after}/interactions/`. Findings table: `docs/audit/responsive/report.md`.

- **Before state was already clean on layout**: 0px horizontal overflow on all 528
  combinations, no clipped/overlapping text. The work was tap targets, a few
  oversized headings, and two touch/reduced-motion bugs.
- **New `touch:` variant** (globals.css, block-form `@custom-variant`):
  `@media (width < 64rem), (pointer: coarse)`. Below lg, or any coarse pointer
  (iPad landscape at 1024), targets are lifted to 44px; a mouse at >=1024 keeps
  the original tighter rhythm, so laptop/desktop renders unchanged. The short
  form `@custom-variant touch (@media a, b)` does NOT work: Tailwind splits the
  comma as a selector list and the CSS fails to parse (500 on every page).
- Tap-target techniques used, so layout does not move: inline links get vertical
  padding (`py-3`/`py-[13px]`, inline padding never changes line boxes); small
  buttons get a 44px box with negative margins equal to the growth (Process nodes:
  44px button around the unchanged 36px circle, `-my-1`; header chevrons:
  `w-11 -ml-[13px] -mr-[11px]`, same 20px footprint and icon position); lists
  that were too tight for 44px rows (footer, contact "What we build", privacy
  contents, use-case chips) switch to 44px rows under `touch:` only.
- **Bug: desktop nav dropdown did not open on touch** (iPad landscape, 1024).
  The tap's emulated mouseenter opened it and the same tap's click toggled it
  shut. Now opens on hover for `pointerType === "mouse"` only (`onPointerEnter`).
- **Bug: ServicesSlider hydration mismatch under reduced motion** (noted
  2026-10-22 above). framer's `useReducedMotion` returned the real value on the
  first client render, so the play/pause label differed from the server HTML.
  Replaced with `useSyncExternalStore` (server snapshot `false`).
- Slider segments are 44px-tall buttons whose `px-1` draws the 8px bar gap; below
  601px they take their own full-width row (each >=44px wide) with the arrows
  right-aligned beneath. At >=601px the row is as before.
- Fluid headings: page H1s `text-[clamp(30px,8vw,36px)]` below md (home hero was
  5 lines at 320); service/industry H1 `clamp(32px,10vw,40px)`; Company H1
  `lg:text-[clamp(44px,4.4vw,52px)]` (was 5 lines in its 1024 column, 52px again
  from ~1180). FinalCTA side padding `clamp(20px,6vw,32px)` below md. Section
  spacing was not converted to clamp: it already follows the 4px band steps and
  nothing was uneven, so changing it would only have moved approved layouts.
- Footer is two columns from 601px (was one column up to 900, right half empty).
- Contact form fields are 16px under `touch:` (iOS Safari zooms into <16px
  fields on focus); 15px kept for mouse at desktop.
- `/services` hero image `sizes` was `(min-width: 768px) 40vw`; between 768 and
  900 the layout is one column and the image shows at its 448px cap, so 2x phones
  got a soft 640w file. Now `(min-width: 480px) 448px, 100vw`.
- **Left as-is, on purpose**: links inside running sentences in the privacy
  policy (WCAG 2.5.8 inline exception; padding would cover adjacent lines), and
  sub-44px targets at >=1024 with a mouse (desktop layout kept identical).
- Audit tooling (scratchpad, not repo): Playwright-core 1.62.1 from
  `D:\3D-website\peturn website\node_modules` matches the installed Chromium
  1234 (the npx-cached 1.64 wants 1248). Traps: wait for hydration before
  scrolling or `whileInView` reveals passed during the scroll stay at opacity 0
  in the capture (dev server only); in Git Bash pass `MSYS_NO_PATHCONV=1` or a
  `/` argument becomes `C:/Program Files/Git/`.
- Not changed, pre-existing: the JSON-LD `<script>` in `app/page.tsx` still logs
  React's "Encountered a script tag" dev warning.
- Lint, `tsc --noEmit`, `npm run build` clean.

## Header nav links nudged right (2026-10-22)

User request: desktop nav links (Home, Company, Services, Industries, Contact)
sit about 32px further right, closer to the theme toggle and CTA. Logo, toggle,
button and mobile menu untouched.

- **How:** `lg:ml-16` on the desktop `<nav>` in `Header.tsx`. Under the bar's
  `justify-between`, a 64px left margin takes 64px out of the free space that the
  two gaps split, so the links move exactly half of it (32px) and the gap to the
  right group shrinks by 32px. Chosen over `translate-x` because it stays in
  layout: if the bar ever got tight, flex would account for it instead of
  painting the links over the toggle.
- **Measured (Playwright, light + dark, 1920/1680/1440/1366/1280/1152/1024):**
  every link +32px; logo, toggle and button at identical x; nav width unchanged
  (363px, every link 44px tall, so no wrap); header 81px; 0px horizontal
  overflow. Tightest case is 1024: 95px from Contact to the toggle (was 127px),
  159px from the logo. Mobile menu (390/768) renders identical markup.
- Lint, `tsc --noEmit`, `npm run build` clean.

## Contact form email: Gmail via Nodemailer (2026-11-06)

- `InquiryForm` now posts JSON through `lib/email.ts` (`sendLeadEmails`) to `app/api/send-email/route.ts`, which sends the owner notification (replyTo = lead) and then a confirmation to the lead (replyTo = owner) via Gmail SMTP. Templates live in `lib/email-templates.ts`; brand hex values there mirror `@theme` because email clients cannot read CSS variables.
- Env: `GMAIL_USER`, `GMAIL_APP_PASSWORD` (Google App Password), `OWNER_EMAIL` (falls back to `GMAIL_USER`). Must be set in production.
- If the owner email succeeds but the confirmation fails, the route still returns `{ ok: true }` (logged) so visitors do not resend and create duplicate leads.
- `app/contact/actions.ts` (old Resend server action) is no longer imported by anything.

## Domain + SEO/analytics wiring (2026-11-11)

- **Production domain is `https://vrattiks.io` (no www)** — the new Next.js site fully replaces the old Vite site (`E:\Vrattiks\Vrattiks`). `SITE_URL` already defaults to it, so `NEXT_PUBLIC_SITE_URL` needs no override in Vercel. `www.vrattiks.io` should be added in Vercel as a redirect to the apex.
- GA4 `G-K3JG8XP5QH` (same property as old site) loads in `app/layout.tsx` via `next/script`; override with `NEXT_PUBLIC_GA_ID`.
- Home JSON-LD: Organization (+3 co-founders, LinkedIn for Hitesh/Arpit from old site) + WebSite + FAQPage (from `faqs` exported by FAQ.tsx). `/llms.txt` route generated from content.ts.
- Old-site `/about` → `/company` (308) in next.config.ts. `/terms-of-service` ported word for word from the old site (`app/lib/termsOfService.ts`, v1.0); only change: §7.1 now points to Privacy Policy §8 (`#whatsapp-and-meta`) instead of old §4. Privacy + Terms share `components/LegalDocument.tsx`, which supports `[label](href)` and `**bold**` in strings.
- HeroParticles loop now starts after `load` + idle: mobile Lighthouse TBT ~1,400ms → ~130ms locally.

## Contact form email: Gmail replaced with Resend (2026-12-18)

- `app/api/send-email/route.ts` now sends both lead emails with the `resend` SDK (`resend.emails.send`); `nodemailer` and `@types/nodemailer` are uninstalled. Templates (`lib/email-templates.ts`), subjects, reply-to (admin email → visitor, confirmation → owner), `lib/email.ts` and `InquiryForm` are unchanged.
- Env (all required, no fallbacks): `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `OWNER_EMAIL`. A bare `RESEND_FROM_EMAIL` address is wrapped as `Vrattiks <address>`; a value with `<…>` is used as is. A missing variable logs `[send-email] Missing environment variables: …` (names only) and the visitor gets the friendly error.
- Order: admin email first. If it fails (Resend `error` or thrown network error) → logged, friendly 500. If it succeeds and the visitor confirmation fails → logged, visitor still sees success (no duplicate leads). The API key is never logged.
- Currently the local sender is `onboarding@resend.dev`, which only delivers to the Resend account's own address. Verify the vrattiks domain in Resend and point `RESEND_FROM_EMAIL` at it before visitor confirmations will reach real visitors.
- Verified locally against `next start`: submit with Work email = account email → 200, both emails accepted; visitor `@example.com` → 200, confirmation failure logged (422 validation_error); invalid key → 500 friendly error, `401 API key is invalid` logged; empty `OWNER_EMAIL` → 500 friendly error, missing-var log. Lint, `tsc --noEmit`, build clean.
- `.env.local` still has the old `GMAIL_*` lines; the user will remove them after testing. They are unused.
- Rebased onto origin/main (2026-12-18). Remote had meanwhile switched the old `app/contact/actions.ts` server action to Gmail/nodemailer (commits 0145816, 5b25839) and added `app/contact/emails.ts` templates with a logo-image header (660c944, a6430e5). Nothing imported them after the merge (`InquiryForm` uses `/api/send-email`), so both files and `nodemailer`/`@types/nodemailer` were removed; Resend via `app/api/send-email/route.ts` is the only email path. Remote's `InquiryForm` success copy ("Thank you for reaching out.") was kept. The remote's logo-image email header was not ported into `lib/email-templates.ts` (still a text wordmark).
