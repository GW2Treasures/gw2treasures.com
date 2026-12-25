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
    // without text the baseline would be at the bottom, which adds space for descenders below the link
    <div className={styles.link} style={{ verticalAlign: 'top' }}>
      <Skeleton width={icon} height={icon}/>
      <Skeleton/>
    </div>
  );
};
