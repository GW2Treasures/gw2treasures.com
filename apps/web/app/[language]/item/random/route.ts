import { notFound, redirect } from 'next/navigation';
import { database } from '@/lib/database';

export async function GET(): Promise<never> {
  const db = await database();
  const count = await db.item.count();

  const item = await db.item.findFirst({ take: 1, skip: Math.floor(Math.random() * count), select: { id: true }});

  if(!item) {
    notFound();
  }

  redirect(`/item/${item.id}`);
}
