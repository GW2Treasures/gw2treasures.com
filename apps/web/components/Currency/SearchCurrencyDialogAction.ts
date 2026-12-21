'use server';

import { database } from '@/lib/database';

export async function getCurrencies() {
  const db = await database();
  const currencies = await db.currency.findMany({
    include: { icon: true },
    orderBy: { order: 'asc' },
  });

  return currencies;
}
