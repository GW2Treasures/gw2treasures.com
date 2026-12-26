import { database } from '@/lib/database';
import { ItemGuesserGame } from './game';
import { notFound } from 'next/navigation';
import { createMetadata } from '@/lib/metadata';
import { PageView } from '@/components/PageView/PageView';

// TODO(cache-components): This page reads runtime data outside of `<Suspense>` and has no static shell yet.
// Remove after caching the data with `use cache` or wrapping it in `<Suspense>`.
// See https://nextjs.org/docs/app/guides/migrating-to-cache-components#adopting-incrementally
export const instant = false;

export default async function ItemGuesserPage() {
  const db = await database();
  const count = await db.item.count({ where: { removedFromApi: false }});
  const item = await db.item.findFirst({
    take: 1,
    // eslint-disable-next-line react-hooks/purity
    skip: Math.floor(Math.random() * count),
    where: { removedFromApi: false },
    include: { icon: true }
  });

  if(!item) {
    notFound();
  }

  return (
    <>
      <ItemGuesserGame challengeItem={item} key={item.id}/>
      <PageView page="item-guesser"/>
    </>
  );
}

export const generateMetadata = createMetadata({
  title: 'Item Guesser'
});
