'use client';

import Link from 'next/link';

interface CleaningDayDisplayProps {
  myDay: {
    id: string;
    dayOfWeek: string;
    cleaningDate: string;
    currentRegistrations: number;
    capacityLimit: number;
    spotsLeft: number;
    weekLabel?: string;
  } | null;
  classmates: Array<{
    id: string;
    firstName: string;
    lastName: string;
  }>;
  allDays: Array<{
    id: string;
    dayOfWeek: string;
    cleaningDate: string;
    currentRegistrations: number;
    capacityLimit: number;
    spotsLeft: number;
    isOpen: boolean;
    isFull: boolean;
    weekLabel?: string;
    registeredStudents: Array<{
      id: string;
      firstName: string;
      lastName: string;
    }>;
  }>;
}

export default function CleaningDayDisplay({
  myDay,
  classmates,
  allDays,
}: CleaningDayDisplayProps) {
  return (
    <div className="space-y-6">
      {/* Show registered day and classmates if registered */}
      {myDay && (
        <div className="rounded-xl border border-green-200 bg-linear-to-br from-green-50 to-emerald-50 p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-500">
                  <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-green-900">Your Cleaning Day</h3>
              </div>
              <div className="mt-3 rounded-lg bg-white px-4 py-3 shadow-sm">
                <p className="font-semibold text-slate-900">
                  {myDay.dayOfWeek}, {myDay.cleaningDate}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {myDay.currentRegistrations}/{myDay.capacityLimit} users assigned ({myDay.spotsLeft} spots left)
                </p>
              </div>
            </div>
          </div>
          {classmates.length > 0 && (
            <div className="mt-4 border-t border-green-200 pt-4">
              <p className="text-xs font-semibold uppercase text-green-700">Also on this day</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {classmates.map((c) => (
                  <span
                    key={c.id}
                    className="inline-flex items-center rounded-full bg-white px-3 py-1.5 text-xs font-medium text-slate-700 border border-green-200 shadow-sm"
                  >
                    {c.firstName} {c.lastName}
                  </span>
                ))}
              </div>
            </div>
          )}
          <div className="mt-4">
            <Link href="/dashboard/cleaning-day" className="text-sm font-medium text-green-700 hover:text-green-800 hover:underline">
              View or change your cleaning day →
            </Link>
          </div>
        </div>
      )}

      {/* Show all cleaning days with registered users */}
      {allDays && allDays.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wide">All Cleaning Days</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
            {allDays.map((day) => {
              const isMyDay = day.id === myDay?.id;
              const isFull = day.isFull;
              const isOpen = day.isOpen;

              return (
                <div
                  key={day.id}
                  className={`group relative rounded-xl border p-5 transition-all ${isMyDay
                    ? 'border-green-300 bg-linear-to-br from-green-50 to-emerald-50 shadow-md'
                    : isFull
                      ? 'border-red-200 bg-red-50'
                      : isOpen
                        ? 'border-slate-200 bg-white shadow-sm hover:border-green-300 hover:shadow-md'
                        : 'border-slate-200 bg-slate-50'
                    }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <div className={`flex h-8 w-8 items-center justify-center rounded-full ${isMyDay
                          ? 'bg-green-500'
                          : isFull
                            ? 'bg-red-400'
                            : isOpen
                              ? 'bg-slate-200 group-hover:bg-green-100 transition-colors'
                              : 'bg-slate-300'
                          }`}>
                          <svg className={`h-4 w-4 ${isMyDay || isOpen ? 'text-white' : 'text-slate-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <h4 className="font-semibold text-slate-900">
                          {day.dayOfWeek}
                        </h4>
                      </div>
                      <p className="mt-2 text-sm text-slate-600">
                        {day.weekLabel && <span className="text-xs font-semibold text-blue-600 mr-2">{day.weekLabel}</span>}
                        {day.cleaningDate}
                      </p>
                      <div className="mt-3 flex items-center gap-2">
                        <div className="flex-1 h-2 rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className={`h-full transition-all ${isFull ? 'bg-red-500' : isMyDay ? 'bg-green-500' : 'bg-blue-500'
                              }`}
                            style={{ width: `${(day.currentRegistrations / day.capacityLimit) * 100}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium text-slate-600">
                          {day.currentRegistrations}/{day.capacityLimit}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {day.spotsLeft} spot{day.spotsLeft !== 1 ? 's' : ''} left
                      </p>
                    </div>
                    {isMyDay && (
                      <span className="shrink-0 rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-700 border border-green-200">
                        Your day
                      </span>
                    )}
                    {isFull && !isMyDay && (
                      <span className="shrink-0 rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-700 border border-red-200">
                        Full
                      </span>
                    )}
                    {!isOpen && !isMyDay && !isFull && (
                      <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 border border-slate-200">
                        Closed
                      </span>
                    )}
                  </div>
                  {day.registeredStudents && day.registeredStudents.length > 0 && (
                    <div className="mt-4 border-t border-slate-100 pt-3">
                      <p className="text-xs font-medium text-slate-500 mb-2">Registered users</p>
                      <div className="flex flex-wrap gap-1.5">
                        {day.registeredStudents.slice(0, 4).map((user) => (
                          <span
                            key={user.id}
                            className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
                          >
                            {user.firstName} {user.lastName}
                          </span>
                        ))}
                        {day.registeredStudents.length > 4 && (
                          <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                            +{day.registeredStudents.length - 4}
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
