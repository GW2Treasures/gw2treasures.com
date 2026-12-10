'use client';

import { use, type FC, type ReactNode } from 'react';
import { createContextState } from '@/lib/context';
import { Radiobutton } from '@gw2treasures/ui/components/Form/Radiobutton';

export enum AchievementProgressType {
  Objectives,
  Points
}

const {
  Provider: AchievementProgressTypeProvider,
  useValue: useAchievementProgressType,
  context
} = createContextState(AchievementProgressType.Objectives, 'achievements.progress-type');

export {
  AchievementProgressTypeProvider,
  useAchievementProgressType
};


export interface AchievementProgressToggleProps {
  objectives: ReactNode,
  points: ReactNode,
}

export const AchievementProgressToggle: FC<AchievementProgressToggleProps> = ({ objectives, points }) => {
  const [type, setType] = use(context);

  return (
    <>
      <Radiobutton checked={type === AchievementProgressType.Objectives} onChange={() => setType(AchievementProgressType.Objectives)}>
        {objectives}
      </Radiobutton>
      <Radiobutton checked={type === AchievementProgressType.Points} onChange={() => setType(AchievementProgressType.Points)}>
        {points}
      </Radiobutton>
    </>
  );
};
