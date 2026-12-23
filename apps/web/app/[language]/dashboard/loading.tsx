import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { Notice } from '@gw2treasures/ui/components/Notice/Notice';
import { Button } from '@gw2treasures/ui/components/Form/Button';
import { TableWrapper } from '@gw2treasures/ui/components/Table/TableWrapper';
import { SkeletonLink } from '@/components/Link/SkeletonLink';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import styles from './dashboard.module.css';

const columns = [...Array(4).keys()];

export default function DashboardLoading() {
  return (
    <div>
      <div className={styles.intro}>
        <Notice icon="eye">Preview: The dashboard is still a work in progress!</Notice>
        <Headline id="inventory" actions={<Button icon="edit" disabled>Edit dashboard</Button>}>Dashboard</Headline>
      </div>
      <TableWrapper className={styles.overflow}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th align="left">Account</th>
              {columns.map((column) => <th key={column} align="right"><SkeletonLink/></th>)}
            </tr>
          </thead>
          <tbody>
            {[...Array(3).keys()].map((row) => (
              <tr key={row}>
                <td><Skeleton width={120}/></td>
                {columns.map((column) => <td key={column} align="right"><Skeleton width={48}/></td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </TableWrapper>
    </div>
  );
}
