import { PageLayout } from '@/components/Layout/PageLayout';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';

export default function StatusJobsLoading() {
  return (
    <PageLayout>
      <Headline id="jobs">Active Jobs</Headline>
      <SkeletonTable columns={['Status', 'Job', 'Runtime', 'Scheduled']}/>

      <Headline id="finished">Finished Jobs</Headline>
      <SkeletonTable rows={10} columns={['Status', 'Job', 'Output', 'Runtime', 'Finished']}/>
    </PageLayout>
  );
}
