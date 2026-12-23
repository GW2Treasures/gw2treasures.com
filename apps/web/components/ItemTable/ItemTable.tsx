import 'server-only';

import { ItemTable as ClientComponent } from './ItemTable.client';
import { globalColumnDefinitions } from './columns';
import { type Signed, sign } from './query';
import { ErrorBoundary } from 'react-error-boundary';
import { Notice } from '@gw2treasures/ui/components/Notice/Notice';
import { getLanguage, getTranslate, translateMany } from '@/lib/translate';
import { Suspense } from 'react';
import { SkeletonTable } from '../Skeleton/SkeletonTable';
import { Trans } from '../I18n/Trans';
import { globalDefaultColumns } from './default-columns';
import type { AvailableColumn, AvailableColumns, ColumnModelTypes, ExtraColumn, GlobalColumnId, ItemTableQuery, OrderBy, QueryModel } from './types';

export interface ItemTableProps<ExtraColumnId extends string, Model extends QueryModel> {
  query: ItemTableQuery<Model>,
  defaultColumns?: (ExtraColumnId | GlobalColumnId)[],
  collapsed?: boolean,
  extraColumns?: ExtraColumn<ExtraColumnId, Model, object, object>[],
  pageSize?: number,
}

export const ItemTable = <ExtraColumnId extends string = never, Model extends QueryModel = 'item'>(props: ItemTableProps<ExtraColumnId, Model>) => {
  // signing the query reads the `SIGNING_KEY` env variable, which is only available at runtime
  return (
    <Suspense fallback={<ItemTableLoading {...props}/>}>
      <ItemTableInternal {...props}/>
    </Suspense>
  );
};

/** Shows the default columns, like the client component does while loading the items */
const ItemTableLoading = <ExtraColumnId extends string = never, Model extends QueryModel = 'item'>({ defaultColumns = globalDefaultColumns, extraColumns, collapsed }: ItemTableProps<ExtraColumnId, Model>) => {
  const columns = defaultColumns.map((id) => ({ title: extraColumns?.find((column) => column.id === id)?.title ?? <Trans id={`itemTable.column.${id as GlobalColumnId}`}/> }));

  return <SkeletonTable icons columns={columns} rows={collapsed ? 5 : 3}/>;
};

const ItemTableInternal = async <ExtraColumnId extends string = never, Model extends QueryModel = 'item'>({ query, extraColumns, ...props }: ItemTableProps<ExtraColumnId, Model>) => {
  const signedQuery = await sign(query);
  const availableColumns = await getColumns(extraColumns, query.mapToItem);
  const translations = translateMany(['pagination.next', 'pagination.previous', 'chatlink.copy', 'itemTable.viewItem', 'actions'], await getLanguage());

  return (
    <ErrorBoundary fallback={<Notice type="error">Error loading items.</Notice>}>
      <ClientComponent query={signedQuery} availableColumns={availableColumns} translations={translations} {...props}/>
    </ErrorBoundary>
  );
};

async function getColumns<T extends string>(extraColumns: ExtraColumn<T, keyof ColumnModelTypes, object, object>[] | undefined, mapToItem?: string): Promise<AvailableColumns<GlobalColumnId | T>> {
  const columns = Object.values(globalColumnDefinitions);
  const language = await getLanguage();
  const translate = getTranslate(language);

  const entries = await Promise.all([
    ...columns.map(async (column) => {
      const id = column.id;
      const title = translate(`itemTable.column.${id}`);
      const select = await sign(mapToItem ? { [mapToItem]: { select: column.select }} : column.select);
      const orderBy = column.orderBy
        ? await Promise.all(column.orderBy.map((order) => {
          if(!mapToItem) {
            return order;
          }

          return Array.isArray(order) ? order.map((by) => ({ [mapToItem]: by })) : { [mapToItem]: order };
        }).map(sign)) as [asc: Signed<OrderBy>, desc: Signed<OrderBy>]
        : undefined;
      const align = column.align;
      const small = column.small;
      const order = column.order;
      const globalColumnId = await sign(id);

      return [id, { id, title, select, orderBy, align, small, order, globalColumnId }] as [GlobalColumnId | T, AvailableColumn<GlobalColumnId | T> & { order?: number }];
    }),
    ...extraColumns?.map(async (column) => {
      const id = column.id;
      const title = column.title;
      const select = await sign(column.select);
      const component = column.component;
      const componentProps = column.componentProps;
      const orderBy = column.orderBy
        ? await Promise.all(column.orderBy.map(sign)) as [asc: Signed<OrderBy>, desc: Signed<OrderBy>]
        : undefined;
      const align = column.align;
      const small = column.small;
      const order = column.order;

      return [id, { id, title, select, orderBy, align, small, component, componentProps, order }] as unknown as [GlobalColumnId | T, AvailableColumn<GlobalColumnId | T, keyof ColumnModelTypes, object> & { order?: number }];
    }) ?? []
  ]);

  return Object.fromEntries(entries.sort(([, { order: orderA }], [, { order: orderB }]) => {
    if(orderA === undefined && orderB === undefined) {
      return 0;
    }

    if(orderA === undefined) {
      return 1;
    }

    if(orderB === undefined) {
      return -1;
    }

    return orderA - orderB;
  })) as AvailableColumns<GlobalColumnId | T>;
}
