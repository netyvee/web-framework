// ENQUIRE-HOST-SWITCH-PROGRAMME-01 — the candidate door is derived from the client door for both URL shapes.
import { describe, it, expect } from 'vitest';
import { deriveCareersUrl, primaryCtaHref } from '../src/cta';
import type { PageJson } from '../src/types';

const E = 'https://enquire.vigilservices.co.uk';
const page = (page_type: string, enquiry_url: string, careers_url?: string) =>
  ({ page_type, nap: { enquiry_url, ...(careers_url ? { careers_url } : {}) } }) as unknown as PageJson;

describe('deriveCareersUrl', () => {
  it('enquire host: /{division} -> /{division}/careers, query and hash kept, trailing slash tolerated', () => {
    for (const d of ['cleaning', 'security', 'care', 'staffing']) {
      expect(deriveCareersUrl(`${E}/${d}`)).toBe(`${E}/${d}/careers`);
    }
    expect(deriveCareersUrl(`${E}/care/?utm_source=x#f`)).toBe(`${E}/care/careers?utm_source=x#f`);
  });
  it('legacy app host: /enquire/{div} -> /careers/{div}', () => {
    expect(deriveCareersUrl('https://app.vigilservices.co.uk/enquire/care')).toBe('https://app.vigilservices.co.uk/careers/care');
  });
  it('anything else is returned unchanged (no division guessing, no double careers)', () => {
    for (const u of [`${E}/care/careers`, `${E}/electrical`, `${E}/`, 'https://example.com/care', '/services']) {
      expect(deriveCareersUrl(u), u).toBe(u);
    }
  });
});

describe('primaryCtaHref', () => {
  it('recruitment pages go to the candidate door, never the client door; CRM-provided careers_url wins', () => {
    expect(primaryCtaHref(page('recruitment', `${E}/staffing`))).toBe(`${E}/staffing/careers`);
    expect(primaryCtaHref(page('recruitment', `${E}/staffing`, `${E}/staffing/careers?x=1`))).toBe(`${E}/staffing/careers?x=1`);
  });
  it('other page types return the enquiry URL unchanged', () => {
    expect(primaryCtaHref(page('service', `${E}/staffing`))).toBe(`${E}/staffing`);
  });
});
