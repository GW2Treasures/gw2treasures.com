import { localizedName } from '@/lib/localizedName';
import { AchievementRewardType, type Language } from '@gw2treasures/database';
import { Gw2Markup } from '../Format/Gw2Markup';
import { ItemLink } from '../Item/ItemLink';
import { OutputCount } from '../Item/OutputCount';
import { UnknownItem } from '../Item/UnknownItem';
import { ItemList } from '../ItemList/ItemList';
import type { AchievementTableReward } from './AchievementTable.data';

export function AchievementRewardTitles({ rewards, language }: { rewards: AchievementTableReward[], language: Language }) {
  return rewards.map(({ index, title }) => title && <Gw2Markup key={index} markup={localizedName(title, language)}/>);
}

export function AchievementRewardItems({ rewards }: { rewards: AchievementTableReward[] }) {
  const items = rewards.filter(({ type }) => type === AchievementRewardType.Item);
  return items.length > 0 && (
    <ItemList singleColumn>
      {items.map(({ index, rawId, item, count }) => (
        <li key={index}>
          <OutputCount count={count ?? 1}>
            {item ? <ItemLink item={item}/> : <UnknownItem id={rawId}/>}
          </OutputCount>
        </li>
      ))}
    </ItemList>
  );
}
