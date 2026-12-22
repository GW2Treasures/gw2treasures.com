import { cacheLife } from 'next/cache';
import { getActiveFestival } from '@/app/[language]/festival/festivals';
import { getActiveBonusEvent } from '@/app/[language]/bonus-event/bonus-events';

/** Get the currently active festival and bonus event. */
export async function getActiveEvents() {
  'use cache';
  // depends on the current time
  cacheLife('minutes');

  const [festival, bonusEvent] = await Promise.all([getActiveFestival(), getActiveBonusEvent()]);

  return { festival, bonusEvent };
}
