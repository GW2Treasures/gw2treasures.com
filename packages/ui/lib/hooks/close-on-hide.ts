import { useEffect } from 'react';

/**
 * Close a floating element (tooltip, popover, …) when the component is hidden by `<Activity>`.
 *
 * Next.js keeps previous pages in a hidden `<Activity>` boundary when navigating (cache components),
 * which preserves their state. Without this, a tooltip that was open while navigating away
 * would be open again when navigating back, even though the pointer is no longer over it.
 * Effects are cleaned up when an `<Activity>` boundary is hidden, so closing in the cleanup handles this.
 */
export function useCloseOnHide(setOpen: (open: boolean) => void) {
  useEffect(() => () => setOpen(false), [setOpen]);
}
