import { SkeletonLink } from '@/components/Link/SkeletonLink';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { Notice } from '@gw2treasures/ui/components/Notice/Notice';
import styles from './page.module.css';

export default function TradingpostCompareLoading() {
  return (
    <div className={styles.layout}>
      <div className={styles.chartArea}>
        <Skeleton width="100%" height="100%"/>
      </div>
      <div className={styles.itemArea}>
        <div style={{ padding: 16 }}>
          <Notice>This page is still work in progress.</Notice>
          <Headline id="compare">Compare Trading Post History</Headline>
          <SkeletonLink/>
        </div>
      </div>
    </div>
  );
}
