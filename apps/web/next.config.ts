import type { NextConfig } from 'next';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { createServerInsertedMetadata } from 'next/dist/server/app-render/metadata-insertion/create-server-inserted-metadata';

const nextConfig: NextConfig = {
  // enable cache components (`use cache`, partial prerendering)
  cacheComponents: true,

  // keep the previous `<Link>` prefetch behavior until partial prefetching is adopted separately
  // https://nextjs.org/docs/app/guides/adopting-partial-prefetching
  partialPrefetching: false,

  // publish as standalone docker images
  output: 'standalone',

  // add deploymentId
  deploymentId: process.env.DEPLOYMENT_ID || undefined,

  // enable experimental features
  experimental: {
    // generate server source maps for better errors
    serverSourceMaps: true,

    // typed environment variables (.env)
    typedEnv: true,

    // add `integrity` hashes to scripts, so the CSP does not need a per-request nonce (incompatible with static shells)
    sri: { algorithm: 'sha256' },

    // stream React instructions and the flight payload as data instead of inline scripts, so the CSP does not need `unsafe-inline`
    externalBrowserRuntime: true,
  },

  // enable production source maps
  productionBrowserSourceMaps: true,

  // Allow cross-origin requests during development
  allowedDevOrigins: ['*.gw2treasures.localhost'],

  // disable typechecking during some CI jobs, as there are separate jobs for it
  typescript: { ignoreBuildErrors: !!process.env.SKIP_TYPES },

  // transpile @gw2treasures/ui package
  outputFileTracingRoot: path.join(__dirname, '../../'),
  transpilePackages: ['@gw2treasures/ui'],

  // onig.wasm is read from the filesystem by starry-night (see components/Layout/Highlight.tsx)
  // resolve the real path, so the traced `node_modules/vscode-oniguruma` symlink is not replaced with a directory only containing the wasm
  outputFileTracingIncludes: {
    '/[language]/dev/**': [path.relative(__dirname, require.resolve('vscode-oniguruma/release/onig.wasm'))],
  },

  reactCompiler: true,

  // security headers for all responses
  headers: () => Promise.resolve([
    {
      source: '/:path*',
      headers: [
        // never execute responses as scripts unless they have a script MIME type (`script-src 'self'` allows all same-origin URLs)
        { key: 'X-Content-Type-Options', value: 'nosniff' },
      ],
    },
  ]),

  // permanently redirected pages
  redirects: () => Promise.resolve([
    { source: '/wizardsvault', destination: '/wizards-vault', permanent: true },
    { source: '/homestead', destination: '/homestead/nodes', permanent: true },
    { source: '/event/evon-gnashblades-birthday', destination: '/bonus-event/evon-gnashblades-birthday', permanent: true },
    { source: '/color', destination: '/colors', permanent: true },
    { source: '/skin', destination: '/skins', permanent: true },
    { source: '/skill', destination: '/skills', permanent: true },
  ]),
};

export default async function config(): Promise<NextConfig> {
  return {
    ...nextConfig,

    // inlined into the bundles at build time
    env: {
      // allows the inline icon script of Next.js in the CSP (see `proxy/content-security-policy.ts`)
      CSP_NEXT_ICON_SCRIPT_HASH: await getNextReinsertIconScriptHash(),
    },
  };
}

/**
 * Returns the CSP hash (`'sha256-…'`) of the only inline script Next.js still renders: when metadata is streamed into `<body>`,
 * it moves icons back to `<head>`.
 *
 * The script is rendered with Next.js' own `createServerInsertedMetadata`, so the hash always matches the installed version.
 * Throws if the script can't be extracted, so the build fails if Next.js changes it.
 */
async function getNextReinsertIconScriptHash(): Promise<string> {
  const html = await createServerInsertedMetadata(undefined)();
  const script = html.match(/^<script>(.*)<\/script>$/s)?.[1];

  if(script === undefined) {
    throw new Error(`Could not extract the inline icon script of Next.js to calculate its CSP hash: ${html}`);
  }

  return `'sha256-${createHash('sha256').update(script).digest('base64')}'`;
}
