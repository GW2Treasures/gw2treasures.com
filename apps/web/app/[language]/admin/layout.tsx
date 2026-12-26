import type { ReactNode } from 'react';
import { NavBar } from '@/components/Layout/NavBar';
import { createMetadata } from '@/lib/metadata';

interface AdminLayoutProps {
  children: ReactNode,
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  // The layout renders the navigation without checking the user, so it can be part of the static shell.
  // Every admin page has to call `ensureUserIsAdmin()` itself.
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
