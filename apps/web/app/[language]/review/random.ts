import { database } from '@/lib/database';
import { Prisma, ReviewQueue } from '@gw2treasures/database';

export async function getRandomReviewId(queue: ReviewQueue, skip?: string): Promise<string | undefined> {
  const db = await database();
  const where: Prisma.ReviewWhereInput = { queue, state: 'Open', id: { not: skip }};
  const count = await db.review.count({ where });

  if(count === 0) {
    return undefined;
  }

  const review = await db.review.findFirst({
    where,
    take: 1,
    skip: Math.floor(Math.random() * count),
    select: { id: true }
  });

  if(!review) {
    return undefined;
  }

  return review.id;
}
