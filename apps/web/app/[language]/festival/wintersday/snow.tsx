'use client';

import { LetItGo } from 'let-it-go';
import { useEffect, useRef, type FC, type ReactNode } from 'react';

export interface SnowProps {
  children: ReactNode,
  className?: string,
}

export const Snow: FC<SnowProps> = ({ children }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const snow = new LetItGo({
      root: ref.current!,
      style: { zIndex: 'auto' },
      radiusRange: [2, 4],
      velocityXRange: [-0.5, 0.5],
      velocityYRange: [0.5, 1.5],
      alphaRange: [.5, .8],
      number: 128,
    });

    return () => snow.clear();
  }, []);

  return (
    <div ref={ref} style={{ margin: '-32px -16px' }}>
      <div style={{ padding: '32px 16px' }}>
        {children}
      </div>
    </div>
  );
};
