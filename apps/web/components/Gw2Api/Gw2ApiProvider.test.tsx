import type { FC } from 'react';
import type { SessionUser } from '@/lib/getUser';
import { Scope } from '@gw2me/client';
import { afterEach, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { UserContext } from '../User/context';
import { fetchAccounts } from './fetch-accounts-action';
import { Gw2ApiProvider } from './Gw2ApiProvider';
import { useGw2Accounts } from './use-gw2-accounts';

vi.mock('./fetch-accounts-action', () => ({ fetchAccounts: vi.fn() }));
vi.mock('./reauthorize', () => ({ reauthorize: vi.fn() }));
vi.mock('next/navigation', () => ({ usePathname: () => '/' }));

const user = Promise.resolve<SessionUser>({ id: 'user', name: 'user', roles: [], session: { id: 'session' }});
const requiredScopes = [Scope.GW2_Account];

const Consumer: FC = () => {
  const accounts = useGw2Accounts(requiredScopes);

  return <li>{accounts.loading ? 'loading' : accounts.error ? 'error' : accounts.accounts.map(({ name }) => name).join()}</li>;
};

const App: FC<{ consumers: number }> = ({ consumers }) => (
  <UserContext value={user}>
    <Gw2ApiProvider>
      {Array.from({ length: consumers }, (_, index) => <Consumer key={index}/>)}
    </Gw2ApiProvider>
  </UserContext>
);

afterEach(() => {
  vi.restoreAllMocks();
});

it('handles failed account requests once and retries on the next call', async () => {
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.mocked(fetchAccounts)
    .mockRejectedValueOnce(new Error('An unexpected response was received from the server.'))
    .mockResolvedValue({ error: undefined, accounts: [{ id: '1', name: 'Account.1234', shared: false }], scopes: requiredScopes });

  const { container, rerender } = await render(<App consumers={3}/>);
  const texts = () => Array.from(container.querySelectorAll('li'), (li) => li.textContent);

  // all consumers share the failed request, vitest fails this test on unhandled rejections
  await expect.poll(texts).toEqual(['error', 'error', 'error']);
  expect(fetchAccounts).toHaveBeenCalledTimes(1);
  expect(consoleError).toHaveBeenCalledTimes(1);

  // a new consumer requests the accounts again
  await rerender(<App consumers={4}/>);
  await expect.poll(() => texts()[3]).toBe('Account.1234');
  expect(fetchAccounts).toHaveBeenCalledTimes(2);
});
