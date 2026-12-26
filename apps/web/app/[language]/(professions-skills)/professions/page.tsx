import { ItemList } from '@/components/ItemList/ItemList';
import { EntityLink } from '@/components/Link/EntityLink';
import { PageView } from '@/components/PageView/PageView';
import { cache } from '@/lib/cache';
import { linkPropertiesWithoutRarity } from '@/lib/linkProperties';
import { compareLocalizedName } from '@/lib/localizedName';
import { createMetadata } from '@/lib/metadata';
import { database } from '@/lib/database';
import { getLanguage, getTranslate } from '@/lib/translate';
import ogImage from './og.png';

// TODO(cache-components): This page reads runtime data outside of `<Suspense>` and has no static shell yet.
// Remove after caching the data with `use cache` or wrapping it in `<Suspense>`.
// See https://nextjs.org/docs/app/guides/migrating-to-cache-components#adopting-incrementally
export const instant = false;

const getProfessions = cache(async () => {
  const db = await database();
  return db.profession.findMany({ select: linkPropertiesWithoutRarity });
}, ['get-professions'], { revalidate: 60 * 60 });

export default async function ProfessionPage() {
  const language = await getLanguage();
  const professions = (await getProfessions()).toSorted(compareLocalizedName(language));

  return (
    <>
      <ItemList>
        {professions.map((profession) => <li key={profession.id}><EntityLink entity={profession} href={`/professions/${profession.id}`}/></li>)}
        <PageView page="professions"/>
      </ItemList>
    </>
  );
}

export const generateMetadata = createMetadata(async () => {
  const language = await getLanguage();
  const t = getTranslate(language);

  return {
    title: t('navigation.professions'),
    url: '/professions',
    image: ogImage,
  };
});
