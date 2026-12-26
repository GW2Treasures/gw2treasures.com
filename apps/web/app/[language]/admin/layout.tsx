import type { ReactNode } from 'react';
import { ensureUserIsAdmin } from './admin';
import { NavBar } from '@/components/Layout/NavBar';
import { createMetadata } from '@/lib/metadata';

// TODO(cache-components): This layout checks the user outside of `<Suspense>`, which blocks all admin pages.
// Remove after moving the check into `<Suspense>`.
// See https://nextjs.org/docs/app/guides/migrating-to-cache-components#adopting-incrementally
export const instant = false;

interface AdminLayoutProps {
  children: ReactNode,
}

export default async function AdminLayout({ children }: AdminLayoutProps) {
  await ensureUserIsAdmin();

  return (
    <div>
      <NavBar base="/admin/" items={[
        { segment: 'users', label: 'Users', icon: 'user' },
        { segment: 'reviews', label: 'Reviews', icon: 'review-queue' },
        { segment: 'apps', label: 'Apps', icon: 'apps' },
        { segment: 'views', label: 'Page Views', icon: 'eye' },
        { segment: 'jobs', label: 'Jobs', icon: 'jobs' },
      ]}/>
      {children}
    </div>
  );
}

export const generateMetadata = createMetadata({
  title: {
    template: 'Admin: %s',
    default: ''
  }
});
