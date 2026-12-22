import { database } from '@/lib/database';
import type { Language } from '@gw2treasures/database';
import { BuildTable } from './BuildTable';
import { cache } from '@/lib/cache';
import { createMetadata } from '@/lib/metadata';
import { getLanguage } from '@/lib/translate';
import { PageView } from '@/components/PageView/PageView';

const getBuilds = cache(async (language: Language) => {
  const db = await database();
  const builds = await db.build.findMany({
    orderBy: { id: 'desc' },
    where: { id: { not: 0 }}
  });

  const updates = await db.revision.groupBy({
    by: ['buildId', 'entity'],
    where: { type: 'Update', entity: { in: ['Item', 'Skill'] }, language, buildId: { in: builds.map((build) => build.id) }},
    _count: { _all: true },
  });

  return { builds, updates };
}, ['builds'], { revalidate: 600 });

export default async function BuildPage() {
  const language = await getLanguage();
  const { builds, updates } = await getBuilds(language);

  const buildsWithUpdates = builds.map((build) => ({
    build,
    updates: updates.filter(({ buildId }) => buildId === build.id)
  }));

  return (
    <>
      <BuildTable rows={buildsWithUpdates}/>
      <PageView page="build"/>
    </>
  );
}

export const generateMetadata = createMetadata({
  title: 'Builds'
});
