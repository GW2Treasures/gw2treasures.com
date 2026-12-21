import { use, type ReactNode, type Ref } from 'react';

export interface RefProp<T = Element> {
  ref?: Ref<T>,
}

const REACT_LAZY_TYPE = Symbol.for('react.lazy');

interface LazyNode {
  $$typeof: typeof REACT_LAZY_TYPE,
  _payload: PromiseLike<ReactNode>,
}

function isThenableLazyNode(node: unknown): node is LazyNode {
  return typeof node === 'object' && node !== null && '$$typeof' in node && node.$$typeof === REACT_LAZY_TYPE &&
    '_payload' in node && typeof (node._payload as PromiseLike<ReactNode> | undefined)?.then === 'function';
}

/**
 * Unwraps lazy nodes created by the RSC client.
 *
 * Elements rendered by server components and passed to client components (for example as `children`) can arrive as lazy nodes
 * on the client (while their chunk or the client modules they use are still loading), but are already resolved during SSR.
 * Client components that need to inspect or clone such an element (`isValidElement`, `cloneElement`, reading `props`) have to unwrap them first,
 * otherwise server and client render different trees (hydration error).
 *
 * The payload of these lazy nodes is a thenable, so this suspends with `use` until it is resolved. Must only be called during render.
 * Relies on React internals (`_payload`), lazy nodes without a thenable payload (`React.lazy`) are returned as they are.
 */
export function unwrapLazy<T>(node: T): T {
  // eslint-disable-next-line react-hooks/rules-of-hooks -- `use` can be called conditionally
  return isThenableLazyNode(node) ? unwrapLazy(use(node._payload)) as T : node;
}
