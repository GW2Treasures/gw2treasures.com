import { ItemTable } from '@/components/ItemTable/ItemTable';
import { ItemTableColumnsButton } from '@/components/ItemTable/ItemTableColumnsButton';
import { ItemTableContext } from '@/components/ItemTable/ItemTableContext';
import type { ItemTableQuery } from '@/components/ItemTable/types';
import { PageLayout } from '@/components/Layout/PageLayout';
import { createMetadata } from '@/lib/metadata';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { PageView } from '@/components/PageView/PageView';

// TODO(cache-components): This page reads runtime data outside of `<Suspense>` and has no static shell yet.
// Remove after caching the data with `use cache` or wrapping it in `<Suspense>`.
// See https://nextjs.org/docs/app/guides/migrating-to-cache-components#adopting-incrementally
export const instant = false;

const query: ItemTableQuery = {
  where: { type: 'Container', contains: { none: {}}, containsCurrency: { none: {}}},
};

export default function ItemEmptyContainersPage() {
  return (
    <PageLayout>
      <ItemTableContext id="emptyContainers">
        <Headline id="empty" actions={<ItemTableColumnsButton/>}>Empty Containers</Headline>
        <p>This page shows all container items that don&apos;t have any contents. You can help by adding the content on the item page.</p>

        <ItemTable query={query}/>
      </ItemTableContext>
      <PageView page="item/empty-containers"/>
    </PageLayout>
  );
}

export const generateMetadata = createMetadata({
  title: 'Empty Containers'
});
