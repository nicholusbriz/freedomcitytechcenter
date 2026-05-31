'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useAllUsers } from '@/lib/hooks/useUsers';
import { useUserDirectory } from '@/lib/hooks/useAcademics';
import { useUserCleaning } from '@/lib/hooks/useCleaning';
import type { DirectoryUser } from '@/lib/types/academics';
import type { User } from '@/lib/types/user';
import { cleaningDaySchema, cleaningStudentSchema } from '@/lib/types/cleaning-days';
import type { z } from 'zod';
import { usePathname, useRouter } from 'next/navigation';

type CleaningDayResult = z.infer<typeof cleaningDaySchema> & {
  registeredStudents?: z.infer<typeof cleaningStudentSchema>[];
};
type SearchUserResult = DirectoryUser | User;

export default function GlobalSearch() {
  const { isAdmin, isTutor } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const router = useRouter();
  const pathname = usePathname();

  const { data: usersData } = useAllUsers(isAdmin || isTutor);
  const { data: directoryData } = useUserDirectory(query);
  const { data: cleaningData } = useUserCleaning();

  const isCleaningDayPage = pathname === '/dashboard/cleaning-day';
  const isDashboardPage = pathname === '/dashboard';

  let filteredResults: Array<CleaningDayResult | SearchUserResult> = [];
  let resultType = '';

  if (isCleaningDayPage && cleaningData?.allDays) {
    resultType = 'cleaning-days';
    filteredResults = cleaningData.allDays.filter(
      (day) =>
        day.dayOfWeek.toLowerCase().includes(query.toLowerCase()) ||
        day.cleaningDate.toLowerCase().includes(query.toLowerCase()) ||
        day.registeredStudents?.some((s) =>
          `${s.firstName} ${s.lastName}`.toLowerCase().includes(query.toLowerCase())
        )
    );
  } else if (isDashboardPage && directoryData?.users) {
    resultType = 'users';
    filteredResults = directoryData.users.filter(
      (user) =>
        `${user.firstName} ${user.lastName}`.toLowerCase().includes(query.toLowerCase()) ||
        user.courses?.some((c) => c.toLowerCase().includes(query.toLowerCase()))
    );
  } else if (isAdmin || isTutor) {
    resultType = 'users';
    filteredResults =
      usersData?.users?.filter(
        (user) =>
          user.firstName.toLowerCase().includes(query.toLowerCase()) ||
          user.lastName.toLowerCase().includes(query.toLowerCase()) ||
          user.email.toLowerCase().includes(query.toLowerCase())
      ) ?? [];
  }

  const handleResultClick = (result: CleaningDayResult | SearchUserResult) => {
    setIsOpen(false);
    setQuery('');

    if (resultType === 'users') {
      router.push(`/dashboard/profile/${result.id}`);
    } else if (resultType === 'cleaning-days') {
      const day = result as CleaningDayResult;
      const element = document.getElementById(`cleaning-day-${day.id}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const quickActions = [
    { label: 'Go to Dashboard', action: () => router.push('/dashboard'), icon: '🏠' },
    { label: 'My Profile', action: () => router.push('/dashboard/profile'), icon: '👤' },
    { label: 'Settings', action: () => router.push('/dashboard/settings'), icon: '⚙️' },
    { label: 'Cleaning Day', action: () => router.push('/dashboard/cleaning-day'), icon: '🧹' },
  ];

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
        aria-label="Search"
      >
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20">
          <div className="fixed inset-0 bg-slate-900/50" onClick={() => setIsOpen(false)} />
          <div className="relative z-10 w-full max-w-2xl rounded-2xl bg-white shadow-xl">
            <div className="border-b border-slate-200 p-4">
              <div className="relative">
                <svg className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder={isCleaningDayPage ? 'Search cleaning days, users...' : isDashboardPage ? 'Search users, courses...' : 'Search...'}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-4 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  autoFocus
                />
                <kbd className="absolute right-3 top-1/2 -translate-y-1/2 rounded border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-500">
                  ESC
                </kbd>
              </div>
            </div>

            <div className="max-h-96 overflow-y-auto p-4">
              {query === '' ? (
                <div>
                  <p className="mb-3 text-sm font-semibold text-slate-500">Quick Actions</p>
                  <div className="space-y-1">
                    {quickActions.map((action) => (
                      <button
                        key={action.label}
                        onClick={() => {
                          action.action();
                          setIsOpen(false);
                        }}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-slate-700 hover:bg-slate-100"
                      >
                        <span className="text-xl">{action.icon}</span>
                        <span>{action.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  {filteredResults.length > 0 ? (
                    <div>
                      <p className="mb-3 text-sm font-semibold text-slate-500">
                        {resultType === 'cleaning-days' && 'Cleaning Days'}
                        {resultType === 'users' && 'Users'}
                        {' '}
                        ({filteredResults.length})
                      </p>
                      <div className="space-y-1">
                        {filteredResults.slice(0, 10).map((result) => (
                          <button
                            key={result.id}
                            onClick={() => handleResultClick(result)}
                            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-slate-100"
                          >
                            {resultType === 'cleaning-days' ? (
                              <>
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-sm font-semibold text-green-700">
                                  📅
                                </div>
                                <div className="flex-1">
                                  <p className="font-medium text-slate-900">
                                    {(result as CleaningDayResult).dayOfWeek}, {(result as CleaningDayResult).cleaningDate}
                                  </p>
                                  <p className="text-sm text-slate-500">
                                    {(result as CleaningDayResult).currentRegistrations}/{(result as CleaningDayResult).capacityLimit} students
                                  </p>
                                </div>
                              </>
                            ) : (
                              <>
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
                                  {(result as SearchUserResult).firstName[0]}{(result as SearchUserResult).lastName[0]}
                                </div>
                                <div className="flex-1">
                                  <p className="font-medium text-slate-900">
                                    {(result as SearchUserResult).firstName} {(result as SearchUserResult).lastName}
                                  </p>
                                  {resultType === 'users' && 'courses' in result && result.courses?.length > 0 && (
                                    <p className="text-sm text-slate-500">
                                      {result.courses.join(', ')}
                                    </p>
                                  )}
                                  {resultType === 'users' && 'email' in result && (
                                    <p className="text-sm text-slate-500">{result.email}</p>
                                  )}
                                </div>
                                {resultType === 'users' && 'role' in result && result.role && (
                                  <span className="rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-600 capitalize">
                                    {result.role}
                                  </span>
                                )}
                              </>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="py-8 text-center text-slate-500">
                      <p>No results found for &quot;{query}&quot;</p>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
