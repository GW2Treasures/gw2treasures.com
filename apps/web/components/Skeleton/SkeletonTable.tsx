/* eslint-disable react/no-array-index-key */
import { type FC, type ReactNode } from 'react';
import { Table } from '@gw2treasures/ui/components/Table/Table';
import { Skeleton } from './Skeleton';
import { SkeletonLink } from '../Link/SkeletonLink';

export interface SkeletonTableColumn {
  title?: ReactNode,
  /** content of each body cell of this column, empty by default */
  cell?: ReactNode,
  small?: boolean,
  align?: 'left' | 'center' | 'right',
}

interface SkeletonTableProps {
  /** either just the header, or a column with the content of its cells */
  columns: (ReactNode | SkeletonTableColumn)[],
  rows?: number,
  /** show an icon in the first column, if the first column has no `cell` */
  icons?: boolean,
}

function isColumn(column: ReactNode | SkeletonTableColumn): column is SkeletonTableColumn {
  return typeof column === 'object' && column !== null && 'title' in column;
}

export const SkeletonTable: FC<SkeletonTableProps> = ({ columns, rows = 3, icons = false }) => {
  const normalized = columns.map((column, index): SkeletonTableColumn => {
    const normalizedColumn = isColumn(column) ? column : { title: column };

    return index === 0 && !('cell' in normalizedColumn)
      ? { ...normalizedColumn, cell: icons ? <SkeletonLink/> : <Skeleton/> }
      : normalizedColumn;
  });

  return (
    <Table>
      <thead>
        <tr>
          {normalized.map(({ title, small, align }, i) => (<Table.HeaderCell key={i} small={small} align={align}>{title}</Table.HeaderCell>))}
        </tr>
      </thead>
      <tbody>
        {[...Array(rows).keys()].map((row) => (
          <tr key={row}>
            {normalized.map(({ cell, align }, i) => (<td key={i} align={align}>{cell}</td>))}
          </tr>
        ))}
      </tbody>
    </Table>
  );
};
