import { Icon } from '@gw2treasures/ui';
import { DropDown } from '@gw2treasures/ui/components/DropDown/DropDown';
import { LinkButton } from '@gw2treasures/ui/components/Form/Button';
import { MenuList } from '@gw2treasures/ui/components/Layout/MenuList';
import layoutStyles from '../Layout.module.css';
import styles from './button.module.css';
import { Trans } from '@/components/I18n/Trans';
import { PartnerLogo } from './logo';
import { getBaseUrl } from '@/lib/url';
import { Suspense } from 'react';

export function PartnerButton() {
  const button = (
    <LinkButton href="/about#partner" appearance="menu" className={styles.button}>
      <Icon icon="story"/><span className={layoutStyles.responsive}> <Trans id="partner.button"/></span>
    </LinkButton>
  );

  return (
    <DropDown button={button} hideTop={false} preferredPlacement="bottom" arrowColor="var(--color-background-light)">
      <MenuList>
        <div className={styles.dropdownDescription}>
          <PartnerLogo/>
          <Trans id="partner.info"/>
        </div>
        {/* the links need the base url, which is only available at runtime */}
        <Suspense fallback={null}>
          <PartnerLinks/>
        </Suspense>
      </MenuList>
    </DropDown>
  );
}

async function PartnerLinks() {
  const baseUrl = await getBaseUrl();

  return (
    <>
      <LinkButton external appearance="menu" href={new URL('/buy-gw2', baseUrl).toString()} icon="external" className={styles.buttonNoDelay}>
        <Trans id="partner.button.buy"/>
        <div className={styles.buySub}><Trans id="partner.button.buy.sub"/></div>
      </LinkButton>
      <LinkButton external appearance="menu" href={new URL('/try-gw2', baseUrl).toString()} icon="external">
        <Trans id="partner.button.try"/>
      </LinkButton>
    </>
  );
}
