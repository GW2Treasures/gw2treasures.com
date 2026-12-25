import type { DataTableColumnSelectionProps } from '@gw2treasures/ui/components/Table/DataTable';
import type { FC, ReactNode } from 'react';
import { Trans } from '../I18n/Trans';
import { Button } from '@gw2treasures/ui/components/Form/Button';

export interface ColumnSelectProps {
  table: { ColumnSelection: FC<DataTableColumnSelectionProps> },
  children?: ReactNode,
}

export const ColumnSelect: FC<ColumnSelectProps> = ({ table: { ColumnSelection }, children }) => {
  return (
    <ColumnSelection reset={<Trans id="table.columns.reset"/>}>{children ?? <Trans id="table.columns"/>}</ColumnSelection>
  );
};

/** Disabled column select button to show while the table is loading */
export const ColumnSelectLoading: FC<{ children?: ReactNode }> = ({ children }) => {
  return (
    <Button icon="columns" disabled>{children ?? <Trans id="table.columns"/>}</Button>
  );
};
