import type { Language } from '@gw2treasures/database';

/**
 * Returns the absolute url of `href` on the subdomain of `language`.
 * In client components use `useLocalizedUrl` or get `baseUrl` from `useBaseUrl`.
 */
export function localizedUrl(href: string, language: Language, baseUrl: string | Readonly<URL>) {
  const base = new URL(baseUrl);
  base.hostname = `${language}.${base.hostname}`;

  return new URL(href, base).toString();
}
