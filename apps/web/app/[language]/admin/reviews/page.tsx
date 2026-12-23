import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { PageLayout } from '@/components/Layout/PageLayout';
import { cache } from 'react';
import { database } from '@/lib/database';
import { FormatDate } from '@/components/Format/FormatDate';
import Link from 'next/link';
import { createDataTable } from '@gw2treasures/ui/components/Table/DataTable';
import { getReviewUrlKeyFromQueue } from '@/lib/review-url';
import { ensureUserIsAdmin } from '../admin';
import { createMetadata } from '@/lib/metadata';

// TODO(cache-components): This page reads runtime data outside of `<Suspense>` and has no static shell yet.
// Remove after caching the data with `use cache` or wrapping it in `<Suspense>`.
// See https://nextjs.org/docs/app/guides/migrating-to-cache-components#adopting-incrementally
export const instant = false;

const getReviews = cache(async () => {
  const db = await database();
  return db.review.findMany({
    include: {
      requester: { select: { name: true }},
      reviewer: { select: { name: true }},
    },
    orderBy: [{ updatedAt: 'desc' }],
    take: 500,
  });
});

export default async function AdminReviewsPage() {
  await ensureUserIsAdmin();
  const reviews = await getReviews();

  const Reviews = createDataTable(reviews, (review) => review.id);

  return (
    <PageLayout>
      <Headline id="reviews">Reviews ({reviews.length})</Headline>

      <Reviews.Table>
        <Reviews.Column id="queue" title="Queue" sortBy="queue">{({ id, queue }) => <Link href={`/review/${getReviewUrlKeyFromQueue(queue)}/${id}`}>{queue}</Link>}</Reviews.Column>
        <Reviews.Column id="state" title="State" sortBy="state">{({ state }) => state}</Reviews.Column>
        <Reviews.Column id="requester" title="Created by" sortBy="requesterId">{({ requester }) => requester?.name}</Reviews.Column>
        <Reviews.Column id="createdAt" title="Created at" sortBy="createdAt">{({ createdAt }) => <FormatDate date={createdAt}/>}</Reviews.Column>
        <Reviews.Column id="reviewer" title="Reviewed by" sortBy="reviewerId">{({ reviewer }) => reviewer?.name}</Reviews.Column>
        <Reviews.Column id="reviewedAt" title="Reviewed at" sortBy="reviewedAt">{({ reviewedAt }) => <FormatDate date={reviewedAt}/>}</Reviews.Column>
      </Reviews.Table>
    </PageLayout>
  );
}

export const generateMetadata = createMetadata({
  title: 'Reviews'
});
