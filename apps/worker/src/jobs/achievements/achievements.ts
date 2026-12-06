import { db } from '../../db';
import { fetchApi } from '../helper/fetchApi';
import { Job } from '../job';
import { isEmptyObject } from '@gw2treasures/helper/is';
import { type ProcessEntitiesData, createSubJobs, processLocalizedEntities, Changes } from '../helper/process-entities';
import { createIcon } from '../helper/createIcon';
import { toId } from '../helper/toId';
import { AchievementReward } from '@gw2api/types/data/achievement';
import { loadLocalizedEntities } from '../helper/load-entities';
import { achievementRelations } from './relations';
import { reconcileAchievementTargets } from './link-targets';

const CURRENT_VERSION = 10;
// Migration history
// 1: added points
// 2: added mastery
// 3: added item bits and rewards and skin bits
// 4: added prerequisites
// 5: added categoryDisplay
// 6: added title rewards
// 7: added flags
// 8: added mini bits
// 9: added pointCap and tiers
// 10: added achievement bit and reward relations

export const AchievementsJob: Job = {
  async run(data: ProcessEntitiesData<number> | Record<string, never>) {

    if(isEmptyObject(data)) {
      await reconcileAchievementTargets(db);
      return createSubJobs(
        'achievements',
        () => fetchApi('/v2/achievements'),
        db.achievement.findMany,
        CURRENT_VERSION,
        { migrateRemovedFromRevisions: true }
      );
    }

    const [items, skins, minis, titles] = await Promise.all([
      db.item.findMany({ select: { id: true }}),
      db.skin.findMany({ select: { id: true }}),
      db.mini.findMany({ select: { id: true }}),
      db.title.findMany({ select: { id: true }}),
    ]);
    const known = {
      items: new Set(items.map(toId)),
      skins: new Set(skins.map(toId)),
      minis: new Set(minis.map(toId)),
      titles: new Set(titles.map(toId)),
    };

    return processLocalizedEntities(
      data,
      'Achievement',
      (ids) => loadLocalizedEntities('/v2/achievements', ids),
      (achievementId, revisionId) => ({ achievementId_revisionId: { revisionId, achievementId }}),
      async (achievements, version, changes) => {
        const id = achievements.en.id;
        const iconId = await createIcon(achievements.en.icon);

        // get mastery
        const isMastery = (reward: AchievementReward): reward is AchievementReward.Mastery => reward.type === 'Mastery';
        const mastery = achievements.en.rewards?.find(isMastery)?.region;

        // get achievement flags
        const flags = achievements.en.flags;

        // calculate points
        const points = achievements.en.tiers.reduce((total, tier) => total + tier.points, 0);
        const pointCap = flags.includes('Repeatable') ? achievements.en.point_cap ?? 0 : points;

        // list of ids this is a prerequisite for
        const prerequisitesIds = achievements.en.prerequisites ?? [];

        // if those prerequisites exist, we connect them (added with migration 4)
        const prerequisites = version < 4
          ? { connect: await db.achievement.findMany({ where: { id: { in: prerequisitesIds }}, select: { id: true }}) }
          : undefined;

        // for new achievements we check if it is a prerequisite for any existing achievement
        const prerequisiteFor = changes === Changes.New
          ? { connect: await db.achievement.findMany({ where: { prerequisitesIds: { has: id }}, select: { id: true }}) }
          : undefined;

        // check if achievement is a categoryDisplay
        const isCategoryDisplay = achievements.en.flags.includes('CategoryDisplay');

        // get the category this is the categoryDisplay for
        // TODO: is this really required? doesn't it make more sense to just store the category for every achievement?
        const categoryDisplayFor = version < 5 && isCategoryDisplay
          ? { connect: await db.achievementCategory.findMany({ where: { achievements: { some: { id }}}, select: { id: true }}) }
          : undefined;

        return {
          name_de: achievements.de.name,
          name_en: achievements.en.name,
          name_es: achievements.es.name,
          name_fr: achievements.fr.name,

          iconId,

          points,
          pointCap,
          tiers: achievements.en.tiers,
          mastery,
          flags,

          prerequisitesIds,
          prerequisites,
          prerequisiteFor,

          isCategoryDisplay,
          categoryDisplayFor,

          ...achievementRelations(achievements, known),
        };
      },
      db.achievement.findMany,
      (tx, { data }) => {
        const { bits, rewards, ...achievement } = data;
        return tx.achievement.create({
          data: {
            ...achievement,
            bits: bits.length > 0 ? { createMany: { data: bits }} : undefined,
            rewards: rewards.length > 0 ? { createMany: { data: rewards }} : undefined,
          },
        });
      },
      async (tx, { where, data }) => {
        if(!('bits' in data)) {
          return tx.achievement.update({ where, data });
        }

        const { bits, rewards, ...achievement } = data;
        await tx.achievementBit.deleteMany({ where: { achievementId: where.id }});
        await tx.achievementReward.deleteMany({ where: { achievementId: where.id }});
        if(bits.length > 0) {
          await tx.achievementBit.createMany({ data: bits.map((bit) => ({ ...bit, achievementId: where.id })) });
        }
        if(rewards.length > 0) {
          await tx.achievementReward.createMany({ data: rewards.map((reward) => ({ ...reward, achievementId: where.id })) });
        }
        return tx.achievement.update({ where, data: achievement });
      },
      CURRENT_VERSION
    );
  }
};
