import { Skeleton } from '@/components/Skeleton/Skeleton';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';

export default function ItemGuesserLoading() {
  return (
    <div style={{ width: '100%', maxWidth: 500, marginInline: 'auto', paddingBlock: 32 }}>
      <Headline id="guess">Guess the Item</Headline>
      <Skeleton width="100%" height={200}/>
    </div>
  );
}
