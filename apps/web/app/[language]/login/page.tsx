import { Trans } from '@/components/I18n/Trans';
import { getUser } from '@/lib/getUser';
import { getGw2MeConfig } from '@/lib/gw2me';
import { getReturnToUrl } from '@/lib/login-url';
import { createMetadata } from '@/lib/metadata';
import { getLanguage, getTranslate, translateMany } from '@/lib/translate';
import { Scope } from '@gw2me/client';
import { Icon } from '@gw2treasures/ui';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { Notice } from '@gw2treasures/ui/components/Notice/Notice';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { preload } from 'react-dom';
import { Suspense } from 'react';
import { Checkbox } from '@gw2treasures/ui/components/Form/Checkbox';
import { Button } from '@gw2treasures/ui/components/Form/Button';
import { LoginButton } from './login.client';
import styles from './page.module.css';

const bgImage = new URL('./login.jpg', import.meta.url).toString();

type LoginPageProps = PageProps<'/[language]/login'>;

export default function LoginPage({ searchParams }: LoginPageProps) {
  // preload bg image
  preload(bgImage, { as: 'image' });

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <div className={styles.loginForm}>
          <Suspense>
            <LoginNotices searchParams={searchParams}/>
          </Suspense>

          <Headline id="login"><Trans id="login"/></Headline>

          <p>
            <Trans id="login.description"/>
          </p>

          <Suspense fallback={<LoginLoading/>}>
            <Login searchParams={searchParams}/>
          </Suspense>

          <div className={styles.cookies} data-nosnippet>
            <Icon icon="cookie"/>
            <p><Trans id="login.cookies"/></p>
          </div>
        </div>
        <aside className={styles.attribution} data-nosnippet>
          TERRAFORM STUDIOS &copy; 2024 ArenaNet, LLC. All rights reserved.
        </aside>
      </div>
    </div>
  );
}

/** Disabled login button shown while checking the user */
function LoginLoading() {
  return (
    <>
      <Checkbox checked disabled>
        <span style={{ lineHeight: 1.5, position: 'relative', top: -1 }} data-nosnippet><Trans id="login.grant-all"/></span>
      </Checkbox>
      <Button icon="loading" disabled className={styles.loginButton}>
        <Trans id="login.button"/>
      </Button>
    </>
  );
}

async function LoginNotices({ searchParams }: Pick<LoginPageProps, 'searchParams'>) {
  const { error } = await searchParams;

  // check if cookie exist to show logout message
  const showLogoutMessage = await hasLogoutCookie();

  return (
    <>
      {error !== undefined && (
        <Notice type="error">Unknown error</Notice>
      )}

      {showLogoutMessage && (
        <Notice><Trans id="logout.success"/></Notice>
      )}
    </>
  );
}

async function Login({ searchParams }: Pick<LoginPageProps, 'searchParams'>) {
  const language = await getLanguage();
  const { returnTo: returnToParam, scopes: scopesParam } = await searchParams;
  const returnTo = Array.isArray(returnToParam) ? returnToParam[0] : returnToParam;

  // get user
  const user = await getUser();

  // if the user already has a session, redirect the user
  if(user) {
    redirect(getReturnToUrl(returnTo));
  }

  // parse scopes
  const scopes = parseScopesOrDefault(scopesParam);

  // get gw2.me config (`undefined` if gw2.me login is not configured)
  const gw2me = await getGw2MeConfig();

  if(!gw2me) {
    return <Notice type="warning">Login is not configured on this server.</Notice>;
  }

  return (
    <LoginButton gw2me={gw2me} scopes={scopes} returnTo={returnTo} logout={await hasLogoutCookie()}
      translations={translateMany(['login.button', 'login.grant-all', 'login.grant-all.hint'], language)}/>
  );
}

async function hasLogoutCookie() {
  const cookieStore = await cookies();
  return cookieStore.has('logout');
}

export const generateMetadata = createMetadata(async () => {
  const language = await getLanguage();
  const t = getTranslate(language);

  return {
    title: t('login'),
  };
});

const validScopes = new Set(Object.values(Scope));

function parseScopesOrDefault(scope: string | string[] | undefined): Scope[] {
  if(!scope) {
    return [Scope.Identify];
  }

  // parse scopes
  const parsedScopes = (Array.isArray(scope) ? scope : [scope])
    .flatMap((value) => value.split(','))
    .filter((scope): scope is Scope => validScopes.has(scope as Scope));

  // create set to deduplicate scopes
  const scopes = new Set(parsedScopes);

  // ensure Identify is always included
  scopes.add(Scope.Identify);

  // make sure account display names are included if accounts are included
  if(scopes.has(Scope.Accounts) || scopes.values().some((scope) => scope.startsWith('gw2:'))) {
    scopes.add(Scope.Accounts_DisplayName);
  }

  return Array.from(scopes);
}
