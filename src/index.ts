// @vigil/web-framework — public surface (v0.2).
export * from './types';

// content loader + image contract
export { getPageSlugs, getPage, paramsToFile, imgSrc, imgAlt } from './loader';
export { buildPageMetadata } from './metadata';
// page-type-aware conversion routing (candidate vs client funnel)
export { primaryCtaHref, isRecruitmentPage, deriveCareersUrl } from './cta';

// provenance (canonical values + validation)
export {
  SECTION_PROVENANCE,
  isValidProvenance,
  validateProvenance,
  inferProvenance,
  type ProvenanceError,
  type ProvenanceValidateOptions,
} from './provenance';

// design tokens (runtime theme resolver + surface hierarchy)
export { resolveTheme, surfaceBg, SURFACES, type Theme, type Surface } from './tokens/theme';

// conversion funnel contract
export {
  buildEnquiryUrl,
  validateFunnel,
  FUNNEL_EVENTS,
  type FunnelSchema,
  type FunnelStep,
  type FunnelOption,
  type FunnelCompletion,
} from './conversion/funnel';

// SEO / structured data
export { buildJsonLd, type JsonLdOptions } from './seo/schema';
export { JsonLd } from './seo/JsonLd';

// section registry
export { RenderSections, SECTION_TYPES } from './sections/registry';

// nucleus sections (v0.1.x)
export { Hero } from './sections/Hero';
export { ServiceGrid } from './sections/ServiceGrid';
export { TextImage } from './sections/TextImage';
export { Prose } from './sections/Prose';
export { Cta } from './sections/Cta';
export { Faq } from './sections/Faq';
export { Testimonial } from './sections/Testimonial';
export { ContactForm } from './sections/ContactForm';
export { BoroughBlock } from './sections/BoroughBlock';

// library sections (v0.2)
export { TrustBadgeRow } from './sections/TrustBadgeRow';
export { MetricsStrip } from './sections/MetricsStrip';
export { ProofStrip } from './sections/ProofStrip';
export { ComplianceStrip } from './sections/ComplianceStrip';
export { DifferentiationPanel } from './sections/DifferentiationPanel';
export { ProcessSteps } from './sections/ProcessSteps';
export { QuickAnswer } from './sections/QuickAnswer';
export { LocationsCoverage } from './sections/LocationsCoverage';
export { ContactBlock } from './sections/ContactBlock';
export { EnquiryFunnel } from './sections/EnquiryFunnel';
// F2-08 spike (netyvee/app#344) — the one new section type the service-page
// capability review found (labelled Challenge/Solution/Result narrative).
export { CaseStudy } from './sections/CaseStudy';
export { ImageBanner } from './sections/ImageBanner';

// shell (v0.2 individual components — retained for backward compat)
export { Header } from './shell/Header';
export { Footer } from './shell/Footer';
export { MobileCta } from './shell/MobileCta';
// shell v2 (v0.3 — coordinated complete shell: logo + accessible mobile nav +
// complete footer + single governed sticky CTA)
export { Shell } from './shell/Shell';
export type { ShellHeader, ShellFooter } from './shell/Shell';
export { SiteFooter, balanceFooterColumns, FOOTER_HEADINGS } from './shell/SiteFooter';
export type { SiteFooterProps, SiteFooterColumn, SiteFooterLink, BalancedFooter } from './shell/SiteFooter';
// v1.2 — F2-B1 (netyvee/app#344): the nav/header primitive Shell renders
// internally, exported standalone so a consumer can adopt just the nav (flat
// links, F2-B0 dropdowns/accordions, F2-B1 icon/description/columns/footerLink)
// without adopting Shell's footer/sticky-CTA/body layout. Controlled component:
// the consumer owns `open`/`onOpenChange` (see NavBar.tsx's own comment on why).
export { NavBar } from './shell/NavBar';
// consent (v0.6.3 — MAIN-COOKIE-CONSENT-01: cookie banner + consent-gated GA4 analytics)
export { CookieConsent, Analytics, readConsent, consentCookieValue, analyticsAllowed, CONSENT_COOKIE, type ConsentChoice } from './consent/Consent';

// markdown blog loader (F2-07 item A, netyvee/app#344)
export {
  createMarkdownBlogLoader,
  buildMarkdownBlogJsonLd,
  type MarkdownBlogIdentity,
  type MarkdownBlogImage,
  type MarkdownBlogSummary,
  type MarkdownBlogPostData,
  type MarkdownBlogLoaderResult,
  type MarkdownBlogLoader,
} from './blog/markdownLoader';

// v1.29.0 — GROWTH-ATTRIBUTION-FORWARD-01: first-touch campaign attribution forwarded to the CRM enquiry funnel (consent-gated persistence).
export { AttributionLinks } from './attribution/AttributionLinks';
export {
  ATTRIBUTION_KEYS, ATTRIBUTION_STORAGE_KEY, ENQUIRY_LINK_PREFIX, ENQUIRE_ORIGIN, isEnquiryHref,
  parseAttribution, hasAttribution, mergeFirstTouch, decorateEnquiryHref, resolveAttribution,
  type Attribution, type AttributionKey, type AttributionEnv,
} from './attribution/attribution';
