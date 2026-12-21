import { getActiveFestival } from '@/app/[language]/festival/festivals';
import { getActiveBonusEvent } from '@/app/[language]/bonus-event/bonus-events';

/** Get the currently active festival and bonus event. */
export function getActiveEvents() {
  // TODO(cache-components): make this async and cache it (`'use cache'` + `cacheLife('minutes')`), as it depends on the current time
  return Promise.resolve({ festival: getActiveFestival(), bonusEvent: getActiveBonusEvent() });
}
