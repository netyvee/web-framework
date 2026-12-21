// @vitest-environment jsdom
// v1.29.1 regression: the GA4 init must be a script the browser EXECUTES. React-rendered inline <script>
// elements are inert after hydration, so gtag() was undefined and GA4 received nothing.
import { describe, it, expect, beforeEach } from 'vitest';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { Analytics, installGtag, gtagInitScript } from '../src/consent/Consent';

const GA = 'G-TESTID12345';
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

async function mount(choice: any, id: string | undefined = GA) {
  const el = document.createElement('div');
  document.body.appendChild(el);
  const root = createRoot(el);
  await act(async () => { root.render(<Analytics measurementId={id} choice={choice} />); });
  return root;
}

describe('gtag install (v1.29.1)', () => {
  beforeEach(() => { document.head.innerHTML = ''; document.body.innerHTML = ''; });

  it('granted: injects the loader and a real init script (createElement, so it executes)', async () => {
    await mount('granted');
    const loader = document.head.querySelector(`script[src*="gtag/js?id=${GA}"]`) as HTMLScriptElement;
    const init = document.head.querySelector(`script[data-vf-gtag-init="${GA}"]`) as HTMLScriptElement;
    expect(loader).toBeTruthy();
    expect(init?.text).toBe(gtagInitScript(GA));
    expect(init.text).toContain(`gtag('config','${GA}')`);
  });
  it('null / denied / no id: injects NOTHING (no request to Google)', async () => {
    await mount(null); await mount('denied'); await mount('granted', '');
    expect(document.head.querySelectorAll('script').length).toBe(0);
  });
  it('is idempotent per id', () => {
    installGtag(document, GA); installGtag(document, GA);
    expect(document.head.querySelectorAll('script').length).toBe(2);
  });
  it('init defines window.gtag and queues config when evaluated', () => {
    const w: any = {};
    new Function('window', 'document', gtagInitScript(GA).replace(/dataLayer\./g, 'window.dataLayer.').replace(/push\(arguments\)/, 'push(arguments)'))(w, {});
    expect(w.dataLayer.length).toBe(3);
  });
});
