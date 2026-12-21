import type { BonusEventInfo } from '../bonus-event/bonus-events';
import { now } from '@/lib/now';

export enum Festival {
  Wintersday,
  LunarNewYear,
  SuperAdventureFestival,
  DragonBash,
  FourWinds,
  Halloween,
}

export interface FestivalInfo {
  type: Festival,
  startsAt: Date,
  endsAt: Date,
}

export async function getActiveFestival(): Promise<FestivalInfo | undefined> {
  const currentTime = await now();
  const inThreeHours = new Date(currentTime);
  inThreeHours.setHours(inThreeHours.getHours() + 3);

  return festivals.find((festival) => isActiveAt(festival, currentTime) || isActiveAt(festival, inThreeHours));
}

export function getFestival(type: Festival): FestivalInfo | undefined {
  return festivals.findLast((festival) => festival.type === type);
}

export async function isFestivalActive(festival: FestivalInfo | BonusEventInfo | undefined) {
  return isActiveAt(festival, await now());
}

/** Check if the festival/bonus event is active at `timestamp`. */
export function isActiveAt(festival: FestivalInfo | BonusEventInfo | undefined, timestamp: Date) {
  return !!festival && festival.startsAt <= timestamp && festival.endsAt > timestamp;
}

export const festivals: FestivalInfo[] = [
  { type: Festival.Wintersday, startsAt: new Date('2024-12-10T17:00:00.000Z'), endsAt: new Date('2025-01-02T17:00:00.000Z') },
  { type: Festival.LunarNewYear, startsAt: new Date('2025-01-28T17:00:00.000Z'), endsAt: new Date('2025-02-18T20:00:00.000Z') },
  { type: Festival.SuperAdventureFestival, startsAt: new Date('2025-04-15T16:00:00.000Z'), endsAt: new Date('2025-05-06T19:00:00.000Z') },
  { type: Festival.DragonBash, startsAt: new Date('2025-06-17T16:00:00.000Z'), endsAt: new Date('2025-07-08T19:00:00.000Z') },
  { type: Festival.FourWinds, startsAt: new Date('2025-08-05T16:00:00.000Z'), endsAt: new Date('2025-08-26T19:00:00.000Z') },
  { type: Festival.Halloween, startsAt: new Date('2025-10-07T16:00:00.000Z'), endsAt: new Date('2025-11-04T20:00:00.000Z') },
  { type: Festival.Wintersday, startsAt: new Date('2025-12-09T17:00:00.000Z'), endsAt: new Date('2026-01-06T20:00:00.000Z') },
  { type: Festival.LunarNewYear, startsAt: new Date('2026-02-03T17:00:00.000Z'), endsAt: new Date('2026-02-24T20:00:00.000Z') },
  { type: Festival.SuperAdventureFestival, startsAt: new Date('2026-04-14T16:00:00.000Z'), endsAt: new Date('2026-05-05T19:00:00.000Z') },
  { type: Festival.DragonBash, startsAt: new Date('2026-06-02T16:00:00.000Z'), endsAt: new Date('2026-06-23T20:00:00.000Z') },
  { type: Festival.FourWinds, startsAt: new Date('2026-08-11T16:00:00.000Z'), endsAt: new Date('2026-09-01T20:00:00.000Z') },
  { type: Festival.Halloween, startsAt: new Date('2026-10-13T16:00:00.000Z'), endsAt: new Date('2026-11-03T20:00:00.000Z') },
  { type: Festival.Wintersday, startsAt: new Date('2026-12-08T17:00:00.000Z'), endsAt: new Date('2027-01-05T20:00:00.000Z') },
];
