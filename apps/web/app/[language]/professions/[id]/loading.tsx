import DetailLayout from '@/components/Layout/DetailLayout';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { Trans } from '@/components/I18n/Trans';
import { ItemList } from '@/components/ItemList/ItemList';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { FlexRow } from '@gw2treasures/ui/components/Layout/FlexRow';

export default function LoadingProfession() {
  // `Breadcrumb` needs the base url at runtime, so the loading state only shows the label
  return (
    <DetailLayout title={<Skeleton/>} breadcrumb={<Trans id="profession"/>} icon={<Skeleton width={48} height={48}/>}>
      <Headline id="skills"><Trans id="professions.weapon-skills"/></Headline>
      <ItemList>
        {[...Array(10).keys()].map((weapon) => (
          <li key={weapon} style={{ display: 'block', marginBottom: 32, breakInside: 'avoid' }}>
            <b><Skeleton width={80}/></b>
            <div style={{ marginTop: 16 }}>
              <FlexRow>
                {[...Array(5).keys()].map((skill) => <Skeleton key={skill} width={48} height={48}/>)}
              </FlexRow>
            </div>
          </li>
        ))}
      </ItemList>
    </DetailLayout>
  );
}
