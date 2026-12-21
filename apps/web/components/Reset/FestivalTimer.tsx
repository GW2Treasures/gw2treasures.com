import { isActiveAt, type FestivalInfo } from '@/app/[language]/festival/festivals';
import { Suspense, type FC } from 'react';
import { now } from '@/lib/now';
import { ResetTimer } from './ResetTimer';
import type { BonusEventInfo } from '@/app/[language]/bonus-event/bonus-events';
import { Trans } from '../I18n/Trans';

export interface FestivalTimerProps {
  festival?: FestivalInfo | BonusEventInfo,
}

/** Shows the time remaining or until the start of the festival/bonus event. Wrapped in `<Suspense>` because it depends on the current time. */
export const FestivalTimer: FC<FestivalTimerProps> = ({ festival }) => {
  if(!festival) {
    return null;
  }

  return (
    <Suspense fallback={null}>
      <FestivalTimerAsync festival={festival}/>
    </Suspense>
  );
};

const FestivalTimerAsync: FC<Required<FestivalTimerProps>> = async ({ festival }) => {
  const currentTime = await now();
  const isActive = isActiveAt(festival, currentTime);

  if(isActive) {
    return (
      <span><Trans id="festival.time-remaining"/> <ResetTimer reset={festival.endsAt}/></span>
    );
  }

  if(festival.startsAt > currentTime) {
    return (
      <span><Trans id="festival.starts-in"/> <ResetTimer reset={festival.startsAt}/></span>
    );
  }

  return null;
};
