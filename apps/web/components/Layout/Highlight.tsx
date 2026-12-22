import 'server-only';
import { type FC, Suspense } from 'react';
import { Fragment, jsx, jsxs } from 'react/jsx-runtime';
import { createStarryNight, common } from '@wooorm/starry-night';
import { toJsxRuntime } from 'hast-util-to-jsx-runtime';
import '@wooorm/starry-night/style/both';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { cacheLife } from 'next/cache';

interface HighlightProps {
  code: string,
  language: string,
}

export const Highlight: FC<HighlightProps> = ({ code, language }) => {
  return (
    <Suspense fallback={code}>
      <HighlightAsync code={code} language={language}/>
    </Suspense>
  );
};

const starryNightPromise = createStarryNight(common, {
  // load onig.wasm from our direct vscode-oniguruma dependency (see https://github.com/wooorm/starry-night/issues/9)
  getOnigurumaUrlFs: () => pathToFileURL(join(process.cwd(), 'node_modules/vscode-oniguruma/release/onig.wasm')),
});

async function HighlightAsync({ code, language }: HighlightProps) {
  // the output only depends on the props.
  // This also allows starry-night to read the current time, which is not allowed while prerendering outside of `'use cache'`
  'use cache';
  cacheLife('max');

  const starryNight = await starryNightPromise;

  const scope = starryNight.flagToScope(language);

  if(!scope) {
    return (<>{code}</>);
  }

  const tree = starryNight.highlight(code, scope);
  const reactNode = toJsxRuntime(tree, { Fragment, jsx, jsxs });

  return reactNode;
}

