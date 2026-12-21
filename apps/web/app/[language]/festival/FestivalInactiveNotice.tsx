import { Suspense, type FC, type ReactNode } from 'react';
import { Notice } from '@gw2treasures/ui/components/Notice/Notice';
import { isFestivalActive, type FestivalInfo } from './festivals';

interface FestivalInactiveNoticeProps {
  festival: FestivalInfo | undefined,
  children: ReactNode,
}

/**
 * Shows a notice if the festival is currently not active.
 * Wrapped in `<Suspense>` because it depends on the current time, so the rest of the layout doesn't have to.
 */
export const FestivalInactiveNotice: FC<FestivalInactiveNoticeProps> = ({ festival, children }) => {
  return (
    <Suspense fallback={null}>
      <FestivalInactiveNoticeAsync festival={festival}>{children}</FestivalInactiveNoticeAsync>
    </Suspense>
  );
};

const FestivalInactiveNoticeAsync: FC<FestivalInactiveNoticeProps> = async ({ festival, children }) => {
  if(await isFestivalActive(festival)) {
    return null;
  }

  return (
    <div style={{ margin: '16px 16px -16px' }}>
      <Notice>{children}</Notice>
    </div>
  );
};
