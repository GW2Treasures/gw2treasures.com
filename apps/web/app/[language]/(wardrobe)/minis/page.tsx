import { MiniTable } from '@/components/Mini/MiniTable';
import { cache } from '@/lib/cache';
import { linkPropertiesWithoutRarity } from '@/lib/linkProperties';
import { createMetadata } from '@/lib/metadata';
import { database } from '@/lib/database';
import { getLanguage, getTranslate } from '@/lib/translate';
import { PageView } from '@/components/PageView/PageView';

// TODO(cache-components): This page reads runtime data outside of `<Suspense>` and has no static shell yet.
// Remove after caching the data with `use cache` or wrapping it in `<Suspense>`.
// See https://nextjs.org/docs/app/guides/migrating-to-cache-components#adopting-incrementally
export const instant = false;

const getMinis = cache(async () => {
  const db = await database();
  return await db.mini.findMany({
    select: {
      ...linkPropertiesWithoutRarity,
      unlocks: true,
    },
    orderBy: { createdAt: 'desc' },
    take: 48,
  });
}, ['minis'], { revalidate: 60 * 60 });

export default async function MinisPage() {
  const minis = await getMinis();

  return (
    <>
      <MiniTable minis={minis} headline="Recently added" headlineId="recent"/>
      <PageView page="minis"/>
    </>
  );
}

export const generateMetadata = createMetadata(async () => {
  const language = await getLanguage();
  const t = getTranslate(language);

  return {
    title: t('minis'),
  };
});
