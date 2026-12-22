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

  // no nonce: it would require rendering every page dynamically, but static shells are prerendered.
  // There are no inline scripts instead (`experimental.externalBrowserRuntime`), and scripts have `integrity` (`experimental.sri`).
  // The only inline script left is allowed by its hash (calculated in `next.config.ts`).
  // Development renders additional inline scripts (and needs eval), `unsafe-inline` is ignored by browsers if a hash is set.
  const scriptSrc = process.env.NODE_ENV === 'production'
    ? process.env.CSP_NEXT_ICON_SCRIPT_HASH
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
