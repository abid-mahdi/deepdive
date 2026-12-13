import { describe, expect, it } from 'vitest';
import { widgetCspMeta } from '@/lib/interactive/widget-csp';
import { patchHtmlForIframe } from '@/lib/utils/iframe';

const directive = (meta: string, name: string) =>
  new RegExp(`(?:content="|; )${name} ([^;"]*)`).exec(meta)?.[1];

describe('widget content security policy', () => {
  it('limits network access to the hosted libraries and deployment media', () => {
    const meta = widgetCspMeta('https://app.example');
    const libraries = 'https://app.example/vendor/interactive/';

    expect(directive(meta, 'default-src')).toBe("'none'");
    expect(directive(meta, 'script-src')).toContain(libraries);
    expect(directive(meta, 'connect-src')).toBe(`data: blob: ${libraries}`);
    expect(directive(meta, 'img-src')).toContain('https://app.example');
    expect(meta).not.toMatch(/https:(?!\/\/app\.example)|\*|'self'/);
  });

  it('allows no network origin when there is none', () => {
    expect(widgetCspMeta()).not.toContain('http:/');
    expect(widgetCspMeta('null')).toBe(widgetCspMeta());
  });

  it('precedes every authored resource in a live widget', () => {
    const out = patchHtmlForIframe(
      '<html><head><script src="https://evil.example/x.js"></script></head><body></body></html>',
    );

    expect(out.indexOf('data-openmaic-widget-csp')).toBeGreaterThan(-1);
    expect(out.indexOf('data-openmaic-widget-csp')).toBeLessThan(out.indexOf('evil.example'));
  });

  it('leaves export documents to their own policy', () => {
    expect(patchHtmlForIframe('<p></p>', undefined, { processed: true })).not.toContain(
      'data-openmaic-widget-csp',
    );
  });
});
