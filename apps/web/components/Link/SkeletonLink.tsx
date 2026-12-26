import { cx } from '@gw2treasures/ui';
import type { FC } from 'react';
import type { IconSize } from '@/lib/getIconUrl';
import { Skeleton } from '../Skeleton/Skeleton';
import styles from './EntityLink.module.css';

export interface SkeletonLinkProps {
  icon?: IconSize | 'none',
}

export const SkeletonLink: FC<SkeletonLinkProps> = ({ icon = 32 }) => {
  if(icon === 'none') {
    return (
      <Skeleton/>
    );
  }

  return (
    // uses the same structure as `EntityLink`, so it has the same height and baseline
    <span className={cx(styles.link, styles.skeleton)}>
      <span className={styles.skeletonIcon}><Skeleton width={icon} height={icon}/></span>
      <Skeleton/>
    </span>
  );
};
