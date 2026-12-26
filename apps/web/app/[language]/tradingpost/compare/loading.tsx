import { Notice } from '@gw2treasures/ui/components/Notice/Notice';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { Button } from '@gw2treasures/ui/components/Form/Button';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { SkeletonLink } from '@/components/Link/SkeletonLink';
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
        </div>
        <div className={styles.item}>
          <SkeletonLink/>
          <div className={styles.itemPrices}>
            <div>Sell Price: <Skeleton width={80}/></div>
            <div>Buy Price: <Skeleton width={80}/></div>
          </div>
        </div>
        <div className={styles.addItemButtonWrapper}>
          <Button icon="add" className={styles.addItemButton} disabled>Add item</Button>
        </div>
      </div>
    </div>
  );
}
