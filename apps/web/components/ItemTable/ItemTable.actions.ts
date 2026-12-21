'use server';

import { database } from '@/lib/database';

import { type Signed, verify } from './query';
import deepmerge from 'deepmerge';
import type { TODO } from '@/lib/todo';
import type { ColumnModelTypes, GlobalColumnId, ItemTableQuery, LoadItemsResult, OrderBy, QueryModel } from './types';
import { globalColumnDefinitions } from './columns';
import { isString } from '@gw2treasures/helper/is';
import { getLanguage, getTranslate } from '@/lib/translate';

export interface ItemTableLoadOptions<Model extends QueryModel> {
  skip?: number,
  take?: number,
  columns: Signed<GlobalColumnId | object>[],
  orderBy?: Signed<OrderBy<ColumnModelTypes[Model]['orderBy']>>,
}

const defaultItemSort = [{ relevancy: 'desc' }, { id: 'asc' }];

export async function loadItems<Model extends QueryModel>(query: Signed<ItemTableQuery<Model>>, options: ItemTableLoadOptions<Model>): LoadItemsResult {
  const db = await database();
  const { where, mapToItem, model = 'item', orderBy: defaultOrderBy } = await verify(query);
  const orderBy = options.orderBy ? await verify(options.orderBy) : undefined;
  const { skip, take } = options;

  const mapToItemSelect = (select: object) => mapToItem ? { [mapToItem]: { select }} : select;

  const idSelect = model === 'content' ? {} : { id: true };

  const columns = await Promise.all(options.columns.map(verify));
  const selects = [
    idSelect,
    mapToItemSelect({ id: true }),
    ...columns.map((column) => isString(column) ? mapToItemSelect(globalColumnDefinitions[column].select) : column)
  ];
  const select = deepmerge.all(selects);

  const defaultSort = defaultItemSort.map((order) => mapToItem ? { [mapToItem]: order } : order);

  const findManyArgs = { where, skip, take, select: select as TODO, orderBy: orderBy as TODO ?? defaultOrderBy ?? defaultSort };

  const items: TODO =
    model === 'content' ? await db.content.findMany(findManyArgs) :
    model === 'mysticForgeRecipe' ? await db.mysticForgeRecipe.findMany(findManyArgs as TODO) :
    model === 'wizardsVaultListing' ? await db.wizardsVaultListing.findMany(findManyArgs as TODO) :
    model === 'item' ? await db.item.findMany(findManyArgs as TODO) :
    undefined;

  const translationIds = Array.from(new Set(columns.flatMap((column) => isString(column)
    ? (globalColumnDefinitions[column].translations ?? [])
    : []
  )));

  const translate = getTranslate(await getLanguage());
  const translations = Object.fromEntries(
    translationIds.map((translationId) => [translationId, translate(translationId)])
  );

  return { items, translations };
}

export async function loadTotalItemCount<Model extends QueryModel>(query: Signed<ItemTableQuery<Model>>): Promise<number> {
  const db = await database();
  const { where, model = 'item' } = await verify(query);

  switch(model) {
    case 'item': return db.item.count({ where } as TODO);
    case 'mysticForgeRecipe': return db.mysticForgeRecipe.count({ where } as TODO);
    case 'content': return db.content.count({ where });
    case 'wizardsVaultListing': return db.wizardsVaultListing.count({ where } as TODO);
    default: throw new Error('Unsupported query model');
  }
}
