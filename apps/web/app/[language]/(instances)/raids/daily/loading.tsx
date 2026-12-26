import { Trans } from '@/components/I18n/Trans';
import { Description } from '@/components/Layout/Description';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { LinkButton } from '@gw2treasures/ui/components/Form/Button';
import { Table } from '@gw2treasures/ui/components/Table/Table';
import styles from './page.module.css';

export default function RaidDailyLoading() {
  return (
    <>
      <Description actions={<span style={{ lineHeight: '36px', display: 'inline-flex', alignItems: 'center', gap: 4 }}><Trans id="reset"/> <Skeleton width={64}/></span>}>
        <Trans id="raids.daily.description"/>
      </Description>

      <div className={styles.bar}>
        <LinkButton href="/raids" icon="chevron-left"><Trans id="raids.overview"/></LinkButton>
        <label className={styles.dateLabel}>
          <Trans id="fractals.date"/>:
          <Skeleton width={220} height={36}/>
        </label>
      </div>

      <Table>
        <thead>
          <tr>
            <Table.HeaderCell colSpan={2}><Trans id="fractals.date"/></Table.HeaderCell>
            <Table.HeaderCell colSpan={4}><Trans id="raids.daily.bosses"/></Table.HeaderCell>
          </tr>
        </thead>
        <tbody>
          {[...Array(14).keys()].map((day) => (
            <tr key={day}>
              <td className={styles.weekday}><Skeleton width={80}/></td>
              <td className={styles.date}><Skeleton width={80}/></td>
              <td><Skeleton/></td>
              <td><Skeleton/></td>
              <td><Skeleton/></td>
              <td><Skeleton/></td>
            </tr>
          ))}
        </tbody>
      </Table>
    </>
  );
}
