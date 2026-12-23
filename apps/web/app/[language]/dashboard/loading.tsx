import { Skeleton } from '@/components/Skeleton/Skeleton';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { Notice } from '@gw2treasures/ui/components/Notice/Notice';
import styles from './dashboard.module.css';

export default function DashboardLoading() {
  return (
    <div>
      <div className={styles.intro}>
        <Notice icon="eye">Preview: The dashboard is still a work in progress!</Notice>
        <Headline id="inventory">Dashboard</Headline>
        <Skeleton width="100%" height={200}/>
      </div>
    </div>
  );
}
