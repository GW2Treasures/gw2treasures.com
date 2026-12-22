'use client';

import { autoUpdate, flip, FloatingPortal, offset, shift, useClick, useClientPoint, useDismiss, useFloating, useHover, useInteractions, useMergeRefs, useRole, useTransitionStyles } from '@floating-ui/react';
import { Children, cloneElement, type FC, type ReactElement, type ReactNode, useMemo, useState, type HTMLProps } from 'react';
import { unwrapLazy } from '@gw2treasures/ui/lib/react';
import { useCloseOnHide } from '@gw2treasures/ui/lib/hooks/close-on-hide';
import styles from './Tooltip.module.css';

export interface TooltipProps {
  children: ReactElement<HTMLProps<HTMLElement>>,
  content: ReactNode,
}

export const Tooltip: FC<TooltipProps> = ({ children, content }) => {
  const [open, setOpen] = useState(false);

  // don't show the tooltip again when navigating back to the page
  useCloseOnHide(setOpen);

  const { refs, context, floatingStyles } = useFloating({
    open,
    onOpenChange: setOpen,
    placement: 'bottom-start',
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(16),
      flip({ padding: { top: 64, bottom: 8, left: 8, right: 8 }}),
      shift({ padding: 8, mainAxis: true, crossAxis: true }),
    ],
  });

  // Merge all the interactions into prop getters
  const { getReferenceProps, getFloatingProps } = useInteractions([
    useClientPoint(context),
    useHover(context, { move: true, mouseOnly: true }),
    useClick(context, {
      ignoreMouse: true,
    }),
    useDismiss(context),
    useRole(context, { role: 'tooltip' }),
    useMemo(() => ({
      reference: {
        onClick(event) {
          if(!context.open && context.dataRef.current.openEvent && 'pointerType' in context.dataRef.current.openEvent && context.dataRef.current.openEvent.pointerType === 'touch') {
            event.preventDefault();
          }
        },
      },
    }), [context.open, context.dataRef]),
  ]);

  const { styles: transitionStyles, isMounted } = useTransitionStyles(context);

  // children is usually rendered by a server component and can arrive as a lazy node on the client.
  // We need access to the element props (especially ref) for the tooltip to function correctly.
  children = unwrapLazy(children);

  const ref = useMergeRefs(children.props.ref ? [refs.setReference, children.props.ref] : [refs.setReference]);

  return (
    <>
      {cloneElement(Children.only(children), { ...getReferenceProps(children.props), ref })}
      {isMounted && (
        <FloatingPortal>
          <div
            ref={refs.setFloating}
            className={styles.tooltip}
            style={{ ...transitionStyles, ...floatingStyles }}
            {...getFloatingProps()}
          >
            <div>{content}</div>
          </div>
        </FloatingPortal>
      )}
    </>
  );
};
