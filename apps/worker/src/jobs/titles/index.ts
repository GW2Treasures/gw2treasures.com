import { db } from '../../db';
import { fetchApi } from '../helper/fetchApi';
import { Job } from '../job';
import { isEmptyObject } from '@gw2treasures/helper/is';
import { type ProcessEntitiesData, createSubJobs, processLocalizedEntities } from '../helper/process-entities';
import { getNamesWithFallback } from '../helper/helper';
import { loadLocalizedEntities } from '../helper/load-entities';

const CURRENT_VERSION = 0;

export const TitlesJob: Job = {
  run(data: ProcessEntitiesData<number> | Record<string, never>) {
    if(isEmptyObject(data)) {
      return createSubJobs(
        'titles',
        () => fetchApi('/v2/titles'),
        db.title.findMany,
        CURRENT_VERSION
      );
    }

    return processLocalizedEntities(
      data,
      'Title',
      (ids) => loadLocalizedEntities('/v2/titles', ids),
      (titleId, revisionId) => ({ titleId_revisionId: { revisionId, titleId }}),
      (title) => {
        const names = getNamesWithFallback(title);

        return {
          ...names,
        };
      },
      db.title.findMany,
      (tx, data) => tx.title.create(data),
      (tx, data) => tx.title.update(data),
      CURRENT_VERSION
    );
  }
};
