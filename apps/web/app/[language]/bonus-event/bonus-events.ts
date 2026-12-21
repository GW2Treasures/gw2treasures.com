import { now } from '@/lib/now';
import { isActiveAt } from '../festival/festivals';

export enum BonusEvent {
  EvonGnashbladesBirthday,
  DungeonRush,
  FractalIncursion,
  FractalRush,
}

export interface BonusEventInfo {
  type: BonusEvent,
  startsAt: Date,
  endsAt: Date,
}

export async function getActiveBonusEvent(): Promise<BonusEventInfo | undefined> {
  const currentTime = await now();
  const inThreeHours = new Date(currentTime);
  inThreeHours.setHours(inThreeHours.getHours() + 3);

  return bonusEvents.find((bonusEvent) => isActiveAt(bonusEvent, currentTime) || isActiveAt(bonusEvent, inThreeHours));
}

export function getBonusEvent(type: BonusEvent): BonusEventInfo | undefined {
  return bonusEvents.findLast((bonusEvent) => bonusEvent.type === type);
}

export async function isBonusEventActive(bonusEvent: BonusEventInfo | undefined) {
  return isActiveAt(bonusEvent, await now());
}

export const bonusEvents: BonusEventInfo[] = [
  { type: BonusEvent.EvonGnashbladesBirthday, startsAt: new Date('2024-11-25T17:00:00.000Z'), endsAt: new Date('2024-12-02T17:00:00.000Z') },
  { type: BonusEvent.DungeonRush, startsAt: new Date('2024-04-08T16:00:00.000Z'), endsAt: new Date('2025-04-15T19:00:00.000Z') },
  { type: BonusEvent.FractalIncursion, startsAt: new Date('2025-09-09T16:00:00.000Z'), endsAt: new Date('2025-10-07T19:00:00.000Z') },
  { type: BonusEvent.EvonGnashbladesBirthday, startsAt: new Date('2025-11-24T17:00:00.000Z'), endsAt: new Date('2025-12-02T17:00:00.000Z') },
  { type: BonusEvent.FractalRush, startsAt: new Date('2026-01-13T17:00:00.000Z'), endsAt: new Date('2026-01-20T17:00:00.000Z') },
  { type: BonusEvent.FractalIncursion, startsAt: new Date('2026-11-10T17:00:00.000Z'), endsAt: new Date('2026-12-01T19:00:00.000Z') },
  { type: BonusEvent.EvonGnashbladesBirthday, startsAt: new Date('2026-11-23T17:00:00.000Z'), endsAt: new Date('2026-12-02T17:00:00.000Z') },
];
