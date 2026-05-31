'use client';

import { useAuth } from '@/contexts/AuthContext';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { getVisibleDashboardNav } from '@/lib/navigation/dashboard-nav';
import DashboardSkeleton from '@/components/skeletons/DashboardSkeleton';
import Button from '@/components/ui/Button';
import NotificationCenter from '@/components/dashboard/users/NotificationCenter';
import GlobalSearch from '@/components/dashboard/users/GlobalSearch';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, isFetching, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && !isFetching && !user) {
      router.replace('/');
    }
  }, [loading, isFetching, user, router]);

  if (loading || (isFetching && !user)) {
    return <DashboardSkeleton />;
  }

  if (!user) return null;

  const visibleNav = getVisibleDashboardNav(user.role);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="fixed inset-x-0 top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 md:hidden">
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
          aria-label="Open menu"
        >
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <span className="text-sm font-semibold text-slate-900">Freedom Tech</span>
        <div className="flex items-center gap-2">
          <GlobalSearch />
          <NotificationCenter />
        </div>
      </div>

      {sidebarOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-slate-900/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close menu"
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-300 md:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex items-center gap-3 border-b border-slate-100 p-4">
          <Image src="/selfless.png" alt="" width={36} height={36} className="rounded-lg" style={{ width: 'auto', height: 'auto' }} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900">
              {user.firstName} {user.lastName}
            </p>
            <p className="truncate text-xs capitalize text-slate-500">
              {user.role.replace('_', ' ')}
            </p>
          </div>
          <div className="flex items-center gap-1">
            <GlobalSearch />
            <NotificationCenter />
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 md:hidden"
              aria-label="Close sidebar"
            >
              ✕
            </button>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Dashboard">
          {visibleNav.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  'block rounded-xl px-3 py-2.5 text-sm font-medium transition',
                  active
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-slate-100 p-3">
          <Link
            href="/"
            className="block rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
            onClick={() => setSidebarOpen(false)}
          >
            Back to home
          </Link>
          <Button
            variant="ghost"
            fullWidth
            onClick={logout}
            className="justify-start text-red-600 hover:bg-red-50"
          >
            Sign out
          </Button>
        </div>
      </aside>

      <div className="md:pl-64">
        <main className="min-h-screen px-4 pb-8 pt-16 md:px-6 md:pt-6">{children}</main>
      </div>
    </div>
  );
}
