import type { NextConfig } from 'next';
import path from 'node:path';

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

export default nextConfig;
