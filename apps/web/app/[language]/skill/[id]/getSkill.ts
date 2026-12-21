import type { Language } from '@gw2treasures/database';
import { notFound } from 'next/navigation';
import { database } from '@/lib/database';
import { cache } from '@/lib/cache';
import { linkPropertiesWithoutRarity } from '@/lib/linkProperties';
import type { Skill } from '@gw2api/types/data/skill';

export const getSkill = cache(async (id: number, language: Language) => {
  const db = await database();
  const skill = await db.skill.findUnique({
    where: { id },
    include: {
      history: {
        include: { revision: { select: { id: true, type: true, hash: true, buildId: true, createdAt: true, description: true, language: true }}},
        where: { revision: { language }},
        orderBy: { revision: { createdAt: 'desc' }}
      },
      icon: true,
      affectedByTraits: { select: { ...linkPropertiesWithoutRarity, slot: true }},
    }
  });

  if(!skill) {
    notFound();
  }

  return skill;
}, ['skill'], { revalidate: 60 });

export const getRevision = cache(async (id: number, language: Language, revisionId?: string) => {
  const db = await database();
  const revision = revisionId
    ? await db.revision.findUnique({ where: { id: revisionId }})
    : await db.revision.findFirst({ where: { [`currentSkill_${language}`]: { id }}});

  return {
    revision,
    data: revision ? JSON.parse(revision.data) as Skill : undefined,
  };
}, ['revision-skill'], { revalidate: 60 });
