import { getBaseUrl, withSubdomain } from '@/lib/url';
import type { NextMiddleware } from './types';
import { Language } from '@gw2treasures/database';

const languageSubdomains = [...Object.values(Language)];

export const contentSecurityPolicyMiddleware: NextMiddleware = async (request, next, data) => {
  const subdomain = data.subdomain;

  // skip CSP for api.gw2treasures.com
  if(subdomain === 'api') {
    return next(request);
  }

  // generate list of alternate language hosts
  const baseUrl = await getBaseUrl();
  const alternateLanguageHosts = languageSubdomains
    .filter((language) => language !== subdomain)
    .map((language) => withSubdomain(baseUrl, language).host);

  // no nonce for our own scripts: it would require rendering every page dynamically, but static shells are prerendered.
  // There are no inline scripts instead (`experimental.externalBrowserRuntime`), and scripts have `integrity` (`experimental.sri`).
  // The only inline script left is allowed by its hash (calculated in `next.config.ts`).
  // Development renders additional inline scripts (and needs eval), `unsafe-inline` is ignored by browsers if a hash or nonce is set.
  //
  // The per-request nonce is only for scripts injected by Cloudflare (JavaScript Detections, enabled by Bot Fight Mode):
  // Cloudflare parses the nonce from the CSP response header and adds it to the scripts it injects.
  // Next.js only reads a nonce from the request header, so it doesn't see this one and pages can still be prerendered.
  const scriptSrc = process.env.NODE_ENV === 'production'
    ? `${process.env.CSP_NEXT_ICON_SCRIPT_HASH} 'nonce-${createNonce()}'`
    : '\'unsafe-inline\' \'unsafe-eval\'';

  // construct CSP header
  const cspHeader = `
    default-src 'self';
    script-src 'self' ${scriptSrc};
    style-src 'self' 'unsafe-inline';
    img-src 'self' icons-gw2.darthmaim-cdn.com render.guildwars2.com wiki.guildwars2.com assets.gw2dat.com;
    connect-src 'self' ${alternateLanguageHosts.join(' ')} api.guildwars2.com gw2.me;
    font-src 'self';
    object-src 'none';
    base-uri 'self';
    form-action 'self';
    frame-ancestors 'none';
    block-all-mixed-content;
    upgrade-insecure-requests;
  `.replace(/\s{2,}/g, ' ');

  // get response
  const response = await next(request);

  // set outgoing CSP
  response.headers.set('Content-Security-Policy', cspHeader);

  return response;
};

function createNonce() {
  return btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));
}
