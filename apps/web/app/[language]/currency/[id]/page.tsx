import type { Language } from '@gw2treasures/database';
import { database } from '@/lib/database';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import DetailLayout from '@/components/Layout/DetailLayout';
import { notFound } from 'next/navigation';
import { Json } from '@/components/Format/Json';
import { linkProperties } from '@/lib/linkProperties';
import { ItemList } from '@/components/ItemList/ItemList';
import { CurrencyValue } from '@/components/Currency/CurrencyValue';
import { ItemLink } from '@/components/Item/ItemLink';
import { Suspense } from 'react';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';
import { CurrencyIngredientFor } from '@/components/Currency/CurrencyIngredientFor';
import { PageView } from '@/components/PageView/PageView';
import { cache } from '@/lib/cache';
import { WalletTable } from './wallet-table';
import { Breadcrumb, BreadcrumbItem } from '@/components/Breadcrumb/Breadcrumb';
import { getLanguage, getTranslate } from '@/lib/translate';
import { parseIcon } from '@/lib/parseIcon';
import { getIconUrl } from '@/lib/getIconUrl';
import { createMetadata } from '@/lib/metadata';
import { localizedName } from '@/lib/localizedName';
import type { Currency } from '@gw2api/types/data/currency';
import { Gw2Markup } from '@/components/Format/Gw2Markup';
import { stripGw2Markup } from '@gw2/markup-strip';

// TODO(cache-components): This page reads runtime data outside of `<Suspense>` and has no static shell yet.
// Remove after caching the data with `use cache` or wrapping it in `<Suspense>`.
// See https://nextjs.org/docs/app/guides/migrating-to-cache-components#adopting-incrementally
export const instant = false;

const getCurrency = cache(async (id: number) => {
  const db = await database();
  if(isNaN(id)) {
    notFound();
  }

  const currency = await db.currency.findUnique({
    where: { id },
    include: {
      icon: true,
      containedIn: { include: { containerItem: { select: linkProperties }}},
      _count: {
        select: { ingredient: true }
      }
    },
  });

  return currency;
}, ['currency'], { revalidate: 60 });

const getRevision = cache(async (id: number, language: Language, revisionId?: string) => {
  const db = await database();
  const revision = revisionId
    ? await db.revision.findUnique({ where: { id: revisionId }})
    : await db.revision.findFirst({ where: { [`currentCurrency_${language}`]: { id }}});

  return {
    revision,
    data: revision ? JSON.parse(revision.data) as Currency : undefined,
  };
}, ['currency-revision'], { revalidate: 60 });

type CurrencyPageProps = PageProps<'/[language]/currency/[id]'>;

export default async function CurrencyPage({ params }: CurrencyPageProps) {
  const language = await getLanguage();
  const { id } = await params;
  const t = getTranslate(language);

  const currencyId = Number(id);
  const [currency, { revision, data }] = await Promise.all([
    getCurrency(currencyId),
    getRevision(currencyId, language),
  ]);

  if(!currency || !revision || !data) {
    notFound();
  }

  return (
    <DetailLayout
      title={data.name}
      icon={currency.icon}
      breadcrumb={<Breadcrumb>{[<BreadcrumbItem key="currency" name={t('currency')} href="/currency"/>]}</Breadcrumb>}
    >
      <Gw2Markup markup={data.description} as="p"/>

      <Headline id="wallet">Wallet</Headline>
      <WalletTable currencyId={currency.id}/>

      {currency.containedIn.length > 0 && (
        <>
          <Headline id="containedIn">Contained In</Headline>

          <ItemList>
            {currency.containedIn.map((contained) => (
              <li key={contained.currencyId}>
                <span style={{ display: 'flex', flex: 1, alignItems: 'center', gap: 8 }}>
                  <ItemLink item={contained.containerItem}/>
                  <span>
                    ({contained.min === contained.max
                      ? <CurrencyValue currencyId={contained.currencyId} value={contained.min}/>
                      : <><CurrencyValue currencyId={contained.currencyId} value={contained.min}/> – <CurrencyValue currencyId={contained.currencyId} value={contained.max}/></>
                    })
                  </span>
                </span>
              </li>
            ))}
          </ItemList>
        </>
      )}

      {currency._count.ingredient > 0 && (
        <Suspense fallback={(
          <>
            <Headline id="crafting">Used in crafting</Headline>
            <SkeletonTable columns={['Output', 'Rating', 'Disciplines', 'Ingredients']} rows={currency._count.ingredient}/>
          </>
        )}
        >
          <CurrencyIngredientFor currencyId={currency.id}/>
        </Suspense>
      )}

      <Headline id="data">Data</Headline>
      <Json data={data}/>
      <PageView page="currency" pageId={currencyId}/>
    </DetailLayout>
  );
}

export const generateMetadata = createMetadata<CurrencyPageProps>(async ({ params }) => {
  const language = await getLanguage();
  const { id } = await params;
  const currencyId = Number(id);
  const [currency, { data }] = await Promise.all([
    getCurrency(currencyId),
    getRevision(currencyId, language),
  ]);

  if(!currency || !data) {
    return notFound();
  }

  const icon = parseIcon(data.icon);

  return {
    title: localizedName(currency, language),
    description: stripGw2Markup(data?.description) || undefined,
    url: `/currency/${currencyId}`,
    image: icon ? { src: getIconUrl(icon, 64), width: 64, height: 64 } : undefined
  };
});
