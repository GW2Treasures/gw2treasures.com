import { Gw2Accounts } from '@/components/Gw2Api/Gw2Accounts';
import { Trans } from '@/components/I18n/Trans';
import { Description } from '@/components/Layout/Description';
import { PageLayout } from '@/components/Layout/PageLayout';
import { WizardsVaultTable } from '@/components/WizardsVault/WizardsVaultTable';
import { cache } from '@/lib/cache';
import { createMetadata } from '@/lib/metadata';
import { PageView } from '@/components/PageView/PageView';
import { database } from '@/lib/database';
import { getLanguage, getTranslate } from '@/lib/translate';
import { Icon } from '@gw2treasures/ui';
import Link from 'next/link';
import { requiredScopes } from '../helper';
import { Notice } from '@gw2treasures/ui/components/Notice/Notice';

const objectiveIds: number[] = [
  261, // (Festival) Complete the (Annual) Commodities Trader Achievement
  262, // (Festival) Complete the (Annual) Four Winds Customs Achievement
  263, // (Festival) Complete the (Annual) Boss Blitz Achievement
  264, // (Festival) Complete the (Annual) Bundle Plunderer Achievement
];

const loadData = cache(async function loadData() {
  const db = await database();
  const [objectives] = await Promise.all([
    db.wizardsVaultObjective.findMany({
      where: { id: { in: objectiveIds }}
    })
  ]);

  return { objectives };
}, ['four-winds-wizards-vault-objectives'], { revalidate: 60 * 60 });


export default async function FourWindsWizardsVaultPage() {
  const { objectives } = await loadData();

  return (
    <PageLayout>
      <Gw2Accounts requiredScopes={requiredScopes} loading={null} loginMessage={<Trans id="festival.wizards-vault.login"/>} authorizationMessage={<Trans id="festival.wizards-vault.authorize"/>}/>

      <Notice type="warning">
        The official Guild Wars 2 API currently has a bug and is not providing progress for festival special objectives.
      </Notice>

      <WizardsVaultTable objectives={objectives}>
        {(table, columnSelect) => (
          <>
            <Description actions={columnSelect}>
              <Trans id="festival.four-winds.wizards-vault.description"/>
            </Description>

            {table}
          </>
        )}
      </WizardsVaultTable>

      <p style={{ border: '1px solid var(--color-border)', marginTop: 48, padding: 16 }}>
        <Icon icon="wizards-vault"/>{' '}
        Visit the <Link href="/wizards-vault">Wizard&apos;s Vault page</Link> to view all your active Wizard&apos;s Vault objectives.
      </p>

      <PageView page="festival/four-winds/wizards-vault"/>
    </PageLayout>
  );
}

export const generateMetadata = createMetadata(async () => {
  const language = await getLanguage();
  const t = getTranslate(language);

  return {
    title: t('navigation.wizardsVault'),
    description: t('festival.four-winds.wizards-vault.description'),
    url: 'festival/four-winds/wizards-vault',
  };
});
