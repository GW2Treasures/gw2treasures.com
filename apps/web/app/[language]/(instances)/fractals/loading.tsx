import { Trans } from '@/components/I18n/Trans';
import { Description } from '@/components/Layout/Description';
import { SkeletonLink } from '@/components/Link/SkeletonLink';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';

export default function FractalsLoading() {
  return (
    <>
      <Description actions={<span style={{ lineHeight: '36px', display: 'inline-flex', alignItems: 'center', gap: 4 }}>Reset: <Skeleton width={64}/></span>}>
        <Trans id="fractals.description"/>
      </Description>

      <div style={{ marginTop: -8, marginBottom: 16, marginInline: -16, paddingBlock: 12, paddingInline: 16, background: 'var(--color-background-light)', borderBlock: '1px solid var(--color-border-dark)', display: 'flex', gap: 16, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <label style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <Trans id="fractals.daily"/>:
          <Skeleton width={328} height={36}/>
        </label>
        <label style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <Trans id="fractals.date"/>:
          <Skeleton width={186} height={36}/>
        </label>
      </div>

      <SkeletonTable rows={6} columns={[
        { title: <Trans id="fractals.tier"/>, cell: <Skeleton width={24}/>, small: true },
        { title: <Trans id="fractals.level"/>, cell: <Skeleton width={32}/>, small: true, align: 'right' },
        { title: <Trans id="fractal"/>, cell: <Skeleton/> },
        { title: <Trans id="fractals.daily"/>, cell: <SkeletonLink icon={24}/> },
        { title: <Trans id="fractals.instabilities"/>, cell: <Skeleton width={88} height={24}/> },
        { title: <Trans id="fractals.agony"/>, cell: <Skeleton width={32}/>, small: true, align: 'right' },
      ]}/>
    </>
  );
}
