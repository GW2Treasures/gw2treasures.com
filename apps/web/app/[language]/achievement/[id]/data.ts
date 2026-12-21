import { cache } from '@/lib/cache';
import { database } from '@/lib/database';
import type { Achievement } from '@gw2api/types/data/achievement';
import type { Language } from '@gw2treasures/database';


/** Load the achievement revision without caching (for use inside other cached functions) */
export async function loadRevision(id: number, language: Language, revisionId?: string) {
  const db = await database();
  const revision = revisionId
    ? await db.revision.findUnique({ where: { id: revisionId }})
    : await db.revision.findFirst({ where: { [`currentAchievement_${language}`]: { id }}});

  return {
    revision,
    data: revision ? JSON.parse(revision.data) as Achievement : undefined,
  };
}

export const getRevision = cache(loadRevision, ['revision-achievement'], { revalidate: 60 });
