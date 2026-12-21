'use client';

import { CompositeItem as FloatingCompositeItem } from '@floating-ui/react';
import type { ComponentProps, FC } from 'react';
import { unwrapLazy } from '../../lib/react';

// re-export as client component
export { Composite } from '@floating-ui/react';

export const CompositeItem: FC<ComponentProps<typeof FloatingCompositeItem>> = ({ render, ...props }) => {
  // `render` is usually rendered by a server component and can arrive as a lazy node on the client,
  // but CompositeItem needs `render.props.ref`.
  render = unwrapLazy(render);

  return <FloatingCompositeItem render={render} {...props}/>;
};
