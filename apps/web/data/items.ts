import { cache } from '@/lib/cache';
import { linkProperties } from '@/lib/linkProperties';
import { database } from '@/lib/database';

export const loadItem = cache(async (itemId: number) => {
  const db = await database();
  return await db.item.findUnique(({
    where: { id: itemId },
    select: linkProperties
  }));
}, ['data/items/load-item'], { revalidate: 60, tags: ['items'] });
