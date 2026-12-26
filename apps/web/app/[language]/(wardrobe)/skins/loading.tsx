import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { ItemList } from '@/components/ItemList/ItemList';
import { SkeletonLink } from '@/components/Link/SkeletonLink';
import { Skeleton } from '@/components/Skeleton/Skeleton';

export default function SkinsLoading() {
  return (
    <>
      <Headline id="new-skins">New Skins</Headline>
      <SkeletonList size={24}/>

      <Headline id="categories">By Category</Headline>
      <SkeletonList size={24}/>
    </>
  );
}

function SkeletonList({ size }: { size: number }) {
  return (
    <ItemList>
      {[...Array(size).keys()].map((index) => (
        <li key={index}><SkeletonLink/><Skeleton width={80}/></li>
      ))}
    </ItemList>
  );
}
