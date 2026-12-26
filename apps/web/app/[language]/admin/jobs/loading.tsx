import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { PageLayout } from '@/components/Layout/PageLayout';
import { TextInput } from '@gw2treasures/ui/components/Form/TextInput';
import { Label } from '@gw2treasures/ui/components/Form/Label';
import { FlexRow } from '@gw2treasures/ui/components/Layout/FlexRow';
import { Button } from '@gw2treasures/ui/components/Form/Button';

export default function AdminJobsLoading() {
  return (
    <PageLayout>
      <Headline id="apps">Queue Job</Headline>

      <Label label="Type"><TextInput disabled/></Label>
      <Label label="Data"><TextInput defaultValue="{}" disabled/></Label>

      <FlexRow>
        <Button icon="loading" disabled>Queue</Button>
      </FlexRow>
    </PageLayout>
  );
}
