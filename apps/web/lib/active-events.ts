import { getActiveFestival } from '@/app/[language]/festival/festivals';
import { getActiveBonusEvent } from '@/app/[language]/bonus-event/bonus-events';

/** Get the currently active festival and bonus event. */
export async function getActiveEvents() {
  // TODO(cache-components): cache this (`'use cache'` + `cacheLife('minutes')`), as it depends on the current time
  const [festival, bonusEvent] = await Promise.all([getActiveFestival(), getActiveBonusEvent()]);

  return { festival, bonusEvent };
}
