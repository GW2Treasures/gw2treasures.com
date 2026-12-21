import { notFound } from 'next/navigation';
import { database } from '@/lib/database';
import type { Language } from '@gw2treasures/database';
import { NextResponse } from 'next/server';
import { createTooltip } from '@/components/Currency/CurrencyTooltip';
import { cache } from '@/lib/cache';
import type { RouteHandler } from '@/lib/next';
import { getLanguage } from '@/lib/translate';
import type { Currency } from '@gw2api/types/data/currency';

const getCurrencyRevision = cache(async function (id: number, language: Language, revisionId?: string) {
  const db = await database();
  return revisionId
    ? db.revision.findFirst({ where: { id: revisionId, entity: 'Currency' }})
    : db.revision.findFirst({ where: { [`currentCurrency_${language}`]: { id }}});
}, ['currency-tooltip'], { revalidate: 60 });

export const GET: RouteHandler<'/[language]/currency/[id]/tooltip'> = async (request, { params }) => {
  const language = await getLanguage();
  const { id } = await params;
  const currencyId = Number(id);

  const { searchParams } = new URL(request.url);
  const revisionId = searchParams.get('revision') ?? undefined;

  const revision = await getCurrencyRevision(currencyId, language, revisionId);

  if(!revision) {
    notFound();
  }

  const data: Currency = JSON.parse(revision.data);
  const tooltip = await createTooltip(data, language);

  return NextResponse.json(tooltip, {
    headers: { 'cache-control': 'public, max-age=3600', 'Vary': 'Origin' }
  });
};
