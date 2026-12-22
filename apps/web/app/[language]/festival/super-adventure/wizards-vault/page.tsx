import { Gw2Accounts } from '@/components/Gw2Api/Gw2Accounts';
import { Trans } from '@/components/I18n/Trans';
import { PageLayout } from '@/components/Layout/PageLayout';
import { cache } from '@/lib/cache';
import { database } from '@/lib/database';
import { requiredScopes } from '../helper';
import { PageView } from '@/components/PageView/PageView';
import Link from 'next/link';
import { getLanguage, getTranslate } from '@/lib/translate';
import { Icon } from '@gw2treasures/ui';
import { Notice } from '@gw2treasures/ui/components/Notice/Notice';
import { createMetadata } from '@/lib/metadata';
import { WizardsVaultTable } from '@/components/WizardsVault/WizardsVaultTable';
import { Description } from '@/components/Layout/Description';

const objectiveIds: number[] = [
  228, // (Festival) Complete the (Annual) World 1 Classic Achievement
  230, // (Festival) Complete the (Annual) Zone Runner Achievement
  235, // (Festival) Complete the (Annual) Super Adventure Box Nostalgia Achievement
  242, // (Festival) Complete the (Annual) World 2 Classic Achievement
];

const loadData = cache(async function loadData() {
  const db = await database();
  const [objectives] = await Promise.all([
    db.wizardsVaultObjective.findMany({
      where: { id: { in: objectiveIds }}
    })
  ]);

  return { objectives };
}, ['super-adventure-box-wizards-vault-objectives'], { revalidate: 60 * 60 });


export default async function SuperAdventureFestivalWizardsVaultPage() {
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
              <Trans id="festival.lunar-new-year.wizards-vault.description"/>
            </Description>

            {table}
          </>
        )}
      </WizardsVaultTable>

      <p style={{ border: '1px solid var(--color-border)', marginTop: 48, padding: 16 }}>
        <Icon icon="wizards-vault"/>{' '}
        Visit the <Link href="/wizards-vault">Wizard&apos;s Vault page</Link> to view all your active Wizard&apos;s Vault objectives.
      </p>

      <PageView page="festival/super-adventure/wizards-vault"/>
    </PageLayout>
  );
}

export const generateMetadata = createMetadata(async () => {
  const language = await getLanguage();
  const t = getTranslate(language);

  return {
    title: t('navigation.wizardsVault'),
    description: t('festival.super-adventure.wizards-vault.description'),
  };
});
