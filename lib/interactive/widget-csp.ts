import { interactiveAssetBaseUrl } from '@openmaic/generation/browser';

/**
 * Content security policy for AI-generated widget documents: nothing loads from
 * the network except the hosted interactive libraries, plus images and media
 * from this deployment. Without an origin (offline exports) only inline, data
 * and blob content is allowed.
 *
 * Sources are spelled out because `'self'` matches nothing in a sandboxed
 * null-origin frame. CSP does not govern navigation, popups or WebRTC.
 */
export function widgetCspMeta(origin?: string): string {
  let libraries = '';
  let app = '';
  if (origin && origin !== 'null') {
    const base = interactiveAssetBaseUrl().replace(/\/$/, '');
    libraries = ` ${new URL(`${base}/`, origin).href}`;
    app = ` ${origin}`;
  }
  const policy = [
    "default-src 'none'",
    `script-src 'unsafe-inline' 'unsafe-eval' data: blob:${libraries}`,
    `style-src 'unsafe-inline' data: blob:${libraries}`,
    `font-src data: blob:${libraries}`,
    `connect-src data: blob:${libraries}`,
    `img-src data: blob:${libraries}${app}`,
    `media-src data: blob:${libraries}${app}`,
    'worker-src data: blob:',
    'frame-src data: blob:',
    "form-action 'none'",
    "base-uri 'none'",
  ].join('; ');
  return `<meta data-openmaic-widget-csp http-equiv="Content-Security-Policy" content="${policy.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}">`;
}
