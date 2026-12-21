import { notFound } from 'next/navigation';
import { database } from '@/lib/database';
import type { Language } from '@gw2treasures/database';
import { NextResponse } from 'next/server';
import { createTooltip } from '@/components/Achievement/AchievementTooltip';
import { cache } from '@/lib/cache';
import type { RouteHandler } from '@/lib/next';
import { getLanguage } from '@/lib/translate';
import type { Achievement } from '@gw2api/types/data/achievement';

const getAchievementRevision = cache(async (id: number, language: Language, revisionId?: string) => {
  const db = await database();
  return revisionId
    ? db.revision.findFirst({ where: { id: revisionId, entity: 'Achievement' }})
    : db.revision.findFirst({ where: { [`currentAchievement_${language}`]: { id }}});
}, ['achievement-revision'], { revalidate: 60 });

export const GET: RouteHandler<'/[language]/achievement/[id]/tooltip'> = async (request, { params }) => {
  const language = await getLanguage();
  const { id } = await params;
  const achievementId = Number(id);

  const { searchParams } = new URL(request.url);
  const revisionId = searchParams.get('revision') ?? undefined;

  const revision = await getAchievementRevision(achievementId, language, revisionId);

  if(!revision) {
    notFound();
  }

  const data: Achievement = JSON.parse(revision.data);
  const tooltip = await createTooltip(data, language);

  return NextResponse.json(tooltip, {
    headers: { 'cache-control': 'public, max-age=3600', 'Vary': 'Origin' }
  });
};
