'use client';

import { useState } from 'react';
import { useUserDirectory } from '@/lib/hooks/useAcademics';
import Input from '@/components/ui/Input';
import Link from 'next/link';
import UserDirectorySkeleton from '@/components/skeletons/UserDirectorySkeleton';

export default function UserDirectory() {
  const [search, setSearch] = useState('');

  const { data, isLoading } = useUserDirectory(search);

  return (
    <div className="space-y-4">
      <div>
        <Input
          label="Search users"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or course..."
          className="w-full"
        />
      </div>

      {isLoading && <UserDirectorySkeleton />}

      {!isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
          {(data?.users ?? []).map((user) => (
            <Link
              key={user.id}
              href={`/dashboard/profile/${user.id}`}
              className="group block rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-blue-300 hover:shadow-lg hover:-translate-y-1"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-blue-500 to-blue-600 text-sm font-semibold text-white shadow-md">
                  {user.firstName[0]}{user.lastName[0]}
                </div>
                <div className="flex-1 min-w-0 overflow-hidden">
                  <h3 className="font-semibold text-slate-900 group-hover:text-blue-700 transition-colors truncate">
                    {user.firstName} {user.lastName}
                  </h3>
                  <div className="mt-2 space-y-1.5">
                    {user.courses.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {user.courses.map((course, index) => (
                          <span
                            key={index}
                            className="inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 border border-blue-100"
                          >
                            {course}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">No courses submitted</p>
                    )}
                    {user.takesReligion && (
                      <span className="inline-flex items-center rounded-full bg-violet-50 px-2 py-0.5 text-xs font-medium text-violet-700 border border-violet-100 shrink-0">
                        Religion
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-xs text-slate-500">
                  {user.courses.length} course{user.courses.length !== 1 ? 's' : ''}
                </span>
                <svg className="h-4 w-4 text-slate-400 group-hover:text-blue-600 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Link>
          ))}
          {(data?.users ?? []).length === 0 && (
            <div className="col-span-full py-12 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
                <svg className="h-8 w-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <p className="text-sm font-medium text-slate-900">No users found</p>
              <p className="mt-1 text-sm text-slate-500">Try adjusting your search criteria</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
