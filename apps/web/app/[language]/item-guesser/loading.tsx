import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { FlexRow } from '@gw2treasures/ui/components/Layout/FlexRow';
import { Button } from '@gw2treasures/ui/components/Form/Button';
import { TextInput } from '@gw2treasures/ui/components/Form/TextInput';
import { Skeleton } from '@/components/Skeleton/Skeleton';

const unknown = <span style={{ color: 'var(--color-text-muted)' }}>?</span>;

export default function ItemGuesserLoading() {
  return (
    <div>
      <div style={{ background: 'var(--color-background-light)', padding: 32 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 500, marginInline: 'auto' }}>
          <div>
            <Headline id="guess">Guess the Item</Headline>
          </div>

          <div>
            <FlexRow>
              <Skeleton width={32} height={32}/>
              <Skeleton/>
            </FlexRow>
          </div>

          <div>Rarity: {unknown}</div>
          <div>Type: {unknown}</div>
          <div>Vendor Value: {unknown}</div>
          <div>Level: {unknown}</div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 500, marginInline: 'auto', paddingBlock: 32 }}>
        <FlexRow align="space-between">
          <span>Guess (0):</span>
          <Button disabled>Hint</Button>
        </FlexRow>

        <TextInput placeholder="Name / Chatlink / ID" disabled/>

        <Headline id="howto">How to play</Headline>

        <p>Try to find the item by entering your guess in the text box above and selecting one of the suggestions. If your guess has any properties in common with the item in question, they will be revealed at the top. Use hints if you are stuck.</p>
      </div>
    </div>
  );
}
