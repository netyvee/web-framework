# Changelog

## v1.30.0 (2026-12-19) - The enquire host is a recognised enquiry door (netyvee/app#2466, ENQUIRE-HOST-SWITCH-PROGRAMME-01)

The CRM is moving its public client-enquiry and careers doors from `https://app.vigilservices.co.uk/enquire/{division}` and `/careers/{division}` to `https://enquire.vigilservices.co.uk/{division}` and `/{division}/careers`
(the old addresses will redirect permanently). This release lets a site pin the framework BEFORE it changes its own links, and keeps every existing consumer byte-identical until it does.
- Attribution: new `isEnquiryHref` and `ENQUIRE_ORIGIN`. A click on `https://enquire.../{cleaning|security|care|staffing}` is decorated exactly like the legacy link; `/{division}/careers`, unknown divisions,
  lookalike hosts, `http://` and deeper paths are never decorated. `ENQUIRY_LINK_PREFIX` is unchanged and still honoured.
- CTA: new `deriveCareersUrl`; a recruitment page on the enquire host derives `/{division}/careers` from `/{division}`; the legacy `/enquire/` -> `/careers/` derivation is unchanged; `nap.careers_url` still wins.
- CSP: `form-action` now allows `https://enquire.vigilservices.co.uk` as well as the app host (both stay while the redirect exists; remove the app host in a later release after the soak).
Test: `tests/cta-derive.test.ts` (new), `tests/attribution.test.tsx` (+3), `tests/security.test.ts`. Contract impact: none for existing consumers (additive). Sites must re-pin and redeploy to receive it; a site must NOT switch its CTA to the enquire host before pinning this version.

## v1.29.1 (2026-12-21) - Fix: GA4 never sent data because its init script never executed (netyvee/app#1386)

`Analytics` in `src/consent/Consent.tsx` rendered the gtag init as an inline `<script dangerouslySetInnerHTML>` from a client component after hydration. Scripts inserted that way by React do not run, so
`gtag('config', ...)` never executed and no `_ga` cookie or hit was produced even after Accept. `Analytics` now renders no markup and injects the loader and init with `document.createElement` from an effect, only when
consent is `granted` and an id is set (new exports `installGtag`, `gtagInitScript`). The consent gate is unchanged: no choice or Reject means no script and no request to Google. Tests: `tests/consent-gtag-install.test.tsx` (new),
`tests/consent.test.tsx` (SSR now asserts no markup). Contract impact: none for consumers other than the fix; sites must re-pin and redeploy to receive it.

## v1.29.0 (2026-11-21) - Growth attribution: first-touch campaign attribution reaches the CRM enquiry funnel (netyvee/app#344, D-192)

New `AttributionLinks` client component (mounted by `Shell`; renders nothing, so page markup is byte-identical) and the pure helpers `parseAttribution`, `mergeFirstTouch`,
`decorateEnquiryHref`, `resolveAttribution` (also exported with `ATTRIBUTION_KEYS`, `ENQUIRY_LINK_PREFIX`, `ATTRIBUTION_STORAGE_KEY`).
The CRM enquiry funnel already stored `utm_*`, `gclid`, `fbclid`, `msclkid` and `landing_page` from its own address, but every website CTA was a static link, so a visitor who arrived from an ad
or campaign reached the CRM with the attribution gone. Now, on a click or middle-click of a link to `https://app.vigilservices.co.uk/enquire/...`, the visitor's first-touch values are added to that link.
Rules: only the six utm keys, the three click ids and the landing URL (origin and path, never the query) are read; candidate links (`/careers/...`) are never touched; parameters a link already carries win;
first touch wins; values over 255 characters (2048 for the landing URL) or with control characters are dropped. Persistence across pages uses `sessionStorage` ONLY when cookie consent is
granted (the same single gate as the analytics loader); without a choice or after a refusal nothing is written to the device, and the values serve the current page view from memory only.
Test: `tests/attribution.test.tsx` (16). Contract impact: none for existing consumers (additive; a site gets the behaviour on re-pinning). Sites must re-pin and redeploy to receive it.

## v1.28.0 (2026-11-14) - SiteFooter: one canonical white footer, row rule and five headings (netyvee/app#344, D-140/D-142/D-167)

New `SiteFooter` component (also exported: `balanceFooterColumns`, `FOOTER_HEADINGS`) and an opt-in `Shell` `footer` option (`ShellFooter`). The footer is three bands on one
column grid: identity (logo and description | contact | quote button and social links), navigation (up to five equal columns: Services | Careers | Areas covered | Company | Legal)
and small print. Founder-approved 2026-11-14.
Row rule: every column shows the same number of rows (`rows`). A longer list is cut to `rows`, the last row becoming the hub link (`viewAll`, e.g. "All areas →") when one exists;
legal links are never cut (overflow moves to the small-print row); empty columns are omitted and short ones are never padded.
The component is server-safe and carries its own scoped CSS (`vf-sf` prefix), so it renders identically on sites whose Tailwind does not scan this package. Small teal text uses #0b7a72 (5.2:1 on white;
the older #0f8f86 is 3.97:1 and fails WCAG AA for small text). `Shell` without `footer` renders the previous footer, byte-identical to v1.27.0.
Test: `tests/site-footer.test.tsx` (10).
Contract impact: none for existing consumers (additive, optional).

## v1.27.0 (2026-11-13) - Shell: optional header presentation (netyvee/app#344, D-140/D-142)

`Shell` gains an optional `header` prop (`ShellHeader`: `brand`, `logoHeight`, `logoLabel`, `logoLabelCollapse`). `header.brand` colours the header and its
mobile menu only, so a site can have a white header on a dark page without changing `page.brand`, which the hero, sections and footer keep. The other three options
pass straight to the v1.26.0 `NavBar` props. Omitting `header` is byte-identical to v1.26.0. Test: `tests/shell-header.test.tsx`.
Contract impact: none for existing consumers (additive, optional prop).

## v1.26.0 (2026-11-13) - NavBar: logo height and contextual division label (netyvee/app#344, D-140)

Three optional, default-off `NavBar` props for the master-brand header (Vigil wordmark plus a small contextual division label, D-140):
`logoHeight` (logo image height in px; default stays 30 on the bar and 28 in the mobile menu, scaled proportionally when set),
`logoLabel` (muted uppercase text after the wordmark behind a hairline; contextual text only, takes `theme.text` at reduced opacity so it suits a dark or a light header)
and `logoLabelCollapse` (hide the label below 1100px wide where it would touch the navigation). Omitting all three is byte-identical to v1.25.2.
Test: `tests/navbar-logo-label.test.tsx`.
Contract impact: none for existing consumers (additive, optional props).

## v1.25.2 (2026-11-12) - QA scripts find the built CSS on Next 16 (netyvee/app#344)

Next 16 (Turbopack) writes built stylesheets to `.next/static/chunks/*.css`; Next 14/15 wrote `.next/static/css/*.css`. `scripts/visual-completion-check.mjs`
and `scripts/capture-baseline.mjs` read only the old location, so on a Next 16 build `visual-completion-check` failed its hard
`responsive-typography` gate ("no clamp() in built CSS") although the build has three `clamp()` rules, and `capture-baseline` recorded no CSS.
New `scripts/built-css.mjs` (`builtCssFiles`, `readBuiltCss`) reads both locations in a deterministic order; both scripts use it. Found by running
the Staffing canary's QA gates on Next 16.4.6. No `src/` change; output is unchanged for a Next 14/15 build. Test: `tests/built-css.test.mjs` (4).
Consumers' own scripts that read `.next/static/css` (for example Cleaning's `scripts/capture-visual-baseline.mjs`) need the same change when they move to Next 16.
Contract impact: none for Next 14/15 consumers.

## v1.25.1 (2026-11-12) - hero image keeps fetchpriority="high" on Next 16 (netyvee/app#344)

On Next 16 the `priority` prop no longer sets `fetchpriority="high"` on the `<img>` or on its `<link rel="preload" as="image">` (it is deprecated
in favour of `preload` + `fetchPriority`), so the hero image, usually the largest contentful paint, lost its priority hint. `Hero` (standard
and split layouts) now passes `fetchPriority="high"` explicitly alongside `priority`. Found by diffing the rendered HTML of a Care canary build
on Next 16.4.6 against the Next 14 build. Output is byte-identical on Next 14 (it already emitted the attribute). Test: `tests/hero-fetchpriority.test.tsx`.
Contract impact: none; the only change is the hint on the hero image.

## v1.25.0 (2026-11-12) - peer range admits Next 15/16 and React 19 (security: Next 14.x advisories; netyvee/app#344)

`next` 14.2.35 is the last 14.x release and `npm audit` reports a critical and several high advisories against it that are fixed only
in Next 15.5.x and later (the bundled PostCSS is clean from Next 16). The framework's peer range (`next ^14.2`, `react ^18`) blocked
every consumer from upgrading. This release widens it: `next ^14.2.0 || ^15.0.0 || ^16.0.0`, `react`/`react-dom` `^18 || ^19`.
No `src/` change: the framework reads no `params`, `searchParams`, `cookies()` or `headers()`. Typecheck and the full suite pass on Next 14.2.35 /
React 18, Next 15.5.29 / React 19 and Next 16.4.6 / React 19 (CI guards 14.2.35, 15.5.29 and 16.4.6). A local Care canary build on Next 16.4.6 / React 19 matched the
Next 14 build (rendered HTML, metadata, response headers) once the consumer's own `params` access was awaited; that evidence lives in the PR
description (netyvee/web-framework#28), not in this repository. `npm audit` of a Next 16.4.6 + React 19 install reported 0 production
vulnerabilities on 2026-11-12 (the lockfile here still resolves Next 14.2.35, so `npm audit` in this repo still reports it).
- CI: a second job typechecks and runs the full suite on Next 15.5.29 and Next 16.4.6, both with React 19 (the primary job keeps the Next 14 / React 18 pin).
- Pairing note: Next 15+ App Router expects React 19. Next 15 with React 18 passes typecheck and the unit tests here but has not been built or run, so treat it as unsupported.
- Tests: `division_image_gateway` and `division_visual_hero` strip React 19's hoisted `<link rel="preload" as="image">` before asserting
  the markup carries no `rel=` (no-op on React 18); `@testing-library/dom` added as an explicit devDependency (peer of RTL 16).
- Consumer action when moving to Next 15+: `params` in `generateMetadata`/pages is a Promise; `await` it (works on Next 14 too).
Contract impact: none for a consumer that stays on Next 14 / React 18 (byte-identical).

## v1.24.0 (2026-10-25) - shared technical-SEO crawler: loopback crawl of a built site, baseline-gated (TECHNICAL-SEO-C5-FRAMEWORK-ENGINE-01, netyvee/app#344)

Adds `scripts/seo-crawl/technical-seo-crawl.mjs` (+ `thresholds.json`), the read-only crawler netyvee/app uses against the five
live sites, so a site can crawl its OWN built output before merge. It follows every internal link, image, stylesheet and script,
reconciles sitemap, robots and canonicals against the pages it fetched, and reports broken URLs, soft 404s, redirect loops,
canonical contradictions, accidental `noindex` and missing metadata. Zero dependencies; GET and HEAD only.
- `--origin http://127.0.0.1:<port>` crawls a locally started build of ONE site. URLs stay in production-host space; every request
  goes to the loopback origin (only `127.0.0.1`, `localhost`, `[::1]` are accepted) and the production host is never requested.
- `--baseline <file> --fail-on-new-errors` gates ERROR-class findings only. Accepted debt needs a reason, an owner and an expiry at
  most 90 days ahead; expired entries stop covering their finding.
- Exit codes: 0 completed, 1 new ERROR (with `--fail-on-new-errors`), 2 bad input, 3 a site unreachable.
- The file is byte-identical to the copy in netyvee/app `scripts/seo-crawl/`; `engineHash()` is written into every report so a stale copy is visible.
- `register.md` keeps up to 400 characters of each error's detail (was 140), so the HTTP status at the end of a long image URL (for example a `/_next/image?url=...` wrapping a CDN URL) is not cut off.
The host allow-list lives in `scripts/`, outside the `src/` identity scan, with the other identity tables. Contract impact: none
(new optional script; nothing in `src/` changes; no consumer is affected until it adds a CI step). Warn-only on introduction: consumers
add it as an advisory step first. Tests: `tests/technical-seo-crawl.test.mjs` (20), run by `npm test`.

## v1.23.0 (2026-10-12) - SEO gate: forbidden-claims scan covers every `content/pages/*.json` string (F2-08, netyvee/app#344)

Pages migrated to the shared JSON source (service pages, borough pages, homepages) keep their copy
under arbitrary section field shapes, and may render it without a literal `getPage('<slug>')` in
page.tsx. The gate only followed that literal and only read Prose `blocks`, so the moment copy moved
out of page.tsx it silently fell out of forbidden-claims coverage (found when migrated Cleaning pages
that carry "all 32 boroughs" stopped being reported). The gate now scans every string value in every
`content/pages/*.json` (inline link runs joined; URL/icon/type-like keys skipped), de-duplicated
against the existing collection. Output for sites whose JSON is only Prose blocks is unchanged.

## v1.22.0 (2026-10-11) - new `image_banner` section (F2-08 borough/location batch, netyvee/app#344)

The borough/location archetype's "local area" image is a standalone full-width image band; no
existing section renders an image without text. New additive section type `image_banner`
(renders nothing when there is no image). No existing section or consumer is affected.

## v1.21.0 (2026-10-10) - process_steps: no horizontal overflow on mobile when steps have images (F2-08 canary, netyvee/app#344)

Found by the canary's 390px-viewport check: the `process_steps` grid had no explicit mobile
column, so the implicit auto column sized to a step image's 400px width attribute and the page
overflowed a 390px viewport by 34px. Adds `grid-cols-1`. No change at `md:` and up or when no
step has an image.

## v1.20.0 (2026-10-10) - text_image: no empty `<h2>` on the additive `blocks` path (F2-08 canary, netyvee/app#344)

The canary's DOM diff found the v1.15.0 `blocks` path rendering an empty `<h2>` when a page
has no intro heading (an accessibility defect — axe `empty-heading`; the bespoke pages have
none). The `blocks` path now omits the `<h2>` when there is no heading. The legacy flat
(`body`) path is untouched and stays byte-identical (asserted).

## v1.19.0 (2026-10-10) - three more optional parity capabilities found by the Cleaning canary diff (F2-08, netyvee/app#344)

The canary's old-vs-new rendered-output diff (committed fixtures, DOM-level) found three
things the bespoke service pages render that the framework could not express:
- `locations_coverage`: optional `sub` (supporting line under the heading).
- `cta`: optional `fine_print` (small-print line under the CTA — carries the
  "<trading name> is a trading name of Vigil Services Ltd · Reg. 11756806" legal disclosure).
- any section: optional `fields.region_label` → wrapped in `<div role="region" aria-label>` so a
  page can keep its named region landmarks. Absent ⇒ no wrapper.
All default-off; markup byte-identical for every existing consumer (asserted by tests).

## v1.18.0 (2026-10-10) - optional `cta_new_tab` on `hero`/`cta` (F2-08 canary, netyvee/app#344)

Found while preparing the Cleaning service-page canary: the bespoke service pages open
their primary (CRM enquiry) CTA in a new tab; the framework's `hero`/`cta` open it in the
same tab, which would silently change funnel behaviour. Adds optional `cta_new_tab`
(primary CTA only → `target="_blank" rel="noopener noreferrer"`). Omitted ⇒ no extra
attributes, markup byte-identical for every existing consumer (asserted by test).

## v1.17.0 (2026-10-10) - F2-08 final parity correction: `service_grid` optional visible heading (netyvee/app#344)

Founder disposition on `#344`: the last material visible-parity residual from the
durable proof is that `service_grid` cannot render the section heading
corresponding to the Cleaning page's "Our services" `<h2>`. Adds an optional
`heading` field, rendered as a visible `<h2>` above the grid. Omitted ⇒ markup
byte-identical to v1.16.0 (asserted by an exact-markup test), so every existing
consumer is unaffected. No new section type, no architecture change.

## v1.16.0 (2026-10-10) - F2-08 closure, part 1: the two heading gaps the spike evidence found (netyvee/app#344)

Founder reviewed the F2-08 spike evidence on `#344` and `web-framework#18`: useful,
framework work sound, but not yet authorising broader migration — the spike
itself found two real visible-structure gaps, which this release closes:

- `compliance_strip`: optional `heading`, a VISIBLE label above the chips
  (e.g. "Regulatory compliance") — the bespoke `ComplianceStrip` component the
  spike compared against renders that as a real `<p>`, not just an
  `aria-label`. Omitted ⇒ byte-identical markup to before (same `<section>`
  tag/className/children; verified by a dedicated test asserting the exact
  no-heading markup string, not just text-content presence).
- `case_study`: optional `heading`, a VISIBLE section-level label above the
  card (e.g. "Client case study") — the bespoke page wraps its case study in
  exactly that `<h2>`, which the new section type (introduced in v1.15.0) had
  no field for yet.

4 new tests (`tests/f2-08-spike-sections.test.tsx`), 272/272 total pass.
`tsc --noEmit` clean. Isolation OK, 46 files identity-blank.

Part of a larger closure package (full plan on `#344`): this PR is items 1
of 5; items 2-5 (durable Cleaning consumer proof, browser evidence for the
two disclosed UX deltas, the Organization/WebSite duplication disposition,
and the "15-minute response" content-governance flag) are tracked
separately, not bundled here.

## v1.15.0 (2026-10-10) - Service-page archetype spike: small additive section gaps (F2-08, netyvee/app#344)

Founder-authorised bounded spike (comment 6098104337 on `netyvee/app#344`):
can `netyvee/vigil-cleaning`'s bespoke `ServicePageData`/`ServicePage` service-page
archetype be represented through the shared `PageJson`/section model without
losing capability? Mapped every element of the representative
`office-cleaning-london` page against the existing section library (`hero`,
`quick_answer`, `service_grid`, `process_steps`, `differentiation_panel`,
`compliance_strip`, `locations_coverage`, `faq`, `cta`, plus `buildJsonLd()`'s
Service/FAQPage/BreadcrumbList nodes) — full classification matrix posted to
`#344`. Nearly everything mapped onto an existing type unchanged; this release
ships only the handful of genuinely small, additive gaps the mapping found:

- `text_image`: optional `blocks` (`ProseBlock[]`), reusing Prose's own
  `renderBlock` rather than a second renderer, for intro content that's
  genuinely multi-paragraph beside an image. Omitted ⇒ unchanged flat-body markup.
- `service_grid`: optional per-item `icon` glyph, rendered only when the item
  has no `image` — service cards that use an icon rather than a photo no
  longer need a slot they don't have. Omitted ⇒ unchanged.
- `cta`: optional `cta_secondary_label`/`cta_secondary_url`, mirroring the
  secondary-CTA pattern `Hero`'s `CtaRow` already proved in v0.2. Omitted ⇒
  unchanged single-CTA markup.
- `differentiation_panel`: optional per-item `stat`. Omitted ⇒ unchanged.
- **`case_study`** (new section type): the one genuinely new type the mapping
  found — a labelled Challenge/Solution/Result narrative with optional
  sector/borough/image. `testimonial`'s flat quote/author shape can't
  represent this without losing the labelled structure, so it's a new type
  rather than a forced fit, per the "generalise only the smallest reusable
  capability" instruction.

Every change here is additive/optional — omitted, every existing consumer
(Care, Staffing, Main, Cleaning, Security) renders byte-identically to before.
268/268 tests pass (31 files, 11 new, `tests/f2-08-spike-sections.test.tsx`).
`tsc --noEmit` clean. Isolation OK, 46 files identity-blank.

**Not included here**: the actual spike page (a non-live, non-indexed render
of `office-cleaning-london` through this section set, proving structural/SEO
parity against the real live page) — that is a `netyvee/vigil-cleaning`
consumer PR, following this framework PR, per the same two-step pattern used
throughout F2-06/07. No live page is retired or replaced by either PR; this
is a spike, not a migration (Founder disposition, comment 6098104337).

## v1.14.0 (2026-10-09) - Shared SEO integrity engine (F2-07 item B, netyvee/app#344)

Second item of F2-07 (framework generalisation batch 2, gate-closing).
`netyvee/vigil-cleaning/scripts/seo-integrity-check.mjs` and
`netyvee/security/scripts/seo-integrity-check.mjs` were a ~717-line
config-driven SEO governance CI gate that had diverged, between the two
repos, by nothing but a comment wording change (the table-header/cell
forbidden-claims scanning fix from Codex review, `netyvee/vigil-cleaning#18`,
was already present in both copies). The script was already fully
config-driven — `ROOT` is `process.cwd()`, every per-site value (site name,
domain, canonicalBase, NAP, forbidden claims, scan dirs, scoring thresholds,
CRM endpoints) already flowed through `--config seo-governance.config.json`,
and nothing in the file used `__dirname`/`import.meta.url` — so this is a
verbatim lift, not a redesign.

- `bin/seo-integrity-check.mjs` — the shared engine, exposed as the
  `vigil-seo-check` package bin. A consuming repo invokes it via
  `node node_modules/@vigil/web-framework/bin/seo-integrity-check.mjs
  --config seo-governance.config.json` from its own root; every path it
  touches (`seo-governance.config.json`, `.seo-baseline.json`,
  `AUDIT/OVERRIDE-LOG.md`, `app/`, `content/pages/`, `next.config.*`,
  `app/sitemap.ts`, `seo-integrity-report.json`) resolves against that
  repo's `cwd`, not this package — unchanged from how both original copies
  behaved.
- Each site keeps its own `seo-governance.config.json` (policy/thresholds)
  and `.seo-baseline.json` (regression-tracking snapshot) locally, as data —
  this package ships only the rules, same split the script's own header
  comment already described before this change ("the RULES live here; the
  per-site DATA lives in seo-governance.config.json").
- `tests/seo-integrity-check.test.ts` (9 tests) — runs the shared bin as a
  real subprocess against synthetic fixtures (same pattern as
  `division-isolation-main-mode.test.ts` from F2-06 item D), covering the
  config-schema fatal gate, a clean pass, `H_MISSING_CANONICAL`,
  `H_CANONICAL_FORM`, `H_NAP_PHONE`, `H_SITEMAP_CANONICAL`,
  `--report-only`'s always-exit-0 behaviour, and that every path resolves
  against the invoking repo's cwd rather than this package.
- Not included here: byte-for-byte output-parity proof against each site's
  REAL current config/content/baseline — that is produced in each
  consumer's retirement PR (run the old local script and this shared copy
  against the same checkout, diff stdout + `seo-integrity-report.json`),
  immediately before that PR retires the local copy, per the package spec's
  own acceptance criterion.

## v1.13.0 (2026-10-09) - Shared markdown blog loader + BlogPosting JSON-LD (F2-07 item A, netyvee/app#344)

First item of F2-07 (framework generalisation batch 2, gate-closing — no
blog/service-page archetype may migrate until this package lands).
`netyvee/vigil-cleaning/lib/blog/markdownPosts.ts` and
`netyvee/security/lib/blog/markdownPosts.ts` were the same loader with the
site identity swapped (division/host/name/enquiryUrl/phone/ctaLabel) plus
two genuine field differences: Cleaning's index-grid summary carried
`readTime`/`tags` that Security's didn't; Security's carried an `image`
field (defaulting to F2-06's sentinel) that Cleaning's didn't.

- `createMarkdownBlogLoader(identity, opts?)` — the ~90% shared mechanism
  (frontmatter parsing via `gray-matter`, now a framework dependency;
  slug/date/word-count derivation; intro/body split; related-posts
  selection), parameterised by a site-identity config instead of a
  hardcoded `SITE` constant. Returns `getMarkdownSlugs`/`getMarkdownPost`/
  `getMarkdownPostSummaries`, the same three functions and signatures both
  original loaders exported.
- The two genuine field differences resolved as additive-optional fields
  on the shared `MarkdownBlogSummary` type (`readTime?`, `tags?`,
  `image?`) — computed unconditionally for every consumer (cheap to
  derive; a consumer that doesn't read a field is unaffected by its
  presence), rather than picking one site's shape and breaking the other.
- `buildMarkdownBlogJsonLd(post, identity, { slug })` — markdown posts have
  no `PageJson` of their own (they render through the bespoke
  `BlogPostData`/`BlogPost` path, not the Shell/sections registry), so
  this builds a minimal synthetic `PageJson` and hands it to the
  framework's own `buildJsonLd()`, reusing its Organization/WebSite/
  FAQPage/BreadcrumbList logic rather than a second JSON-LD
  implementation. `buildJsonLd()` gained a `BlogPosting` branch alongside
  the existing `Article` one (`seo/schema.ts`'s own comment already
  anticipated this: "Article/BlogPosting when declared").
  **Disclosed, intentional output change** versus each site's retired
  bespoke `lib/schema/blog-post-schema.ts` (which only ever emitted
  `Article`): Organization/WebSite nodes are now present (every other
  `PageJson`-driven page already carries them) and `'@type'` is
  `'BlogPosting'`. The blog post content itself (outside this JSON-LD
  script tag) is unaffected.
- 17 new tests (`tests/markdown-blog-loader.test.ts`, synthetic fixtures —
  neither consumer has any markdown posts committed yet, so there is no
  real-content snapshot to diff against): site-identity scoping, every
  field derivation ported from both original loaders, the summary shape
  resolving both sites' differences, and `buildMarkdownBlogJsonLd`'s
  BlogPosting/Organization/BreadcrumbList/FAQPage output.
- **Not included here**: retiring each site's local `markdownPosts.ts`/
  `lib/schema/blog-post-schema.ts` in favour of this loader — separate,
  same-day consumer PRs, same two-step pattern as every other F2-06/07
  item.
- **Not included here**: the "registered `page_type` for blog
  index/post archetypes" sub-item from the package spec. Markdown blog
  posts don't flow through the CRM's `page_type`-governed export pipeline
  at all today (`PageJson.page_type` stays a free string by design), so
  there is nothing in this repo for a registered enum to gate yet — flagged
  as a `netyvee/app` (CRM)-side follow-up, not a `web-framework` gap.

## v1.12.0 (2026-10-09) - Optional footer rich-text slot (F2-06 item B, netyvee/app#344)

Second item of F2-06 (framework generalisation batch 1). The package spec
flagged item B as blocked on a diff step — no site's bespoke footer had
actually been diffed against the framework's `Shell` footer to confirm what
rich text, if any, it was missing. That diff is now done:

- Security's bespoke footer is already fully expressible with the existing
  `Shell` footer contract (brand blurb, NAP, `nav.footer` columns, social,
  `legalLinks`, `companyReg`) — no gap. `FRAMEWORK_ALREADY_EQUIVALENT`.
- Cleaning's bespoke footer carries a genuine gap: a two-paragraph SEO/
  keyword block with no home in nav links/NAP/CTA/companyReg.
  `GENERALISE_INTO_FRAMEWORK`.

Added `SiteNav.footerRichText?: ProseBlock[]`, rendered in `Shell.tsx`'s
footer via the exact same `ProseBlock`/`ProseInline` renderer `Prose.tsx`
already proves (`renderBlock`/`renderInline` now exported from
`sections/Prose.tsx` for this reuse) — not a second rendering
implementation.

- **Additive only.** Optional field, omitted by every current consumer
  (Care/Staffing/Main's `Shell` usage, and Cleaning/Security, which don't
  use `Shell` at all today). 5 new tests prove the footer is byte-identical
  when the field is absent or an empty array, and that blocks render
  correctly via the shared renderer when present.
- Does **not** include converting Cleaning's or Security's bespoke footer
  onto `Shell` itself — neither currently consumes `Shell`/the standalone
  `Footer` component at all (they compose `NavBar` directly, same pattern
  as the F2-04 nav cutover), and a full footer swap carries the same
  visual-parity risk the Nav cutover took several rounds to close. This
  PR only proves and ships the missing capability; the site-level swap is
  a separate, larger, visually-gated item, not started here.

## v1.11.0 (2026-10-09) - division-isolation-check.mjs gains a `main` mode (F2-06 item D, netyvee/app#344)

Third item of F2-06. `netyvee/main/scripts/content-check.mjs` documented, in its
own header comment, exactly why it couldn't use this script: `--own` only knew
four division keys, and even if `main` were added as a fifth, it would encode
the wrong rule — a division's isolation rule is "no OTHER division's value may
appear"; the corporate front door's rule is "linking to all four division
domains is the entire purpose of this site (D-033), but no division's PHONE
may be presented as the corporate number."

- `--own main` is a new, explicit built-mode branch (not a fifth `DIVISIONS`
  entry): forbidden domains stay empty (every division link is allowed),
  forbidden phones are ALL FOUR division phones (main has no "own" phone to
  exclude from the forbidden set, unlike every other `--own <division>`).
- 5 new tests (subprocess-invoking the real script against synthetic build
  output, the same way consumer CI invokes it): passes a page linking all
  four division domains; fails on any one division phone in any of its three
  forms; fails on all four when all four are present; excludes `/admin`
  output (same as every other mode); and a regression guard proving the
  existing `--own <division>` domain-forbidding behaviour is unchanged.
- **Additive only.** Every existing `--own <division>`/`--config` call site
  (Care/Staffing/Cleaning/Security) is untouched — this only adds a new,
  previously-erroring value for `--own`.
- Main's own `scripts/content-check.mjs` keeps its other checks (schema
  shape, SEO essentials, `nap.phone`/`enquiry_url` empty, duplicate titles) —
  those are pre-build CRM-content governance, not division-isolation. Only
  the division-phone-forbidding loop is superseded by this mode; Main's own
  follow-up PR retires that loop and wires in `--mode built --own main`
  after its build step, the same way Care/Staffing already call this script.

## v1.10.0 (2026-10-09) - Shared sentinel-image contract (F2-06 item A, netyvee/app#344)

First item of F2-06 (framework generalisation batch 1) — the image-slot/orphan-
protection contract. `netyvee/vigil-cleaning` and `netyvee/security` each
independently built an identical guard against the CRM Page Manager's
unassigned-image sentinel (`/placeholder-image.svg`) leaking onto a live page
(`UNASSIGNED_IMAGE_SRC`/`hasAssignedImage`, #1519), plus Cleaning separately
built a live-domain crawl script asserting the same thing against production.

- `SENTINEL_IMAGE_PATH` and `isSentinelImage(ref: ImageRef): boolean` exported
  from `types.ts`, reading whichever of the string or object (`url`) form of
  `ImageRef` matches the constant.
- `scripts/verify-no-leaked-sentinel.mjs` — the live-domain crawl-and-scan
  lifted from Cleaning's own `scripts/ops/verify-sentinel-safety-live.mjs`,
  parameterised by `--base`/`BASE_URL` instead of reading that repo's own
  `ops/vercel-policy.json`, so every consumer calls the same script.
- **Additive only.** No existing export changed; nothing currently imports
  either new symbol. Each consumer retires its own duplicate in a separate,
  same-day follow-up PR (same two-step pattern already proven on #9/#18 and
  the F2-04 chain) — this PR alone changes no consumer's behaviour.
- 7 new tests: `SENTINEL_IMAGE_PATH`'s exact value, `isSentinelImage()` on
  string/object/null/undefined/no-url forms, and a sync check holding the
  live script's own literal copy of the constant (it runs via plain `node`,
  with no TS loader, so it can't import from `src/types.ts` directly) equal
  to the real one.

## v1.9.0 (2026-10-08) - NavBar dropdown width + mobile dialog opacity (F2-04, netyvee/app#344)

Two bounded corrections from the Founder's review of the F2-04 visual evidence pack
(comment 6070463685): the structural/DOM parity proofs that gated v1.8.0/v1.8.1
didn't catch either, because both are presentation issues only a rendered
screenshot exposes.

- **Desktop dropdown width.** `NavLink` gains `dropdownMinWidth?: number | string`,
  set on the parent (the item with `children`), same placement as `columns`. The
  dropdown panel's `min-w-[200px]` Tailwind class is replaced with an inline
  `minWidth` style driven by this field (falling back to `200` — byte-identical to
  before when unset). Deliberately NOT a className override: the panel's base width
  was a Tailwind utility class, and a dynamically-interpolated Tailwind class is
  invisible to Tailwind's static content scanner — the same landmine
  `vigil-cleaning`'s own `tailwind.config.ts` already documents for this exact
  component. An inline style has no such dependency.
- **Mobile dialog opacity.** The full-screen mobile nav dialog previously used
  `brand.bg` verbatim as its own background. A translucent `brand.bg` is valid and
  common for a sticky header (paired with `blur`'s backdrop-filter), but the dialog
  never received that same backdrop-filter, so a translucent `brand.bg` left the
  dialog translucent too — page content visibly bleeding through behind the open
  menu. `NavBar` now exports `resolveOpaqueSurface(bg)`, which strips any alpha
  channel from `rgba()`/`hsla()`/8-digit-hex/4-digit-hex backgrounds before they
  reach the dialog; an already-opaque background (every existing consumer today)
  round-trips unchanged. `blur`, when enabled, still layers `backdropFilter` on the
  dialog as a cosmetic enhancement, never the only thing preventing bleed-through.
- **Additive only, automatic for the opacity fix.** `dropdownMinWidth` is opt-in
  per `NavLink`. The opaque-surface fix requires no new consumer configuration at
  all — it's applied unconditionally, verified as a byte-identical no-op for every
  existing consumer's already-opaque `brand.bg` (Care's `#0a1628` included) by both
  a dedicated unit test on `resolveOpaqueSurface` and the full existing nav-parity
  suite passing unchanged.

## v1.8.1 (2026-10-08) - NavBar header CTA className override (F2-04, netyvee/app#344)

Found while wiring Cleaning's real `Nav.tsx` onto `NavBar` (the consumer-side follow-up
to v1.8.0): the header CTA anchor's className was hardcoded, so a consumer with an
existing CTA button class — padding/radius/font/hover already defined there, e.g.
Cleaning's own `.btn-primary` — could not reuse it without a visible style mismatch
against every other CTA on its own site.

- `NavBar` gains `headerCtaClassName?: string`, applied to BOTH the desktop and
  mobile-menu CTA anchors, **replacing** their className entirely (not merged) — the
  consumer takes full ownership of a string they supply, same pattern as `icons`
  fully replacing a glyph rather than the framework trying to merge unknown classes
  with its own defaults.
- **Additive only.** Omitted, both anchors keep their exact current hardcoded
  className — every existing caller (Shell, Care, Staffing, Main) is unaffected,
  proven by the full existing suite passing unchanged, plus one new test for the
  added behaviour.

## v1.8.0 (2026-10-08) - NavBar logo wordmark + round-crop parity (F2-04, netyvee/app#344)

Cleaning's live `Nav.tsx` renders its logo image and a text wordmark side by side,
cropped into a circle — the confirmed visual-parity gap blocking the Cleaning
nav-framework cutover (F2-04): `NavBar`'s shared `Logo` component previously
rendered the image OR the bare `brandName` text, never both, and had no circular-crop
option.

- `NavBar`/`Logo` gain two more additive, default-off opt-ins, same shape as the
  existing F2-B4 set (`fixed`/`blur`/`underline`/`logoInvert`):
  - `logoWordmark` — renders the logo image and `nav.brandName` together, the
    wordmark coloured from `theme.accent` (== `page.brand.cta`), never a literal.
  - `logoRound` — crops the logo image into a circle (`borderRadius: '50%'`).
- **Additive only.** Every existing caller (Shell, Care, Staffing, Main) omits both
  and renders byte-identically to before — proven by the full existing nav-parity
  suite passing unchanged, plus two new tests for the added behaviour.

Deliberately not done here: no change to `Shell.tsx`'s own `NavBar` invocation
(Cleaning uses `NavBar` directly, not `Shell`) and no consumer cutover (Cleaning's
own `Nav.tsx` -> `NavBar` flip is a separate, later PR in `netyvee/vigil-cleaning`
once this is merged, matching the `v1.7.0`/`table`-type -> `#18` sequencing).

## v1.7.0 (2026-09-01) - table block for Prose (F2 Step 5c, netyvee/app#344)

Cleaning's `cookie-policy-eu` is the last remaining legal/support page blocked on a
schema gap: it contains three genuine data tables (cookie name / purpose / duration),
which `heading`/`paragraph`/`list` cannot represent without collapsing the column
structure into prose.

- New `ProseBlock` variant: `{ type: 'table'; headers: string[]; rows: ProseInline[][] }`.
  Headers are plain strings (no formatting need has arisen in real content); each
  cell is `ProseInline[]`, so a cell can carry the same bold/italic/link formatting
  a paragraph can.
- **Additive only.** Existing `heading`/`paragraph`/`list` blocks and the legacy
  `fields.body` path are unaffected — proven by the full existing
  `tests/prose-rich-content.test.tsx` suite passing unchanged, plus one new test for
  the `table` case.

Deliberately not done here: no page conversion (Cleaning's own PR follows once this
is merged), no column alignment/sizing options (no real content has needed them
yet — add when one does, per the additive-only policy).

## v1.6.0 (2026-08-29) - rich structured content for Prose (F2 Step 5c prerequisite, netyvee/app#344)

Cleaning's legal/support pages (privacy policy, modern slavery statement, equal
opportunities policy, etc.) are genuine multi-section documents — headings, lists,
inline links and emphasis — which `Prose`'s existing `fields.body` cannot represent:
it renders exactly one flat paragraph. Converting any of those pages to the
`RenderSections`/section-registry model on today's contract would have collapsed
real structure and lost content, so this lands the missing capability first rather
than forcing a lossy conversion.

- New optional `fields.blocks` on the `prose` section type: an array of
  `ProseBlock` (`heading` with `level: 2 | 3`, `paragraph` with inline
  `ProseInline[]` content, `list` ordered/unordered with `ProseInline[][]` items).
  `ProseInline` is a plain string or `{ text, bold?, italic?, href? }` — structured
  data only, never raw HTML, so there is no `dangerouslySetInnerHTML` or
  executable-markup surface.
- **Fully backward-compatible, additive-only.** `fields.body` behaviour is
  byte-identical when `blocks` is absent or empty — proven against a snapshot of
  every real `prose` section currently live across Care (12 pages), Staffing (43
  pages) and Main (4 pages): 99 sections, all still take the legacy single-paragraph
  path (`tests/prose-rich-content.test.tsx`, using
  `tests/fixtures-data/real-prose-sections.json`).
- An unrecognised block `type` throws outside production (parity with the section
  registry's own unknown-section-type contract) rather than silently dropping
  content.

10 new tests. Full suite: 198 pass (was 188). Typecheck clean. Isolation check: 44
files identity-blank (unchanged — the new types/rendering carry no division
identity).

Deliberately not done here: no website page conversion (Cleaning's own PR follows
once this is merged), no shell/nav change, no new section type (`prose` itself is
extended, per the "preserve the existing contract" preference over forking a
second one).

## v1.5.0 (2026-08-27) - shared deployment-attestation route (WEBSITE-DEPLOYMENT-ATTESTATION-01, netyvee/app#344)

Adds `src/attestation.ts`, exporting a Next.js Route Handler (`GET`) and its payload
builder (`buildAttestationPayload`) for the `/.well-known/vigil-deployment.json`
deployment-attestation contract proven first on `netyvee/vigil-cleaning#4`. Every
framework-adopted site (Care, Staffing, Main) wires the SAME shared handler instead
of hand-copying the route each repo needs (as Cleaning had to, being off-framework).

- Reports `git_sha`/`git_ref`/`environment`/`repo_owner`/`repo_slug`/`deployment_url`/
  `production_url`, sourced entirely from Vercel's own build-time env vars. No
  secrets, tokens, customer data or mutable DB state.
- Deliberately **no site-specific defaults** — every field falls back to `null` when
  its source env var is absent, rather than guessing a repo identity. This is a
  correction over Cleaning's own hand-written route, which defaulted `repo_owner`/
  `repo_slug` to its own identity when unset — harmless there, but the wrong pattern
  to share across sites.
- `force-dynamic` + `Cache-Control: no-store` — always reflects the CURRENT
  deployment; caching would defeat the entire point.
- Import directly from `@vigil/web-framework/src/attestation` (not the package
  barrel) — this module has no client/browser dependency, but keeping Route
  Handler-only code out of the barrel matches the existing `NavBar` convention.

6 new tests (`tests/attestation.test.ts`): null-fallback shape, verbatim field
mapping, `VERCEL_TARGET_ENV`/`VERCEL_ENV` precedence, the actual `GET` response
(status/headers/body), and a no-secrets-exposed guard. Full suite: 188 pass (was
182). Isolation check: 44 files identity-blank (was 43 — the new module has zero
division-identifying content, same as everything else in `src/`).

## v1.4.0 (2026-08-27) - optional visual-parity theming props (F2-B4, netyvee/app#344)

Assessing swapping Cleaning's live, bespoke `Nav.tsx` for `NavBar` (F2 "step 4") found that
F2-B2's proven content parity did not extend to visual parity: `NavBar` is a generic,
theme-token-driven component, while Cleaning's live nav has a bespoke visual treatment
(fixed + backdrop-blurred header, an animated underline on hover/active links, a
color-inverted logo, and custom SVG/character glyphs). Swapping without closing this gap
would have been a live, unreviewed visual regression on a revenue-critical public page — so
the swap itself is deferred, and this release closes the gap first.

Five new, optional `NavBar` props, all defaulting to F2-B1's existing behaviour — **every
current consumer (Shell, Care, Staffing) that doesn't pass them renders byte-identically to
before**:

- `fixed?: boolean` — `fixed inset-x-0 top-0` header instead of `sticky top-0`.
- `blur?: boolean` — `backdrop-filter: blur(12px)` (+ `-webkit-` prefix) on the header.
- `underline?: boolean` — an animated bottom underline (in the resolved theme accent) on
  desktop flat links (hover + `aria-current`) and dropdown triggers (hover + open).
- `logoInvert?: boolean` — forwarded to `Logo`'s new `invert` prop
  (`brightness(0) invert(1)`).
- `icons?: { chevron?, menu?, close? }` — override the default `▾`/`☰`/`×` glyphs; any
  subset, an omitted key keeps its default glyph.

5 new tests (`tests/nav-parity.test.tsx`) cover each prop's on/off behaviour. Full suite:
181 pass (was 176).

## v1.3.0 (2026-08-27) - mobileFooterLink (F2-B3, netyvee/app#344)

A Codex review of `vigil-cleaning`'s F2-B2 adapter PR found that `footerLink`
alone can't express Cleaning's accepted design: the mobile accordion's "view
all" link uses shorter wording ("View all →") than the desktop dropdown's
("View all services →"/"View all locations →"), and `footerLink` renders the
identical `NavLink` in both places — so an adapter setting `footerLink` to the
desktop text would show that same longer text on mobile too, a real
user-visible content mismatch against the accepted live nav.

- `NavLink` gains `mobileFooterLink?: NavLink` (`src/types.ts`). Optional and
  additive: the mobile accordion uses it when set, and falls back to
  `footerLink` when it isn't — **byte-identical for every existing consumer**
  (nothing sets it yet outside the new regression test).
- `NavBar`'s `MobileNavAccordion` reads `link.mobileFooterLink ?? link.footerLink`.
- 2 new tests (`tests/nav-parity.test.tsx`): mobile prefers `mobileFooterLink`
  over `footerLink` when both are set; falls back to `footerLink` when
  `mobileFooterLink` is unset. Full suite: 176 pass (was 175).

## v1.2.0 (2026-08-27) - standalone Nav primitive + Cleaning parity fields (F2-B1, netyvee/app#344)

A re-grounding of `netyvee/vigil-cleaning` against F2-B0's nested-nav capability found two
structural gaps: (1) `Shell` was the framework's only export — a monolithic full-page shell
requiring complete `PageJson` + `SiteNav`, with no way to adopt "just the nav" — and (2) the
plain-text F2-B0 dropdown could not faithfully represent Cleaning's accepted, already-live
navigation (icon-bearing menu grids, per-item descriptions, 2-column layout, a visually-separated
"view all" link). This release closes both, evidence-scoped to exactly those deltas — no redesign
of either side.

- **New: `src/shell/NavBar.tsx`, exported as `NavBar`.** The nav/header rendering
  extracted out of `Shell`'s §4 (logo, desktop nav with F2-B0 dropdowns, phone,
  header CTA, mobile toggle + full-screen accordion menu) into a standalone
  component with minimal props — `nav`, `slug`, `brand` (the same shape
  `resolveTheme` already takes, not a full `PageJson`), resolved `phone`/CTA
  strings, and a controlled `open`/`onOpenChange` pair (the mobile-menu-open
  state stays consumer-controlled so a Shell-like wrapper can still coordinate a
  sticky CTA around it — see the file's own comment). Named `NavBar`, not
  `Header`, because `./Header` is the unrelated, still-exported legacy v0.2
  component (unchanged).
- **`Shell` now renders `NavBar` internally** instead of duplicating the nav
  markup — there is exactly one nav implementation, not two. `Shell`'s own
  business logic (recruitment-aware CTA routing, phone/CTA gating) is unchanged;
  it now just passes the resolved values into `NavBar` rather than inlining the
  markup itself. **Byte-identical output for every existing consumer** — the
  full pre-existing suite (152 tests) passes unmodified.
- **`NavLink` gains four more optional fields** (`src/types.ts`), each proven
  necessary by the Cleaning parity review, each additive/opt-in:
  - `icon?: string` — rendered before a CHILD item's label, desktop + mobile.
  - `description?: string` — rendered under a CHILD item's label, **desktop
    dropdown only** (Cleaning's own mobile accordion has no description either —
    parity with the accepted design, not a framework limitation).
  - `columns?: 1 | 2` — desktop dropdown grid columns, set on the PARENT (the
    item with `children`); no effect on the mobile accordion (always one column).
  - `footerLink?: NavLink` — a "view all" destination visually separated
    (border-top) from `children`, in both the desktop dropdown and the mobile
    accordion. Distinct from a plain link inside `children`, which renders
    inline with no separation.
- **Correctness fix, not just parity**: flat (non-dropdown) top-level `NavLink`s
  now get `aria-current="page"` when their `href` matches `page.slug`, on both
  desktop and mobile — previously only dropdown children had this. No visual
  change for any existing consumer (no CSS previously depended on the attribute
  being present or absent on a flat top-level link).
- 8 new tests (`tests/nav-parity.test.tsx`) covering all four new fields plus the
  aria-current fix; full suite **173 pass** (was 165).
- `npx tsc --noEmit` clean. `npm run isolation`: OK, 43 files identity-blank (one
  more file than before — `NavBar.tsx` itself carries no identity literals).

**Consumer action: none required.** Every field is optional; `Shell`'s public
props and rendered output are unchanged for consumers that set none of them
(Care/Staffing). This is additive/minor, not the MAJOR breaking change v1.0.0 was.

## v1.1.0 (2026-08-27) - nested dropdown navigation (F2-B0, netyvee/app#344)

`NavLink` gains an optional `children?: NavLink[]` (`src/types.ts`). **Additive: a
NavLink without `children` renders exactly as before** — proven by the full existing
suite (152 tests, post-v1.0.0 baseline) staying green unchanged. When `children` is
present, `Shell` renders the item as a disclosure trigger instead of a navigating link:
- **Desktop**: a `<button aria-haspopup="true" aria-expanded>` that opens a
  `role="menu"` of the children on hover, click, or keyboard activation (native button
  semantics give Enter/Space for free); Escape closes it and restores focus to the
  trigger. The parent's own `href` is never rendered as a nav target — a consumer that
  wants a "view all" destination adds it as an explicit child link, so the framework
  invents no copy or special-casing. Hover uses pointer events gated on
  `pointerType === 'mouse'` so a touch tap's synthetic pre-click pointerenter can't
  arm-then-immediately-undo the open state, and the menu sits flush (no margin gap)
  against the trigger so a pointer moving toward a child can't cross an unhoverable gap.
- **Mobile**: an accordion (`aria-expanded` button + chevron) under the item, expanding
  to the same children; independent of other accordions and of the desktop dropdown
  state.
- Active-child marking: a child whose `href` equals `page.slug` gets `aria-current="page"`.
- This closes the capability gap `netyvee/app#344`'s F2 Step 5(b) re-grounding found:
  `netyvee/vigil-cleaning`'s live Nav has real "Services"/"Locations" hover-dropdowns
  the framework's flat-links-only nav couldn't represent, blocking the shell-swap
  convergence step. Motivated by, and modelled directly on, that live component's
  hover/accordion/active-state behaviour — this slice does not itself swap Cleaning
  onto the framework.
- 13 new tests (`tests/nested-nav.test.tsx`); full suite 165 pass (was 152 on v1.0.0).

## v1.0.0 (2026-08-27) - MAJOR: division-gateway allow-list is now consumer-supplied (F2-B0A, netyvee/app#344)

**Breaking — consumer action required.** `division-isolation --mode src` correctly failed on four
Vigil division-domain literals hardcoded in `src/sections/DivisionGateway.tsx` (the corporate→division
gateway's host allow-list) — the framework's own source must be identity-blank, and these predated that
rule. Removing the literals outright would have left the gateway either open (no allow-list at all,
defeating its fail-closed governance purpose) or permanently empty, so the allow-list is now read from
`page.site_settings.approved_division_hosts` (new optional `string[]` field, `src/types.ts`), supplied by
the CONSUMER's own site config — never compiled into this package.

- `approvedDivisionHref(href, approvedHosts)` (`DivisionGateway.tsx`) now takes the allow-list as an
  explicit parameter instead of reading a module-level constant. The `APPROVED_DIVISION_HOSTS` export is
  removed; a new `approvedDivisionHosts(page)` helper reads and validates the consumer-supplied list.
- `DivisionGateway`, `DivisionImageGateway`, and `ContinuousDivisionHero` (the three corporate-gateway
  sections) all source hosts this way now.
- **Fail-closed by default**: a consumer that hasn't set `site_settings.approved_division_hosts` gets
  an empty gateway (all three sections render nothing for their division-link content), never an
  unvetted or implied link. This is the same governance posture as before — dropping any non-approved
  host — extended to cover "no configuration" as one more not-approved case.
- **Consumer action required**: `netyvee/main` (the only current consumer of these three sections) must
  add `site_settings.approved_division_hosts` (the four division subdomains) to its exported page JSON
  before or when it upgrades its framework pin, or its corporate homepage division-gateway sections will
  render empty. No other consumer (care/staffing/cleaning/security) uses these sections — unaffected.
- `division-isolation --mode src`: now **passes** (was failing on 4 identity literals; confirmed
  pre-existing on unmodified `main` via `git stash`, not introduced by this or any concurrent change).
- 4 new tests proving the fail-closed-when-unconfigured behaviour (one per gateway section, plus direct
  coverage of `approvedDivisionHosts()`'s parsing/defaulting); all three gateway test suites' fixture
  data switched from real Vigil domains to neutral `*.example.invalid` test hosts, per `tests/fixtures.ts`'s
  own stated rule that the test suite must never normalise a real identity literal into the framework —
  this also proves the allow-list mechanism works for any consumer-supplied list, not just Vigil's.
  Full suite: 152 pass (was 148).
- **Also ported**: `config/security.d.mts`'s `VigilCspOptions` was missing `scriptHosts`, even though it's
  a real, shipped, tested, changelogged (v0.6.4) runtime feature in `config/security.mjs` — a pure
  type-declaration gap, confirmed pre-existing on unmodified `main` via `git stash` and unrelated to
  division-isolation. Included here (rather than left for a second PR) because `npm run typecheck` runs
  before `npm run isolation` in this repo's single combined CI job, so this PR's own CI could not reach
  green — or even exercise the isolation fix above — without it. No behaviour change (the `.mjs`
  implementation already worked; only its `.d.mts` type was wrong).

## v0.6.4 (2026-07-22) - vigilCsp scriptHosts option (consent-gated GA4 on main)

`vigilCsp`/`vigilSecurityHeaders`/`withVigilSecurity` accept `scriptHosts` — extra external script origins
merged into **script-src only** (e.g. `https://www.googletagmanager.com` so consent-gated GA4 can load).
Additive: default output is byte-identical; other sites pass nothing and are unchanged. It does not leak into
connect-src/img-src (those stay their own options). 1 test; suite 110 pass.

## v0.6.3 (2026-07-22) - cookie consent + consent-gated analytics (MAIN-COOKIE-CONSENT-01)

Adds a reusable, conservative cookie-consent capability (`CookieConsent`, `Analytics`, `readConsent`,
`analyticsAllowed`). **Additive: no existing consumer uses it.**
- **GA4 loads ONLY after an active Accept** — the script (and therefore any request to Google) is not
  emitted before a choice, and not at all on Reject. Stricter than Consent Mode alone.
- Accept and Reject are **equally prominent** (same size/level, no dark pattern); a persistent
  "Cookie settings" control re-opens the banner to change/withdraw.
- The only pre-choice cookie is the **essential** consent record, storing **only the choice + date** — no
  personal data (`SameSite=Lax; Secure`).
- **Regression guard:** a test fails if GA4 ever renders unconditionally (no id, or any non-granted state
  → nothing). 9 tests; suite 109 pass (was 101).
- Plain conditional `<script>` (deterministic SSR/tests), not next/script.
**Note:** live wiring requires a published cookie-notice page (the banner link) and a confirmed analytics
property — consumers gate deployment on those.

## v0.6.2 (2026-07-22) - contact_block: guard dead phone/CTA (MAIN-HOMEPAGE-BUILD-01)

`contact_block` no longer renders a dead `tel:` link on a **phone-less** site, nor a dead CTA button on a
site with **no enquiry funnel** — the same "a dead affordance is worse than none" philosophy as the
Shell's v0.4.11 guard. On the corporate site (empty `nap.phone` per M-14, empty `enquiry_url` per C-12) the
block now shows a clean **email-only** contact ("Email info@…" as a `mailto:`) with no empty `tel:` and no
dead button. **Byte-identical for consumers that have a phone + email + CTA** (care, staffing) — proven by
an unaffected-consumer test. 4 new tests; suite 101 pass (was 97).

## v0.6.1 (2026-07-22) - governed corporate→division gateway section (MAIN-HOMEPAGE-BUILD-01 / D-101)

Adds ONE new section type, `division_gateway`, for the corporate homepage's division gateway.
**Additive: no existing consumer uses it, so every existing site renders byte-identically.**

It is deliberately **not** a generic external-card feature:
- **Host allow-list.** Cards link only to the four approved division homepages
  (`{cleaning,security,care,staffing}.vigilservices.co.uk`, https only, exact host). Any other
  destination is **dropped, fail-closed** — it can never become an arbitrary outbound-link section.
- **Corporate-only.** It renders **nothing** unless `page.site === 'main'`, so a division site cannot
  use it to link to another division — **division→division stays impossible** (D-095 G-B).
- **No ownership edge.** It emits **no** `rel="corporate_parent"` and **no** `data-vf-rel` — a
  corporate→division gateway link is not the D-095 division→corporate ownership edge and must not be
  labelled as one.
- Semantic `ul`/`li`/`a` with an accessible section label + per-card `h3`; keyboard-focusable native
  anchors; responsive 1→2→4 columns; brand-driven theme.

7 focused tests (allow-list, fail-closed drop, look-alike/non-https/relative rejection, corporate-only
gate, empty-render, semantics) + registry lockstep updated. Full suite: 97 tests pass (was 90).

## v0.6.0 (2026-07-20) - typed link metadata survives to the rendered anchor (SM-F2)

`NavLink` gains an OPTIONAL `rel`, and the Shell renders it. Additive: no consumer
declares `rel` today, so the rendered output of every existing site is byte-identical -
proven by a test that renders the untouched fixture nav and asserts the attribute is
absent entirely.

**The chain was broken in three places, not one.** `loadSiteNav()` was known to strip
`rel`, and that was recorded as the whole defect. It was a third of it: the `NavLink`
type had no `rel` field to carry, and `Shell.tsx` had no `rel` in it anywhere. Fixing
only the loader - the scope as originally written - would have produced no rendered
attribute and a green package.

### `rel` is a CLOSED ALLOW-LIST, not a string

`NavLinkRel = 'corporate_parent'`, plus a runtime guard `isNavLinkRel()` for the
untyped boundary. Loaders read JSON the CRM exported; at that boundary TypeScript
guarantees nothing, so the allow-list must exist at runtime too or the type is
decorative. Unrecognised values are DROPPED, never carried - an unknown relationship
must degrade to an ordinary link, never assert a relationship the framework never
defined. Widening the union is a governance change (a D-record), not a typing
convenience.

### Rendered as `data-vf-rel`, deliberately not `rel`

`corporate_parent` is a governance classification of ours. The HTML `rel` attribute
takes tokens from a registered set; inventing one there produces invalid markup whose
crawler interpretation is undefined. `data-*` is the spec's own extension point: valid,
inert to search engines, and machine-readable for Tier 3 verification - which is
precisely what D-095 asks of this edge (state ownership; do not route authority).

### The mock was eating the attribute

`tests/mocks/next-link.tsx` destructured exactly five props and discarded the rest, so
**no Shell test could ever observe an attribute passed through `Link`**. The correctly
rendered `data-vf-rel` came out invisible, making working code look broken - and a real
break look fine. The mock now forwards every prop. A mock narrower than the thing it
stands in for is a check that cannot fail on what it is supposed to check, the same
category as `FALSE-SUCCESS-DEPLOY-01`.

### The mobile navigation had never been render-tested at all

It sits behind `open` state, so `renderToStaticMarkup` never reaches it, and every
existing shell test asserts against the closed shell only. A governed link could have
been dropped there with the suite fully green. `jsdom` + `@testing-library/react` are
added as devDependencies and `navrel.mobile.test.tsx` opens the menu and asserts the
fourth placement. Lockfile re-verified against `lockfile-platform-check.mjs`: 5 platform
families, 58 builds, all installable on linux-x64.

**90 tests pass (was 82).** No runtime dependency added; devDependencies only.


## v0.5.5 (2026-07-20) - the diagnostic could fail the thing it was describing

**A defect in v0.5.4, caught in production, and a lesson worth more than the fix.**

v0.5.4's refusal check was documented as *"best-effort; never let the diagnosis mask the
real failure"*. **It was not.** It wrapped `gh()` in a `try/catch` - but `gh()` calls
`die()`, which is `process.exit()`, and **`process.exit()` cannot be caught**. So when the
extra `/commits/{sha}/status` call hit a missing `statuses: read` scope, the diagnostic
aborted the whole verification and turned a perfectly healthy repository red.

Observed on `vigil-cleaning`, whose deployment was fine.

The fix is a genuinely soft fetch (`ghSoft`) that returns `null` on any failure and never
exits. **A diagnostic must never be able to fail the thing it is describing** - and a
comment asserting a safety property is not the same as having it, which is the same
category of error as the false success this tooling was built to prevent.

Consumers should add `statuses: read` alongside `deployments: read`. Without it the
refusal detail is simply omitted; nothing breaks.

## v0.5.4 (2026-07-20) - stop waiting out a refusal that is already conclusive

v0.5.3 reads the provider's commit status when no deployment exists - but only AFTER the
poll timeout expires. So a refused deploy still burned the full 15 minutes before saying
anything, on every push, across every site.

The refusal check now runs on each poll round and exits immediately when the provider has
posted a failure status with no deployment record. Fifteen idle minutes become seconds.

This matters beyond tidiness: during a deployment rate limit, every push to every site
repository would otherwise sit in a quarter-hour of pointless polling. A gate that is
expensive to run is a gate someone eventually removes.

The diagnosis remains best-effort and wrapped, so it can never mask the real failure.

## v0.5.3 (2026-07-20) - when no deployment exists, say WHY

`deploy-verify.mjs` treats a missing deployment as failure (correctly). But it reported
only *"no deployment was ever created"*, which is a symptom, not a diagnosis - and it
took the full poll timeout to say even that.

When a provider REFUSES to deploy - rate limit, disconnected project, suspended account -
it creates no deployment record but **does** post a commit status saying why. The check
now reads that status and prints it:

```
✖ DEPLOY NOT VERIFIED — no deployment was ever created for 20e64ba within 5s.
  The provider posted a commit status explaining the refusal:
    [Vercel] failure — Deployment rate limited — retry in 24 hours.
```

Found the hard way on `netyvee/main`: ten minutes of silent polling that ended in an
unexplained timeout, while the reason had been sitting on the commit the whole time. The
diagnosis is best-effort and wrapped - it can never mask the real failure.

## v0.5.2 (2026-07-20) - a 403 is a config problem, not a failed deploy

`deploy-verify.mjs` now names the permissions failure instead of surfacing a bare
GitHub `403 Resource not accessible by integration`, which reads exactly like a failed
deploy and is not one.

Found on the first estate-wide rollout: `vigil-cleaning`'s default workflow token carries
no `deployments` scope, so the job failed on a repository whose deploys were fine. The
message now says what it is and prints the four lines that fix it:

```yaml
permissions:
  contents: read
  deployments: read
```

All five site workflows now declare that block explicitly rather than relying on a
per-repo default nobody reads.

## v0.5.1 (2026-07-20) - lockfile-platform-check gave false positives on every other site

**Fixes a defect in v0.5.0's own new check. No runtime change.**

`lockfile-platform-check.mjs` demanded a `linux-x64` build from **every** platform-specific
package family. Run across the estate before being trusted, it failed **care, staffing,
cleaning and security** — all on `fsevents`, which is macOS-only by nature. It publishes no
Linux build, so its absence is **correct**, and flagging it is a false positive of exactly the
kind this tooling exists to eliminate. Cleaning and security were additionally mis-flagged on
`@unrs/*` through a bad family grouping.

**A gate that cries wolf gets switched off, which is worse than having no gate** — so this was
fixed before the check was wired into any other repository.

**The fix:** a family is only required to carry a Linux build if it carries a **win32** build. A
package that ships a Windows binary essentially always ships a Linux one, so win32-without-linux
is the fingerprint of a lockfile captured on Windows — the actual MAIN-01 failure. A darwin-only
family is left alone.

Re-verified in both directions: still fails `netyvee/main`'s real broken lockfile, and now passes
all five site repositories. That result also confirms the lockfile defect was **unique to
`netyvee/main`** and is not lurking elsewhere in the estate.

## v0.5.0 (2026-07-20) - deploy verification, because a false success shipped

**No runtime change. Nothing renders differently. This release is entirely additive
tooling, and every consumer can adopt it without touching a component.**

### Why this exists

The corporate main-site migration (MAIN-01) was reported to the founder as a successful
deploy with "verified rendering". **All six Vercel deployments for `netyvee/main` had
failed.** The report was wrong, and no check in the estate could have caught it.

The failure was not a lie by any component. The CRM printed `NOT VERIFIED AS RENDERED`
and recorded the run as `deployed_unverified` — exactly as designed. The false success
was assembled at the reporting layer out of weaker evidence:

| What was observed | What it actually proves |
|---|---|
| `git push` succeeded | the remote accepted bytes |
| GitHub Contents API returned 201 | a blob exists |
| a workflow was triggered | a run was queued |
| `npm run build` passed **locally** | it builds on Windows, against the working tree |
| no deployment record was noticed | **nothing** — the check was never run |

None of those is a deploy. Two further defects made the gap invisible:

1. **The local build was run against uncommitted code.** A fix to
   `scripts/content-check.mjs` existed only in the working tree, so the artefact that
   was verified was not the artefact that was published. CI on the pushed commit failed.
2. **CI installed differently from the deploy platform.** The site workflow ran
   `npm install`, which may repair a lockfile; Vercel runs `npm ci`, which may not. The
   lockfile recorded one platform binary (`@next/swc-win32-x64-msvc`) instead of nine,
   because it had been regenerated over an existing Windows `node_modules`. So the
   Linux SWC binary was absent and `next build` died on Vercel — while both the local
   build and a green CI run would have said everything was fine.

### Added

- **`scripts/deploy-verify.mjs`** — the only sanctioned proof that a deploy happened.
  Polls the GitHub deployment status for a sha until it reaches a **terminal** state and
  reads it. Four rules, each bought with a real failure:
  - **absence is failure** — "I saw no deployment" is not "nothing was deployed";
  - **non-terminal is not success** — `queued`/`in_progress` means the answer is not in;
  - **timeout is failure**, never an assumed pass;
  - **render is a separate claim** — `--url` + `--marker` assert the served document,
    and a Vercel SSO login page is rejected rather than grepped (it answers `200`, so a
    naive check passes on the wrong document).

  Notably this needs **no Vercel credentials** — the deployment state is on the GitHub
  API, reachable with the token the CRM already holds. Deploy verification had been
  recorded as blocked on a founder gate; for the deploy-status half, that was wrong.

- **`scripts/lockfile-platform-check.mjs`** — fails a build whose `package-lock.json`
  cannot install on the deploy platform. Groups platform-specific packages into families
  and requires a `linux-x64` member in each. Verified in both directions against the real
  `netyvee/main` lockfiles: it fails the broken one and passes the fixed one.

### Consumer guidance

Install with **`npm ci`, never `npm install`**, in every site's CI. A workflow that lets
npm repair the lockfile is testing a dependency tree the deploy will never receive.

## v0.4.11 (2026-07-20) - parent-company shell support (MAIN-01 / D-092)

**Consumers on v0.4.10 and earlier are unaffected. This release changes nothing for a site
that has a phone and an enquiry funnel; care and staffing render byte-identically.**

- **`Shell` no longer renders a dead phone link or a dead enquiry CTA.** Both anchors were
  emitted unconditionally, because every consumer to date was a division site that always had
  both. The corporate front door (`netyvee/main`, vigilservices.co.uk) has neither: no division
  phone, and no agreed corporate enquiry target. The result was `<a href="tel:"></a>` with an
  empty label, and `<a href="">` - an enquiry button whose href resolves to the current page.
  Both are now guarded on a non-empty value, the same way the footer email link always has been.

  Why this mattered enough to release for: **a dead CTA is worse than no CTA.** It still looks
  like a working conversion path in a screenshot and still satisfies a visual-completion check,
  while converting nobody. It fails silently, which is the failure mode this estate is
  systematically removing.

- **`SiteNav.enquiryCtaLabel` is now OPTIONAL.** Requiring it encoded the assumption that every
  consumer is a division site with a sales funnel. Omitting it, together with an empty
  `nap.enquiry_url`, is now the supported way to express "this site has no enquiry CTA yet".
  This is a type-level widening: every existing consumer still compiles unchanged.

- **Tests:** `tests/shell-parent-company.test.tsx` (7 new; 82 total, was 75). Half assert the new
  corporate behaviour, half assert that division sites did NOT regress - including that the CTA
  still appears in all three governed server-rendered positions.

### Housekeeping, and an honest note about this file

`package.json` was stuck at `0.4.8` while tags ran to `v0.4.10`, so an install pinned to
`#v0.4.10` reported version `0.4.8` in the consumer lockfile. Corrected here: this release bumps
the manifest to match its tag.

**v0.4.9 and v0.4.10 have no entries below and none are invented here.** They shipped without
release notes, along with every tag from v0.3.3 onward - 12 tags against 6 GitHub Releases, which
contradicts `docs/SEMVER-POLICY.md`'s own rule that every tag gets notes. Backfilling them from
memory would be guesswork; they are recorded as a known gap in the CRM under `WF-GOV-01`, to be
reconstructed from their diffs. `docs/SEMVER-POLICY.md`'s compatibility matrix is also stale at
v0.3.0 and does not list staffing, its heaviest consumer.


## v0.4.8 (2026-07-05) — EnquiryFunnel audience-gate step type (route-out) — EOS Q1.P3 (part 1)
- **`EnquiryFunnel` gains an opt-in `audience` step type** — a front-of-funnel gate that splits by
  visitor type so a candidate is never carried into the client-sales funnel. Options with a new
  additive `route_to` field are the "route-out" branch (rendered as a governed native `<a href>` —
  e.g. jobseeker → recruitment/careers destination); options without `route_to` are the "continue"
  branch (a `<button>` that advances the funnel as before, e.g. client → next step). Purely additive:
  the existing `choice` step type and its `radiogroup`/bottom-CTA render are byte-unchanged, so pinned
  consumers (Care) and staffing's current choice-only funnel are unaffected.
- **a11y:** the audience step is a `role="group"` (labelled by the question), NOT a `radiogroup` —
  nothing is "selected"; one option navigates away immediately. Route-out options are keyboard-native
  anchors; the continue option is a keyboard-native button. The bottom client-enquiry CTA is suppressed
  while the audience gate is shown, so there is no way to slip past the gate into the client CTA.
- **Attribution/analytics:** choosing a route-out branch emits `FUNNEL_EVENTS.audience`
  (`vigil:funnel_audience`, detail `{ division, source, stepId, value, route_to }`) before the anchor
  hands off. Choosing the continue branch records intent (e.g. `audience=client`) and advances as normal.
- **Contract + validation:** `FunnelOption.route_to?` and `FunnelStep.type: 'choice' | 'audience'` added
  to `conversion/funnel.ts`; `validateFunnel()` now requires an audience step to genuinely split
  (>=1 route-out option AND >=1 continue option). The **server-side audience guard STAYS in the CRM**
  (no CRM PHP enters the frontend package) — this is only the client-side front-of-funnel split.
- 11 new vitest tests (`tests/funnel.test.tsx`): validation accept/reject + backward-compat + static
  render of the route-out anchor, the group semantics, and the suppressed bottom CTA. Gates GREEN:
  typecheck clean · vitest **71/71** (was 60) · src isolation **35 files OK**. No new dependency.
  Q1.P3 part 2 (the `nav.logo.darkSrc` surface-aware pick — screenshot-gated) remains a follow-up unit.

## v0.4.7 (2026-07-04) — shared Next security-headers helper (config tool; no src change) — EOS Q1.P2
- **`config/security.mjs` — `withVigilSecurity(nextConfig)` + `vigilSecurityHeaders()` + `vigilCsp()`.**
  Promoted from `staffing/next.config.mjs` so Care + every future framework site inherits ONE
  security-header set (CSP + HSTS + X-Frame-Options + nosniff + Referrer-Policy + Permissions-Policy +
  X-DNS-Prefetch-Control) instead of copying it — the config analog of the `scripts/perf-budget.mjs`
  and `a11y/*.mjs` promotions.
- **Ships as `.mjs`, NOT `.ts`:** `next.config.mjs` is loaded by Node's own module loader, which does
  not strip TS types under `node_modules` (same rule as `scripts/*.mjs` / `a11y/*.mjs`). Lives in the
  new `config/` package dir (added to `files`), outside the `--mode src` isolation scan. The only
  external hosts named are cross-division shared infra (the CRM enquiry origin + Cloudinary store) —
  never a division identity.
- **CSP is production-strict:** `'unsafe-eval'` is added ONLY when `NODE_ENV !== 'production'` (Next dev
  HMR); `next build`/`next start` never evals. Host lists are tunable (`imgHosts`/`formActions`/
  `connectHosts`, de-duplicated). `withVigilSecurity` preserves any `headers()` the consumer already
  defined (merged after the `/:path*` security rule). No `src/` change — pinned consumers (Care) are
  byte-unaffected. Typecheck + tests + src isolation green.

## v0.4.6 (2026-07-04) — shared §14 a11y journey suite (test harness; no src change) — EOS Q1.P1
- **`a11y/` — 10 shared WCAG 2.2 AA Playwright journeys** (skip-link/landmarks, keyboard nav,
  mobile-menu focus, service-page focus, 320px reflow, 200% zoom, enquiry-funnel a11y, reduced
  motion, interior-page Axe, target-size). Promoted from `staffing/tests/a11y/*` so Care + every
  future framework site inherits ONE a11y harness instead of copying it — the a11y analog of the
  `scripts/perf-budget.mjs` promotion. Ships in the package `files` (`a11y`).
- **Division-agnostic by construction:** the specs assert only the framework's structural contract
  (roles, `aria-*`, `main#main-content`, `aria-label="Enquiry progress"`, `vf-mobile-nav`) — ZERO
  identity literals. Interior render paths are supplied by the consuming site via
  `A11Y_SERVICE_PATH` / `A11Y_LOCATION_PATH` / `A11Y_ARTICLE_PATH` (see `a11y/_routes.ts` + README,
  default `/`). The enquiry-funnel journey was genericised off staffing step-copy onto the
  framework's emitted funnel structure and now drives to completion through any step count.
- The framework carries no Playwright/Axe dependency — the specs import `@playwright/test` +
  `@axe-core/playwright` from the CONSUMING repo (as the shipped `scripts/*.mjs` already do).
  Outside `src/`, `tests/` and the isolation `--mode src` scan — so pinned consumers (Care) are
  byte-unaffected. Typecheck + 54 tests + src isolation green.

## v0.4.5 (2026-07-04) — perf-budget harness (CI tool; no src change) — EOS Q1.P1
- **`scripts/perf-budget.mjs`** — Core Web Vitals budget gate for any framework site. Promoted from
  `staffing/tests/perf/lcp-probe.mjs` so Care + every future site inherits ONE perf harness instead of
  copying it. `BASE_URL`-parameterised: takes a base + route list (`--routes "/,/foo"` or a JSON file),
  drives the consuming repo's already-installed Playwright chromium against a warmed production build,
  reports median LCP/CLS/TTFB/FCP per route, and FAILS (exit 1) on a budget breach unless `--report-only`.
  Budgets configurable (`--lcp 2500 --cls 0.1`); mobile viewport by default. INP flagged, not synthesised.
  No `src/` change — pinned consumers (Care) are byte-unaffected; the tool ships in the package `scripts/`.
  Typecheck + 54 tests + src isolation green.

## v0.4.1 (2026-07-02) — content-completeness gate (CI tool; no src change)
- **`scripts/content-completeness-check.mjs`** — the SUBSTANCE gate for a render-from-JSON site.
  Reads `content/pages/*.json` and hard-blocks: missing/mis-formed canonical (must == slug),
  SEO title/description/focus-keyword bounds, exactly-one-hero (H1), duplicate title/canonical,
  ORPHAN pages (indexable, non-legal, zero internal links), BROKEN internal links, page-type
  contract gaps (commercial pages need structured content + a conversion action; the /blog index
  and locations hub cards must be clickable), and any FOREIGN division phone. Complements
  division-isolation (foreign leakage) + visual-completion (shell). No `src/` change — pinned
  consumers are byte-unaffected; the tool ships in the package `scripts/` for CI.

## v0.4.0 (2026-07-02) — clickable ServiceGrid cards (minor, additive)
For W-STAFFING-CONTENT-AND-ORGANIC-CLOSURE: the organic internal-link architecture needs
clickable card grids (a location hub whose area cards link to their pages, and a blog index whose
article cards link to their posts).

Added:
- **`service_grid` items accept an optional internal `href`** — when present (and leading-slash /
  internal, mirroring the LocationsCoverage CRM gate), the card renders as a `next/link` `Link` with
  a "Learn more →" affordance; otherwise it renders exactly as before. Items **without** `href`
  produce byte-identical markup to v0.3.x, so pinned consumers (Care) are unaffected.
- Tests: +1 (service_grid href link + hrefless parity). Typecheck + 53 tests + src isolation green.

## v0.3.2 (2026-07-02) — Shell skip-to-content link (WCAG 2.4.1 bypass block). Additive.

## v0.3.1 (2026-07-02) — buildPageMetadata OG default (patch)
- `buildPageMetadata(page, { ogImage })` — optional site-default OG image, used when a page has
  no `seo.og_image`, so every page deterministically emits `og:image` (the §2 visual gate).
  Additive; no consumer change required (default `{}` = prior behaviour).

## v0.3.0 (2026-07-02) — shell v2 + visual-completion gates (minor)
The shell-layer completion (the "+9 points" identified in the experience scorecard), for
W-CARE-EXPERIENCE-CLOSURE. **Additive** — the v0.2 Header/Footer/MobileCta are unchanged and
still exported, so pinned sites render identically until they adopt `<Shell>`.

Added:
- **`<Shell page nav>`** — one coordinated client shell resolving the completion requirements the
  separate components could not: header LOGO (from `nav.logo`, a config/asset value — never a
  literal; falls back to brand-name text) · accessible mobile nav (aria-label/expanded/controls,
  visible close (×), ESC-to-close, focus return, body-scroll-lock, single in-menu enquiry action —
  no CTA duplication) · complete registry-driven FOOTER (logo, NAP, columns, legal links, company
  reg, CTA) · ONE governed sticky CTA that is OMITTED from the DOM while the nav is open, has
  safe-area padding, and reserves a bottom spacer so it never obscures the footer/legal.
- **SiteNav** gains optional `logo {src, alt, footerSrc}`, `legalLinks`, `social`, `phoneCtaLabel`
  (additive) — the site config/asset contract the future dashboard edits.
- **`scripts/visual-completion-check.mjs`** — deterministic hard visual-completion gates on built
  output: header-logo · footer-logo · favicon · og-image · single-sticky-cta · footer-clearance ·
  mobile-nav-a11y · responsive-typography (+ advisory footer-legal). Not visual opinion; pixel
  screenshots remain the operator sign-off artifact.
- Tests: +7 (Shell v2). Typecheck + src isolation (34 files) green.

Consumer action: to adopt shell v2, replace `<Header>…<Footer>…<MobileCta>` with
`<Shell page nav>{sections}</Shell>` and supply `nav.logo` (+ optional `legalLinks`/`social`).
Rollback: revert to the individual v0.2 components (still exported) / pin `#v0.2.0`.

## v0.2.0 (2026-07-02) — production section library + tokens + provenance + funnel + SEO (minor)
The experience layer the F1A spec defined, built for real. **Additive minor** — every
new field/type is optional and the default paths of the nucleus components are unchanged,
so pinned consumers render byte-identically (PROVEN: current netyvee/care content on v0.2
= 10/10 pages byte-equal to the F1.1 baseline; CSS containment holds — 0 baseline rules
lost, 2 unreferenced additions).

Added:
- **Design-token module** (`src/tokens/`): `tokens.css` (universal type SCALE + spacing +
  radii + a11y focus + OPT-IN `.vf-typography` layer; font FAMILIES per-site via
  `--vf-font-display/body`) + `theme.ts` (`resolveTheme(brand)` → per-page colours from
  page.brand, `SURFACES` base hierarchy, `surfaceBg`). Colour is per-site/per-page, never a
  component literal (DESIGN-SYSTEM-CONTRACT §4). Typography is registry-configurable font +
  shared scale (V0.2 §4 decision).
- **Provenance enforcement** (`src/provenance.ts`): canonical values
  `migrated·compliance_corrected·framework_enhancement·later_editorial` + `validateProvenance`
  (missing rejected unless legacy-inference, unknown rejected, compliance_corrected requires
  `correction_ref`) + `inferProvenance`. `Section.provenance`/`correction_ref` on the contract.
- **10 library section types**: trust_badge_row, metrics_strip, proof_strip, compliance_strip,
  differentiation_panel, process_steps, quick_answer, locations_coverage, contact_block,
  enquiry_funnel — each themed, responsive, a11y (list/aria/radiogroup semantics), empty-state
  safe, image+alt via the canonical contract.
- **Hero v2** (additive): `layout:'split'`, `trust_chips`, `cta_secondary_*`, `quick_answer`,
  `breadcrumbs`. **Faq v2**: `variant:'accordion'` (client, aria-expanded + region) — default
  `list` unchanged.
- **Conversion funnel contract** (`src/conversion/funnel.ts`) + working minimum EnquiryFunnel
  (choice steps → CRM `/enquire/{division}` hand-off with division + intent + source
  attribution; progress/completion state; window analytics events).
- **SEO / JSON-LD** (`src/seo/`): `buildJsonLd(page, {origin})` (Organization / LocalBusiness /
  Service / FAQPage / BreadcrumbList) + `<JsonLd>` — Cleaning's structured-data strength,
  literal-free, closes Care's missing-JSON-LD gap.
- Tests: 44 (was 14) — provenance, funnel, schema, theme, all library sections + hero/faq v2,
  empty-states, no-foreign-value assertions. Typecheck + src isolation (33 files) green.
- Demo gallery refactored to render the REAL components via the module (proves gallery=production).

Consumer action: bump pin to `#v0.2.0` (additive — no content change required to stay identical).
To ADOPT the experience layer: import `@vigil/web-framework/src/tokens/tokens.css`, set
`--vf-font-*` (next/font), add `class="vf-typography"` to `<body>`, use the new section types.
Rollback: revert the pin to `#v0.1.1` (byte-identical output for existing content).

## v0.1.1 (2026-07-02) — parity patch (found by the Care baseline, F1.3)
- MobileCta: label + separator emitted as ONE expression so React's text-node
  hydration comments match the original static-text markup byte-for-byte. The
  v0.1.0 form (`{label} · {phone}`) inserted one extra invisible `<!-- -->` —
  zero visual/semantic effect, but a byte-parity failure against the baseline.
  Contract impact: none.
- types.ts: a doc comment contained the bare word for Tailwind's position
  utility, which consumer content-scanning turned into an emitted (unused) CSS
  rule; reworded token-free. Contract impact: none.
- Consumer action: pin bump only.
- Parity evidence: with v0.1.1, netyvee/care rebuild = 10/10 normalized pages
  byte-equal to fixtures/care-baseline; CSS = baseline rules all present
  byte-identical + 2 additions (`py-10`, `leading-relaxed`) belonging to the
  Prose section (framework superset), PROVEN unreferenced by any Care page DOM.
- Rollback: v0.1.0 (carries the two artifacts above; visually identical).

## v0.1.0 (2026-07-02) — F1.2 nucleus extraction (extraction ≠ redesign)
The minimum coherent set reproducing the Care site unchanged. Source referents:
- src/loader.ts ← netyvee/care lib/pages/loader.ts (identical in staffing); types
  moved to types.ts, behaviour unchanged. Contract impact: none.
- src/metadata.ts ← the generateMetadata body of care app/[[...slug]]/page.tsx,
  exposed as buildPageMetadata(page). Contract impact: none.
- src/sections/{Hero,ServiceGrid,TextImage,Cta,Faq,Testimonial,ContactForm,
  BoroughBlock}.tsx ← netyvee/care components/sections/* verbatim (imports only).
- src/sections/Prose.tsx ← netyvee/staffing components/sections/Prose.tsx verbatim.
- src/sections/registry.tsx ← care registry + prose (the shipped registries' union);
  adds SECTION_TYPES export. Unknown-type parity guard retained.
- src/shell/{Header,Footer,MobileCta}.tsx ← netyvee/care components/shell/* with
  exactly two change classes: (1) the site-owned `siteNav` import became the `nav:
  SiteNav` prop; (2) the site-specific enquiry CTA label literal became
  nav.enquiryCtaLabel (SiteNav gains the required field). Markup byte-identical for
  identical values. Contract impact: consumers pass `nav` + supply enquiryCtaLabel.
- Zero identity literals in src/ — enforced by CI (`npm run isolation`, 17 files;
  the gate caught + removed one doc-comment example domain during extraction).
- Tests: 14 (loader utilities, all 9 sections incl. unknown-type throw + both image
  shapes, shell NAP-by-construction + no-foreign-value assertion). Typecheck green.
- Consumer action: F1.3 adoption per docs/PUBLISHING.md — pin
  `github:netyvee/web-framework#v0.1.0`, transpilePackages, tailwind content glob
  += './node_modules/@vigil/web-framework/src/**/*.{ts,tsx}', pass nav to shell.
- Parity evidence standard: fixtures/care-baseline (normalized-DOM + CSS hash).
- Rollback: none needed (first release); consumers roll back by reverting the pin.

## v0.1.0-dev.0 (2026-07-02) — F1.0 contracts + repo scaffold
- Repo created (public — consumption-mechanism decision in docs/PUBLISHING.md, D-046).
- Canonical contracts in src/types.ts: PageJson (page_contents-compatible), ImageRef
  (canonical image contract), SiteNav/SiteConfig (navigation/footer/site-identity),
  SectionComponent + registry contract.
- QA utilities: scripts/division-isolation-check.mjs (src + built modes),
  scripts/normalize-html.mjs (parity normalizer).
- Governance docs: PUBLISHING, SEMVER-POLICY (+compatibility matrix + release-notes
  format), CI-STRATEGY.
- No components yet — the nucleus extraction is v0.1.0 (F1.2).
