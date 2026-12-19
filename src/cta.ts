import type { PageJson } from './types';

/**
 * The primary conversion href for a page.
 *
 * Recruitment/candidate pages route to the CANDIDATE (careers) funnel — nap.careers_url when the
 * CRM provides it, otherwise derived from enquiry_url (/enquire/{div} -> /careers/{div}) — so a
 * candidate is NEVER sent into the client-sales enquiry funnel. Every other page type returns
 * nap.enquiry_url unchanged (byte-identical to before → existing sites/pages unaffected).
 *
 * Used by the Shell CTAs and the contact/enquiry section components so routing is consistent
 * everywhere a conversion action renders.
 */
export function primaryCtaHref(page: PageJson): string {
  const enquiry = page.nap.enquiry_url;
  if (page.page_type === 'recruitment') {
    return page.nap.careers_url ?? deriveCareersUrl(enquiry);
  }
  return enquiry;
}

/**
 * The candidate door derived from the client enquiry door. Enquire host: `https://enquire.../{division}` -> `https://enquire.../{division}/careers`
 * (query and hash kept). Legacy: `/enquire/{div}` -> `/careers/{div}`. Anything else is returned unchanged.
 */
export function deriveCareersUrl(enquiry: string): string {
  const m = /^(https:\/\/enquire\.vigilservices\.co\.uk\/(?:cleaning|security|care|staffing))\/?([?#].*)?$/.exec(enquiry);
  if (m) return `${m[1]}/careers${m[2] ?? ''}`;
  return enquiry.includes('/enquire/') ? enquiry.replace('/enquire/', '/careers/') : enquiry;
}

/** True for recruitment/candidate page types (label decisions live in the components). */
export function isRecruitmentPage(page: PageJson): boolean {
  return page.page_type === 'recruitment';
}
